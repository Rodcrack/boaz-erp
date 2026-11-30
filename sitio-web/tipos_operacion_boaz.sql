-- ══════════════════════════════════════════════════════════════════════
-- Boaz ERP · Tipos de operación: Entrega, Recolección, Logística inversa y Cambio.
-- Idempotente: se puede ejecutar más de una vez. Supabase → SQL Editor → Run.
--   Entrega            ENT  código BZ0000000001  (igual que hoy)
--   Recolección        REC  código RC0000000001
--   Logística inversa  INV  código LI0000000001
--   Cambio             CAM  código CB0000000001
-- ══════════════════════════════════════════════════════════════════════

-- 1) Columnas nuevas en pedidos
ALTER TABLE pedidos ADD COLUMN IF NOT EXISTS tipo_operacion text NOT NULL DEFAULT 'entrega';
ALTER TABLE pedidos DROP CONSTRAINT IF EXISTS pedidos_tipo_operacion_chk;
ALTER TABLE pedidos ADD CONSTRAINT pedidos_tipo_operacion_chk CHECK (tipo_operacion IN ('entrega','recoleccion','inversa','cambio'));
ALTER TABLE pedidos ADD COLUMN IF NOT EXISTS datos_operacion jsonb NOT NULL DEFAULT '{}'::jsonb; -- bultos, estado del producto, quién entregó, etc.
ALTER TABLE pedidos ADD COLUMN IF NOT EXISTS recoleccion_id uuid REFERENCES pedidos(id) ON DELETE SET NULL; -- entrega ← recolección que la recogió
ALTER TABLE pedidos ADD COLUMN IF NOT EXISTS recolectado_at timestamptz;
-- Retornos al almacén Boaz (logística inversa y cambio)
ALTER TABLE pedidos ADD COLUMN IF NOT EXISTS almacen_estado text;   -- por_recibir | en_almacen | devuelto
ALTER TABLE pedidos ADD COLUMN IF NOT EXISTS almacen_ingreso_at timestamptz;
ALTER TABLE pedidos ADD COLUMN IF NOT EXISTS almacen_devuelto_at timestamptz;
ALTER TABLE pedidos ADD COLUMN IF NOT EXISTS almacen_devuelto_a text;
ALTER TABLE pedidos ADD COLUMN IF NOT EXISTS almacen_nota text;
CREATE INDEX IF NOT EXISTS pedidos_tipo_op_idx     ON pedidos (tipo_operacion);
CREATE INDEX IF NOT EXISTS pedidos_recoleccion_idx ON pedidos (recoleccion_id);
CREATE INDEX IF NOT EXISTS pedidos_almacen_idx     ON pedidos (almacen_estado) WHERE almacen_estado IS NOT NULL;

-- 2) Tarifas por tipo, por cliente (se configuran en Clientes → Cómo se cobra)
ALTER TABLE empresas ADD COLUMN IF NOT EXISTS tarifa_recoleccion numeric;     -- S/ por cada recolección
ALTER TABLE empresas ADD COLUMN IF NOT EXISTS recargo_inversa_pct numeric;    -- % sobre la tarifa de entrega
ALTER TABLE empresas ADD COLUMN IF NOT EXISTS recargo_cambio_pct numeric;     -- % sobre la tarifa de entrega

-- 3) Correlativos propios por tipo
CREATE SEQUENCE IF NOT EXISTS codigo_recoleccion_seq;
CREATE SEQUENCE IF NOT EXISTS codigo_inversa_seq;
CREATE SEQUENCE IF NOT EXISTS codigo_cambio_seq;
GRANT USAGE, SELECT ON SEQUENCE codigo_recoleccion_seq, codigo_inversa_seq, codigo_cambio_seq TO authenticated;

