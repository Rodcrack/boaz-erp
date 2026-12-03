// Tarifario con vigencia: el nuevo precio rige desde su fecha y no cambia pedidos anteriores
import { describe, it, expect } from "vitest";
import { calcularTarifaPedido, tarifariosVigentes, getTarifaSameDay } from "../src/erp/base.jsx";

const emp = { id:"nd", modo_pedido:"tarifario" };
// Versión actual (rige desde 01/12/2026) y la anterior en el historial
const actual = [{ empresa_id:"nd", ambito:"urbano", tipo_servicio:null, tarifa_xs:15, tarifa_s:18, tarifa_m:21, extra_kg:1.5, activo:true, vigente_desde:"2026-12-01" }];
const hist = [{ empresa_id:"nd", ambito:"urbano", tipo_servicio:null, tarifa_xs:10, tarifa_s:13, tarifa_m:16, extra_kg:1, activo:true, vigente_desde:null, vigente_hasta:"2026-11-30", accion:"modificado" }];

describe("Versión del tarifario según la fecha del pedido", () => {
  it("desde el 01/12 se usa el tarifario nuevo", () => {
    expect(tarifariosVigentes(actual, "2026-12-01", hist)[0].tarifa_xs).toBe(15);
    expect(tarifariosVigentes(actual, "2027-01-15", hist)[0].tarifa_xs).toBe(15);
  });
  it("antes del 01/12 se usa la versión anterior", () => {
    expect(tarifariosVigentes(actual, "2026-11-30", hist)[0].tarifa_xs).toBe(10);
  });
  it("si el tarifario no existía antes, esa fecha no tiene tarifa propia (usa la estándar)", () => {
    expect(tarifariosVigentes(actual, "2026-11-30", [])).toHaveLength(0);
  });
  it("una tarifa sin fecha de vigencia rige desde siempre", () => {
    expect(tarifariosVigentes([{ ...actual[0], vigente_desde:null }], "2025-01-01", [])).toHaveLength(1);
  });
});

describe("Kilo adicional del nuevo tarifario (S/ 1.50, la fracción sube al kilo siguiente)", () => {
  const t = { tarifa_xs:15, tarifa_s:18, tarifa_m:21, extra_kg:1.5 };
  it("hasta 7 kg es la tarifa M", () => { expect(getTarifaSameDay("urbano", 7, t)).toBe(21); });
  it("7.2 kg cobra 1 kg adicional", () => { expect(getTarifaSameDay("urbano", 7.2, t)).toBe(22.5); });
  it("9 kg cobra 2 kg adicionales", () => { expect(getTarifaSameDay("urbano", 9, t)).toBe(24); });
});

import { setHistorialTarifasGlobal } from "../src/erp/base.jsx";
describe("Recalcular tarifa de un pedido N-DLigth", () => {
  it("un pedido del 25/11 conserva su precio; uno del 01/12 usa el nuevo", () => {
    setHistorialTarifasGlobal(hist);
    const viejo = calcularTarifaPedido({ empresa:emp, ambito:"urbano", tipoServicio:"same_day", pesoKg:1, fecha:"2026-11-25" }, actual, []);
    const nuevo = calcularTarifaPedido({ empresa:emp, ambito:"urbano", tipoServicio:"same_day", pesoKg:1, fecha:"2026-12-01" }, actual, []);
    expect(viejo.tarifa).toBe(10); expect(nuevo.tarifa).toBe(15);
    setHistorialTarifasGlobal([]);
  });
});

import { revisarTarifaPedido } from "../src/erp/base.jsx";
describe("Alertas de tarifa y ámbito", () => {
  const emp2 = { id:"nd", modo_pedido:"tarifario" };
  const semi = { ...actual[0], ambito:"semi_urbano", tarifa_xs:17, tarifa_s:20, tarifa_m:23 };
  it("pedido de Cercado de Lima cargado como Urbano con tarifa vieja: alerta de ámbito y de tarifa", () => {
    const p = { empresa_id:"nd", created_at:"2026-12-02T15:00:00Z", dest_distrito:"Cercado de Lima", ambito:"urbano", tarifa_s:10, peso_kg:1, tipo_servicio:"same_day" };
    const r = revisarTarifaPedido(p, [emp2], [actual[0], semi], []);
    expect(r.alertas).toEqual(expect.arrayContaining(["ambito","tarifa"]));
    expect(r.ambitoEsperado).toBe("semi_urbano"); expect(r.tarifaEsperada).toBe(17); expect(r.recalculable).toBe(true);
  });
  it("pedido correcto: sin alertas", () => {
    const p = { empresa_id:"nd", created_at:"2026-12-02T15:00:00Z", dest_distrito:"Miraflores", ambito:"urbano", tarifa_s:15, peso_kg:1, tipo_servicio:"same_day" };
    expect(revisarTarifaPedido(p, [emp2], [actual[0], semi], []).alertas).toEqual([]);
  });
  it("pedido anterior al control: no alerta de tarifa y no se recalcula", () => {
    const p = { empresa_id:"nd", created_at:"2026-11-20T15:00:00Z", dest_distrito:"Lima", ambito:"urbano", tarifa_s:10, peso_kg:1, tipo_servicio:"same_day" };
    const r = revisarTarifaPedido(p, [emp2], [actual[0], semi], []);
    expect(r.alertas).toEqual([]); expect(r.recalculable).toBe(false);
  });
  it("pedido facturado: no se recalcula", () => {
    const p = { empresa_id:"nd", factura_id:"f1", created_at:"2026-12-02T15:00:00Z", dest_distrito:"Lima", ambito:"urbano", tarifa_s:10, peso_kg:1 };
    expect(revisarTarifaPedido(p, [emp2], [actual[0], semi], []).recalculable).toBe(false);
  });
});

describe("La corrección nunca borra un precio puesto a mano", () => {
  it("recolección con tarifa manual y sin tarifa de recolección configurada: sin alerta y se conserva", () => {
    const p = { empresa_id:"nd", tipo_operacion:"recoleccion", created_at:"2026-12-02T15:00:00Z", dest_distrito:"Ate", ambito:"semi_urbano", tarifa_s:25 };
    const r = revisarTarifaPedido(p, [{ id:"nd", modo_pedido:"tarifario" }], [], []);
    expect(r.alertas).toEqual([]); expect(r.tarifaEsperada).toBe(25);
  });
});
