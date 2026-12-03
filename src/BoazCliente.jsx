// ══════════════════════════════════════════════════════════════
// BOAZ CLIENTE — Portal de visibilidad para clientes (empresas)
// Login por contacto, ve todos los pedidos históricos de su
// empresa, con estado, historial de evidencias y comunicación.
// Solo lectura.
// ══════════════════════════════════════════════════════════════
import { useState, useEffect, useCallback } from "react";
import { createClient } from "@supabase/supabase-js";
// Librerías de Excel: se descargan solo cuando se importa o exporta un archivo
let _xlsx = null;
const asegurarXLSX = async () => { if (!_xlsx) { const m = await import("xlsx"); _xlsx = m.utils ? m : m.default; } return _xlsx; };
const XLSX = new Proxy({}, { get: (_, k) => { if (!_xlsx) throw new Error("XLSX no cargado"); return _xlsx[k]; } });
const cargarExcelJSMod = async () => (await import("exceljs")).default;

const SUPABASE_URL  = "https://jeftkwjdqzkpswvaqspi.supabase.co";
const SUPABASE_ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImplZnRrd2pkcXprcHN3dmFxc3BpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ4MzI0OTEsImV4cCI6MjEwMDQwODQ5MX0.Ta8Ei_wCm8ZEzD3IM-S60R0rJvI_d5BTvix_Z3W4EmY";
const sb = createClient(SUPABASE_URL, SUPABASE_ANON);

// Íconos de línea (mismo juego que el ERP)
const ICONOS = {
  alert:'<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  banknote:'<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>',
  bike:'<circle cx="18.5" cy="17.5" r="3.5"/><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="15" cy="5" r="1"/><path d="M12 17.5V14l-3-3 4-3 2 3h2"/>',
  building:'<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01M12 6h.01M16 6h.01M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01"/>',
  camera:'<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
  chart:'<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9M13 17V5M8 17v-3"/>',
  check:'<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  clock:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  download:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
  eye:'<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>',
  filetext:'<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
  home:'<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  message:'<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  package:'<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/><path d="M12 22V12"/><path d="m3.3 7 8.7 5 8.7-5"/>',
  phone:'<path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384"/>',
  pin:'<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
  printer:'<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/>',
  refresh:'<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  search:'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  tag:'<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><path d="M7.5 7.5h.01"/>',
  trend:'<path d="M22 7 13.5 15.5 8.5 10.5 2 17"/><path d="M16 7h6v6"/>',
  upload:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>',
  xcircle:'<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>',
};
function Ico({ n, size=18, color="currentColor", sw=1.8, style }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw}
    strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink:0, display:"block", ...style }}
    dangerouslySetInnerHTML={{ __html: ICONOS[n] || "" }}/>;
}

// Sesión segura: token obtenido al iniciar sesión, enviado en cada llamada.
let _tokenCli = null;
const setTokenCli = (t) => { _tokenCli = t; };
const rpcCli = async (nombre, args = {}) => {
  const res = await sb.rpc(nombre, { p_token: _tokenCli, ...args });
  if (res.error && /sesion_invalida/.test(res.error.message || "")) window.dispatchEvent(new Event("boaz-sesion-expirada"));
  return res;
};

// ── PALETA ────────────────────────────────────────────────────
const C = {
  navy:"#0D1E3D", navyMd:"#152848", navyLt:"#1E3A5F",
  gold:"#E87722", goldDk:"#C4650A",
  white:"#FFFFFF", bg:"#F0F4F8", border:"#E2E8F0",
  green:"#10B981", red:"#EF4444", orange:"#F97316",
  textPri:"#0D1E3D", textSec:"#4A6080", textMut:"#8FA3BA",
};

const ESTADOS = {
  sin_asignar: { label:"Sin asignar", color:"#3B82F6", bg:"#EFF6FF" },
  asignado:    { label:"Asignado",    color:"#D97706", bg:"#FFFBEB" },
  en_ruta:     { label:"En ruta",     color:"#7C3AED", bg:"#F5F3FF" },
  entregado:   { label:"Entregado",   color:"#059669", bg:"#ECFDF5" },
  no_entregado:{ label:"No entregado",color:"#DC2626", bg:"#FEF2F2" },
};

const ICONOS_HIST = {
  llamada:"phone", whatsapp:"message", estado:"refresh",
  foto_entrega:"camera", foto_no_entrega:"camera",
};

const fmt = {
  fecha: (d) => {
    if (!d) return "—";
    const str = typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d) ? d+"T00:00:00" : d;
    return new Date(str).toLocaleDateString("es-PE",{day:"numeric",month:"short",year:"numeric"});
  },
  hora:  (d) => d ? new Date(d).toLocaleTimeString("es-PE",{hour:"2-digit",minute:"2-digit"}) : "",
  fechaHora: (d) => d ? new Date(d).toLocaleString("es-PE",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}) : "",
};