CREATE OR REPLACE FUNCTION generar_codigo_operacion(p_tipo text DEFAULT 'entrega') RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  CASE coalesce(p_tipo,'entrega')
    WHEN 'recoleccion' THEN RETURN 'RC' || lpad(nextval('codigo_recoleccion_seq')::text, 10, '0');
    WHEN 'inversa'     THEN RETURN 'LI' || lpad(nextval('codigo_inversa_seq')::text, 10, '0');
    WHEN 'cambio'      THEN RETURN 'CB' || lpad(nextval('codigo_cambio_seq')::text, 10, '0');
    ELSE RETURN generar_codigo_boaz();
  END CASE;
END $$;
REVOKE ALL ON FUNCTION generar_codigo_operacion(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION generar_codigo_operacion(text) TO authenticated;

-- Seguridad extra: si un pedido que no es entrega llega con código BZ (o sin código), se le asigna el de su tipo
CREATE OR REPLACE FUNCTION pedidos_codigo_por_tipo() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF coalesce(NEW.tipo_operacion,'entrega') <> 'entrega' AND (NEW.omd IS NULL OR NEW.omd ~ '^BZ') THEN
    NEW.omd := generar_codigo_operacion(NEW.tipo_operacion);
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS pedidos_codigo_por_tipo ON pedidos;
CREATE TRIGGER pedidos_codigo_por_tipo BEFORE INSERT ON pedidos FOR EACH ROW EXECUTE FUNCTION pedidos_codigo_por_tipo();

-- 4) App del repartidor: también guarda los datos propios de cada tipo
CREATE OR REPLACE FUNCTION rep_pedido_actualizar(p_token text, p_ids uuid[], p_cambios jsonb, p_eventos jsonb DEFAULT '[]')
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
DECLARE s sesiones_app; r pedidos; n int; c jsonb := coalesce(p_cambios,'{}'::jsonb);
BEGIN
  s := _sesion(p_token, 'repartidor');
  IF c ? 'estado' AND (c->>'estado') NOT IN ('en_ruta','entregado','no_entregado') THEN
    RAISE EXCEPTION 'estado_no_permitido';
  END IF;
  IF c ? 'almacen_estado' AND (c->>'almacen_estado') IS DISTINCT FROM 'por_recibir' THEN
    RAISE EXCEPTION 'estado_no_permitido';
  END IF;
  r := jsonb_populate_record(NULL::pedidos, c);
  UPDATE pedidos p SET
    estado               = CASE WHEN c ? 'estado' THEN r.estado ELSE p.estado END,
    fecha_inicio_ruta    = CASE WHEN c ? 'fecha_inicio_ruta' THEN r.fecha_inicio_ruta ELSE p.fecha_inicio_ruta END,
    fecha_entrega        = CASE WHEN c ? 'fecha_entrega' THEN r.fecha_entrega ELSE p.fecha_entrega END,
    recibido_por         = CASE WHEN c ? 'recibido_por' THEN r.recibido_por ELSE p.recibido_por END,
    comentario_entrega   = CASE WHEN c ? 'comentario_entrega' THEN r.comentario_entrega ELSE p.comentario_entrega END,
    motivo_no_entrega    = CASE WHEN c ? 'motivo_no_entrega' THEN r.motivo_no_entrega ELSE p.motivo_no_entrega END,
    comentario_no_entrega= CASE WHEN c ? 'comentario_no_entrega' THEN r.comentario_no_entrega ELSE p.comentario_no_entrega END,
    liquidado_cod        = CASE WHEN c ? 'liquidado_cod' THEN r.liquidado_cod ELSE p.liquidado_cod END,
    datos_operacion      = CASE WHEN c ? 'datos_operacion' AND jsonb_typeof(c->'datos_operacion')='object'
                                THEN coalesce(p.datos_operacion,'{}'::jsonb) || (c->'datos_operacion') ELSE p.datos_operacion END,
    almacen_estado       = CASE WHEN c ? 'almacen_estado' THEN r.almacen_estado ELSE p.almacen_estado END,
    historial            = CASE WHEN jsonb_typeof(p_eventos) = 'array' AND jsonb_array_length(p_eventos) > 0
                                THEN coalesce(p.historial,'[]'::jsonb) || p_eventos ELSE p.historial END
  WHERE p.id = ANY(p_ids) AND p.repartidor_id = s.ref_id;
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n;
END $$;

