-- ══════════════════════════════════════════════════════════════════════
-- Boaz ERP · Vigencias e historial de los tarifarios por cliente. Idempotente.
-- Cada cambio de tarifario guarda la versión anterior con su rango de fechas,
-- el usuario y la fecha/hora. Los pedidos se calculan con la versión vigente
-- en su fecha de registro, así un cambio nunca altera pedidos anteriores.
-- ══════════════════════════════════════════════════════════════════════

-- 1) Desde cuándo rige cada tarifa y quién la cambió por última vez
ALTER TABLE tarifarios_cliente ADD COLUMN IF NOT EXISTS vigente_desde date;          -- NULL = rige desde siempre
ALTER TABLE tarifarios_cliente ADD COLUMN IF NOT EXISTS actualizado_por text;
ALTER TABLE tarifarios_cliente ADD COLUMN IF NOT EXISTS actualizado_at timestamptz;

-- 2) Historial: una fila por cada versión reemplazada (o creación / eliminación)
CREATE TABLE IF NOT EXISTS tarifarios_cliente_historial (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tarifario_id uuid,
  empresa_id uuid NOT NULL,
  ambito text NOT NULL,
  tipo_servicio text,
  accion text NOT NULL,                 -- creado | modificado | eliminado
  -- valores de la versión que dejó de regir (o de la nueva, si accion = creado)
  tarifa_xs numeric, tarifa_s numeric, tarifa_m numeric, extra_kg numeric, activo boolean,
  vigente_desde date,                   -- desde cuándo regía esa versión (NULL = desde siempre)
  vigente_hasta date,                   -- último día en que rigió
  valores_nuevos jsonb,                 -- lo que la reemplazó (para mostrar el cambio)
  usuario_id uuid, usuario_email text, usuario_nombre text,
  cambiado_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS tar_cli_hist_emp_idx ON tarifarios_cliente_historial (empresa_id, ambito, tipo_servicio, vigente_hasta);
ALTER TABLE tarifarios_cliente_historial ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tar_cli_hist_staff_select ON tarifarios_cliente_historial;
CREATE POLICY tar_cli_hist_staff_select ON tarifarios_cliente_historial FOR SELECT TO authenticated USING (es_staff_boaz());
REVOKE ALL ON tarifarios_cliente_historial FROM anon;
GRANT SELECT ON tarifarios_cliente_historial TO authenticated;   -- solo lectura: lo escribe el trigger

-- 3) El trigger que versiona y registra cada cambio
CREATE OR REPLACE FUNCTION versionar_tarifario_cliente() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_email text; v_nombre text; v_uid uuid; hoy date := (now() AT TIME ZONE 'America/Lima')::date;
BEGIN
  BEGIN v_uid := auth.uid(); v_email := auth.jwt() ->> 'email'; EXCEPTION WHEN OTHERS THEN v_uid := NULL; v_email := NULL; END;
  SELECT nombre INTO v_nombre FROM usuarios WHERE id = v_uid;
  v_nombre := coalesce(v_nombre, CASE WHEN TG_OP='DELETE' THEN NULL ELSE NEW.actualizado_por END, 'Supabase (SQL)');

  IF TG_OP = 'INSERT' THEN
    NEW.vigente_desde := coalesce(NEW.vigente_desde, hoy);
    NEW.actualizado_por := v_nombre; NEW.actualizado_at := now();
    INSERT INTO tarifarios_cliente_historial (tarifario_id, empresa_id, ambito, tipo_servicio, accion, tarifa_xs, tarifa_s, tarifa_m, extra_kg, activo,
      vigente_desde, vigente_hasta, valores_nuevos, usuario_id, usuario_email, usuario_nombre)
    VALUES (NEW.id, NEW.empresa_id, NEW.ambito, NEW.tipo_servicio, 'creado', NEW.tarifa_xs, NEW.tarifa_s, NEW.tarifa_m, NEW.extra_kg, NEW.activo,
      NEW.vigente_desde, NULL, NULL, v_uid, v_email, v_nombre);
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    -- Solo se versiona si cambió algún precio o el estado activo
    IF (NEW.tarifa_xs, NEW.tarifa_s, NEW.tarifa_m, NEW.extra_kg, NEW.activo) IS NOT DISTINCT FROM (OLD.tarifa_xs, OLD.tarifa_s, OLD.tarifa_m, OLD.extra_kg, OLD.activo) THEN
      RETURN NEW;
    END IF;
    -- Si no se indicó fecha, el cambio rige desde hoy
    IF NEW.vigente_desde IS NOT DISTINCT FROM OLD.vigente_desde OR NEW.vigente_desde IS NULL THEN NEW.vigente_desde := hoy; END IF;
    NEW.actualizado_por := v_nombre; NEW.actualizado_at := now();
    INSERT INTO tarifarios_cliente_historial (tarifario_id, empresa_id, ambito, tipo_servicio, accion, tarifa_xs, tarifa_s, tarifa_m, extra_kg, activo,
      vigente_desde, vigente_hasta, valores_nuevos, usuario_id, usuario_email, usuario_nombre)
    VALUES (OLD.id, OLD.empresa_id, OLD.ambito, OLD.tipo_servicio, 'modificado', OLD.tarifa_xs, OLD.tarifa_s, OLD.tarifa_m, OLD.extra_kg, OLD.activo,
      OLD.vigente_desde, NEW.vigente_desde - 1,
      jsonb_build_object('tarifa_xs',NEW.tarifa_xs,'tarifa_s',NEW.tarifa_s,'tarifa_m',NEW.tarifa_m,'extra_kg',NEW.extra_kg,'activo',NEW.activo,'vigente_desde',NEW.vigente_desde),
      v_uid, v_email, v_nombre);
    RETURN NEW;
  END IF;

  -- DELETE: la versión eliminada queda en el historial hasta ayer
  INSERT INTO tarifarios_cliente_historial (tarifario_id, empresa_id, ambito, tipo_servicio, accion, tarifa_xs, tarifa_s, tarifa_m, extra_kg, activo,
    vigente_desde, vigente_hasta, valores_nuevos, usuario_id, usuario_email, usuario_nombre)
  VALUES (OLD.id, OLD.empresa_id, OLD.ambito, OLD.tipo_servicio, 'eliminado', OLD.tarifa_xs, OLD.tarifa_s, OLD.tarifa_m, OLD.extra_kg, OLD.activo,
    OLD.vigente_desde, hoy - 1, NULL, v_uid, v_email, v_nombre);
  RETURN OLD;
END $$;

DROP TRIGGER IF EXISTS tarifarios_cliente_versionar ON tarifarios_cliente;
CREATE TRIGGER tarifarios_cliente_versionar BEFORE INSERT OR UPDATE OR DELETE ON tarifarios_cliente
  FOR EACH ROW EXECUTE FUNCTION versionar_tarifario_cliente();

-- Verificación
SELECT 'tarifarios_cliente.vigente_desde' AS item, CASE WHEN EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='tarifarios_cliente' AND column_name='vigente_desde') THEN 'OK' ELSE 'FALTA' END AS estado
UNION ALL SELECT 'tarifarios_cliente_historial', CASE WHEN to_regclass('public.tarifarios_cliente_historial') IS NOT NULL THEN 'OK' ELSE 'FALTA' END
UNION ALL SELECT 'trigger de versiones', CASE WHEN EXISTS (SELECT 1 FROM pg_trigger WHERE tgname='tarifarios_cliente_versionar') THEN 'OK' ELSE 'FALTA' END;
