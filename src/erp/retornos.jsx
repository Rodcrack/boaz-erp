// Retornos: lo que se retira en logística inversa y cambios hasta que vuelve al cliente.
// Flujo: Por recibir (el repartidor ya lo retiró) → En almacén Boaz → Devuelto al cliente.
import { useState, useMemo } from "react";
import { B, BtnPri, BtnSec, Buscador, CARD, ESTADOS_ALMACEN, EstadoVacio, Etiqueta, EtiquetaTipo, Ico, Kpi, TD, TDS, Tabs, Th, diaLocal, fmt, inp, lbl, sb, tipoDe, usePaginacion } from "./base.jsx";

const diasEntre = (desde) => desde ? Math.max(0, Math.floor((Date.now() - new Date(desde).getTime()) / 86400000)) : null;

export function Retornos({ pedidos, empresas, onRefresh, toast }) {
  const [tab, setTab] = useState("por_recibir");
  const [busq, setBusq] = useState("");
  const [fEmp, setFEmp] = useState("");
  const [sel, setSel] = useState(() => new Set());
  const [devolver, setDevolver] = useState(null); // { fecha, a, nota }
  const [guardando, setGuardando] = useState(false);
  const nomEmp = useMemo(() => { const m = {}; (empresas||[]).forEach(e => m[e.id] = e.nombre); return m; }, [empresas]);

  // Todo lo que se retira: logística inversa y cambios
  const retornos = useMemo(() => pedidos.filter(p => (tipoDe(p)==="inversa" || tipoDe(p)==="cambio")), [pedidos]);
  const pendientesRetiro = retornos.filter(p => !p.almacen_estado && p.estado!=="entregado");
  const grupos = {
    por_recibir: retornos.filter(p => p.almacen_estado==="por_recibir" || (!p.almacen_estado && p.estado==="entregado")),
    en_almacen: retornos.filter(p => p.almacen_estado==="en_almacen"),
    devuelto: retornos.filter(p => p.almacen_estado==="devuelto"),
    pendiente: pendientesRetiro,
  };
  const q = busq.trim().toLowerCase();
  const filas = (grupos[tab]||[]).filter(p => (!fEmp || p.empresa_id===fEmp) && (!q || `${p.omd} ${p.cliente_referencia||""} ${p.dest_nombre||""} ${nomEmp[p.empresa_id]||""}`.toLowerCase().includes(q)));
  const pg = usePaginacion(filas, 25, "retornos");
  const selFilas = filas.filter(p => sel.has(p.id));
  const toggle = (id) => setSel(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const cambiarTab = (t) => { setTab(t); setSel(new Set()); };
  const masDe7 = grupos.en_almacen.filter(p => diasEntre(p.almacen_ingreso_at) > 7).length;

  // Con lector de código de barras: escribe/escanea el código y Enter lo marca
  const alEnter = (e) => {
    if (e.key!=="Enter") return;
    const cod = busq.trim().toUpperCase(); if (!cod) return;
    const p = filas.find(x => (x.omd||"").toUpperCase()===cod || (x.cliente_referencia||"").toUpperCase()===cod);
    if (p) { setSel(prev => new Set(prev).add(p.id)); setBusq(""); toast(`${p.omd} seleccionado ✓`); }
    else toast(`No hay un retorno «${cod}» en esta pestaña`, "error");
  };

  const recibir = async () => {
    const ids = selFilas.map(p=>p.id); if (!ids.length) return;
    setGuardando(true);
    const { error } = await sb.from("pedidos").update({ almacen_estado:"en_almacen", almacen_ingreso_at:new Date().toISOString() }).in("id", ids);
    setGuardando(false);
    if (error) { toast("Error: "+error.message,"error"); return; }
    toast(`${ids.length} retorno${ids.length===1?"":"s"} recibido${ids.length===1?"":"s"} en almacén ✓`); setSel(new Set()); onRefresh();
  };
  const confirmarDevolucion = async () => {
    const ids = selFilas.map(p=>p.id); if (!ids.length) return;
    if (!devolver.a.trim()) { toast("Indica quién recibió en el cliente","error"); return; }
    setGuardando(true);
    const { error } = await sb.from("pedidos").update({ almacen_estado:"devuelto", almacen_devuelto_at:new Date(devolver.fecha+"T12:00:00").toISOString(), almacen_devuelto_a:devolver.a.trim(), almacen_nota:devolver.nota.trim()||null }).in("id", ids);
    setGuardando(false);
    if (error) { toast("Error: "+error.message,"error"); return; }
    toast(`${ids.length} retorno${ids.length===1?"":"s"} devuelto${ids.length===1?"":"s"} al cliente ✓`); setSel(new Set()); setDevolver(null); onRefresh();
  };

  const [txtEstado, tonoEstado] = ESTADOS_ALMACEN[tab] || ["Pendiente de retiro","neutro"];
  return (
    <div>
      <div style={{ fontSize:13, color:B.textSec, marginBottom:14, maxWidth:760, lineHeight:1.5 }}>
        Aquí controlas lo que se retira en <b>logística inversa</b> y <b>cambios</b>: cuando el repartidor confirma el retiro queda «Por recibir»; al llegar al almacén lo recibes (puedes escanear el código) y, cuando lo entregas al cliente, lo marcas como devuelto.
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:14, marginBottom:16 }}>
        <Kpi icon="truck" label="Pendientes de retiro" valor={grupos.pendiente.length} sub="aún donde el consumidor"/>
        <Kpi icon="clock" label="Por recibir en almacén" valor={grupos.por_recibir.length} sub="ya retirados por el repartidor" color={B.orange}/>
        <Kpi icon="warehouse" label="En almacén Boaz" valor={grupos.en_almacen.length} sub={masDe7 ? `${masDe7} con más de 7 días` : "por devolver al cliente"} color={masDe7 ? B.red : B.blue}/>
        <Kpi icon="check" label="Devueltos al cliente" valor={grupos.devuelto.length} sub="ciclo cerrado" color={B.green}/>
      </div>
      <div style={{ display:"flex", gap:10, alignItems:"center", flexWrap:"wrap", marginBottom:12 }}>
        <Tabs valor={tab} onChange={cambiarTab} tabs={[{ id:"pendiente", l:"Pendientes de retiro", n:grupos.pendiente.length }, { id:"por_recibir", l:"Por recibir", n:grupos.por_recibir.length }, { id:"en_almacen", l:"En almacén", n:grupos.en_almacen.length }, { id:"devuelto", l:"Devueltos", n:grupos.devuelto.length }]}/>
        <div onKeyDown={alEnter}><Buscador value={busq} onChange={setBusq} placeholder="Escanea o escribe el código y pulsa Enter" width={290}/></div>
        <select style={{ ...inp, width:200 }} value={fEmp} onChange={e=>setFEmp(e.target.value)} aria-label="Filtrar por cliente"><option value="">Todos los clientes</option>{(empresas||[]).map(e=><option key={e.id} value={e.id}>{e.nombre}</option>)}</select>
      </div>

      {selFilas.length>0 && (tab==="por_recibir" || tab==="en_almacen") && (
        <div style={{ display:"flex", alignItems:"center", gap:10, flexWrap:"wrap", background:B.navyFijo, color:"#fff", borderRadius:12, padding:"10px 14px", marginBottom:12 }}>
          <b>{selFilas.length} seleccionado{selFilas.length===1?"":"s"}</b>
          <div style={{ marginLeft:"auto", display:"flex", gap:8 }}>
            {tab==="por_recibir" && <BtnPri onClick={recibir} disabled={guardando}><Ico n="warehouse" size={15}/> Recibir en almacén</BtnPri>}
            {tab==="en_almacen" && <BtnPri onClick={()=>setDevolver({ fecha:diaLocal(), a:"", nota:"" })}><Ico n="check" size={15}/> Devolver al cliente</BtnPri>}
            <BtnSec onClick={()=>setSel(new Set())}>Quitar selección</BtnSec>
          </div>
        </div>
      )}

      <div style={{ ...CARD, overflow:"hidden" }}>
        <div style={{ overflowX:"auto" }}>
          <table className="bz-tabla" style={{ width:"100%", borderCollapse:"collapse" }}>
            <thead><tr>
              {(tab==="por_recibir" || tab==="en_almacen") && <Th style={{ width:36 }}><input type="checkbox" aria-label="Seleccionar todos" checked={pg.visibles.length>0 && pg.visibles.every(p=>sel.has(p.id))} onChange={e=>setSel(prev => { const n = new Set(prev); pg.visibles.forEach(p => e.target.checked ? n.add(p.id) : n.delete(p.id)); return n; })}/></Th>}
              <Th>Código</Th><Th>Cliente</Th><Th>Quién devuelve</Th><Th>Producto</Th><Th>Estado del producto</Th>
              <Th>{tab==="devuelto" ? "Devuelto" : tab==="en_almacen" ? "Días en almacén" : tab==="por_recibir" ? "Retirado" : "Programado"}</Th>
            </tr></thead>
            <tbody>
              {pg.visibles.map(p => { const d = p.datos_operacion || {}; const dias = diasEntre(p.almacen_ingreso_at); return (
                <tr key={p.id} className={sel.has(p.id)?"bz-fila-sel":undefined}>
                  {(tab==="por_recibir" || tab==="en_almacen") && <td style={TD}><input type="checkbox" checked={sel.has(p.id)} onChange={()=>toggle(p.id)} aria-label={`Seleccionar ${p.omd}`}/></td>}
                  <td style={{ ...TD, whiteSpace:"nowrap" }}><b style={{ color:B.navy }}>{p.omd}</b><div style={{ marginTop:3 }}><EtiquetaTipo tipo={p.tipo_operacion} size={10}/></div></td>
                  <td style={TDS}>{nomEmp[p.empresa_id]||"—"}{p.cliente_referencia && <div style={{ fontSize:11.5, color:B.textMut }}>Orden {p.cliente_referencia}</div>}</td>
                  <td style={TD}>{p.dest_nombre||"—"}<div style={{ fontSize:11.5, color:B.textMut }}>{p.dest_distrito||""}</div></td>
                  <td style={TDS}>{d.producto_retiro||"—"}{d.motivo_devolucion && <div style={{ fontSize:11.5, color:B.textMut }}>{d.motivo_devolucion}</div>}</td>
                  <td style={TD}>{d.estado_producto ? <Etiqueta tono={/buen estado/i.test(d.estado_producto) ? "ok" : "warn"}>{d.estado_producto}</Etiqueta> : <span style={{ color:B.textMut }}>—</span>}</td>
                  <td style={{ ...TDS, whiteSpace:"nowrap" }}>
                    {tab==="devuelto" ? <>{fmt.fecha(p.almacen_devuelto_at)}<div style={{ fontSize:11.5, color:B.textMut }}>{p.almacen_devuelto_a||""}</div></>
                      : tab==="en_almacen" ? <span style={{ fontWeight:700, color: dias>7 ? B.red : B.textPri }}>{dias} día{dias===1?"":"s"}</span>
                      : tab==="por_recibir" ? fmt.fechaHora(p.fecha_entrega)
                      : fmt.fecha(p.fecha_programada || p.created_at)}
                  </td>
                </tr>); })}
              {filas.length===0 && <tr><td colSpan={7}><EstadoVacio icono="undo" titulo={retornos.length===0 ? "Aún no hay retornos" : "Nada en esta pestaña"}
                texto={retornos.length===0 ? "Crea un pedido de tipo «Logística inversa» o «Cambio» en Pedidos. Cuando el repartidor confirme el retiro aparecerá aquí." : "Cambia de pestaña o de filtro."}/></td></tr>}
            </tbody>
          </table>
        </div>
        {pg.pie}
      </div>
      <div style={{ fontSize:12, color:B.textMut, marginTop:8 }}>Estado mostrado: <Etiqueta tono={tonoEstado}>{txtEstado}</Etiqueta> · Los retornos con más de 7 días en almacén se marcan en rojo.</div>

      {devolver && (
        <div role="dialog" aria-modal="true" aria-label="Devolver al cliente" style={{ position:"fixed", inset:0, background:"#0008", zIndex:1200, display:"flex", alignItems:"center", justifyContent:"center", padding:12 }}>
          <div style={{ background:B.white, borderRadius:16, padding:24, width:440, maxWidth:"100%" }}>
            <div style={{ fontSize:16, fontWeight:800, color:B.navy, marginBottom:4 }}>Devolver al cliente</div>
            <div style={{ fontSize:12.5, color:B.textSec, marginBottom:14 }}>{selFilas.length} retorno{selFilas.length===1?"":"s"}: {selFilas.slice(0,4).map(p=>p.omd).join(", ")}{selFilas.length>4?"…":""}</div>
            <label style={lbl}>Fecha de devolución</label><input type="date" style={{ ...inp, marginBottom:12 }} value={devolver.fecha} onChange={e=>setDevolver(d=>({...d,fecha:e.target.value}))}/>
            <label style={lbl}>Recibió en el cliente (nombre y, si puedes, DNI)</label><input style={{ ...inp, marginBottom:12 }} value={devolver.a} onChange={e=>setDevolver(d=>({...d,a:e.target.value}))} placeholder="Ej. Naim Rojas · DNI 45678912"/>
            <label style={lbl}>Nota (opcional)</label><input style={{ ...inp, marginBottom:16 }} value={devolver.nota} onChange={e=>setDevolver(d=>({...d,nota:e.target.value}))} placeholder="Guía de remisión, observaciones…"/>
            <div style={{ display:"flex", justifyContent:"flex-end", gap:10 }}><BtnSec onClick={()=>setDevolver(null)}>Cancelar</BtnSec><BtnPri onClick={confirmarDevolucion} disabled={guardando}>{guardando ? "Guardando…" : "Confirmar devolución"}</BtnPri></div>
          </div>
        </div>
      )}
    </div>
  );
}
