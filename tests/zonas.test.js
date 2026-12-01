// Cambio de zonas desde el 30/11/2026: Lima y Rímac pasan de Urbano a Semi Urbano, sin tocar pedidos anteriores
import { describe, it, expect } from "vitest";
import { ambitoDeDistrito, calcularTarifaPedido, ZONAS_LIMA, ZONAS_VIGENCIA } from "../src/erp/base.jsx";

describe("Ámbito por distrito con fecha de vigencia", () => {
  it("desde la vigencia, Lima y Rímac son Semi Urbano", () => {
    expect(ZONAS_VIGENCIA).toBe("2026-11-30");
    expect(ambitoDeDistrito("Lima", "2026-11-30")).toBe("semi_urbano");
    expect(ambitoDeDistrito("rimac", "2026-12-15")).toBe("semi_urbano");
    expect(ZONAS_LIMA.urbano).not.toContain("Lima");
  });
  it("antes de la vigencia, siguen siendo Urbano (los montos pasados no cambian)", () => {
    expect(ambitoDeDistrito("Lima", "2026-11-29")).toBe("urbano");
    expect(ambitoDeDistrito("Rímac", "2026-10-01T15:00:00Z")).toBe("urbano");
  });
  it("los demás distritos no cambian", () => {
    expect(ambitoDeDistrito("Miraflores", "2026-12-01")).toBe("urbano");
    expect(ambitoDeDistrito("Miraflores", "2026-01-01")).toBe("urbano");
    expect(ambitoDeDistrito("Comas", "2026-12-01")).toBe("periferico");
  });
  it("un pedido de Lima anterior recalcula con tarifa urbana; uno nuevo con semi urbana", () => {
    const antes = calcularTarifaPedido({ distrito:"Lima", pesoKg:1, tipoServicio:"same_day", fecha:"2026-11-20" });
    const desde = calcularTarifaPedido({ distrito:"Lima", pesoKg:1, tipoServicio:"same_day", fecha:"2026-11-30" });
    expect(antes.ambito).toBe("urbano"); expect(desde.ambito).toBe("semi_urbano");
    expect(desde.tarifa).toBeGreaterThan(antes.tarifa);
  });
  it("si el pedido ya tiene ámbito guardado, se respeta", () => {
    expect(calcularTarifaPedido({ ambito:"urbano", distrito:"Lima", pesoKg:1, fecha:"2026-12-01" }).ambito).toBe("urbano");
  });
});

import { mapearFilaAdmin } from "../src/erp/pedidos.jsx";
describe("Carga masiva: el distrito decide el ámbito", () => {
  it("corrige un Excel que dice urbano para Lima", () => {
    const f = mapearFilaAdmin({ "Destinatario":"Ana", "Distrito":"Lima", "Ambito (urbano-semi_urbano-periferico)":"urbano" });
    expect(f.ambito).toBe("semi_urbano"); expect(f._ambito_corregido).toBe("urbano");
  });
  it("respeta el Excel si el distrito no está en la lista", () => {
    expect(mapearFilaAdmin({ "Distrito":"Huaral", "Ambito":"periferico" }).ambito).toBe("periferico");
  });
});

import { normDist, setTarifasDistritoGlobal } from "../src/erp/base.jsx";
describe("Cercado de Lima es el mismo distrito que Lima", () => {
  it("se normaliza al nombre oficial", () => {
    expect(normDist("Cercado de Lima")).toBe("lima");
    expect(normDist("LIMA CERCADO")).toBe("lima");
    expect(normDist("Cercado")).toBe("lima");
    expect(normDist("Lince")).toBe("lince");
  });
  it("toma el ámbito de Lima según la fecha", () => {
    expect(ambitoDeDistrito("Cercado de Lima", "2026-12-01")).toBe("semi_urbano");
    expect(ambitoDeDistrito("Cercado de Lima", "2026-11-15")).toBe("urbano");
  });
  it("usa la tarifa por distrito cargada como «Lima»", () => {
    setTarifasDistritoGlobal([{ empresa_id:"e9", distrito:"Lima", tarifa:9, activo:true }]);
    const r = calcularTarifaPedido({ empresa:{ id:"e9", modo_pedido:"distrito" }, distrito:"Cercado de Lima", pesoKg:1 });
    expect(r.tarifa).toBe(9);
    setTarifasDistritoGlobal([]);
  });
  it("la carga masiva lo pasa a Semi Urbano", () => {
    expect(mapearFilaAdmin({ "Distrito":"Cercado de Lima", "Ambito":"urbano" }).ambito).toBe("semi_urbano");
  });
});