// ── GEOCODIFICACIÓN GRATUITA (OpenStreetMap / Nominatim) ───────
// Límite de uso: máx. 1 solicitud por segundo.
async function geocodificarDireccion(direccion, distrito) {
  try {
    const query = encodeURIComponent(`${direccion}, ${distrito||""}, Lima, Perú`);
    const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=pe&q=${query}`);
    const data = await res.json();
    if (data && data[0]) {
      return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
    }
  } catch (e) { /* si falla, el pedido se crea igual, sin coordenadas */ }
  return null;
}
const esperar = (ms) => new Promise(r => setTimeout(r, ms));

// Fecha del evento más reciente del pedido: último item del historial si existe,
// si no, la fecha específica según el estado actual, y como último recurso el registro.
function obtenerFechaUltimoEstado(p) {
  if (p.historial && p.historial.length) {
    const fechas = p.historial.map(h=>new Date(h.timestamp)).filter(d=>!isNaN(d));
    if (fechas.length) return new Date(Math.max(...fechas));
  }
  if (p.estado==="entregado" && p.fecha_entrega) return new Date(p.fecha_entrega);
  if (p.estado==="en_ruta" && p.fecha_en_ruta) return new Date(p.fecha_en_ruta);
  if (p.estado==="asignado" && p.fecha_asignacion) return new Date(p.fecha_asignacion);
  return new Date(p.created_at);
}

// ── HELPERS: CARGA MASIVA (CSV / EXCEL) ────────────────────────
const COLUMNAS_PLANTILLA = [
  "Numero de Orden", "Destinatario", "Telefono", "Direccion", "Referencia",
  "Distrito", "Peso (kg)", "Tipo de Servicio", "Cobro en Destino (SI/NO)", "Monto a Cobrar",
];

function normalizarTexto(s) {
  return (s||"").toString().trim().toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g,"");
}

// Mapea encabezados flexibles del archivo del cliente a nuestros campos internos
function mapearFila(fila) {
  const out = {};
  for (const key of Object.keys(fila)) {
    const k = normalizarTexto(key);
    const v = fila[key];
    if (k.includes("orden") || k.includes("referencia cliente") || k.includes("guia")) out.cliente_referencia = (v||"").toString().trim();
    else if (k.includes("destinatario") || k === "nombre") out.dest_nombre = (v||"").toString().trim();
    else if (k.includes("telefono")) out.dest_telefono = (v||"").toString().trim();
    else if (k.includes("direccion")) out.dest_direccion = (v||"").toString().trim();
    else if (k.includes("referencia")) out.dest_referencia = (v||"").toString().trim();
    else if (k.includes("distrito")) out.dest_distrito = (v||"").toString().trim();
    else if (k.includes("peso")) out.peso_kg = parseFloat(v) || null;
    else if (k.includes("servicio")) {
      const t = normalizarTexto(v);
      out.tipo_servicio = t.includes("next") ? "next_day" : t.includes("same") ? "same_day" : t.includes("espec") ? "especial" : "";
    }
    else if (k.includes("cobro")) {
      const t = normalizarTexto(v);
      out.cobro_destino = t==="si" || t==="sí" || t==="true" || t==="1" || t==="x";
    }
    else if (k.includes("monto")) out.monto_cobrar = parseFloat(v) || null;
  }
  return out;
}

const REGEX_ALFANUM = /^[a-zA-Z0-9-]+$/;

function validarFila(fila) {
  const errores = [];
  if (!fila.dest_nombre) errores.push("falta destinatario");
  if (!fila.dest_direccion) errores.push("falta dirección");
  if (!fila.dest_distrito) errores.push("falta distrito");
  if (fila.cliente_referencia) {
    if (fila.cliente_referencia.length > 15) errores.push("N° de orden supera 15 caracteres");
    if (!REGEX_ALFANUM.test(fila.cliente_referencia)) errores.push("N° de orden debe ser alfanumérico");
  }
  return errores;
}

async function parseArchivo(file) {
  await asegurarXLSX();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type:"array" });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const json = XLSX.utils.sheet_to_json(sheet, { defval:"" });
        resolve(json);
      } catch (err) { reject(err); }
    };
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
}

async function descargarPlantilla() {
  await asegurarXLSX();
  const ejemplo = ["PED-00123","Marco Salinas","987654321","Calle Las Flores 890","Frente al parque","Miraflores","1.2","Same Day","NO",""];
  const ws = XLSX.utils.aoa_to_sheet([COLUMNAS_PLANTILLA, ejemplo]);
  ws["!cols"] = COLUMNAS_PLANTILLA.map(()=>({ wch:20 }));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Plantilla");
  XLSX.writeFile(wb, "plantilla_pedidos_boaz.xlsx");
}

// ── PANTALLA LOGIN ─────────────────────────────────────────────
function Login({ onLogin }) {
  const [usuario, setUsuario] = useState("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  const entrar = async () => {
    if (!usuario.trim() || !pin.trim()) { setError("Ingresa tu usuario y PIN"); return; }
    setCargando(true);
    setError("");
    const { data, error: err } = await sb.rpc("verificar_login_cliente", {
      p_usuario: usuario.trim(), p_pin: pin.trim(),
    });
    if (err || !data || data.length===0) { setError("Usuario o PIN incorrecto"); setCargando(false); return; }
    const contacto = data[0];
    setTokenCli(contacto.token);

    const { data: empresa } = await rpcCli("cli_empresa");

    setCargando(false);
    onLogin({ ...contacto, empresa });
  };

  return (
    <div style={{ minHeight:"100vh", background:C.navy,
      display:"flex", flexDirection:"column", alignItems:"center",
      justifyContent:"center", padding:24, fontFamily:"'Segoe UI',sans-serif" }}>

      <div style={{ marginBottom:40, textAlign:"center" }}>
        <div style={{ fontSize:48, fontWeight:900, letterSpacing:"3px", marginBottom:4 }}>
          <span style={{ color:"#E8EAF0" }}>BOA</span>
          <span style={{ color:C.gold }}>Z</span>
        </div>
        <div style={{ fontSize:13, color:C.textMut, fontStyle:"italic" }}>
          Con Boaz, tu negocio no para.
        </div>
        <div style={{ marginTop:12, fontSize:12, color:"#1E3A5F",
          background:"#152848", padding:"4px 14px", borderRadius:20, display:"inline-block" }}>
          Portal Cliente
        </div>
      </div>

      <div style={{ background:C.navyMd, borderRadius:20, padding:28,
        width:"100%", maxWidth:340, border:"1px solid #1E3560",
        boxShadow:"0 20px 60px #00000060" }}>
        <div style={{ fontSize:15, fontWeight:700, color:"#E8EAF0",
          marginBottom:20, textAlign:"center" }}>Iniciar sesión</div>

        <div style={{ marginBottom:14 }}>
          <label style={{ fontSize:11, color:C.textMut, textTransform:"uppercase",
            letterSpacing:"0.7px", marginBottom:6, display:"block" }}>Usuario</label>
          <input type="text" placeholder="Tu usuario" autoCapitalize="none" autoCorrect="off"
            value={usuario} onChange={e=>setUsuario(e.target.value)}
            style={{ width:"100%", background:"#0D1E3D", border:"1px solid #1E3560",
              color:"#E8EAF0", borderRadius:10, padding:"12px 14px",
              fontSize:14, outline:"none", boxSizing:"border-box" }}/>
        </div>

        <div style={{ marginBottom:20 }}>
          <label style={{ fontSize:11, color:C.textMut, textTransform:"uppercase",
            letterSpacing:"0.7px", marginBottom:6, display:"block" }}>PIN de acceso</label>
          <input type="password" maxLength={6} placeholder="••••"
            value={pin} onChange={e=>setPin(e.target.value)}
            onKeyDown={e=>e.key==="Enter"&&entrar()}
            style={{ width:"100%", background:"#0D1E3D", border:"1px solid #1E3560",
              color:"#E8EAF0", borderRadius:10, padding:"12px 14px",
              fontSize:20, outline:"none", textAlign:"center",
              letterSpacing:"8px", boxSizing:"border-box" }}/>
        </div>

        {error && (
          <div style={{ background:"#2D0707", border:"1px solid #EF444444",
            borderRadius:8, padding:"10px 14px", color:"#FCA5A5",
            fontSize:12, marginBottom:14, textAlign:"center" }}>{error}</div>
        )}

        <button onClick={entrar} disabled={cargando}
          style={{ width:"100%", background:"#D46A08",
            border:"none", color:"#fff", padding:14, borderRadius:12,
            fontSize:15, fontWeight:800, cursor: cargando?"default":"pointer", letterSpacing:"0.5px" }}>
          {cargando ? "Ingresando..." : "Entrar →"}
        </button>

        <div style={{ textAlign:"center", marginTop:16, fontSize:11, color:"#2A3F60" }}>
          ¿Problemas de acceso? Llama a Boaz: +51 960 622 471
        </div>
      </div>
    </div>
  );
}

// ── LISTA DE PEDIDOS: DASHBOARD DE CONSULTA ────────────────────
const TIPOS_SERVICIO = {
  same_day: { label:"Same Day", color:"#7C3AED", bg:"#F5F3FF" },
  next_day: { label:"Next Day", color:"#0369A1", bg:"#EFF6FF" },
  especial: { label:"Especial", color:"#B45309", bg:"#FEF3E2" },
};

// ── HELPERS: REPORTES E INDICADORES ────────────────────────────
function rangoPeriodo(periodo, fechaInicio, fechaFin) {
  const hoy = new Date(); hoy.setHours(0,0,0,0);
  if (periodo==="hoy") {
    const fin = new Date(); return [hoy, fin];
  }
  if (periodo==="semana") {
    const dia = hoy.getDay();
    const diff = hoy.getDate() - dia + (dia===0 ? -6 : 1);
    const inicio = new Date(hoy); inicio.setDate(diff);
    return [inicio, new Date()];
  }
  if (periodo==="mes") {
    const inicio = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
    return [inicio, new Date()];
  }
  const inicio = fechaInicio ? new Date(fechaInicio+"T00:00:00") : hoy;
  const fin = fechaFin ? new Date(fechaFin+"T23:59:59") : new Date();
  return [inicio, fin];
}

function DonutChart({ segments, size=150 }) {
  const total = segments.reduce((a,s)=>a+s.value,0);
  const r = size/2 - 16, c = size/2, circunferencia = 2*Math.PI*r;
  let acc = 0;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={c} cy={c} r={r} fill="none" stroke="#F1F5F9" strokeWidth={18}/>
      {total>0 && segments.filter(s=>s.value>0).map((s,i)=>{
        const frac = s.value/total;
        const dash = frac*circunferencia;
        const offset = -acc*circunferencia;
        acc += frac;
        return (
          <circle key={i} cx={c} cy={c} r={r} fill="none" stroke={s.color} strokeWidth={18}
            strokeDasharray={`${dash} ${circunferencia-dash}`} strokeDashoffset={offset}
            transform={`rotate(-90 ${c} ${c})`}/>
        );
      })}
      <text x={c} y={c-4} textAnchor="middle" fontSize="22" fontWeight="900" fill={C.navy}>{total}</text>
      <text x={c} y={c+16} textAnchor="middle" fontSize="10" fill={C.textMut}>pedidos</text>
    </svg>
  );
}

function KPICard({ icon, label, value, sub, color }) {
  return (
    <div style={{ background:C.white, borderRadius:14, padding:18, border:`1px solid ${C.border}`,
      boxShadow:"0 2px 8px #0D1E3D0A", borderTop:`3px solid ${color}` }}>
      <div style={{ fontSize:22, marginBottom:6 }}><Ico n={icon} size={22} color={color}/></div>
      <div style={{ fontSize:26, fontWeight:900, color:C.navy }}>{value}</div>
      <div style={{ fontSize:11, color:C.textMut, textTransform:"uppercase", fontWeight:700, marginTop:2 }}>{label}</div>
      {sub && <div style={{ fontSize:11, color:color, fontWeight:700, marginTop:6 }}>{sub}</div>}
    </div>
  );
}

function BarraHorizontal({ label, valor, max, color }) {
  const pct = max>0 ? Math.max(4, (valor/max*100)) : 0;
  return (
    <div style={{ marginBottom:10 }}>
      <div style={{ display:"flex", justifyContent:"space-between", fontSize:12, marginBottom:4 }}>
        <span style={{ color:C.textSec, fontWeight:600 }}>{label}</span>
        <span style={{ color:C.navy, fontWeight:800 }}>{valor}</span>
      </div>
      <div style={{ background:"#F1F5F9", borderRadius:6, height:9, overflow:"hidden" }}>
        <div style={{ width:`${pct}%`, height:"100%", background:color, borderRadius:6 }}/>
      </div>
    </div>
  );
}

function SerieDiaria({ datos }) {
  const max = Math.max(1, ...datos.map(d=>d.total));
  return (
    <div style={{ display:"flex", gap:8, alignItems:"flex-end", height:150, overflowX:"auto", paddingBottom:28 }}>
      {datos.map((d,i)=>(
        <div key={i} style={{ display:"flex", flexDirection:"column", alignItems:"center", minWidth:32, position:"relative" }}>
          <div style={{ fontSize:10, color:C.textMut, marginBottom:4, fontWeight:700 }}>{d.total}</div>
          <div style={{ width:20, height: Math.max(4, d.total/max*100), borderRadius:"5px 5px 0 0",
            background:"#DCE3ED", position:"relative", overflow:"hidden" }}>
            <div style={{ position:"absolute", bottom:0, left:0, width:"100%",
              height: d.total ? `${(d.entregados/d.total*100)}%` : "0%", background:C.green }}/>
          </div>
          <div style={{ fontSize:9, color:C.textMut, marginTop:6, whiteSpace:"nowrap",
            position:"absolute", top:"100%", transform:"rotate(-35deg)", transformOrigin:"top left" }}>{d.label}</div>
        </div>
      ))}
    </div>
  );
}

function Reportes({ pedidos, contacto }) {
  const [periodo, setPeriodo] = useState("hoy");
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");
  const [generando, setGenerando] = useState(false);

  const [inicio, fin] = rangoPeriodo(periodo, fechaInicio, fechaFin);
  const filtrados = pedidos.filter(p => {
    const f = new Date(p.created_at);
    return f >= inicio && f <= fin;
  });

  const entregados = filtrados.filter(p=>p.estado==="entregado");
  const noEntregados = filtrados.filter(p=>p.estado==="no_entregado");
  const enRuta = filtrados.filter(p=>p.estado==="en_ruta");
  const asignados = filtrados.filter(p=>p.estado==="asignado");
  const sinAsignar = filtrados.filter(p=>p.estado==="sin_asignar");
  const finalizados = entregados.length + noEntregados.length;
  const efectividad = finalizados>0 ? Math.round(entregados.length/finalizados*100) : 0;

  const codPedidos = filtrados.filter(p=>p.cobro_destino);
  const codCobrado = entregados.filter(p=>p.cobro_destino).reduce((a,p)=>a+(parseFloat(p.monto_cobrar)||0),0);
  const codPendiente = codPedidos.filter(p=>p.estado!=="entregado").reduce((a,p)=>a+(parseFloat(p.monto_cobrar)||0),0);

  const porDistrito = {};
  filtrados.forEach(p=>{ const d=p.dest_distrito||"Sin distrito"; porDistrito[d]=(porDistrito[d]||0)+1; });
  const topDistritos = Object.entries(porDistrito).sort((a,b)=>b[1]-a[1]).slice(0,6);
  const maxDistrito = topDistritos.length ? topDistritos[0][1] : 0;

  const porServicio = { same_day:0, next_day:0, especial:0, sin_definir:0 };
  filtrados.forEach(p=>{
    if (p.tipo_servicio==="same_day") porServicio.same_day++;
    else if (p.tipo_servicio==="next_day") porServicio.next_day++;
    else if (p.tipo_servicio==="especial") porServicio.especial++;
    else porServicio.sin_definir++;
  });

  const porDia = {};
  filtrados.forEach(p=>{
    const d = new Date(p.created_at);
    const key = d.toISOString().slice(0,10);
    if (!porDia[key]) porDia[key] = { total:0, entregados:0 };
    porDia[key].total++;
    if (p.estado==="entregado") porDia[key].entregados++;
  });
  const serieDiaria = Object.entries(porDia).sort((a,b)=>a[0].localeCompare(b[0])).map(([key,v])=>({
    label: new Date(key+"T12:00:00").toLocaleDateString("es-PE",{day:"2-digit",month:"2-digit"}),
    total:v.total, entregados:v.entregados,
  }));

  // ── Reporte de Liquidación Documentaria (descargo de guías) ──
  const incluidosLiquidacion = filtrados.filter(p=>p.estado==="entregado"||p.estado==="no_entregado");

  const descargarLiquidacionDocumentaria = async () => {
    if (incluidosLiquidacion.length===0) return;
    setGenerando(true);
    try {
      const NAVY="FF1B2A4A", GOLD="FFE8A33D", WHITE="FFFFFFFF",
        GREEN="FF1E7A34", RED="FFB00000", REDBG="FFFCE4E4", GRAY="FF808080", ZEBRA="FFF2F2F2",
        BORDER="FFD9DEE6";

      const ExcelJS = await cargarExcelJSMod();
      const wb = new ExcelJS.Workbook();
      const ws = wb.addWorksheet("Liquidación", { pageSetup:{ orientation:"landscape" } });
      ws.columns = [ {width:3}, {width:10}, {width:34}, {width:20}, {width:24}, {width:16}, {width:22}, {width:37} ];

      const setCell = (addr, value, opts={}) => {
        const cell = ws.getCell(addr);
        cell.value = value;
        cell.font = { bold: !!opts.bold, size: opts.size||10, color:{argb: opts.color||"FF000000"}, italic: !!opts.italic };
        if (opts.fill) cell.fill = { type:"pattern", pattern:"solid", fgColor:{argb:opts.fill} };
        cell.alignment = { horizontal: opts.align||"left", vertical:"middle", wrapText: !!opts.wrap };
        if (opts.border) cell.border = {
          top:{style:"thin",color:{argb:BORDER}}, left:{style:"thin",color:{argb:BORDER}},
          bottom:{style:"thin",color:{argb:BORDER}}, right:{style:"thin",color:{argb:BORDER}},
        };
        return cell;
      };

      // Encabezado de marca
      ws.mergeCells("B1:H1"); setCell("B1","GRUPO BOAZ S.A.C.",{bold:true,size:18,color:WHITE,fill:NAVY});
      ws.getRow(1).height = 30;
      ws.mergeCells("B2:H2"); setCell("B2","Con Boaz, tu negocio no para",{size:10,color:GOLD,fill:NAVY});
      ws.getRow(2).height = 18;
      ws.mergeCells("B3:H3");
      setCell("B3","RUC 20613172301  |  El Agustino, Lima  |  +51 960 622 471  |  contacto@boaz.com.pe  |  www.boaz.com.pe",{size:9,color:WHITE,fill:NAVY});
      ws.getRow(3).height = 16;

      const tiposPresentes = [...new Set(incluidosLiquidacion.map(p=>TIPOS_SERVICIO[p.tipo_servicio]?.label).filter(Boolean))];
      const tituloServicio = tiposPresentes.length===1 ? ` - ${tiposPresentes[0].toUpperCase()}` : "";
      ws.mergeCells("B5:H5");
      setCell("B5",`LIQUIDACIÓN DOCUMENTARIA DE ENTREGAS${tituloServicio}`,{bold:true,size:13,color:NAVY});
      ws.getRow(5).height = 22;
      ws.mergeCells("B6:H6");
      setCell("B6","(Documento de descargo de guías - sin valorización)",{size:9,color:GRAY,italic:true});

      const numLiquidacion = `LIQ-DOC-BOAZ-${new Date().toISOString().slice(0,10).replace(/-/g,"")}-${Math.random().toString(36).slice(2,5).toUpperCase()}`;
      const rangoTxt = `${inicio.toLocaleDateString("es-PE")} — ${fin.toLocaleDateString("es-PE")}`;
      const nombreEmpresa = contacto?.empresa?.nombre || "—";
      const destinosUnicos = new Set(incluidosLiquidacion.map(p=>p.dest_nombre)).size;
      const tipoServicioTxt = tiposPresentes.join(" / ") || "—";

      setCell("B8","N° Liquidación:",{bold:true,color:NAVY}); setCell("C8",numLiquidacion);
      setCell("E8","Periodo:",{bold:true,color:NAVY}); setCell("F8",rangoTxt);
      setCell("B9","Cliente:",{bold:true,color:NAVY}); setCell("C9",nombreEmpresa);
      setCell("E9","Fecha de generación:",{bold:true,color:NAVY}); setCell("F9",new Date().toLocaleDateString("es-PE"));
      setCell("B10","Destinatarios:",{bold:true,color:NAVY});
      setCell("C10",`${destinosUnicos} destinatario(s) — ${incluidosLiquidacion.length} punto(s) de entrega`);
      setCell("E10","Tipo de servicio:",{bold:true,color:NAVY}); setCell("F10",tipoServicioTxt);

      // Tabla de guías
      const headers = ["N°","Punto","Distrito","Guía de Remisión / N° Orden","Fecha de Entrega","Estado","Observaciones"];
      const headerRow = 13;
      headers.forEach((h,i)=>{
        const col = String.fromCharCode("B".charCodeAt(0)+i);
        setCell(`${col}${headerRow}`, h, {bold:true,color:WHITE,fill:NAVY,border:true});
      });
      ws.getRow(headerRow).height = 28;

      incluidosLiquidacion.forEach((p,i)=>{
        const row = headerRow+1+i;
        const esNoEntregado = p.estado==="no_entregado";
        const fill = esNoEntregado ? REDBG : (i%2===1 ? ZEBRA : null);
        const vals = [
          i+1,
          p.dest_nombre||"—",
          p.dest_distrito||"—",
          p.cliente_referencia || p.omd,
          p.fecha_entrega ? new Date(p.fecha_entrega).toLocaleDateString("es-PE") : "—",
          esNoEntregado ? "No entregado" : "Entregado",
          esNoEntregado ? (p.motivo_no_entrega||"") : "",
        ];
        vals.forEach((v,ci)=>{
          const col = String.fromCharCode("B".charCodeAt(0)+ci);
          const opts = { fill: fill||undefined, border:true, wrap: ci===6 };
          if (ci===5) { opts.bold=true; opts.color = esNoEntregado?RED:GREEN; }
          if (ci===6 && esNoEntregado) opts.color = RED;
          setCell(`${col}${row}`, v, opts);
        });
      });

      let r = headerRow+1+incluidosLiquidacion.length+2;
      ws.mergeCells(`B${r}:H${r}`); setCell(`B${r}`,"RESUMEN DE DESCARGO",{bold:true,size:11,color:NAVY}); r++;
      setCell(`B${r}`,"Total de guías / puntos",{bold:true,color:NAVY}); setCell(`D${r}`,incluidosLiquidacion.length); r++;
      setCell(`B${r}`,"Total entregados",{bold:true,color:NAVY}); setCell(`D${r}`,entregados.length); r++;
      setCell(`B${r}`,"Total no entregados",{bold:true,color:NAVY}); setCell(`D${r}`,noEntregados.length); r+=2;

      ws.mergeCells(`B${r}:H${r}`);
      setCell(`B${r}`,"CARGO DE RECEPCIÓN DE LIQUIDACIÓN",{bold:true,size:11,color:WHITE,fill:NAVY});
      ws.getRow(r).height = 22; r++;
      ws.mergeCells(`B${r}:H${r}`);
      setCell(`B${r}`,`Declaro haber recibido de Grupo Boaz S.A.C. el presente documento de liquidación, con las ${incluidosLiquidacion.length} guías/puntos y sus respectivas observaciones detalladas.`,{size:8,color:GRAY,wrap:true});
      ws.getRow(r).height = 26; r+=2;

      ["Recibido por (nombre):","Cargo:","Empresa:","Fecha de recepción:","Firma / Sello:"].forEach(label=>{
        setCell(`B${r}`,label,{bold:true,color:NAVY});
        ws.mergeCells(`D${r}:F${r}`);
        setCell(`D${r}`,"________________________________");
        r++;
      });
      r++;
      ws.mergeCells(`B${r}:H${r}`);
      setCell(`B${r}`,`Nota: documento de descargo operativo, sin valorización económica. Periodo: ${rangoTxt}.`,{size:8,color:GRAY,italic:true});

      const buffer = await wb.xlsx.writeBuffer();
      const blob = new Blob([buffer], { type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = `${numLiquidacion}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setGenerando(false);
    }
  };

  const PRESETS = [
    { id:"hoy", label:"Hoy" },
    { id:"semana", label:"Esta semana" },
    { id:"mes", label:"Este mes" },
    { id:"personalizado", label:"Rango personalizado" },
  ];

  return (
    <div style={{ padding:"20px 24px" }}>
      {/* Selector de periodo */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start",
        gap:12, marginBottom:6, flexWrap:"wrap" }}>
        <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
          {PRESETS.map(p=>(
            <button key={p.id} onClick={()=>setPeriodo(p.id)}
              style={{ padding:"8px 16px", borderRadius:20, fontSize:12, fontWeight:700, cursor:"pointer",
                border: periodo===p.id ? `2px solid ${C.gold}` : `1px solid ${C.border}`,
                background: periodo===p.id ? "#FFF8EF" : C.white,
                color: periodo===p.id ? C.goldDk : C.textSec }}>
              {p.label}
            </button>
          ))}
        </div>
        <button onClick={descargarLiquidacionDocumentaria}
          disabled={incluidosLiquidacion.length===0 || generando}
          title={incluidosLiquidacion.length===0 ? "No hay pedidos entregados o no entregados en este periodo" : ""}
          style={{ background: incluidosLiquidacion.length>0 ? C.navy : "#CBD5E1", color:"#E8EAF0", border:"none",
            padding:"10px 18px", borderRadius:10, fontSize:12, fontWeight:800,
            cursor: incluidosLiquidacion.length>0 && !generando ? "pointer" : "default",
            whiteSpace:"nowrap" }}>
          {generando ? "Generando..." : <><Ico n="filetext" size={16} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>Descargar Liquidación Documentaria</>}
        </button>
      </div>
      {periodo==="personalizado" && (
        <div style={{ display:"flex", gap:10, marginBottom:16, marginTop:10 }}>
          <input type="date" value={fechaInicio} onChange={e=>setFechaInicio(e.target.value)}
            style={{ border:`1px solid ${C.border}`, borderRadius:8, padding:"8px 10px", fontSize:13 }}/>
          <span style={{ alignSelf:"center", color:C.textMut, fontSize:12 }}>hasta</span>
          <input type="date" value={fechaFin} onChange={e=>setFechaFin(e.target.value)}
            style={{ border:`1px solid ${C.border}`, borderRadius:8, padding:"8px 10px", fontSize:13 }}/>
        </div>
      )}
      <div style={{ fontSize:12, color:C.textMut, margin:"12px 0 18px" }}>
        Mostrando {filtrados.length} pedido{filtrados.length===1?"":"s"} registrado{filtrados.length===1?"":"s"} entre{" "}
        {inicio.toLocaleDateString("es-PE",{day:"numeric",month:"short"})} y {fin.toLocaleDateString("es-PE",{day:"numeric",month:"short"})}
        {" · "}la liquidación documentaria incluye {incluidosLiquidacion.length} pedido{incluidosLiquidacion.length===1?"":"s"} finalizado{incluidosLiquidacion.length===1?"":"s"} (entregados o no entregados)
      </div>

      {filtrados.length===0 ? (
        <div style={{ background:C.white, borderRadius:14, padding:40, textAlign:"center",
          color:C.textMut, border:`1px solid ${C.border}` }}>
          <Ico n="chart" size={15} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>No hay pedidos registrados en este periodo
        </div>
      ) : (
      <>
        {/* KPIs principales */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(5, 1fr)", gap:12, marginBottom:20 }}>
          <KPICard icon="package" label="Total pedidos" value={filtrados.length} color={C.navy}/>
          <KPICard icon="check" label="Entregados" value={entregados.length} color={C.green}
            sub={finalizados>0 ? `${efectividad}% efectividad` : null}/>
          <KPICard icon="alert" label="No entregados" value={noEntregados.length} color={C.red}/>
          <KPICard icon="bike" label="En ruta" value={enRuta.length} color="#7C3AED"/>
          <KPICard icon="clock" label="Por asignar / asignados" value={sinAsignar.length+asignados.length} color={C.gold}/>
        </div>

        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16, marginBottom:16 }}>
          {/* Estado de pedidos: donut */}
          <div style={{ background:C.white, borderRadius:14, padding:20, border:`1px solid ${C.border}` }}>
            <div style={{ fontSize:12, fontWeight:800, color:C.navy, textTransform:"uppercase", marginBottom:16 }}>
              Distribución por estado
            </div>
            <div style={{ display:"flex", alignItems:"center", gap:20 }}>
              <DonutChart segments={[
                { value:entregados.length, color:C.green, label:"Entregados" },
                { value:noEntregados.length, color:C.red, label:"No entregados" },
                { value:enRuta.length, color:"#7C3AED", label:"En ruta" },
                { value:asignados.length, color:"#D97706", label:"Asignados" },
                { value:sinAsignar.length, color:"#3B82F6", label:"Sin asignar" },
              ]}/>
              <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                {[
                  ["Entregados",entregados.length,C.green],
                  ["No entregados",noEntregados.length,C.red],
                  ["En ruta",enRuta.length,"#7C3AED"],
                  ["Asignados",asignados.length,"#D97706"],
                  ["Sin asignar",sinAsignar.length,"#3B82F6"],
                ].map(([label,val,color])=>(
                  <div key={label} style={{ display:"flex", alignItems:"center", gap:8, fontSize:12 }}>
                    <span style={{ width:10, height:10, borderRadius:3, background:color, display:"inline-block" }}/>
                    <span style={{ color:C.textSec }}>{label}</span>
                    <span style={{ fontWeight:800, color:C.navy, marginLeft:"auto" }}>{val}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Cobros COD */}
          <div style={{ background:C.white, borderRadius:14, padding:20, border:`1px solid ${C.border}` }}>
            <div style={{ fontSize:12, fontWeight:800, color:C.navy, textTransform:"uppercase", marginBottom:16 }}>
              Cobros en destino (COD)
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
              <div>
                <div style={{ fontSize:11, color:C.textMut, textTransform:"uppercase" }}>Pedidos COD</div>
                <div style={{ fontSize:24, fontWeight:900, color:C.navy }}>{codPedidos.length}</div>
              </div>
              <div>
                <div style={{ fontSize:11, color:C.textMut, textTransform:"uppercase" }}>Cobrado</div>
                <div style={{ fontSize:24, fontWeight:900, color:C.green }}>S/ {codCobrado.toFixed(2)}</div>
              </div>
              <div style={{ gridColumn:"1 / -1" }}>
                <div style={{ fontSize:11, color:C.textMut, textTransform:"uppercase" }}>Pendiente por cobrar</div>
                <div style={{ fontSize:24, fontWeight:900, color:"#C2410C" }}>S/ {codPendiente.toFixed(2)}</div>
              </div>
            </div>
          </div>
        </div>

        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16, marginBottom:16 }}>
          {/* Top distritos */}
          <div style={{ background:C.white, borderRadius:14, padding:20, border:`1px solid ${C.border}` }}>
            <div style={{ fontSize:12, fontWeight:800, color:C.navy, textTransform:"uppercase", marginBottom:16 }}>
              Top distritos
            </div>
            {topDistritos.map(([distrito,val])=>(
              <BarraHorizontal key={distrito} label={distrito} valor={val} max={maxDistrito} color={C.gold}/>
            ))}
          </div>

          {/* Tipo de servicio */}
          <div style={{ background:C.white, borderRadius:14, padding:20, border:`1px solid ${C.border}` }}>
            <div style={{ fontSize:12, fontWeight:800, color:C.navy, textTransform:"uppercase", marginBottom:16 }}>
              Tipo de servicio
            </div>
            <BarraHorizontal label="Same Day" valor={porServicio.same_day} max={filtrados.length} color="#7C3AED"/>
            <BarraHorizontal label="Next Day" valor={porServicio.next_day} max={filtrados.length} color="#0369A1"/>
            <BarraHorizontal label="Especial" valor={porServicio.especial} max={filtrados.length} color="#B45309"/>
            <BarraHorizontal label="Sin definir" valor={porServicio.sin_definir} max={filtrados.length} color={C.textMut}/>
          </div>
        </div>

        {/* Tendencia diaria */}
        {serieDiaria.length > 1 && (
          <div style={{ background:C.white, borderRadius:14, padding:20, border:`1px solid ${C.border}` }}>
            <div style={{ fontSize:12, fontWeight:800, color:C.navy, textTransform:"uppercase", marginBottom:8 }}>
              Tendencia diaria
            </div>
            <div style={{ fontSize:11, color:C.textMut, marginBottom:10 }}>
              <span style={{ color:C.green, fontWeight:700 }}>■</span> Entregados · Barra completa = total de pedidos del día
            </div>
            <SerieDiaria datos={serieDiaria}/>
          </div>
        )}
      </>
      )}
    </div>
  );
}