-- Pedidos de entrega vinculados a una recolección (para que el repartidor los vea y escanee)
CREATE OR REPLACE FUNCTION rep_recoleccion_items(p_token text, p_recoleccion uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
DECLARE s sesiones_app; j jsonb;
BEGIN
  s := _sesion(p_token, 'repartidor');
  IF NOT EXISTS (SELECT 1 FROM pedidos WHERE id = p_recoleccion AND repartidor_id = s.ref_id) THEN RETURN '[]'::jsonb; END IF;
  SELECT coalesce(jsonb_agg(jsonb_build_object('id',id,'omd',omd,'cliente_referencia',cliente_referencia,'dest_distrito',dest_distrito,
         'peso_kg',peso_kg,'recolectado_at',recolectado_at) ORDER BY omd), '[]'::jsonb)
    INTO j FROM pedidos WHERE recoleccion_id = p_recoleccion;
  RETURN j;
END $$;

-- Al completar la recolección: marca como recolectados los pedidos que se recogieron y deja el evento en su historial
CREATE OR REPLACE FUNCTION rep_recoleccion_completar(p_token text, p_recoleccion uuid, p_ids uuid[], p_evento jsonb DEFAULT NULL)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
DECLARE s sesiones_app; n int; rc pedidos;
BEGIN
  s := _sesion(p_token, 'repartidor');
  SELECT * INTO rc FROM pedidos WHERE id = p_recoleccion AND repartidor_id = s.ref_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'recoleccion_no_encontrada'; END IF;
  UPDATE pedidos SET recolectado_at = coalesce(recolectado_at, now()),
         historial = coalesce(historial,'[]'::jsonb) || jsonb_build_array(coalesce(p_evento,
           jsonb_build_object('tipo','estado','detalle','Recolectado en el almacén del remitente ('||rc.omd||')','timestamp',now())))
   WHERE recoleccion_id = p_recoleccion AND id = ANY(p_ids) AND recolectado_at IS NULL;
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n;
END $$;

REVOKE ALL ON FUNCTION rep_pedido_actualizar(text,uuid[],jsonb,jsonb), rep_recoleccion_items(text,uuid), rep_recoleccion_completar(text,uuid,uuid[],jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION rep_pedido_actualizar(text,uuid[],jsonb,jsonb), rep_recoleccion_items(text,uuid), rep_recoleccion_completar(text,uuid,uuid[],jsonb) TO anon, authenticated;

-- 5) Tracking público: incluye el tipo de operación y la situación en almacén
CREATE OR REPLACE FUNCTION tracking_publico(p_omds text[]) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
DECLARE p pedidos; j jsonb;
BEGIN
  SELECT * INTO p FROM pedidos WHERE omd = ANY(p_omds) ORDER BY created_at DESC LIMIT 1;
  IF NOT FOUND THEN RETURN NULL; END IF;
  j := jsonb_build_object(
    'omd', p.omd, 'estado', p.estado, 'created_at', p.created_at, 'fecha_entrega', p.fecha_entrega,
    'fecha_programada', p.fecha_programada, 'peso_kg', p.peso_kg, 'motivo_no_entrega', p.motivo_no_entrega,
    'cobro_destino', p.cobro_destino, 'monto_cobrar', p.monto_cobrar, 'cliente_referencia', p.cliente_referencia,
    'tipo_operacion', p.tipo_operacion, 'recolectado_at', p.recolectado_at,
    'almacen_estado', p.almacen_estado, 'almacen_ingreso_at', p.almacen_ingreso_at, 'almacen_devuelto_at', p.almacen_devuelto_at,
    'dest_nombre', regexp_replace(trim(coalesce(p.dest_nombre,'')), '^(\S+)\s+(\S).*$', '\1 \2.'),
    'dest_direccion', regexp_replace(coalesce(p.dest_direccion,''), '[0-9]', '•', 'g'),
    'dest_referencia', regexp_replace(coalesce(p.dest_referencia,''), '[0-9]', '•', 'g'),
    'dest_distrito', p.dest_distrito,
    'historial', coalesce((SELECT jsonb_agg(e - 'lat' - 'lng') FROM jsonb_array_elements(coalesce(p.historial,'[]'::jsonb)) e), '[]'::jsonb)
  );
  RETURN j;
END $$;
REVOKE ALL ON FUNCTION tracking_publico(text[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION tracking_publico(text[]) TO anon, authenticated;

-- 6) Portal del cliente: puede crear los cuatro tipos (el código se asigna según el tipo)
CREATE OR REPLACE FUNCTION cli_crear_pedido(p_token text, p_datos jsonb) RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
DECLARE s sesiones_app; d pedidos; codigo text; tipo text;
BEGIN
  s := _sesion(p_token, 'cliente');
  d := jsonb_populate_record(NULL::pedidos, coalesce(p_datos,'{}'::jsonb));
  IF coalesce(trim(d.dest_nombre),'') = '' OR coalesce(trim(d.dest_direccion),'') = '' THEN
    RAISE EXCEPTION 'datos_incompletos';
  END IF;
  tipo := coalesce(nullif(p_datos->>'tipo_operacion',''), 'entrega');
  IF tipo NOT IN ('entrega','recoleccion','inversa','cambio') THEN tipo := 'entrega'; END IF;
  codigo := generar_codigo_operacion(tipo);
  INSERT INTO pedidos (omd, tipo_operacion, empresa_id, cliente_referencia, dest_nombre, dest_telefono, dest_direccion, dest_referencia,
                       dest_distrito, peso_kg, tipo_servicio, cobro_destino, monto_cobrar, dest_lat, dest_lng, estado, datos_operacion)
  VALUES (codigo, tipo, s.empresa_id, d.cliente_referencia, d.dest_nombre, d.dest_telefono, d.dest_direccion, d.dest_referencia,
          d.dest_distrito, d.peso_kg, d.tipo_servicio, coalesce(d.cobro_destino,false),
          CASE WHEN coalesce(d.cobro_destino,false) THEN d.monto_cobrar ELSE NULL END, d.dest_lat, d.dest_lng, 'sin_asignar',
          CASE WHEN jsonb_typeof(p_datos->'datos_operacion')='object' THEN p_datos->'datos_operacion' ELSE '{}'::jsonb END);
  RETURN codigo;
END $$;
REVOKE ALL ON FUNCTION cli_crear_pedido(text,jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION cli_crear_pedido(text,jsonb) TO anon, authenticated;

-- Verificación: todas las filas deben decir OK
SELECT 'pedidos.tipo_operacion' AS item, CASE WHEN EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='pedidos' AND column_name='tipo_operacion') THEN 'OK' ELSE 'FALTA' END AS estado
UNION ALL SELECT 'pedidos.almacen_estado', CASE WHEN EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='pedidos' AND column_name='almacen_estado') THEN 'OK' ELSE 'FALTA' END
UNION ALL SELECT 'empresas.tarifa_recoleccion', CASE WHEN EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='empresas' AND column_name='tarifa_recoleccion') THEN 'OK' ELSE 'FALTA' END
UNION ALL SELECT 'generar_codigo_operacion', CASE WHEN EXISTS (SELECT 1 FROM pg_proc WHERE proname='generar_codigo_operacion') THEN 'OK' ELSE 'FALTA' END
UNION ALL SELECT 'rep_recoleccion_completar', CASE WHEN EXISTS (SELECT 1 FROM pg_proc WHERE proname='rep_recoleccion_completar') THEN 'OK' ELSE 'FALTA' END;
