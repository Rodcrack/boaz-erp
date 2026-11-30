// Pruebas de los tipos de operación (entrega, recolección, logística inversa, cambio)
import { describe, it, expect } from "vitest";
import { normalizarTipoOperacion, etiquetaEstado, calcularTarifaPedido, TIPOS_OPERACION } from "../src/erp/base.jsx";

describe("Lectura del tipo desde Excel", () => {
  it("reconoce códigos, prefijos y nombres", () => {
    expect(normalizarTipoOperacion("ENT")).toBe("entrega");
    expect(normalizarTipoOperacion("")).toBe("entrega");
    expect(normalizarTipoOperacion("Recolección")).toBe("recoleccion");
    expect(normalizarTipoOperacion("rc")).toBe("recoleccion");
    expect(normalizarTipoOperacion("Logística inversa")).toBe("inversa");
    expect(normalizarTipoOperacion("Devolución")).toBe("inversa");
    expect(normalizarTipoOperacion("LI")).toBe("inversa");
    expect(normalizarTipoOperacion("CAM")).toBe("cambio");
  });
  it("rechaza lo que no reconoce", () => { expect(normalizarTipoOperacion("mudanza")).toBeNull(); });
  it("cada tipo tiene código y prefijo únicos", () => {
    const cods = Object.values(TIPOS_OPERACION).map(t=>t.cod), pref = Object.values(TIPOS_OPERACION).map(t=>t.prefijo);
    expect(new Set(cods).size).toBe(4); expect(new Set(pref).size).toBe(4);
  });
});

describe("Nombre del estado según el tipo", () => {
  it("un retiro completado se llama «Retirado»", () => {
    expect(etiquetaEstado("entregado","inversa")).toBe("Retirado");
    expect(etiquetaEstado("no_entregado","recoleccion")).toBe("No recolectado");
    expect(etiquetaEstado("entregado","cambio")).toBe("Cambio realizado");
    expect(etiquetaEstado("entregado")).toBe("Entregado");
    expect(etiquetaEstado("en_ruta","inversa")).toBe("En ruta");
  });
});

describe("Tarifa según el tipo", () => {
  const emp = { id:"e1", modo_pedido:"fijo", precio_fijo_pedido:10, tarifa_recoleccion:25, recargo_inversa_pct:20, recargo_cambio_pct:50 };
  it("recolección usa su precio por visita", () => {
    expect(calcularTarifaPedido({ empresa:emp, tipoOperacion:"recoleccion", pesoKg:30 }).tarifa).toBe(25);
  });
  it("recolección sin tarifa avisa y queda en 0", () => {
    const r = calcularTarifaPedido({ empresa:{ ...emp, tarifa_recoleccion:null }, tipoOperacion:"recoleccion" });
    expect(r.tarifa).toBe(0); expect(r.aviso).toMatch(/tarifa de recolección/);
  });
  it("logística inversa y cambio suman su recargo a la tarifa de entrega", () => {
    expect(calcularTarifaPedido({ empresa:emp, tipoOperacion:"inversa" }).tarifa).toBe(12);
    expect(calcularTarifaPedido({ empresa:emp, tipoOperacion:"cambio" }).tarifa).toBe(15);
  });
  it("la entrega no cambia", () => {
    expect(calcularTarifaPedido({ empresa:emp, tipoOperacion:"entrega" }).tarifa).toBe(10);
    expect(calcularTarifaPedido({ empresa:emp }).tarifa).toBe(10);
  });
});