// ── ETIQUETAS CON CÓDIGO DE BARRAS (cliente) ───────────────────
function escapeHtmlEtiquetaCliente(str) {
  return (str||"").toString()
    .replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
}

function generarHtmlEtiquetasCliente(pedidosSel, empresa) {
  const filas = pedidosSel.map(p => {
    const tipoServicio = p.tipo_servicio==="same_day" ? "Same Day"
      : p.tipo_servicio==="next_day" ? "Next Day" : p.tipo_servicio==="especial" ? "Especial" : "—";
    const cod = p.cobro_destino ? `COD — S/ ${p.monto_cobrar||""}` : "Pagado";
    const codigo = escapeHtmlEtiquetaCliente(p.omd);
    return `
      <div class="etiqueta">
        <div class="fila-header">
          <div>
            <div style="font-size:10px;font-weight:bold;">ENVIADO POR:</div>
            <div style="font-size:22px;font-weight:900;letter-spacing:2px;margin-top:2px;">
              <span style="color:#0D1E3D;">BOA</span><span style="color:#E8780A;">Z</span>
            </div>
          </div>
        </div>
        <div style="font-size:11px;margin:8px 0;"><strong>TRACKING:</strong> ${codigo}</div>
        <div style="font-size:11px;margin-bottom:10px;">
          <strong>MÉTODO DE ENVÍO:</strong> ${escapeHtmlEtiquetaCliente(tipoServicio)} &nbsp;|&nbsp;
          <strong>MODALIDAD:</strong> ${escapeHtmlEtiquetaCliente(cod)}
        </div>
        <div class="titulo-negro">
          <div style="flex:1;">REMITENTE:</div>
          <div style="flex:1;">DESTINATARIO:</div>
        </div>
        <div style="display:flex;">
          <div class="col">
            <div><strong>Empresa:</strong> ${escapeHtmlEtiquetaCliente(empresa?.nombre||"—")}</div>
            <div><strong>N° de orden:</strong> ${escapeHtmlEtiquetaCliente(p.cliente_referencia||"—")}</div>
            <div><strong>Departamento:</strong> Lima</div>
            <div><strong>Provincia:</strong> Lima</div>
            <div><strong>Fecha de ingreso:</strong> ${fmt.fecha(p.created_at)}</div>
          </div>
          <div class="col">
            <div><strong>Cliente:</strong> ${escapeHtmlEtiquetaCliente(p.dest_nombre)}</div>
            <div><strong>Dirección:</strong> ${escapeHtmlEtiquetaCliente(p.dest_direccion)}</div>
            ${p.dest_referencia ? `<div><strong>Referencia:</strong> ${escapeHtmlEtiquetaCliente(p.dest_referencia)}</div>` : ""}
            <div><strong>Departamento:</strong> Lima</div>
            <div><strong>Provincia:</strong> Lima</div>
            <div><strong>Distrito:</strong> ${escapeHtmlEtiquetaCliente(p.dest_distrito)}</div>
          </div>
        </div>
        <div class="barcode-bottom">
          <svg data-code="${codigo}" style="height:60px;width:90%;"></svg>
          <div style="font-weight:bold;letter-spacing:3px;font-size:13px;margin-top:4px;">${codigo}</div>
        </div>
      </div>`;
  }).join("");

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>Etiquetas Boaz</title>
<script src="https://cdnjs.cloudflare.com/ajax/libs/jsbarcode/3.12.3/JsBarcode.all.min.js"></script>
<style>
  @page { size: 10cm 15cm; margin: 0.3cm; }
  * { box-sizing: border-box; }
  body { font-family: Arial, Helvetica, sans-serif; margin:0; background:#fff; }
  .etiqueta { width:9.4cm; min-height:14.4cm; border:1.5px solid #000; padding:10px;
    page-break-after: always; margin:0 auto; }
  .etiqueta:last-child { page-break-after: auto; }
  .fila-header { display:flex; justify-content:space-between; align-items:flex-start;
    border-bottom:1.5px solid #000; padding-bottom:8px; }
  .titulo-negro { display:flex; background:#000; color:#fff; font-weight:bold;
    font-size:11px; padding:5px 8px; margin:6px 0; }
  .col { flex:1; padding:6px 8px 0 0; font-size:10.5px; line-height:1.5; }
  .barcode-bottom { text-align:center; margin-top:14px; border-top:1px dashed #999; padding-top:10px; }
  @media print { .no-print { display:none; } }
</style>
</head>
<body>
  <div class="no-print" style="text-align:center;padding:14px;">
    <button onclick="window.print()" style="padding:10px 20px;font-size:14px;cursor:pointer;"><Ico n="printer" size={15} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>Imprimir</button>
  </div>
  ${filas}
  <script>
    window.addEventListener("load", function() {
      if (typeof JsBarcode === "undefined") {
        document.body.insertAdjacentHTML("afterbegin",
          '<div style="background:#FEE;color:#900;padding:12px;text-align:center;font-family:Arial;">' +
          'No se pudo cargar la librería de códigos de barras (revisa tu conexión a internet e intenta de nuevo).</div>');
        return;
      }
      document.querySelectorAll("svg[data-code]").forEach(function(el){
        try {
          JsBarcode(el, el.getAttribute("data-code"), { format:"CODE128", width:2, height:44, displayValue:false, margin:0 });
        } catch(e) { console.error("Error generando código de barras:", e); }
      });
    });
  </script>
</body>
</html>`;
}

function ModalEtiquetasCliente({ pedidos, empresa, onClose }) {
  const [seleccionados, setSeleccionados] = useState(() => new Set(pedidos.map(p=>p.id)));

  const toggle = (id) => setSeleccionados(prev => {
    const nuevo = new Set(prev);
    nuevo.has(id) ? nuevo.delete(id) : nuevo.add(id);
    return nuevo;
  });
  const toggleTodos = () => setSeleccionados(prev =>
    prev.size === pedidos.length ? new Set() : new Set(pedidos.map(p=>p.id))
  );

  const imprimir = () => {
    const elegidos = pedidos.filter(p=>seleccionados.has(p.id));
    if (elegidos.length===0) return;
    const html = generarHtmlEtiquetasCliente(elegidos, empresa);
    const ventana = window.open("", "_blank");
    if (!ventana) return;
    ventana.document.write(html);
    ventana.document.close();
  };

  return (
    <div style={{ position:"fixed", inset:0, background:"#0008", zIndex:1000,
      display:"flex", alignItems:"center", justifyContent:"center", padding:20 }}>
      <div style={{ background:C.white, borderRadius:16, padding:28, width:560,
        maxHeight:"85vh", overflowY:"auto", boxShadow:"0 20px 60px #0003" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
          <div style={{ fontSize:16, fontWeight:800, color:C.navy }}><Ico n="tag" size={15} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>Generar etiquetas con código de barras</div>
          <button onClick={onClose} style={{ background:"none", border:"none", fontSize:20,
            color:C.textSec, cursor:"pointer" }}>✕</button>
        </div>

        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
          <button onClick={toggleTodos}
            style={{ fontSize:12, color:"#3B82F6", background:"none", border:"none", cursor:"pointer", fontWeight:600 }}>
            {seleccionados.size===pedidos.length ? "Deseleccionar todos" : "Seleccionar todos"}
          </button>
          <span style={{ fontSize:12, color:C.textMut }}>{seleccionados.size} seleccionado{seleccionados.size===1?"":"s"}</span>
        </div>

        <div style={{ border:`1px solid ${C.border}`, borderRadius:10, overflow:"hidden", marginBottom:20 }}>
          {pedidos.length===0 && (
            <div style={{ padding:24, textAlign:"center", color:C.textMut, fontSize:13 }}>
              No hay pedidos en la vista actual
            </div>
          )}
          {pedidos.map((p,i)=>(
            <label key={p.id} style={{ display:"flex", alignItems:"center", gap:10, padding:"10px 14px",
              borderTop: i>0 ? `1px solid ${C.border}` : "none", cursor:"pointer",
              background: seleccionados.has(p.id) ? "#FFF7ED" : C.white }}>
              <input type="checkbox" checked={seleccionados.has(p.id)} onChange={()=>toggle(p.id)}
                style={{ width:16, height:16 }}/>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:12, fontWeight:700, color:C.navy }}>{p.omd} · {p.dest_nombre}</div>
                <div style={{ fontSize:11, color:C.textMut }}>{p.dest_distrito}</div>
              </div>
            </label>
          ))}
        </div>

        <div style={{ display:"flex", gap:10, justifyContent:"flex-end" }}>
          <button onClick={onClose}
            style={{ background:C.white, border:`1px solid ${C.border}`, color:C.textSec,
              padding:"9px 18px", borderRadius:8, fontSize:13, cursor:"pointer" }}>Cancelar</button>
          <button onClick={imprimir} disabled={seleccionados.size===0}
            style={{ background: seleccionados.size>0 ? `linear-gradient(135deg,${C.gold},${C.goldDk})` : "#CBD5E1",
              border:"none", color:C.navy, padding:"9px 20px", borderRadius:8,
              fontSize:13, fontWeight:800, cursor: seleccionados.size>0 ? "pointer" : "default" }}>
            <Ico n="printer" size={15} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>Generar e imprimir ({seleccionados.size})
          </button>
        </div>
      </div>
    </div>
  );
}

function Dashboard({ pedidos, onVerPedido, empresa }) {
  const [busqueda, setBusqueda] = useState("");
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");
  const [generandoLiquidacion, setGenerandoLiquidacion] = useState(false);
  const [avisoLiquidacion, setAvisoLiquidacion] = useState(null);
  const avisar = (msg) => { setAvisoLiquidacion(msg); setTimeout(()=>setAvisoLiquidacion(null), 4000); };
  const [tipoServicio, setTipoServicio] = useState("");
  const [estado, setEstado] = useState("");

  const filtrados = pedidos.filter(p => {
    if (busqueda.trim()) {
      const q = busqueda.trim().toLowerCase();
      const match = (p.omd||"").toLowerCase().includes(q)
        || (p.dest_nombre||"").toLowerCase().includes(q)
        || (p.dest_telefono||"").toLowerCase().includes(q)
        || (p.dest_distrito||"").toLowerCase().includes(q)
        || (p.cliente_referencia||"").toLowerCase().includes(q);
      if (!match) return false;
    }
    if (fechaInicio) {
      const f = new Date(p.created_at);
      if (f < new Date(fechaInicio+"T00:00:00")) return false;
    }
    if (fechaFin) {
      const f = new Date(p.created_at);
      if (f > new Date(fechaFin+"T23:59:59")) return false;
    }
    if (tipoServicio && p.tipo_servicio !== tipoServicio) return false;
    if (estado && p.estado !== estado) return false;
    return true;
  });

  const limpiarFiltros = () => {
    setBusqueda(""); setFechaInicio(""); setFechaFin(""); setTipoServicio(""); setEstado("");
  };

  const descargarCSV = async () => {
    await asegurarXLSX();
    const headers = ["Tracking Boaz","Estado","Tipo Servicio","Destinatario","Telefono","Direccion","Distrito","Fecha de Registro","Fecha Ultimo Estado"];
    const rows = filtrados.map(p => [
      p.omd, ESTADOS[p.estado]?.label||p.estado, TIPOS_SERVICIO[p.tipo_servicio]?.label||"",
      p.dest_nombre, p.dest_telefono, p.dest_direccion, p.dest_distrito,
      fmt.fechaHora(p.created_at), fmt.fechaHora(obtenerFechaUltimoEstado(p)),
    ]);
    const ws = XLSX.utils.aoa_to_sheet([headers, ...rows]);
    ws["!cols"] = headers.map(()=>({ wch:20 }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Pedidos");
    XLSX.writeFile(wb, `pedidos_boaz_${new Date().toISOString().slice(0,10)}.xlsx`);
  };

  const generarLiquidacion = async () => {
    if (!fechaInicio || !fechaFin) { avisar("Elige la fecha de inicio y fin para generar la liquidación"); return; }
    if (filtrados.length===0) { avisar("No hay pedidos en este rango para generar la liquidación"); return; }
    setGenerandoLiquidacion(true);
    const numeroLiquidacion = `LIQ-BOAZ-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`;
    await generarLiquidacionEntregasCliente({
      pedidosOrdenados: [...filtrados].sort((a,b)=> new Date(a.created_at) - new Date(b.created_at)),
      empresa, fechaInicio, fechaFin, numeroLiquidacion, toast: (msg)=>avisar(msg),
    });
    setGenerandoLiquidacion(false);
    avisar("Liquidación de entregas generada ✓");
  };

  return (
    <div style={{ padding:"20px 24px" }}>
      {/* Barra de búsqueda */}
      <div style={{ display:"flex", gap:10, marginBottom:14 }}>
        <input
          placeholder="Buscar por Tracking Boaz, destinatario, teléfono o distrito..."
          value={busqueda} onChange={e=>setBusqueda(e.target.value)}
          style={{ flex:1, border:`1px solid ${C.border}`, borderRadius:10,
            padding:"12px 16px", fontSize:14, color:C.textPri, outline:"none",
            boxSizing:"border-box", background:C.white }}/>
        <button
          style={{ background:"#D46A08", border:"none",
            color:"#fff", padding:"0 22px", borderRadius:10, fontSize:13, fontWeight:800,
            cursor:"pointer", display:"flex", alignItems:"center", gap:6 }}>
          <Ico n="search" size={15} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>Buscar
        </button>
        <button onClick={limpiarFiltros}
          style={{ background:C.white, border:`1px solid ${C.border}`, color:C.textSec,
            padding:"0 18px", borderRadius:10, fontSize:13, fontWeight:700, cursor:"pointer" }}>
          Limpiar
        </button>
        <button onClick={descargarCSV}
          style={{ background:C.navy, border:"none", color:"#E8EAF0",
            padding:"0 18px", borderRadius:10, fontSize:13, fontWeight:700, cursor:"pointer",
            display:"flex", alignItems:"center", gap:6, whiteSpace:"nowrap" }}>
          <Ico n="download" size={15} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>Descargar Excel
        </button>
        {empresa?.puede_ver_liquidacion && (
          <button onClick={generarLiquidacion} disabled={generandoLiquidacion}
            style={{ background:"#D46A08", border:"none",
              color:"#fff", padding:"0 18px", borderRadius:10, fontSize:13, fontWeight:800,
              cursor: generandoLiquidacion?"default":"pointer",
              display:"flex", alignItems:"center", gap:6, whiteSpace:"nowrap" }}>
            {generandoLiquidacion ? "Generando..." : <><Ico n="filetext" size={16} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>Generar Liquidación</>}
          </button>
        )}
      </div>
      {avisoLiquidacion && (
        <div style={{ background:"#FFFBEB", border:"1px solid #FDE68A", borderRadius:10,
          padding:"10px 14px", marginBottom:14, fontSize:12, color:"#92400E", fontWeight:600 }}>
          {avisoLiquidacion}
        </div>
      )}

      {/* Filtros */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4, 1fr)", gap:10, marginBottom:20 }}>
        <div>
          <label style={{ fontSize:11, color:C.textMut, textTransform:"uppercase",
            fontWeight:700, marginBottom:4, display:"block" }}>Fecha inicio</label>
          <input type="date" value={fechaInicio} onChange={e=>setFechaInicio(e.target.value)}
            style={{ width:"100%", border:`1px solid ${C.border}`, borderRadius:8,
              padding:"9px 10px", fontSize:13, color:C.textPri, boxSizing:"border-box" }}/>
        </div>
        <div>
          <label style={{ fontSize:11, color:C.textMut, textTransform:"uppercase",
            fontWeight:700, marginBottom:4, display:"block" }}>Fecha fin</label>
          <input type="date" value={fechaFin} onChange={e=>setFechaFin(e.target.value)}
            style={{ width:"100%", border:`1px solid ${C.border}`, borderRadius:8,
              padding:"9px 10px", fontSize:13, color:C.textPri, boxSizing:"border-box" }}/>
        </div>
        <div>
          <label style={{ fontSize:11, color:C.textMut, textTransform:"uppercase",
            fontWeight:700, marginBottom:4, display:"block" }}>Tipo de servicio</label>
          <select value={tipoServicio} onChange={e=>setTipoServicio(e.target.value)}
            style={{ width:"100%", border:`1px solid ${C.border}`, borderRadius:8,
              padding:"9px 10px", fontSize:13, color:C.textPri, boxSizing:"border-box" }}>
            <option value="">Todos</option>
            <option value="same_day">Same Day</option>
            <option value="next_day">Next Day</option>
            <option value="especial">Especial</option>
          </select>
        </div>
        <div>
          <label style={{ fontSize:11, color:C.textMut, textTransform:"uppercase",
            fontWeight:700, marginBottom:4, display:"block" }}>Estado</label>
          <select value={estado} onChange={e=>setEstado(e.target.value)}
            style={{ width:"100%", border:`1px solid ${C.border}`, borderRadius:8,
              padding:"9px 10px", fontSize:13, color:C.textPri, boxSizing:"border-box" }}>
            <option value="">Todos</option>
            {Object.entries(ESTADOS).map(([k,v])=>(
              <option key={k} value={k}>{v.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div style={{ fontSize:12, color:C.textMut, marginBottom:10 }}>
        {filtrados.length} pedido{filtrados.length===1?"":"s"} encontrado{filtrados.length===1?"":"s"}
      </div>

      {/* Tabla */}
      <div style={{ background:C.white, borderRadius:12, border:`1px solid ${C.border}`,
        overflow:"hidden", boxShadow:"0 2px 8px #0D1E3D0A" }}>
        <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
          <thead>
            <tr style={{ background:C.bg, textAlign:"left" }}>
              {["Tracking Boaz","N° Orden","Estado","Tipo servicio","Destinatario","Distrito","Fecha",""].map(h=>(
                <th key={h} style={{ padding:"12px 14px", fontSize:11, fontWeight:700,
                  color:C.textSec, textTransform:"uppercase", letterSpacing:"0.4px",
                  borderBottom:`1px solid ${C.border}` }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtrados.length===0 ? (
              <tr>
                <td colSpan={8} style={{ padding:40, textAlign:"center", color:C.textMut }}>
                  <Ico n="package" size={15} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>No se encontraron pedidos con estos filtros
                </td>
              </tr>
            ) : filtrados.map(p=>(
              <tr key={p.id} style={{ borderBottom:`1px solid #F1F5F9` }}>
                <td style={{ padding:"12px 14px", fontWeight:800, color:C.navy }}>{p.omd}</td>
                <td style={{ padding:"12px 14px", color:C.textSec }}>{p.cliente_referencia||"—"}</td>
                <td style={{ padding:"12px 14px" }}>
                  <span style={{ fontSize:11, padding:"3px 10px", borderRadius:20, fontWeight:700,
                    background:ESTADOS[p.estado]?.bg, color:ESTADOS[p.estado]?.color,
                    border:`1px solid ${ESTADOS[p.estado]?.color}33` }}>
                    {ESTADOS[p.estado]?.label || p.estado}
                  </span>
                </td>
                <td style={{ padding:"12px 14px" }}>
                  {p.tipo_servicio ? (
                    <span style={{ fontSize:11, padding:"3px 10px", borderRadius:20, fontWeight:700,
                      background:TIPOS_SERVICIO[p.tipo_servicio]?.bg,
                      color:TIPOS_SERVICIO[p.tipo_servicio]?.color }}>
                      {TIPOS_SERVICIO[p.tipo_servicio]?.label || p.tipo_servicio}
                    </span>
                  ) : <span style={{ color:C.textMut }}>—</span>}
                </td>
                <td style={{ padding:"12px 14px", color:C.textPri }}>{p.dest_nombre}</td>
                <td style={{ padding:"12px 14px", color:C.textSec }}>{p.dest_distrito}</td>
                <td style={{ padding:"12px 14px", color:C.textSec }}>{fmt.fecha(p.created_at)}</td>
                <td style={{ padding:"12px 14px", textAlign:"center" }}>
                  <button onClick={()=>onVerPedido(p)} title="Ver detalle"
                    style={{ background:"none", border:"none", cursor:"pointer",
                      fontSize:18, color:C.navy, padding:4 }}>
                    <Ico n="eye" size={18} style={{ display:"inline-block", verticalAlign:"middle" }}/>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── CARGA MASIVA DE PEDIDOS (CSV / EXCEL) ──────────────────────
function CargaMasiva({ empresaId, empresa, onCargaCompleta }) {
  const [filas, setFilas] = useState([]);
  const [nombreArchivo, setNombreArchivo] = useState("");
  const [procesando, setProcesando] = useState(false);
  const [progreso, setProgreso] = useState("");
  const [resultado, setResultado] = useState(null);
  const [errorArchivo, setErrorArchivo] = useState("");
  const [mostrarEtiquetas, setMostrarEtiquetas] = useState(false);

  const validas = filas.filter(f=>f.errores.length===0);
  const invalidas = filas.filter(f=>f.errores.length>0);

  const onSeleccionarArchivo = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorArchivo(""); setResultado(null); setNombreArchivo(file.name);
    try {
      const json = await parseArchivo(file);
      const procesadas = json.map(fila => {
        const mapeada = mapearFila(fila);
        return { ...mapeada, errores: validarFila(mapeada) };
      });
      setFilas(procesadas);
    } catch (err) {
      setErrorArchivo("No se pudo leer el archivo. Verifica que sea un .csv o .xlsx válido.");
      setFilas([]);
    }
    e.target.value = "";
  };

  const confirmarCarga = async () => {
    if (validas.length===0) return;
    setProcesando(true);
    const generados = [];
    try {
      for (let i=0; i<validas.length; i++) {
        const fila = validas[i];
        setProgreso(`Ubicando dirección ${i+1} de ${validas.length}...`);
        try {
          const coords = await geocodificarDireccion(fila.dest_direccion, fila.dest_distrito);
          const { data: codigo, error: errInsert } = await rpcCli("cli_crear_pedido", { p_datos: {
            cliente_referencia: fila.cliente_referencia || null,
            dest_nombre: fila.dest_nombre,
            dest_telefono: fila.dest_telefono || null,
            dest_direccion: fila.dest_direccion,
            dest_referencia: fila.dest_referencia || null,
            dest_distrito: fila.dest_distrito,
            peso_kg: fila.peso_kg || null,
            tipo_servicio: fila.tipo_servicio || null,
            cobro_destino: !!fila.cobro_destino,
            monto_cobrar: fila.cobro_destino ? (fila.monto_cobrar || null) : null,
            dest_lat: coords?.lat||null, dest_lng: coords?.lng||null,
          } });
          if (errInsert) generados.push({ ...fila, ok:false, error:errInsert.message });
          else generados.push({ ...fila, ok:true, codigo, ubicado: !!coords });
          await esperar(1100);
        } catch (filaErr) {
          generados.push({ ...fila, ok:false, error: filaErr.message || "error inesperado en esta fila" });
        }
      }
    } catch (err) {
      // seguimos igual hacia el resumen para que se vea el detalle disponible
    }
    setProgreso("");
    setProcesando(false);
    setResultado(generados);
    setFilas([]);
    onCargaCompleta();
  };

  const descargarResultado = async () => {
    await asegurarXLSX();
    if (!resultado) return;
    const headers = ["N Orden Cliente","Tracking Boaz","Destinatario","Estado"];
    const rows = resultado.map(r => [r.cliente_referencia||"", r.ok?r.codigo:"—", r.dest_nombre, r.ok?"Creado":("Error: "+r.error)]);
    const ws = XLSX.utils.aoa_to_sheet([headers, ...rows]);
    ws["!cols"] = headers.map(()=>({ wch:20 }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Codigos");
    XLSX.writeFile(wb, `codigos_boaz_generados_${new Date().toISOString().slice(0,10)}.xlsx`);
  };

  return (
    <div style={{ padding:"20px 24px" }}>
      <div style={{ background:C.white, borderRadius:14, padding:20, border:`1px solid ${C.border}`, marginBottom:16 }}>
        <div style={{ fontSize:14, fontWeight:800, color:C.navy, marginBottom:6 }}>
          Cargar pedidos desde CSV o Excel
        </div>
        <div style={{ fontSize:12, color:C.textSec, marginBottom:14 }}>
          Descarga la plantilla, complétala con tus pedidos y súbela aquí. A cada fila válida se le asignará automáticamente un código de seguimiento Boaz.
        </div>
        <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
          <button onClick={descargarPlantilla}
            style={{ background:C.white, border:`1px solid ${C.border}`, color:C.textSec,
              padding:"10px 16px", borderRadius:10, fontSize:13, fontWeight:700, cursor:"pointer" }}>
            <Ico n="download" size={15} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>Descargar plantilla
          </button>
          <label style={{ background:"#D46A08", color:"#fff",
            padding:"10px 16px", borderRadius:10, fontSize:13, fontWeight:800, cursor:"pointer",
            display:"inline-flex", alignItems:"center", gap:6 }}>
            <Ico n="upload" size={15} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>Seleccionar archivo (.csv, .xlsx)
            <input type="file" accept=".csv,.xlsx,.xls" onChange={onSeleccionarArchivo} style={{ display:"none" }}/>
          </label>
          {nombreArchivo && <div style={{ fontSize:12, color:C.textMut, alignSelf:"center" }}>{nombreArchivo}</div>}
        </div>
        {errorArchivo && (
          <div style={{ marginTop:12, background:"#FEF2F2", border:"1px solid #FECACA", borderRadius:8,
            padding:"10px 14px", color:C.red, fontSize:12 }}>{errorArchivo}</div>
        )}
      </div>

      {filas.length > 0 && (
        <div style={{ background:C.white, borderRadius:14, border:`1px solid ${C.border}`, overflow:"hidden", marginBottom:16 }}>
          <div style={{ padding:"14px 20px", borderBottom:`1px solid ${C.border}`,
            display:"flex", justifyContent:"space-between", alignItems:"center" }}>
            <div style={{ fontSize:13, fontWeight:700, color:C.navy }}>
              Vista previa — {validas.length} válida{validas.length===1?"":"s"}, {invalidas.length} con error{invalidas.length===1?"":"es"}
            </div>
            <button onClick={confirmarCarga} disabled={validas.length===0 || procesando}
              style={{ background: validas.length>0 ? C.green : "#CBD5E1", color:C.white, border:"none",
                padding:"10px 18px", borderRadius:10, fontSize:13, fontWeight:800,
                cursor: validas.length>0 && !procesando ? "pointer" : "default" }}>
              {procesando ? (progreso||"Generando códigos...") : `Confirmar y cargar ${validas.length} pedido${validas.length===1?"":"s"}`}
            </button>
          </div>
          <table style={{ width:"100%", borderCollapse:"collapse", fontSize:12 }}>
            <thead>
              <tr style={{ background:C.bg, textAlign:"left" }}>
                {["N° Orden","Destinatario","Dirección","Referencia","Distrito","Servicio","Estado"].map(h=>(
                  <th key={h} style={{ padding:"10px 12px", fontSize:10, fontWeight:700, color:C.textSec,
                    textTransform:"uppercase", borderBottom:`1px solid ${C.border}` }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filas.map((f,i)=>(
                <tr key={i} style={{ borderBottom:"1px solid #F1F5F9",
                  background: f.errores.length>0 ? "#FEF2F2" : "transparent" }}>
                  <td style={{ padding:"10px 12px" }}>{f.cliente_referencia||"—"}</td>
                  <td style={{ padding:"10px 12px" }}>{f.dest_nombre||"—"}</td>
                  <td style={{ padding:"10px 12px" }}>{f.dest_direccion||"—"}</td>
                  <td style={{ padding:"10px 12px" }}>{f.dest_referencia||"—"}</td>
                  <td style={{ padding:"10px 12px" }}>{f.dest_distrito||"—"}</td>
                  <td style={{ padding:"10px 12px" }}>{TIPOS_SERVICIO[f.tipo_servicio]?.label||"—"}</td>
                  <td style={{ padding:"10px 12px" }}>
                    {f.errores.length===0
                      ? <span style={{ color:C.green, fontWeight:700 }}><Ico n="check" size={15} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>OK</span>
                      : <span style={{ color:C.red, fontWeight:700 }} title={f.errores.join(", ")}><Ico n="xcircle" size={15} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>{f.errores[0]}</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {resultado && (
        <div style={{ background:C.white, borderRadius:14, padding:20, border:`1px solid ${C.border}` }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14, flexWrap:"wrap", gap:8 }}>
            <div style={{ fontSize:14, fontWeight:800, color:C.navy }}>
              {resultado.filter(r=>r.ok).length} pedido{resultado.filter(r=>r.ok).length===1?"":"s"} creado{resultado.filter(r=>r.ok).length===1?"":"s"} correctamente
            </div>
            <div style={{ display:"flex", gap:8 }}>
              {empresa?.puede_generar_etiquetas && resultado.some(r=>r.ok) && (
                <button onClick={()=>setMostrarEtiquetas(true)}
                  style={{ background:"#D46A08", color:"#fff", border:"none",
                    padding:"8px 16px", borderRadius:8, fontSize:12, fontWeight:800, cursor:"pointer" }}>
                  <Ico n="tag" size={15} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>Generar etiquetas
                </button>
              )}
              <button onClick={descargarResultado}
                style={{ background:C.navy, color:"#E8EAF0", border:"none", padding:"8px 16px",
                  borderRadius:8, fontSize:12, fontWeight:700, cursor:"pointer" }}>
                <Ico n="download" size={15} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>Descargar códigos generados
              </button>
            </div>
          </div>
          <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
            {resultado.map((r,i)=>(
              <div key={i} style={{ display:"flex", justifyContent:"space-between",
                padding:"8px 12px", background:C.bg, borderRadius:8, fontSize:12 }}>
                <span style={{ color:C.textSec }}>{r.cliente_referencia||"—"} · {r.dest_nombre}</span>
                <span style={{ fontWeight:700, color: r.ok?C.green:C.red }}>
                  {r.ok ? `${r.codigo}${r.ubicado?"":" (sin ubicar en el mapa)"}` : `Error: ${r.error}`}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {mostrarEtiquetas && resultado && (
        <ModalEtiquetasCliente
          pedidos={resultado.filter(r=>r.ok).map(r => ({
            id: r.codigo,
            omd: r.codigo,
            dest_nombre: r.dest_nombre,
            dest_direccion: r.dest_direccion,
            dest_referencia: r.dest_referencia,
            dest_distrito: r.dest_distrito,
            tipo_servicio: r.tipo_servicio,
            cobro_destino: r.cobro_destino,
            monto_cobrar: r.monto_cobrar,
            cliente_referencia: r.cliente_referencia,
            created_at: new Date().toISOString(),
          }))}
          empresa={empresa}
          onClose={()=>setMostrarEtiquetas(false)}
        />
      )}
    </div>
  );
}

// ── MODAL DE DETALLE (SOLO LECTURA) ────────────────────────────
// ── Carga dinámica de ExcelJS (para la Liquidación de Entregas con estilo) ──
function cargarExcelJS() {
  return new Promise((resolve) => {
    if (window.ExcelJS) { resolve(window.ExcelJS); return; }
    const script = document.createElement("script");
    script.src = "https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js";
    script.onload = () => resolve(window.ExcelJS);
    script.onerror = () => resolve(null);
    document.head.appendChild(script);
  });
}

const bandaDePeso = (kg) => {
  const p = parseFloat(kg) || 0;
  if (p <= 1) return "XS";
  if (p <= 3) return "S";
  return "M";
};

// Genera la Liquidación de Entregas en el formato Boaz establecido — misma
// lógica que en el panel admin, adaptada para correr desde el portal cliente.
async function generarLiquidacionEntregasCliente({ pedidosOrdenados, empresa, fechaInicio, fechaFin, numeroLiquidacion, toast }) {
  const ExcelJS = await cargarExcelJS();
  if (!ExcelJS) { toast("No se pudo cargar el generador de Excel — revisa tu conexión","error"); return; }

  const NAVY = "FF1B2A4A", AMBER = "FFE8A33D", LIGHT_GRAY = "FFF2F2F2", WHITE = "FFFFFFFF", BLUE_EDIT = "FFEFF6FF";
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Liquidación", { views: [{ showGridLines: false }] });

  const anchos = [5, 24, 18, 16, 12, 32, 9, 9, 13, 11, 11, 12];
  anchos.forEach((w,i)=>{ ws.getColumn(i+1).width = w; });

  const bordeFino = { style:"thin", color:{ argb:"FFBFBFBF" } };
  const borde = { top:bordeFino, left:bordeFino, right:bordeFino, bottom:bordeFino };

  ws.mergeCells("A1:L1");
  const titulo = ws.getCell("A1");
  titulo.value = "GRUPO BOAZ S.A.C.";
  titulo.font = { size:16, bold:true, color:{ argb:WHITE } };
  titulo.fill = { type:"pattern", pattern:"solid", fgColor:{ argb:NAVY } };
  titulo.alignment = { horizontal:"center", vertical:"middle" };
  ws.getRow(1).height = 28;

  ws.mergeCells("A2:L2");
  const sub = ws.getCell("A2");
  sub.value = "RUC 20613172301  ·  Con Boaz, tu negocio no para  ·  contacto@boaz.com.pe  ·  +51 960 622 471";
  sub.font = { size:9, color:{ argb:WHITE } };
  sub.fill = { type:"pattern", pattern:"solid", fgColor:{ argb:NAVY } };
  sub.alignment = { horizontal:"center" };

  ws.mergeCells("A4:L4");
  const tituloDoc = ws.getCell("A4");
  tituloDoc.value = "LIQUIDACIÓN DE ENTREGAS";
  tituloDoc.font = { size:13, bold:true, color:{ argb:NAVY } };
  tituloDoc.alignment = { horizontal:"center" };

  const infoRows = [
    ["N° de Liquidación:", numeroLiquidacion],
    ["Cliente:", empresa.nombre],
    ["RUC del cliente:", empresa.ruc||"—"],
    ["Periodo:", `${fmt.fecha(fechaInicio+"T00:00:00")} al ${fmt.fecha(fechaFin+"T00:00:00")}`],
    ["Tipo de servicio:", "Distribución / Same Day"],
  ];
  let filaInfo = 6;
  infoRows.forEach(([label,val])=>{
    ws.getCell(`A${filaInfo}`).value = label;
    ws.getCell(`A${filaInfo}`).font = { bold:true, size:10, color:{ argb:NAVY } };
    ws.mergeCells(`B${filaInfo}:D${filaInfo}`);
    ws.getCell(`B${filaInfo}`).value = val;
    ws.getCell(`B${filaInfo}`).font = { size:10 };
    filaInfo++;
  });

  const filaTabla = filaInfo + 1;
  const encabezados = ["N°","Punto / Destinatario","Distrito","Tracking Boaz","N° Orden","Detalle de Servicio","Peso (kg)","Banda","Ámbito","Tarifa","IGV","Total"];
  encabezados.forEach((h,i)=>{
    const celda = ws.getCell(filaTabla, i+1);
    celda.value = h;
    celda.font = { bold:true, size:10, color:{ argb:WHITE } };
    celda.fill = { type:"pattern", pattern:"solid", fgColor:{ argb:NAVY } };
    celda.alignment = { horizontal:"center", vertical:"middle" };
    celda.border = borde;
  });
  ws.getRow(filaTabla).height = 20;

  let subtotal = 0;
  pedidosOrdenados.forEach((p,i)=>{
    const fila = filaTabla + 1 + i;
    const tarifa = parseFloat(p.tarifa_s)||0;
    const igv = tarifa*0.18;
    const total = tarifa*1.18;
    subtotal += tarifa;
    const tipoServLabel = p.tipo_servicio==="same_day" ? "SAME DAY"
      : p.tipo_servicio==="next_day" ? "NEXT DAY"
      : p.tipo_servicio==="especial" ? "ESPECIAL" : "";
    const detalle = "SERVICIO DE TRANSPORTE Y DISTRIBUCIÓN MULTIPUNTO" + (tipoServLabel ? ` - ${tipoServLabel}` : "");
    const valores = [i+1, p.dest_nombre, p.dest_distrito||"—", p.omd, p.cliente_referencia||"—", detalle,
      parseFloat(p.peso_kg)||0, bandaDePeso(p.peso_kg), (p.ambito||"—").replace("_"," "), tarifa, igv, total];
    valores.forEach((v,j)=>{
      const celda = ws.getCell(fila, j+1);
      celda.value = v;
      celda.border = borde;
      celda.font = { size:10 };
      if (j===5) celda.font = { size:8, italic:true, color:{ argb:"FF4B5563" } };
      if (i%2===1) celda.fill = { type:"pattern", pattern:"solid", fgColor:{ argb:LIGHT_GRAY } };
      if (j===9) celda.fill = { type:"pattern", pattern:"solid", fgColor:{ argb:BLUE_EDIT } };
      if (j>=9) celda.numFmt = '"S/" #,##0.00';
      if (j===0 || j===6) celda.alignment = { horizontal:"center" };
    });
  });

  const filaTotales = filaTabla + 1 + pedidosOrdenados.length;
  ws.mergeCells(`A${filaTotales}:I${filaTotales}`);
  ws.getCell(`A${filaTotales}`).value = `Total de puntos: ${pedidosOrdenados.length}`;
  ws.getCell(`A${filaTotales}`).font = { bold:true, size:10, color:{ argb:NAVY } };
  ws.getCell(`J${filaTotales}`).value = "Subtotal";
  ws.getCell(`J${filaTotales}`).font = { bold:true, size:10 };
  ws.getCell(`K${filaTotales}`).value = "IGV 18%";
  ws.getCell(`K${filaTotales}`).font = { bold:true, size:10 };
  ws.getCell(`L${filaTotales}`).value = "TOTAL";
  ws.getCell(`L${filaTotales}`).font = { bold:true, size:11, color:{ argb:NAVY } };

  const filaMontos = filaTotales + 1;
  ws.getCell(`J${filaMontos}`).value = subtotal;
  ws.getCell(`K${filaMontos}`).value = subtotal*0.18;
  ws.getCell(`L${filaMontos}`).value = subtotal*1.18;
  [`J${filaMontos}`,`K${filaMontos}`,`L${filaMontos}`].forEach(c=>{
    ws.getCell(c).numFmt = '"S/" #,##0.00';
    ws.getCell(c).font = { bold:true, size:11, color:{ argb:NAVY } };
    ws.getCell(c).fill = { type:"pattern", pattern:"solid", fgColor:{ argb:AMBER } };
  });

  let filaResumen = filaMontos + 3;
  ws.getCell(`A${filaResumen}`).value = "RESUMEN OPERATIVO";
  ws.getCell(`A${filaResumen}`).font = { bold:true, size:11, color:{ argb:NAVY } };
  filaResumen++;
  const pesoTotal = pedidosOrdenados.reduce((a,p)=>a+(parseFloat(p.peso_kg)||0),0);
  [["Puntos de entrega:", pedidosOrdenados.length],
   ["Peso total:", `${pesoTotal.toFixed(1)} kg`],
   ["Entregados:", pedidosOrdenados.filter(p=>p.estado==="entregado").length],
   ["No entregados:", pedidosOrdenados.filter(p=>p.estado==="no_entregado").length],
  ].forEach(([label,val])=>{
    ws.getCell(`A${filaResumen}`).value = label;
    ws.getCell(`A${filaResumen}`).font = { size:10 };
    ws.getCell(`C${filaResumen}`).value = val;
    ws.getCell(`C${filaResumen}`).font = { bold:true, size:10 };
    filaResumen++;
  });

  // Tarifario vigente de ESTE cliente (lo entrega el servidor). Si no se puede leer, no se muestra
  // ninguna tabla: mejor nada que precios que no son los suyos.
  let tarifario = null;
  try { const { data } = await rpcCli("cli_tarifario_vigente", { p_fecha: fechaFin }); if (data && data.modo==="tarifario" && Array.isArray(data.filas) && data.filas.length) tarifario = data; } catch {}
  if (tarifario) {
    filaResumen++;
    ws.getCell(`A${filaResumen}`).value = `TARIFARIO VIGENTE AL ${fechaFin.split("-").reverse().join("/")} (sin IGV)`;
    ws.getCell(`A${filaResumen}`).font = { bold:true, size:11, color:{ argb:NAVY } };
    filaResumen++;
    const filaTarifHead = filaResumen;
    ["Ámbito","XS (0-1kg)","S (1-3kg)","M (3-7kg)","Kg adicional"].forEach((h,i)=>{
      const c = ws.getCell(filaTarifHead, i+1);
      c.value = h; c.font = { bold:true, size:9, color:{ argb:WHITE } };
      c.fill = { type:"pattern", pattern:"solid", fgColor:{ argb:NAVY } };
      c.border = borde;
    });
    const NOM = { urbano:"Urbano", semi_urbano:"Semi Urbano", periferico:"Periférico" };
    tarifario.filas.forEach((t,i)=>{
      const f = filaTarifHead + 1 + i;
      [NOM[t.ambito]||t.ambito, t.tarifa_xs, t.tarifa_s, t.tarifa_m, t.extra_kg].forEach((v,j)=>{
        const c = ws.getCell(f, j+1);
        c.value = j===0 ? v : (j===4 ? `+ S/ ${(parseFloat(v)||0).toFixed(2)}` : `S/ ${(parseFloat(v)||0).toFixed(2)}`);
        c.font = { size:9 };
        c.border = borde;
        if (i%2===1) c.fill = { type:"pattern", pattern:"solid", fgColor:{ argb:LIGHT_GRAY } };
      });
    });
    ws.getCell(filaTarifHead + 1 + tarifario.filas.length, 1).value = "Pedidos mayores a 7 kg: tarifa M más el kg adicional por cada kg sobre 7 (la fracción se redondea al kg superior).";
    ws.getCell(filaTarifHead + 1 + tarifario.filas.length, 1).font = { size:8, italic:true, color:{ argb:"FF64748B" } };
  }

  ws.views = [{ state:"frozen", ySplit: filaTabla, showGridLines:false }];

  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], { type:"application/octet-stream" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${numeroLiquidacion}-${empresa.nombre.replace(/\s+/g,"-")}.xlsx`;
  a.click();
  URL.revokeObjectURL(url);
}

function agruparHistorial(historial) {
  const grupos = [];
  for (const h of historial) {
    if ((h.tipo||"").startsWith("foto_")) {
      const ultimo = grupos[grupos.length-1];
      if (ultimo && ultimo.esFotoGrupo && ultimo.timestamp === h.timestamp) {
        ultimo.urls.push(h.url);
      } else {
        grupos.push({ esFotoGrupo:true, tipo:h.tipo, timestamp:h.timestamp, urls:[h.url] });
      }
    } else {
      grupos.push(h);
    }
  }
  return grupos;
}

function DetalleModal({ pedido: p, onClose }) {
  const historial = agruparHistorial(
    [...(p.historial||[])].sort((a,b)=> new Date(b.timestamp) - new Date(a.timestamp))
  );
  const todasLasFotos = historial.filter(h=>h.esFotoGrupo).flatMap(h=>h.urls);
  const [fotoAbierta, setFotoAbierta] = useState(null);
  const colorHeader = p.estado==="entregado" ? C.green
    : p.estado==="no_entregado" ? C.red
    : C.navy;

  return (
    <div onClick={onClose} style={{ position:"fixed", inset:0, background:"#0D1E3DBB",
      zIndex:1000, display:"flex", alignItems:"flex-start", justifyContent:"center",
      padding:"40px 16px", overflowY:"auto" }}>
      <div onClick={e=>e.stopPropagation()} style={{ background:C.bg, borderRadius:16,
        width:"100%", maxWidth:640, boxShadow:"0 20px 60px #00000060" }}>

        <div style={{ background:colorHeader, padding:"16px 20px", borderRadius:"16px 16px 0 0",
          display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <div>
            <div style={{ fontSize:18, fontWeight:900, color:"#FFFFFF" }}>{p.omd}</div>
            <span style={{ fontSize:11, padding:"2px 10px", borderRadius:20, fontWeight:700,
              background:"rgba(255,255,255,0.22)", color:"#FFFFFF" }}>
              {ESTADOS[p.estado]?.label || p.estado}
            </span>
          </div>
          <button onClick={onClose}
            style={{ background:"none", border:"1px solid rgba(255,255,255,0.4)", color:"#FFFFFF",
              width:32, height:32, borderRadius:8, fontSize:16, cursor:"pointer" }}>✕</button>
        </div>

        <div style={{ padding:20 }}>
          <div style={{ background:C.white, borderRadius:14, padding:18,
            marginBottom:12, border:`1px solid #E2E8F0`,
            borderLeft:`4px solid ${C.gold}` }}>
            <div style={{ fontSize:11, fontWeight:700, color:C.navy, textTransform:"uppercase",
              letterSpacing:"0.8px", marginBottom:12 }}><Ico n="package" size={15} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>Destinatario</div>
            <div style={{ fontSize:16, fontWeight:800, color:C.textPri, marginBottom:4 }}>
              {p.dest_nombre}
            </div>
            <div style={{ fontSize:13, color:C.textSec, marginBottom:4 }}>
              <Ico n="pin" size={15} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>{p.dest_direccion}
            </div>
            {p.dest_referencia && (
              <div style={{ fontSize:12, color:C.textMut, marginBottom:4 }}>
                <Ico n="home" size={15} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>Ref: {p.dest_referencia}
              </div>
            )}
            <div style={{ fontSize:13, color:C.textSec }}>
              <Ico n="building" size={15} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>{p.dest_distrito}
            </div>
          </div>

          <div style={{ background:C.white, borderRadius:14, padding:18,
            marginBottom:12, border:`1px solid #E2E8F0` }}>
            <div style={{ fontSize:11, fontWeight:700, color:C.navy, textTransform:"uppercase",
              letterSpacing:"0.8px", marginBottom:12 }}><Ico n="filetext" size={15} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>Paquete</div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
              <div>
                <div style={{ fontSize:10, color:C.textMut, textTransform:"uppercase" }}>Peso</div>
                <div style={{ fontSize:14, fontWeight:600, color:C.textPri }}>{p.peso_kg?p.peso_kg+" kg":"—"}</div>
              </div>
              <div>
                <div style={{ fontSize:10, color:C.textMut, textTransform:"uppercase" }}>Tipo de servicio</div>
                <div style={{ fontSize:14, fontWeight:600, color:C.textPri }}>
                  {TIPOS_SERVICIO[p.tipo_servicio]?.label || "—"}
                </div>
              </div>
              {p.cliente_referencia && (
                <div>
                  <div style={{ fontSize:10, color:C.textMut, textTransform:"uppercase" }}>N° de orden (tuyo)</div>
                  <div style={{ fontSize:14, fontWeight:600, color:C.textPri }}>{p.cliente_referencia}</div>
                </div>
              )}
            </div>
            {p.cobro_destino && (
              <div style={{ marginTop:14, background:"#FFF7ED",
                border:"2px solid #FED7AA", borderRadius:10, padding:"12px 14px" }}>
                <div style={{ fontSize:12, fontWeight:700, color:"#C2410C", marginBottom:2 }}>
                  <Ico n="banknote" size={15} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>COBRO EN DESTINO (COD)
                </div>
                <div style={{ fontSize:20, fontWeight:900, color:"#C2410C" }}>
                  S/ {p.monto_cobrar}
                </div>
              </div>
            )}
            {p.estado==="no_entregado" && p.motivo_no_entrega && (
              <div style={{ marginTop:14, background:"#FEF2F2",
                border:"2px solid #FECACA", borderRadius:10, padding:"12px 14px" }}>
                <div style={{ fontSize:12, fontWeight:700, color:C.red, marginBottom:2 }}>
                  <Ico n="alert" size={15} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>NO ENTREGADO
                </div>
                <div style={{ fontSize:13, color:"#991B1B" }}>{p.motivo_no_entrega}</div>
              </div>
            )}
            {p.repartidor_nombre && (
              <div style={{ marginTop:14, fontSize:12, color:C.textSec }}>
                <Ico n="bike" size={15} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>Repartidor asignado: <strong>{p.repartidor_nombre}</strong>
              </div>
            )}
          </div>

          <div style={{ background:C.white, borderRadius:14, padding:18,
            border:`1px solid #E2E8F0` }}>
            <div style={{ fontSize:11, fontWeight:700, color:C.navy, textTransform:"uppercase",
              letterSpacing:"0.8px", marginBottom:12 }}><Ico n="clock" size={15} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>Historial y evidencias</div>
            {historial.length===0 ? (
              <div style={{ fontSize:12, color:C.textMut, textAlign:"center", padding:"12px 0" }}>
                Sin eventos registrados aún.
              </div>
            ) : (
              <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                {historial.map((h,i)=>(
                  <div key={i} style={{ display:"flex", gap:10, alignItems:"flex-start",
                    borderBottom: i<historial.length-1 ? "1px solid #F1F5F9" : "none",
                    paddingBottom:10 }}>
                    <span style={{ fontSize:16 }}><Ico n={ICONOS_HIST[h.tipo]||"clock"} size={16}/></span>
                    <div style={{ flex:1 }}>
                      <div style={{ fontSize:12, fontWeight:600, color:C.textPri }}>
                        {h.tipo==="llamada" && "Llamada al destinatario"}
                        {h.tipo==="whatsapp" && "Mensaje de WhatsApp"}
                        {h.tipo==="estado" && h.detalle}
                        {h.esFotoGrupo && "Fotos de evidencia"}
                      </div>
                      <div style={{ fontSize:11, color:C.textMut }}>
                        {fmt.fechaHora(h.timestamp)}
                      </div>
                      {h.esFotoGrupo && (
                        <div style={{ display:"flex", gap:8, marginTop:6, flexWrap:"wrap" }}>
                          {h.urls.map((url,ui)=>(
                            <img key={ui} src={url} alt="" style={{ width:90, height:90, objectFit:"cover",
                              borderRadius:6, border:"1px solid #E2E8F0", cursor:"pointer" }}
                              onClick={()=>setFotoAbierta(todasLasFotos.indexOf(url))}/>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {fotoAbierta !== null && (
        <div onClick={e=>{ e.stopPropagation(); setFotoAbierta(null); }}
          style={{ position:"fixed", inset:0, background:"#000000EE", zIndex:2000,
            display:"flex", alignItems:"center", justifyContent:"center" }}>
          <button onClick={e=>{ e.stopPropagation(); setFotoAbierta(null); }}
            style={{ position:"absolute", top:16, right:16, background:"none", border:"none",
              color:"#fff", fontSize:28, cursor:"pointer", zIndex:1 }}>✕</button>

          <div style={{ position:"absolute", top:16, left:0, right:0, textAlign:"center",
            color:"#fff", fontSize:13, fontWeight:600 }}>
            {fotoAbierta+1} / {todasLasFotos.length}
          </div>

          {fotoAbierta > 0 && (
            <button onClick={(e)=>{ e.stopPropagation(); setFotoAbierta(f=>f-1); }}
              style={{ position:"absolute", left:8, top:"50%", transform:"translateY(-50%)",
                background:"#FFFFFF22", border:"none", color:"#fff", fontSize:26,
                width:44, height:44, borderRadius:"50%", cursor:"pointer" }}>‹</button>
          )}
          {fotoAbierta < todasLasFotos.length-1 && (
            <button onClick={(e)=>{ e.stopPropagation(); setFotoAbierta(f=>f+1); }}
              style={{ position:"absolute", right:8, top:"50%", transform:"translateY(-50%)",
                background:"#FFFFFF22", border:"none", color:"#fff", fontSize:26,
                width:44, height:44, borderRadius:"50%", cursor:"pointer" }}>›</button>
          )}

          <img src={todasLasFotos[fotoAbierta]} alt=""
            onClick={e=>e.stopPropagation()}
            style={{ maxWidth:"90%", maxHeight:"80%", objectFit:"contain", borderRadius:8 }}/>
        </div>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
// APP PRINCIPAL
// ══════════════════════════════════════════════════════════════
export default function BoazCliente() {
  const [contacto, setContacto] = useState(null);
  const [pedidos, setPedidos] = useState([]);
  const [pedidoSel, setPedidoSel] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [vista, setVista] = useState("consulta"); // consulta | carga

  const cargar = useCallback(async () => {
    if (!contacto?.empresa_id) return;
    setCargando(true);
    const { data } = await rpcCli("cli_pedidos");
    if (Array.isArray(data)) setPedidos(data);
    setCargando(false);
  },[contacto]);

  useEffect(() => { cargar(); }, [cargar]);

  useEffect(() => {
    if (!contacto) return;
    // Actualización periódica silenciosa (cada 30 s, solo con la pestaña visible)
    const t = setInterval(async () => {
      if (document.visibilityState !== "visible") return;
      const { data } = await rpcCli("cli_pedidos");
      if (Array.isArray(data)) setPedidos(data);
    }, 30000);
    const exp = () => { setTokenCli(null); setContacto(null); };
    window.addEventListener("boaz-sesion-expirada", exp);
    return () => { clearInterval(t); window.removeEventListener("boaz-sesion-expirada", exp); };
  },[contacto]);

  if (!contacto) return <Login onLogin={setContacto} />;

  return (
    <div style={{ minHeight:"100vh", background:C.bg,
      fontFamily:"'Segoe UI','Inter',sans-serif" }}>

      <div style={{ background:C.navy, padding:"14px 24px",
        display:"flex", alignItems:"center", justifyContent:"space-between",
        position:"sticky", top:0, zIndex:100,
        boxShadow:"0 2px 12px #0D1E3D44" }}>
        <div>
          <div style={{ display:"flex", alignItems:"center", gap:4, fontSize:18, fontWeight:900 }}>
            <span style={{ color:"#E8EAF0" }}>BOA</span>
            <span style={{ color:C.gold }}>Z</span>
            <span style={{ fontSize:11, color:C.textMut, fontWeight:500, marginLeft:4 }}>Portal Cliente</span>
          </div>
          <div style={{ fontSize:11, color:C.textMut, marginTop:2 }}>
            {contacto.empresa?.nombre || "—"}
          </div>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:14 }}>
          <div style={{ fontSize:12, color:C.textMut, textAlign:"right" }}>
            {contacto.nombres} {contacto.apellidos?.[0]}.
          </div>
          <button onClick={()=>{setContacto(null); setPedidoSel(null);}}
            style={{ background:"none", border:"1px solid #1E3560",
              color:C.textMut, padding:"6px 14px", borderRadius:8,
              fontSize:11, cursor:"pointer" }}>Salir</button>
        </div>
      </div>

      <div style={{ background:C.white, borderBottom:`1px solid ${C.border}`,
        padding:"0 24px", display:"flex", gap:4 }}>
        {[
          { id:"consulta", label:<><Ico n="filetext" size={16} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>Consultar pedidos</> },
          { id:"reportes", label:<><Ico n="trend" size={16} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>Reportes</> },
          { id:"carga", label:<><Ico n="upload" size={16} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>Cargar pedidos</> },
        ].map(t=>(
          <button key={t.id} onClick={()=>setVista(t.id)}
            style={{ background:"none", border:"none", cursor:"pointer",
              padding:"14px 16px", fontSize:13, fontWeight:700,
              color: vista===t.id ? C.navy : C.textMut,
              borderBottom: vista===t.id ? `3px solid ${C.gold}` : "3px solid transparent" }}>
            {t.label}
          </button>
        ))}
      </div>

      {cargando && pedidos.length===0 ? (
        <div style={{ padding:60, textAlign:"center", color:C.textMut, fontSize:13 }}>
          Cargando pedidos...
        </div>
      ) : vista==="carga" ? (
        <CargaMasiva empresaId={contacto.empresa_id} empresa={contacto.empresa} onCargaCompleta={()=>{ cargar(); }}/>
      ) : vista==="reportes" ? (
        <Reportes pedidos={pedidos} contacto={contacto}/>
      ) : (
        <Dashboard pedidos={pedidos} onVerPedido={setPedidoSel} empresa={contacto.empresa}/>
      )}

      {pedidoSel && (
        <DetalleModal
          pedido={pedidos.find(p=>p.id===pedidoSel.id) || pedidoSel}
          onClose={()=>setPedidoSel(null)}
        />
      )}
    </div>
  );
}
