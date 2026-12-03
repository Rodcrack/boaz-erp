-- ══════════════════════════════════════════════════════════════════════
-- Boaz ERP · Portal del cliente: su tarifario vigente (para la liquidación que descarga).
-- Devuelve el tarifario Same Day del cliente vigente en una fecha; si el cliente no tiene
-- tarifario propio en un ámbito, usa el estándar. Requiere tarifario_vigencias_boaz.sql.
-- Idempotente.
-- ══════════════════════════════════════════════════════════════════════
CREATE OR REPLACE FUNCTION cli_tarifario_vigente(p_token text, p_fecha date DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
DECLARE s sesiones_app; f date := coalesce(p_fecha, (now() AT TIME ZONE 'America/Lima')::date);
        v_modo text; amb text; xs numeric; ts numeric; tm numeric; ex numeric; hay boolean; filas jsonb := '[]'::jsonb; propio boolean := false;
BEGIN
  s := _sesion(p_token, 'cliente');
  SELECT coalesce(nullif(modo_pedido,''),'tarifario') INTO v_modo FROM empresas WHERE id = s.empresa_id;
  FOREACH amb IN ARRAY ARRAY['urbano','semi_urbano','periferico'] LOOP
    -- 1) Tarifa del cliente vigente en la fecha (Same Day propio, si no «aplica a ambos»)
    SELECT t.tarifa_xs, t.tarifa_s, t.tarifa_m, t.extra_kg INTO xs, ts, tm, ex FROM tarifarios_cliente t
     WHERE t.empresa_id = s.empresa_id AND t.ambito = amb AND t.activo
       AND (t.tipo_servicio = 'same_day' OR t.tipo_servicio IS NULL)
       AND (t.vigente_desde IS NULL OR t.vigente_desde <= f)
     ORDER BY (t.tipo_servicio IS NULL), t.vigente_desde DESC NULLS LAST LIMIT 1;
    hay := FOUND;
    -- 2) Si cambió después de esa fecha, la versión anterior del historial
    IF NOT hay THEN
      SELECT h.tarifa_xs, h.tarifa_s, h.tarifa_m, h.extra_kg INTO xs, ts, tm, ex FROM tarifarios_cliente_historial h
       WHERE h.empresa_id = s.empresa_id AND h.ambito = amb AND h.accion IN ('modificado','eliminado') AND coalesce(h.activo,true)
         AND (h.tipo_servicio = 'same_day' OR h.tipo_servicio IS NULL)
         AND (h.vigente_desde IS NULL OR h.vigente_desde <= f) AND h.vigente_hasta >= f
       ORDER BY (h.tipo_servicio IS NULL), h.vigente_hasta LIMIT 1;
      hay := FOUND;
    END IF;
    IF hay THEN propio := true;
    ELSE
      -- 3) Estándar
      SELECT e.tarifa_xs, e.tarifa_s, e.tarifa_m, e.extra_kg INTO xs, ts, tm, ex FROM tarifario_estandar e
       WHERE e.ambito = amb AND e.activo AND (e.tipo_servicio = 'same_day' OR e.tipo_servicio IS NULL)
       ORDER BY (e.tipo_servicio IS NULL) LIMIT 1;
      hay := FOUND;
    END IF;
    IF hay THEN
      filas := filas || jsonb_build_array(jsonb_build_object('ambito',amb,'tarifa_xs',xs,'tarifa_s',ts,'tarifa_m',tm,'extra_kg',coalesce(ex,1)));
    END IF;
  END LOOP;
  RETURN jsonb_build_object('modo', v_modo, 'propio', propio, 'fecha', f, 'filas', filas);
END $$;
REVOKE ALL ON FUNCTION cli_tarifario_vigente(text, date) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION cli_tarifario_vigente(text, date) TO anon, authenticated;

SELECT 'cli_tarifario_vigente' AS item, CASE WHEN EXISTS (SELECT 1 FROM pg_proc WHERE proname='cli_tarifario_vigente') THEN 'OK' ELSE 'FALTA' END AS estado;
