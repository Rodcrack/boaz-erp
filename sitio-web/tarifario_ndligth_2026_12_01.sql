-- ══════════════════════════════════════════════════════════════════════
-- Nuevo tarifario N-DLigth · rige desde el 01/12/2026 (soles sin IGV)
--                 XS (0-1kg)  S (1-3kg)  M (3-7kg)  Kg adicional sobre 7kg
--   Urbano          15.00       18.00      21.00        + 1.50
--   Semi Urbano     17.00       20.00      23.00        + 1.50
--   Periférico      20.00       23.00      27.00        + 1.50
-- Se aplica a «Aplica a ambos» (Same Day y Next Day) y también reemplaza las
-- tarifas propias de Same Day / Next Day que el cliente tuviera. No toca «Especial».
-- Requisito: haber ejecutado antes tarifario_vigencias_boaz.sql (guarda el historial).
-- ══════════════════════════════════════════════════════════════════════
DO $$
DECLARE
  v_emp uuid; v_n int; r record; v_filas int;
  v_desde date := DATE '2026-12-01';
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname='tarifarios_cliente_versionar') THEN
    RAISE EXCEPTION 'Primero ejecuta tarifario_vigencias_boaz.sql (si no, no queda registro del cambio)';
  END IF;
  SELECT count(*) INTO v_n FROM empresas WHERE nombre ILIKE '%dlig%';
  IF v_n <> 1 THEN RAISE EXCEPTION 'Se esperaba 1 cliente N-DLigth y se encontraron %', v_n; END IF;
  SELECT id INTO v_emp FROM empresas WHERE nombre ILIKE '%dlig%';

  FOR r IN SELECT * FROM (VALUES
      ('urbano',      15.00, 18.00, 21.00, 1.50),
      ('semi_urbano', 17.00, 20.00, 23.00, 1.50),
      ('periferico',  20.00, 23.00, 27.00, 1.50)) AS t(ambito, xs, s, m, extra)
  LOOP
    -- «Aplica a ambos» (sin tipo de servicio)
    UPDATE tarifarios_cliente SET tarifa_xs=r.xs, tarifa_s=r.s, tarifa_m=r.m, extra_kg=r.extra, activo=true,
           vigente_desde=v_desde, actualizado_por='Carlos Ayala (SQL)'
     WHERE empresa_id=v_emp AND ambito=r.ambito AND tipo_servicio IS NULL;
    GET DIAGNOSTICS v_filas = ROW_COUNT;
    IF v_filas = 0 THEN
      INSERT INTO tarifarios_cliente (empresa_id, ambito, tipo_servicio, tarifa_xs, tarifa_s, tarifa_m, extra_kg, activo, vigente_desde, actualizado_por)
      VALUES (v_emp, r.ambito, NULL, r.xs, r.s, r.m, r.extra, true, v_desde, 'Carlos Ayala (SQL)');
    END IF;
    -- Tarifas propias de Same Day / Next Day que ya existían: también pasan al nuevo tarifario
    UPDATE tarifarios_cliente SET tarifa_xs=r.xs, tarifa_s=r.s, tarifa_m=r.m, extra_kg=r.extra, activo=true,
           vigente_desde=v_desde, actualizado_por='Carlos Ayala (SQL)'
     WHERE empresa_id=v_emp AND ambito=r.ambito AND tipo_servicio IN ('same_day','next_day');
  END LOOP;
END $$;

-- Resultado: tarifario vigente de N-DLigth.
-- La columna modo_pedido debe decir «tarifario» (o estar vacía). Si dice «fijo» o «distrito»,
-- ese cliente se cobra con precio fijo o por distrito y este tarifario no se aplica.
SELECT e.nombre AS cliente, t.ambito, coalesce(t.tipo_servicio,'ambos') AS servicio,
       t.tarifa_xs, t.tarifa_s, t.tarifa_m, t.extra_kg, t.vigente_desde, t.actualizado_por, e.modo_pedido
FROM tarifarios_cliente t JOIN empresas e ON e.id = t.empresa_id
WHERE e.nombre ILIKE '%dlig%' ORDER BY t.ambito, t.tipo_servicio NULLS FIRST;
