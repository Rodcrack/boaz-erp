// ══════════════════════════════════════════════════════════════
// BOAZ APP — App móvil del repartidor (PWA)
// v3 — flujo asignado→en_ruta→entregado/no_entregado, evidencias
// fotográficas, GPS, historial de contactos, cola offline,
// liquidación COD
// ══════════════════════════════════════════════════════════════
import { useState, useEffect, useCallback, useRef } from "react";
import { createClient } from "@supabase/supabase-js";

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
  check:'<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  clock:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  dollar:'<path d="M12 2v20"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
  filetext:'<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
  flag:'<path d="M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528"/>',
  home:'<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  image:'<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
  mail:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  map:'<path d="M9 3 3 5v16l6-2 6 2 6-2V3l-6 2-6-2z"/><path d="M9 3v16"/><path d="M15 5v16"/>',
  message:'<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  mic:'<path d="M12 19v3"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><rect x="9" y="2" width="6" height="13" rx="3"/>',
  package:'<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/><path d="M12 22V12"/><path d="m3.3 7 8.7 5 8.7-5"/>',
  phone:'<path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384"/>',
  pin:'<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
  play:'<polygon points="6 3 20 12 6 21 6 3"/>',
  refresh:'<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  save:'<path d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7"/><path d="M7 3v4a1 1 0 0 0 1 1h7"/>',
  search:'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  tag:'<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><path d="M7.5 7.5h.01"/>',
  target:'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  truck:'<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
  user:'<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  xcircle:'<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>',
  warehouse:'<path d="M22 8.35V20a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8.35A2 2 0 0 1 3.26 6.5l8-3.2a2 2 0 0 1 1.48 0l8 3.2A2 2 0 0 1 22 8.35Z"/><path d="M6 18h12"/><path d="M6 14h12"/><rect width="12" height="12" x="6" y="10"/>',
  undo:'<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11"/>',
  swap:'<path d="m16 3 4 4-4 4"/><path d="M20 7H4"/><path d="m8 21-4-4 4-4"/><path d="M4 17h16"/>',
  scan:'<path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M7 8v8"/><path d="M11 8v8"/><path d="M15 8v8"/>'
};
function Ico({ n, size=18, color="currentColor", sw=1.8, style }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw}
    strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink:0, display:"block", ...style }}
    dangerouslySetInnerHTML={{ __html: ICONOS[n] || "" }}/>;
}

// Sesión segura: el token se obtiene al iniciar sesión y viaja en cada llamada.
let _tokenApp = null;
const setTokenApp = (t) => { _tokenApp = t; };
const rpcApp = async (nombre, args = {}) => {
  const res = await sb.rpc(nombre, { p_token: _tokenApp, ...args });
  if (res.error && /sesion_invalida/.test(res.error.message || "")) {
    window.dispatchEvent(new Event("boaz-sesion-expirada"));
  }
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

// ── TIPOS DE OPERACIÓN ──────────────────────────────────────────
// Cada tipo tiene su propio flujo de evidencia, sus motivos de falla y su código (ENT, REC, INV, CAM).
const TIPOS_OP = {
  entrega:     { cod:"ENT", label:"Entrega",           verbo:"Entregar",   ok:"Entregado",        fail:"No entregado",        btnOk:"Marcar entregado",    btnFail:"No entregado",          icon:"package",   color:"#2563EB", bg:"#EFF6FF" },
  recoleccion: { cod:"REC", label:"Recolección",       verbo:"Recolectar", ok:"Recolectado",      fail:"No recolectado",      btnOk:"Confirmar recolección", btnFail:"No se pudo recolectar", icon:"warehouse", color:"#0F766E", bg:"#F0FDFA" },
  inversa:     { cod:"INV", label:"Logística inversa", verbo:"Retirar",    ok:"Retirado",         fail:"No retirado",         btnOk:"Confirmar retiro",    btnFail:"No se pudo retirar",    icon:"undo",      color:"#7C3AED", bg:"#F5F3FF" },
  cambio:      { cod:"CAM", label:"Cambio",            verbo:"Cambiar",    ok:"Cambio realizado", fail:"Cambio no realizado", btnOk:"Confirmar cambio",    btnFail:"Cambio no realizado",   icon:"swap",      color:"#BE185D", bg:"#FDF2F8" },
};
const tipoDe = (p) => (p && TIPOS_OP[p.tipo_operacion]) ? p.tipo_operacion : "entrega";
const etiquetaEstado = (p) => { const t = TIPOS_OP[tipoDe(p)]; return p.estado==="entregado" ? t.ok : p.estado==="no_entregado" ? t.fail : (ESTADOS[p.estado]?.label || p.estado); };
const MOTIVOS_POR_TIPO = {
  recoleccion: ["Mercadería no estaba lista", "Local cerrado / sin atención", "Sin guía o documentos", "Cliente reprogramó la recolección", "Dirección incorrecta / no ubicable", "Otro"],
  inversa: ["Cliente ausente", "Cliente no entregó el producto", "Producto no coincide con lo solicitado", "Producto incompleto o dañado (no se aceptó)", "Cliente reprogramó", "Dirección incorrecta / no ubicable", "Otro"],
  cambio: ["Cliente ausente", "Cliente no entregó el producto anterior", "Cliente rechazó el producto nuevo", "Cliente reprogramó", "Dirección incorrecta / no ubicable", "Otro"],
};
const ESTADOS_PRODUCTO = ["Completo y en buen estado", "Con daños visibles", "Incompleto (faltan piezas o accesorios)", "Sin empaque original"];
function EtiquetaTipo({ p, size=10 }) {
  const k = tipoDe(p); if (k==="entrega") return null; const t = TIPOS_OP[k];
  return <span style={{ display:"inline-flex", alignItems:"center", gap:4, fontSize:size, fontWeight:800, padding:"2px 8px", borderRadius:6, background:t.bg, color:t.color, whiteSpace:"nowrap" }}><Ico n={t.icon} size={size+2}/>{t.label}</span>;
}

const MOTIVOS_NO_ENTREGA = [
  "Cliente ausente",
  "Dirección incorrecta / no ubicable",
  "Rechazado por el cliente",
  "Cliente reprogramó entrega",
  "Zona de riesgo / acceso restringido",
  "Producto dañado",
  "Documentación incompleta",
  "Otro",
];

const fmt = {
  fecha: (d) => {
    if (!d) return "—";
    const str = typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d) ? d+"T00:00:00" : d;
    return new Date(str).toLocaleDateString("es-PE",{day:"numeric",month:"short"});
  },
  hora:  (d) => d ? new Date(d).toLocaleTimeString("es-PE",{hour:"2-digit",minute:"2-digit"}) : "",
  fechaHora: (d) => d ? new Date(d).toLocaleString("es-PE",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}) : "",
};

const ICONOS_HIST = {
  llamada:"phone", whatsapp:"message", estado:"refresh",
  foto_entrega:"camera", foto_no_entrega:"camera",
};

// ── HELPERS: GPS, COMPRESIÓN, COLA OFFLINE ─────────────────────
function obtenerGPS() {
  return new Promise((resolve) => {
    if (!navigator.geolocation) return resolve(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => resolve(null),
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 15000 }
    );
  });
}

function comprimirImagen(file, maxWidth = 900, calidad = 0.72) {
  return new Promise((resolve, reject) => {
    const limite = setTimeout(() => {
      reject(new Error("La foto tardó demasiado en procesarse. Intenta con otra foto o revisa tu conexión."));
    }, 20000);

    const reader = new FileReader();
    reader.onerror = () => {
      clearTimeout(limite);
      reject(new Error("No se pudo leer el archivo de la foto."));
    };
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = () => {
        clearTimeout(limite);
        reject(new Error("La foto está dañada o en un formato no compatible. Vuelve a tomarla."));
      };
      img.onload = () => {
        try {
          const scale = Math.min(1, maxWidth / img.width);
          const canvas = document.createElement("canvas");
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          canvas.toBlob((blob) => {
            clearTimeout(limite);
            if (blob) resolve(blob);
            else reject(new Error("No se pudo comprimir la foto."));
          }, "image/jpeg", calidad);
        } catch (err) {
          clearTimeout(limite);
          reject(err);
        }
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

function blobToBase64(blob) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.readAsDataURL(blob);
  });
}

async function base64ToBlob(base64) {
  const r = await fetch(base64);
  return r.blob();
}

const QUEUE_KEY = "boaz_pending_sync_v1";
function leerCola() {
  try { return JSON.parse(localStorage.getItem(QUEUE_KEY) || "[]"); }
  catch { return []; }
}
function guardarCola(q) { localStorage.setItem(QUEUE_KEY, JSON.stringify(q)); }
function encolar(accion) {
  const q = leerCola();
  q.push({ ...accion, _id: Date.now() + "_" + Math.random().toString(36).slice(2) });
  guardarCola(q);
  return q.length;
}

async function subirFotosYUrls(pedidoId, tipoEvento, blobsOBase64) {
  const subidas = blobsOBase64.map(async (blob, i) => {
    if (typeof blob === "string") blob = await base64ToBlob(blob);
    const path = `${pedidoId}/${tipoEvento}_${Date.now()}_${i}_${Math.random().toString(36).slice(2,6)}.jpg`;
    const { error } = await sb.storage.from("evidencias").upload(path, blob, { upsert: false, contentType: "image/jpeg" });
    if (error) throw error;
    const { data } = sb.storage.from("evidencias").getPublicUrl(path);
    return data.publicUrl;
  });
  return Promise.all(subidas);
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

// Guarda un cambio de estado (entregado / no_entregado) con sus fotos y GPS.
// Intenta online primero; si falla, encola en localStorage (con las fotos
// ya comprimidas en base64) para sincronizar cuando vuelva la conexión.
function pareceProblemaDeConexion(e) {
  if (typeof navigator !== "undefined" && navigator.onLine === false) return true;
  const msg = (e?.message || "").toLowerCase();
  return /network|fetch|failed to fetch|conexi[oó]n|internet|timeout/.test(msg);
}

async function guardarEvidenciaYEstado({ pedidoId, nuevoEstado, fotosFiles, motivo, responsable, recibidoPor, comentario, tipoOp="entrega", datosOp=null, recoleccionIds=null }) {
  const [gpsPos, comprimidas] = await Promise.all([
    obtenerGPS(),
    Promise.all(fotosFiles.map(f => comprimirImagen(f.file))),
  ]);
  const timestamp = new Date().toISOString();

  const payload = { estado: nuevoEstado };
  if (nuevoEstado === "entregado") {
    payload.fecha_entrega = timestamp;
    payload.recibido_por = recibidoPor;
    payload.comentario_entrega = comentario || null;
  }
  if (nuevoEstado === "no_entregado") {
    payload.motivo_no_entrega = motivo;
    payload.comentario_no_entrega = comentario || null;
  }
  // Datos propios del tipo (bultos, estado del producto, quién entregó…) y paso al almacén Boaz
  if (datosOp && Object.keys(datosOp).length) payload.datos_operacion = datosOp;
  if (nuevoEstado === "entregado" && (tipoOp === "inversa" || tipoOp === "cambio")) payload.almacen_estado = "por_recibir";
  const T = TIPOS_OP[tipoOp] || TIPOS_OP.entrega;
  const tipoEvento = nuevoEstado === "entregado" ? "foto_entrega" : "foto_no_entrega";
  const extraTxt = datosOp ? [datosOp.bultos_recogidos!=null && `${datosOp.bultos_recogidos} bulto(s)`, datosOp.estado_producto && `producto: ${datosOp.estado_producto.toLowerCase()}`].filter(Boolean).join(", ") : "";
  const detalleEvento = nuevoEstado === "entregado"
    ? (tipoOp==="entrega" ? `Entregado a ${recibidoPor}` : `${T.ok}${recibidoPor ? (tipoOp==="cambio" ? " — recibió "+recibidoPor : " — entregó "+recibidoPor) : ""}${extraTxt ? " ("+extraTxt+")" : ""}`) + (comentario ? " — "+comentario : "")
    : `${T.fail}: ${motivo}${comentario ? " — "+comentario : ""}`;

  try {
    const urls = await subirFotosYUrls(pedidoId, tipoEvento, comprimidas);
    const eventos = [
      { tipo: "estado", detalle: detalleEvento, timestamp, lat: gpsPos?.lat, lng: gpsPos?.lng },
      ...urls.map((u) => ({ tipo: tipoEvento, url: u, timestamp, lat: gpsPos?.lat, lng: gpsPos?.lng })),
    ];
    const { error } = await rpcApp("rep_pedido_actualizar", { p_ids: [pedidoId], p_cambios: payload, p_eventos: eventos });
    if (error) throw error;
    if (recoleccionIds && recoleccionIds.length) await completarRecoleccion(pedidoId, recoleccionIds);
    return { ok: true, offline: false };
  } catch (e) {
    if (!pareceProblemaDeConexion(e)) {
      // No parece un problema de conexión real — no lo escondemos en la cola
      // offline. Dejamos que el error real llegue a quien llamó esta función.
      throw e;
    }
    const fotosBase64 = [];
    for (const blob of comprimidas) fotosBase64.push(await blobToBase64(blob));
    encolar({
      tipo: "evidencia", pedidoId, payload, tipoEvento, detalleEvento,
      timestamp, lat: gpsPos?.lat, lng: gpsPos?.lng, fotosBase64, recoleccionIds: recoleccionIds || null,
    });
    return { ok: true, offline: true };
  }
}

// Marca como recolectadas las entregas que se recogieron (no bloquea si falta el SQL nuevo)
async function completarRecoleccion(recoleccionId, ids) {
  try { await rpcApp("rep_recoleccion_completar", { p_recoleccion: recoleccionId, p_ids: ids }); } catch (e) { console.warn("recolección:", e); }
}

async function registrarContacto(pedidoId, tipo) {
  const gpsPos = await obtenerGPS();
  const evento = { tipo, timestamp: new Date().toISOString(), lat: gpsPos?.lat, lng: gpsPos?.lng };
  try {
    const { error } = await rpcApp("rep_pedido_actualizar", { p_ids: [pedidoId], p_cambios: {}, p_eventos: [evento] });
    if (error) throw error;
  } catch (e) {
    encolar({ tipo: "contacto", pedidoId, evento });
  }
}

async function iniciarRutaMasivo(pedidoIds) {
  const gpsPos = await obtenerGPS();
  const timestamp = new Date().toISOString();
  const payload = { estado: "en_ruta", fecha_inicio_ruta: timestamp };
  try {
    const { error } = await rpcApp("rep_pedido_actualizar", { p_ids: pedidoIds, p_cambios: payload, p_eventos: [] });
    if (error) throw error;
    return { ok: true, offline: false };
  } catch (e) {
    encolar({ tipo: "iniciar_ruta", pedidoIds, payload, timestamp, lat: gpsPos?.lat, lng: gpsPos?.lng });
    return { ok: true, offline: true };
  }
}

// ── RUTEO: distancia y vecino más cercano ──────────────────────
function distanciaKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2-lat1) * Math.PI/180;
  const dLng = (lng2-lng1) * Math.PI/180;
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLng/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

// Ordena por vecino más cercano partiendo del origen (GPS del repartidor).
// Requiere que TODOS los pedidos tengan dest_lat/dest_lng.
function rutaPorVecinoCercano(pedidos, origen) {
  const restantes = [...pedidos];
  const ruta = [];
  let actual = origen;
  while (restantes.length) {
    let mejorIdx = 0, mejorDist = Infinity;
    restantes.forEach((p,i) => {
      const d = distanciaKm(actual.lat, actual.lng, p.dest_lat, p.dest_lng);
      if (d < mejorDist) { mejorDist = d; mejorIdx = i; }
    });
    const siguiente = restantes.splice(mejorIdx,1)[0];
    ruta.push(siguiente);
    actual = { lat: siguiente.dest_lat, lng: siguiente.dest_lng };
  }
  return ruta;
}

// Ruteo automático: usa GPS+coordenadas si están disponibles (óptimo real);
// si faltan coordenadas, agrupa por distrito/dirección (aproximación básica).
async function calcularRutaAutomatica(pedidos) {
  const todosConCoords = pedidos.every(p => p.dest_lat && p.dest_lng);
  if (todosConCoords) {
    const gps = await obtenerGPS();
    if (gps) {
      return { ruta: rutaPorVecinoCercano(pedidos, gps), optimo: true };
    }
  }
  const ordenados = [...pedidos].sort((a,b) =>
    (a.dest_distrito||"").localeCompare(b.dest_distrito||"") ||
    (a.dest_direccion||"").localeCompare(b.dest_direccion||"")
  );
  return { ruta: ordenados, optimo: false };
}

async function guardarOrdenRuta(pedidosEnOrden) {
  await rpcApp("rep_guardar_orden", { p_ids: pedidosEnOrden.map(p => p.id) });
}

async function procesarCola() {
  const q = leerCola();
  if (!q.length) return { ok: 0, fail: 0 };
  const restantes = [];
  let ok = 0;
  for (const accion of q) {
    try {
      if (accion.tipo === "iniciar_ruta") {
        const { error } = await rpcApp("rep_pedido_actualizar", { p_ids: accion.pedidoIds, p_cambios: accion.payload, p_eventos: [] });
        if (error) throw error;
        ok++;
        continue;
      }
      if (accion.tipo === "contacto") {
        const { error } = await rpcApp("rep_pedido_actualizar", { p_ids: [accion.pedidoId], p_cambios: {}, p_eventos: [accion.evento] });
        if (error) throw error;
        ok++;
        continue;
      }
      if (accion.tipo === "evidencia") {
        const urls = await subirFotosYUrls(accion.pedidoId, accion.tipoEvento, accion.fotosBase64 || []);
        const eventos = [
          { tipo: "estado", detalle: accion.detalleEvento, timestamp: accion.timestamp, lat: accion.lat, lng: accion.lng },
          ...urls.map((u) => ({ tipo: accion.tipoEvento, url: u, timestamp: accion.timestamp, lat: accion.lat, lng: accion.lng })),
        ];
        const { error } = await rpcApp("rep_pedido_actualizar", { p_ids: [accion.pedidoId], p_cambios: accion.payload, p_eventos: eventos });
        if (error) throw error;
        if (accion.recoleccionIds && accion.recoleccionIds.length) await completarRecoleccion(accion.pedidoId, accion.recoleccionIds);
        ok++;
        continue;
      }
      restantes.push(accion); // tipo desconocido, no se pierde
    } catch (e) {
      restantes.push(accion);
    }
  }
  guardarCola(restantes);
  return { ok, fail: restantes.length };
}

// ── PANTALLA LOGIN ─────────────────────────────────────────────
function Login({ onLogin }) {
  const [usuario, setUsuario] = useState("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  const entrar = async () => {
    if (!usuario.trim() || !pin.trim()) { setError("Ingresa tu usuario y PIN"); return; }
    setCargando(true); setError("");
    const { data, error: err } = await sb.rpc("verificar_login_repartidor", {
      p_usuario: usuario.trim(), p_pin: pin.trim(),
    });
    setCargando(false);
    if (err || !data || data.length===0) { setError("Usuario o PIN incorrecto"); return; }
    setTokenApp(data[0].token);
    onLogin(data[0]);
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
          Portal Repartidor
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
          style={{ width:"100%", background:`linear-gradient(135deg,${C.gold},${C.goldDk})`,
            border:"none", color:C.navy, padding:14, borderRadius:12,
            fontSize:15, fontWeight:800, cursor: cargando?"default":"pointer", letterSpacing:"0.5px" }}>
          {cargando ? "Ingresando..." : "Entrar →"}
        </button>

        <div style={{ textAlign:"center", marginTop:16, fontSize:11, color:"#2A3F60" }}>
          ¿Problemas? Llama a Boaz: +51 960 622 471
        </div>
      </div>
    </div>
  );
}

// ── CÁMARA EN VIVO (no depende del selector del teléfono) ──────
function CamaraEnVivo({ onFoto, onCerrar, onFallback }) {
  const videoRef = useRef();
  const streamRef = useRef(null);
  const [listo, setListo] = useState(false);
  const [fotosTomadas, setFotosTomadas] = useState(0);
  useEffect(() => {
    let cancelado = false;
    (async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error("sin soporte");
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" }, width: { ideal: 1600 }, height: { ideal: 1200 } }, audio: false });
        if (cancelado) { stream.getTracks().forEach(t=>t.stop()); return; }
        streamRef.current = stream;
        if (videoRef.current) { videoRef.current.srcObject = stream; await videoRef.current.play().catch(()=>{}); }
        setListo(true);
      } catch (e) { onFallback(e); }
    })();
    return () => { cancelado = true; streamRef.current?.getTracks().forEach(t=>t.stop()); };
  }, []);
  const tomar = () => {
    const v = videoRef.current;
    if (!v || !v.videoWidth) return;
    const c = document.createElement("canvas");
    c.width = v.videoWidth; c.height = v.videoHeight;
    c.getContext("2d").drawImage(v, 0, 0);
    c.toBlob(b => {
      if (!b) return;
      onFoto(new File([b], `foto_${Date.now()}.jpg`, { type:"image/jpeg" }));
      setFotosTomadas(n=>n+1);
    }, "image/jpeg", 0.85);
  };
  return (
    <div style={{ position:"fixed", inset:0, zIndex:10000, background:"#000", display:"flex", flexDirection:"column" }}>
      <video ref={videoRef} playsInline muted style={{ flex:1, width:"100%", objectFit:"cover", minHeight:0 }}/>
      {!listo && <div style={{ position:"absolute", top:"45%", width:"100%", textAlign:"center", color:"#fff", fontSize:14 }}>Abriendo cámara…</div>}
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-around", padding:"16px 12px 28px", background:"#000" }}>
        <div style={{ color:"#fff", fontSize:13, width:80 }}>{fotosTomadas>0 ? <><Ico n="camera" size={16} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>{`${fotosTomadas} foto(s)`}</> : ""}</div>
        <button onClick={tomar} disabled={!listo} aria-label="Tomar foto"
          style={{ width:70, height:70, borderRadius:"50%", border:"5px solid #fff", background:"#ffffff55", cursor:"pointer" }}/>
        <button onClick={onCerrar}
          style={{ width:80, background:"none", border:"1px solid #fff", color:"#fff", borderRadius:10, padding:"10px 0", fontSize:13, fontWeight:700 }}>
          {fotosTomadas>0 ? "Listo ✓" : "Cerrar"}
        </button>
      </div>
    </div>
  );
}

// ── COMPONENTE: CAPTURA DE FOTOS ───────────────────────────────
function CapturaFotos({ fotos, setFotos, minimo = 2, label = "Evidencias" }) {
  const inputCamara = useRef();
  const inputGaleria = useRef();
  const inputEscaner = useRef();
  const [camaraVivo, setCamaraVivo] = useState(false);
  const [procesando, setProcesando] = useState(false);
  const [errorEscaneo, setErrorEscaneo] = useState("");
  const agregarFotos = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!files.length) return;
    setProcesando(true);
    // Convierte todas las fotos elegidas (HEIC → JPEG si hace falta) en paralelo
    // y las agrega todas juntas, en vez de una por una.
    setErrorEscaneo("");
    let fallidas = 0;
    const resultados = await Promise.all(files.map(async f => {
      try { return await copiarEnMemoria(await convertirSiEsHeic(f)); }
      catch (err) { fallidas++; return null; }
    }));
    const archivosFinales = resultados.filter(Boolean);
    setProcesando(false);
    if (fallidas) setErrorEscaneo(`${fallidas} foto(s) no se pudieron leer. Vuelve a elegirlas o tómalas con la cámara.`);
    setFotos(prev => [...prev, ...archivosFinales.map(archivo => ({
      file: archivo, preview: URL.createObjectURL(archivo), rota:false,
    }))]);
  };
  const agregarEscaneados = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!files.length) return;
    setProcesando(true);
    setErrorEscaneo("");
    try {
      const archivosFinales = await Promise.all(files.map(async f => {
        const convertido = await copiarEnMemoria(await convertirSiEsHeic(f));
        return await escanearDocumento(convertido);
      }));
      setFotos(prev => [...prev, ...archivosFinales.map(archivo => ({
        file: archivo, preview: URL.createObjectURL(archivo), rota:false,
      }))]);
    } catch (err) {
      setErrorEscaneo(err.message || "No se pudo escanear el documento. Vuelve a intentarlo.");
    }
    setProcesando(false);
  };
  const marcarRota = (i) => setFotos(prev => prev.map((f,idx)=> idx===i ? { ...f, rota:true } : f));
  const quitar = (i) => setFotos(prev => prev.filter((_,idx)=>idx!==i));
  const completo = fotos.length >= minimo;
  const hayRotas = fotos.some(f=>f.rota);

  return (
    <div>
      <div style={{ fontSize:11, fontWeight:700, color: completo?C.green:C.navy,
        textTransform:"uppercase", marginBottom:8 }}>
        <Ico n="camera" size={15} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>{label} — {fotos.length}/{minimo} mínimo {completo && "✓"}
      </div>
      <div style={{ display:"flex", flexWrap:"wrap", gap:8, marginBottom:10 }}>
        {fotos.map((f,i)=>(
          <div key={i} style={{ position:"relative", width:70, height:70 }}>
            {f.rota ? (
              <div style={{ width:70, height:70, borderRadius:8, border:`2px solid ${C.red}`,
                background:"#FEF2F2", display:"flex", alignItems:"center", justifyContent:"center",
                fontSize:22 }}><Ico n="alert" size={22} style={{ display:"inline-block", verticalAlign:"middle" }}/></div>
            ) : (
              <img src={f.preview} alt="" onError={()=>marcarRota(i)}
                style={{ width:70, height:70, objectFit:"cover",
                borderRadius:8, border:"1px solid #E2E8F0" }}/>
            )}
            <button onClick={()=>quitar(i)} style={{ position:"absolute", top:-6, right:-6,
              width:20, height:20, borderRadius:"50%", background:C.red, color:"#fff",
              border:"none", fontSize:11, cursor:"pointer", lineHeight:"20px" }}>×</button>
          </div>
        ))}
      </div>
      {hayRotas && (
        <div style={{ fontSize:11, color:C.red, marginBottom:8, fontWeight:600 }}>
          <Ico n="alert" size={15} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>Una o más fotos no cargaron bien. Quítalas (×) y vuelve a tomarlas antes de guardar.
        </div>
      )}
      {procesando && (
        <div style={{ fontSize:11, color:C.gold, marginBottom:8, fontWeight:600 }}>
          Procesando foto...
        </div>
      )}
      {errorEscaneo && (
        <div style={{ fontSize:11, color:C.red, marginBottom:8, fontWeight:600 }}>
          <Ico n="alert" size={15} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>{errorEscaneo}
        </div>
      )}
      <div style={{ display:"flex", flexWrap:"wrap", gap:8, marginBottom:6 }}>
        <button onClick={()=>setCamaraVivo(true)}
          style={{ flex:"1 1 30%", minWidth:100, display:"flex", alignItems:"center", justifyContent:"center", gap:6,
            padding:"12px 8px", borderRadius:10, border:`2px dashed ${C.gold}`,
            background:"#FFF8EF", color:C.goldDk, fontSize:12, fontWeight:700, cursor:"pointer" }}>
          <Ico n="camera" size={15} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>Tomar foto
        </button>
        <button onClick={()=>inputGaleria.current?.click()}
          style={{ flex:"1 1 30%", minWidth:100, display:"flex", alignItems:"center", justifyContent:"center", gap:6,
            padding:"12px 8px", borderRadius:10, border:`2px dashed ${C.navyLt}`,
            background:"#F0F4F8", color:C.navy, fontSize:12, fontWeight:700, cursor:"pointer" }}>
          <Ico n="image" size={15} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>Galería
        </button>
        <button onClick={()=>inputEscaner.current?.click()}
          style={{ flex:"1 1 30%", minWidth:100, display:"flex", alignItems:"center", justifyContent:"center", gap:6,
            padding:"12px 8px", borderRadius:10, border:`2px dashed #7C3AED`,
            background:"#F5F3FF", color:"#6D28D9", fontSize:12, fontWeight:700, cursor:"pointer" }}>
          <Ico n="filetext" size={15} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>Escanear
        </button>
        {camaraVivo && <CamaraEnVivo
          onFoto={(f)=>agregarFotos({ target:{ files:[f], value:"" } })}
          onCerrar={()=>setCamaraVivo(false)}
          onFallback={()=>{ setCamaraVivo(false); setErrorEscaneo("No se pudo abrir la cámara dentro de la app. Revisa el permiso de cámara del navegador o usa Galería."); setTimeout(()=>inputCamara.current?.click(),50); }}/>}
        <input ref={inputCamara} type="file" accept="image/*" capture="environment"
          style={{display:"none"}} onChange={agregarFotos}/>
        <input ref={inputGaleria} type="file" accept="image/*" multiple
          style={{display:"none"}} onChange={agregarFotos}/>
        <input ref={inputEscaner} type="file" accept="image/*" capture="environment" multiple
          style={{display:"none"}} onChange={agregarEscaneados}/>
      </div>
      {!completo && (
        <div style={{ fontSize:11, color:C.textMut }}>Toma o sube al menos {minimo} fotos para continuar.</div>
      )}
    </div>
  );
}

// ── PANTALLA INICIO ───────────────────────────────────────────
// ── PANTALLA: ORDENAR MI RUTA (arrastre táctil + automático) ──
const ALTO_FILA = 68;

function OrdenarRuta({ pedidosIniciales, onVolver, onGuardado, toast }) {
  const [orden, setOrden] = useState(pedidosIniciales);
  const [arrastreId, setArrastreId] = useState(null);
  const [offsetY, setOffsetY] = useState(0);
  const [guardando, setGuardando] = useState(false);
  const [calculando, setCalculando] = useState(false);
  const startYRef = useRef(0);
  const indexInicialRef = useRef(0);

  const onPointerDown = (e, id, index) => {
    startYRef.current = e.clientY;
    indexInicialRef.current = index;
    setOffsetY(0);
    setArrastreId(id);
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e) => {
    if (arrastreId==null) return;
    const delta = e.clientY - startYRef.current;
    setOffsetY(delta);
    const desplazamiento = Math.round(delta / ALTO_FILA);
    const idxActual = orden.findIndex(p=>p.id===arrastreId);
    const idxObjetivo = Math.min(orden.length-1, Math.max(0, indexInicialRef.current + desplazamiento));
    if (idxObjetivo !== idxActual) {
      setOrden(prev => {
        const nuevo = [...prev];
        const [item] = nuevo.splice(idxActual,1);
        nuevo.splice(idxObjetivo,0,item);
        return nuevo;
      });
    }
  };
  const onPointerUp = () => { setArrastreId(null); setOffsetY(0); };

  const ejecutarAutomatico = async () => {
    setCalculando(true);
    const { ruta, optimo } = await calcularRutaAutomatica(orden);
    setOrden(ruta);
    setCalculando(false);
    toast(optimo
      ? "Ruta calculada según tu ubicación y la distancia a cada destino ✓"
      : "Ordenado por zona/dirección — faltan coordenadas para un ruteo 100% óptimo","warn");
  };

  const guardar = async () => {
    setGuardando(true);
    await guardarOrdenRuta(orden);
    setGuardando(false);
    toast("Orden de ruta guardado ✓");
    onGuardado(orden);
  };

  return (
    <div style={{ padding:16 }}>
      <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:16 }}>
        <button onClick={onVolver}
          style={{ background:C.white, border:`1px solid #E2E8F0`,
            color:C.textSec, padding:"8px 14px", borderRadius:10,
            fontSize:13, cursor:"pointer", fontWeight:600 }}>← Volver</button>
        <div style={{ fontSize:16, fontWeight:800, color:C.navy }}><Ico n="map" size={15} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>Ordenar mi ruta</div>
      </div>

      <div style={{ fontSize:12, color:C.textMut, marginBottom:14 }}>
        Arrastra ⠿ para reordenar manualmente, o usa el ruteo automático.
      </div>

      <button onClick={ejecutarAutomatico} disabled={calculando}
        style={{ width:"100%", background:`linear-gradient(135deg,#7C3AED,#6D28D9)`,
          color:C.white, border:"none", padding:14, borderRadius:12,
          fontSize:14, fontWeight:800, cursor: calculando?"default":"pointer",
          marginBottom:16 }}>
        {calculando ? "Calculando..." : <><Ico n="target" size={16} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>Ruteo automático</>}
      </button>

      <div style={{ display:"flex", flexDirection:"column", gap:8, marginBottom:16 }}>
        {orden.map((p,i)=>{
          const esArrastrado = p.id===arrastreId;
          return (
            <div key={p.id}
              style={{ display:"flex", alignItems:"center", gap:10,
                background:C.white, borderRadius:12, padding:"10px 12px",
                border:`1px solid #E2E8F0`, height:ALTO_FILA-14,
                position:"relative",
                transform: esArrastrado ? `translateY(${offsetY}px)` : "none",
                zIndex: esArrastrado?10:1,
                boxShadow: esArrastrado?"0 8px 20px #0003":"0 1px 3px #0D1E3D0A",
                transition: esArrastrado?"none":"transform 0.15s" }}>
              <div onPointerDown={(e)=>onPointerDown(e,p.id,i)}
                onPointerMove={onPointerMove} onPointerUp={onPointerUp}
                style={{ cursor:"grab", fontSize:20, color:C.textMut, padding:"4px 6px",
                  touchAction:"none", userSelect:"none" }}>⠿</div>
              <div style={{ width:24, height:24, borderRadius:"50%", background:C.gold,
                color:C.navy, fontWeight:800, fontSize:12, display:"flex",
                alignItems:"center", justifyContent:"center", flexShrink:0 }}>{i+1}</div>
              <div style={{ flex:1, overflow:"hidden" }}>
                <div style={{ fontSize:13, fontWeight:700, color:C.navy,
                  whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>
                  {p.omd} · {p.dest_nombre}
                </div>
                <div style={{ fontSize:11, color:C.textMut,
                  whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>
                  {p.dest_distrito}{!p.dest_lat && " · sin coordenadas"}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <button onClick={guardar} disabled={guardando}
        style={{ width:"100%", background:`linear-gradient(135deg,${C.green},#059669)`,
          color:C.white, border:"none", padding:16, borderRadius:12,
          fontSize:15, fontWeight:800, cursor: guardando?"default":"pointer" }}>
        {guardando ? "Guardando..." : <><Ico n="save" size={16} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>Guardar orden de ruta</>}
      </button>
    </div>
  );
}

// ── PANTALLA: MAPA DE MI RUTA (Leaflet + OpenStreetMap, gratuito) ──
function cargarLeaflet() {
  return new Promise((resolve) => {
    if (window.L) { resolve(window.L); return; }
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
    document.head.appendChild(link);
    const script = document.createElement("script");
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    script.onload = () => resolve(window.L);
    script.onerror = () => resolve(null);
    document.head.appendChild(script);
  });
}

// ── Conversión HEIC/HEIF → JPEG ─────────────────────────────────
// Algunos celulares (sobre todo Samsung/Xiaomi con "formato eficiente"
// activado) guardan las fotos de galería en formato HEIC/HEIF, que los
// navegadores no pueden mostrar directamente. Lo convertimos a JPEG
// automáticamente al seleccionarlas.
function cargarHeic2Any() {
  return new Promise((resolve) => {
    if (window.heic2any) { resolve(window.heic2any); return; }
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js";
    script.onload = () => resolve(window.heic2any);
    script.onerror = () => resolve(null);
    document.head.appendChild(script);
  });
}

// Fecha de "hoy" en la zona horaria local (Lima), no en UTC. new Date().toISOString()
// da la fecha en UTC — después de las 7pm hora de Lima ya es "mañana" en UTC, lo que
// rompe cualquier comparación de fecha basada en el día (ej. encontrar la ruta activa).
function fechaLocalHoy() {
  const d = new Date();
  const f2 = (n) => String(n).padStart(2,"0");
  return `${d.getFullYear()}-${f2(d.getMonth()+1)}-${f2(d.getDate())}`;
}
// Convierte una marca de tiempo guardada (en UTC) a su fecha en hora local,
// para comparar correctamente contra fechaLocalHoy() — comparar el prefijo
// del string ISO directamente (.startsWith) da la fecha en UTC, no en Lima.
function fechaLocalDe(iso) {
  if (!iso) return null;
  const d = new Date(iso);
  const f2 = (n) => String(n).padStart(2,"0");
  return `${d.getFullYear()}-${f2(d.getMonth()+1)}-${f2(d.getDate())}`;
}

// ── Escáner de código (cámara) — identifica pedidos escaneando la
// etiqueta impresa (mismo código de barras que ya usa Boaz) ──
function cargarHtml5Qrcode() {
  return new Promise((resolve) => {
    if (window.Html5Qrcode) { resolve(window.Html5Qrcode); return; }
    const script = document.createElement("script");
    script.src = "https://unpkg.com/html5-qrcode@2.3.8/dist/html5-qrcode.min.js";
    script.onload = () => resolve(window.Html5Qrcode);
    script.onerror = () => resolve(null);
    document.head.appendChild(script);
  });
}

function EscanerPedido({ onDetectado, onCerrar, toast }) {
  const [cargando, setCargando] = useState(true);
  const scannerRef = useRef(null);
  const detenidoRef = useRef(false);

  useEffect(() => {
    let scanner;
    (async () => {
      const Html5Qrcode = await cargarHtml5Qrcode();
      if (!Html5Qrcode) { toast("No se pudo cargar el escáner — revisa tu conexión","error"); onCerrar(); return; }
      scanner = new Html5Qrcode("lector-pedido-boaz");
      scannerRef.current = scanner;
      try {
        await scanner.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 260, height: 140 } },
          (texto) => {
            if (detenidoRef.current) return;
            detenidoRef.current = true;
            scanner.stop().catch(()=>{});
            onDetectado(texto);
          },
          () => {}
        );
        setCargando(false);
      } catch (e) {
        toast("No se pudo acceder a la cámara. Revisa los permisos.","error");
        onCerrar();
      }
    })();
    return () => {
      if (scannerRef.current && !detenidoRef.current) scannerRef.current.stop().catch(()=>{});
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div style={{ position:"fixed", inset:0, background:"#000", zIndex:2000,
      display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:20 }}>
      <button onClick={onCerrar} style={{ position:"absolute", top:16, right:16, background:"none",
        border:"none", color:"#fff", fontSize:28, cursor:"pointer" }}>✕</button>
      {cargando && <div style={{ color:"#fff", marginBottom:16, fontSize:13 }}>Iniciando cámara...</div>}
      <div id="lector-pedido-boaz" style={{ width:"100%", maxWidth:400 }}/>
      <div style={{ color:"#9CA3AF", fontSize:12, marginTop:16, textAlign:"center" }}>
        Apunta la cámara al código de la etiqueta del pedido
      </div>
    </div>
  );
}

function esPosibleHeic(file) {
  const tipo = (file.type || "").toLowerCase();
  const nombre = (file.name || "").toLowerCase();
  return tipo.includes("heic") || tipo.includes("heif") ||
    nombre.endsWith(".heic") || nombre.endsWith(".heif");
}

// Si el archivo es HEIC/HEIF, lo convierte a JPEG. Si no, lo devuelve tal cual.
// Copia el archivo a memoria apenas se elige. En Android (galería / APK) el archivo
// original es una referencia temporal que puede dejar de ser legible más tarde
// (al confirmar la entrega), y ahí fallaba con "No se pudo leer el archivo".
async function copiarEnMemoria(file) {
  const buf = await file.arrayBuffer();
  return new File([buf], file.name || `foto_${Date.now()}.jpg`, { type: file.type || "image/jpeg" });
}

async function convertirSiEsHeic(file) {
  if (!esPosibleHeic(file)) return file;
  const heic2any = await cargarHeic2Any();
  if (!heic2any) return file; // si no cargó la librería, seguimos con el original (fallará más claro después)
  try {
    const resultado = await heic2any({ blob: file, toType: "image/jpeg", quality: 0.85 });
    const blob = Array.isArray(resultado) ? resultado[0] : resultado;
    return new File([blob], (file.name||"foto").replace(/\.(heic|heif)$/i, ".jpg"), { type: "image/jpeg" });
  } catch (e) {
    return file; // si falla la conversión, seguimos con el original
  }
}

// ── "Modo documento" (estilo escáner) ───────────────────────────
// No detecta ni recorta bordes automáticamente (eso requeriría una librería
// de visión por computadora pesada); en cambio, aumenta el contraste y el
// brillo para que texto y guías se vean más nítidos y legibles, como un
// documento escaneado, directamente con Canvas (rápido, sin librerías extra).
function escanearDocumento(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    const limite = setTimeout(() => {
      URL.revokeObjectURL(url);
      reject(new Error("La imagen tardó demasiado en procesarse. Vuelve a intentarlo."));
    }, 20000);
    img.onload = () => {
      clearTimeout(limite);
      URL.revokeObjectURL(url);
      try {
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0);
        const datos = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const px = datos.data;
        const CONTRASTE = 1.45, BRILLO = 18;
        for (let i=0; i<px.length; i+=4) {
          const gris = px[i]*0.299 + px[i+1]*0.587 + px[i+2]*0.114;
          let v = (gris - 128) * CONTRASTE + 128 + BRILLO;
          v = v < 0 ? 0 : v > 255 ? 255 : v;
          px[i] = px[i+1] = px[i+2] = v;
        }
        ctx.putImageData(datos, 0, 0);
        canvas.toBlob((blob) => {
          if (!blob) { reject(new Error("No se pudo procesar el documento.")); return; }
          resolve(new File([blob], (file.name||"documento").replace(/\.\w+$/,"")+"_escaneado.jpg", { type:"image/jpeg" }));
        }, "image/jpeg", 0.85);
      } catch (e) {
        reject(new Error("No se pudo procesar el documento."));
      }
    };
    img.onerror = () => {
      clearTimeout(limite);
      URL.revokeObjectURL(url);
      reject(new Error("No se pudo leer la imagen para escanear."));
    };
    img.src = url;
  });
}

const COLOR_MAPA = { en_ruta:"#2563EB", asignado:"#2563EB", entregado:"#10B981", no_entregado:"#EF4444" };
const ETIQUETA_MAPA = { en_ruta:"En ruta", asignado:"En ruta", entregado:"Entregado", no_entregado:"No entregado" };

function MapaRuta({ pedidos, onVolver, onVerPedido }) {
  const mapaRef = useRef(null);
  const contenedorRef = useRef(null);
  const marcadoresRef = useRef([]);
  const gpsMarkerRef = useRef(null);
  const [cargando, setCargando] = useState(true);
  const [errorMapa, setErrorMapa] = useState("");
  const [soloActiva, setSoloActiva] = useState(false);
  const [seleccion, setSeleccion] = useState(null);
  const [listo, setListo] = useState(false);
  const gpsRef = useRef(null);

  // Número de parada = posición en el orden de la ruta (se mantiene aunque ya esté entregado)
  const numerados = [...pedidos]
    .sort((a,b) => (a.orden_ruta ?? 999999) - (b.orden_ruta ?? 999999))
    .map((p,i) => ({ ...p, _num: i+1 }));
  const visibles = numerados.filter(p => !soloActiva || p.estado==="en_ruta" || p.estado==="asignado");
  const conCoords = visibles.filter(p => p.dest_lat && p.dest_lng);
  const sinCoords = visibles.length - conCoords.length;
  const firma = conCoords.map(p => p.id+p.estado+p._num).join(",");
  const cuenta = (est) => numerados.filter(p => est.includes(p.estado)).length;

  // 1) Crear el mapa una sola vez
  useEffect(() => {
    let activo = true;
    (async () => {
      const L = await cargarLeaflet();
      if (!L) { setErrorMapa("No se pudo cargar el mapa. Verifica tu conexión a internet."); setCargando(false); return; }
      const gps = await obtenerGPS();
      if (!activo || !contenedorRef.current) return;
      gpsRef.current = gps;
      const primero = numerados.find(p => p.dest_lat && p.dest_lng);
      const centro = gps ? [gps.lat, gps.lng] : primero ? [primero.dest_lat, primero.dest_lng] : [-12.0464, -77.0428];
      const mapa = L.map(contenedorRef.current, { zoomControl:false }).setView(centro, 13);
      mapaRef.current = mapa;
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap", maxZoom:19,
      }).addTo(mapa);
      if (gps) {
        gpsMarkerRef.current = L.circleMarker([gps.lat, gps.lng], { radius:9, color:"#fff", weight:3,
          fillColor:"#4285F4", fillOpacity:1 }).addTo(mapa);
      }
      mapa.on("click", () => setSeleccion(null));
      setListo(true);
      setCargando(false);
    })();
    return () => { activo = false; if (mapaRef.current) { mapaRef.current.remove(); mapaRef.current = null; } };
  }, []);

  // 2) Dibujar/actualizar los globos cuando cambia el filtro o la selección
  useEffect(() => {
    const L = window.L; const mapa = mapaRef.current;
    if (!listo || !L || !mapa) return;
    marcadoresRef.current.forEach(m => m.remove());
    marcadoresRef.current = [];
    const bounds = [];
    conCoords.forEach((p) => {
      const color = COLOR_MAPA[p.estado] || "#2563EB";
      const sel = seleccion?.id === p.id;
      const t = sel ? 38 : 30;
      const icono = L.divIcon({
        html: `<div style="width:${t}px;height:${t}px;background:${color};border:2.5px solid #fff;
          border-radius:50% 50% 50% 0;transform:rotate(-45deg);box-shadow:0 3px 8px #0006;
          display:flex;align-items:center;justify-content:center;">
          <span style="transform:rotate(45deg);color:#fff;font-weight:800;font-size:${sel?15:12}px;">${p._num}</span></div>`,
        className:"", iconSize:[t,t], iconAnchor:[t/2, t*1.15],
      });
      const m = L.marker([p.dest_lat, p.dest_lng], { icon: icono, zIndexOffset: sel ? 1000 : 0 }).addTo(mapa)
        .on("click", (e) => { L.DomEvent.stopPropagation(e); setSeleccion(p); });
      marcadoresRef.current.push(m);
      bounds.push([p.dest_lat, p.dest_lng]);
    });
    if (!seleccion && bounds.length > 0) {
      if (gpsRef.current) bounds.push([gpsRef.current.lat, gpsRef.current.lng]);
      if (bounds.length > 1) mapa.fitBounds(bounds, { padding:[50,50] });
      else mapa.setView(bounds[0], 15);
    }
  }, [listo, soloActiva, seleccion, firma]);

  const recentrar = async () => {
    const mapa = mapaRef.current; if (!mapa) return;
    const gps = await obtenerGPS();
    if (gps) { gpsRef.current = gps; mapa.setView([gps.lat, gps.lng], 16);
      gpsMarkerRef.current?.setLatLng([gps.lat, gps.lng]); }
  };

  const sel = seleccion;
  return (
    <div style={{ position:"fixed", inset:0, zIndex:200, background:C.white, display:"flex", flexDirection:"column",
      maxWidth:430, margin:"0 auto" }}>
      <div style={{ display:"flex", alignItems:"center", gap:10, padding:"12px 14px", background:"#F5F3FF" }}>
        <button onClick={onVolver}
          style={{ background:"none", border:"none", fontSize:22, color:"#4F46E5", cursor:"pointer", padding:"0 6px" }}>←</button>
        <div style={{ fontSize:18, fontWeight:700, color:C.navy, flex:1 }}>Mapa</div>
        <div style={{ display:"flex", gap:8, fontSize:11, fontWeight:800 }}>
          <span style={{ background:"#2563EB", color:"#fff", padding:"3px 8px", borderRadius:10 }}>{cuenta(["en_ruta","asignado"])}</span>
          <span style={{ background:"#10B981", color:"#fff", padding:"3px 8px", borderRadius:10 }}>{cuenta(["entregado"])}</span>
          <span style={{ background:"#EF4444", color:"#fff", padding:"3px 8px", borderRadius:10 }}>{cuenta(["no_entregado"])}</span>
        </div>
      </div>
      <label style={{ display:"flex", alignItems:"center", gap:10, padding:"8px 16px", background:"#F5F3FF",
        fontSize:14, fontWeight:600, color:C.navy, cursor:"pointer" }}>
        <input type="checkbox" checked={soloActiva} onChange={e=>{ setSoloActiva(e.target.checked); setSeleccion(null); }}
          style={{ width:20, height:20, accentColor:"#4F46E5" }}/>
        Ver sólo ruta activa
      </label>
      {sinCoords > 0 && (
        <div style={{ background:"#FFFBEB", padding:"6px 14px", fontSize:11, color:"#92400E", fontWeight:600 }}>
          <Ico n="alert" size={15} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>{sinCoords} pedido{sinCoords===1?"":"s"} sin coordenadas — no se muestra{sinCoords===1?"":"n"} en el mapa.
        </div>
      )}
      <div style={{ position:"relative", flex:1, minHeight:0 }}>
        {cargando && (
          <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center",
            background:C.bg, zIndex:1000, fontSize:13, color:C.textMut }}>Cargando mapa...</div>
        )}
        {errorMapa && (
          <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center",
            background:C.bg, zIndex:1000, fontSize:13, color:C.red, textAlign:"center", padding:20 }}>{errorMapa}</div>
        )}
        <div ref={contenedorRef} style={{ width:"100%", height:"100%" }}/>
        <button onClick={recentrar} title="Mi ubicación"
          style={{ position:"absolute", top:12, right:12, zIndex:1000, width:44, height:44, borderRadius:8,
            background:"#fff", border:"none", boxShadow:"0 2px 8px #0003", fontSize:22, cursor:"pointer" }}><Ico n="target" size={22} style={{ display:"inline-block", verticalAlign:"middle" }}/></button>
        {sel && (
          <div style={{ position:"absolute", left:10, right:10, bottom:12, zIndex:1000, background:"#fff",
            borderRadius:14, padding:"14px 16px", boxShadow:"0 4px 20px #0004", border:"1px solid #C7D2FE" }}>
            <div style={{ fontSize:16, fontWeight:800, color:C.navy, marginBottom:8,
              overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
              {(sel.dest_nombre||"Sin nombre")} - {sel.omd}
            </div>
            <div style={{ display:"flex", justifyContent:"space-between", fontSize:13, color:C.textSec, marginBottom:4 }}>
              <span>Parada: <b>{sel._num}</b></span>
              {sel.cliente_referencia && <span>N° Orden: <b>{sel.cliente_referencia}</b></span>}
            </div>
            <div style={{ fontSize:13, color:C.textSec, marginBottom:4 }}>Dirección: {sel.dest_direccion}{sel.dest_distrito ? `, ${sel.dest_distrito}` : ""}</div>
            <div style={{ display:"flex", justifyContent:"space-between", fontSize:13, color:C.textSec, marginBottom:10 }}>
              <span>Estado: <b style={{ color: COLOR_MAPA[sel.estado] }}>● {ETIQUETA_MAPA[sel.estado] || sel.estado}</b></span>
              {sel.estado==="entregado" && sel.fecha_entrega && <span>Hora: {fmt.hora(sel.fecha_entrega)}</span>}
            </div>
            <button onClick={()=>onVerPedido(sel)}
              style={{ width:"100%", background:"#4F46E5", color:"#fff", border:"none", borderRadius:10,
                padding:12, fontSize:15, fontWeight:700, cursor:"pointer" }}>Ver detalles</button>
          </div>
        )}
      </div>
    </div>
  );
}


// ── PANTALLA: RUTA FINALIZADA (mensaje de cierre del día) ──────
function PantallaFinalRuta({ resumen, repartidor, onCerrar }) {
  const fmtHora = (iso) => iso ? new Date(iso).toLocaleTimeString("es-PE",{hour:"2-digit",minute:"2-digit"}) : "—";
  const duracionMin = resumen.horaInicio && resumen.horaFin
    ? Math.round((new Date(resumen.horaFin) - new Date(resumen.horaInicio)) / 60000)
    : null;
  const horas = duracionMin!=null ? Math.floor(duracionMin/60) : null;
  const mins = duracionMin!=null ? duracionMin%60 : null;

  // Mensaje cálido que cambia según cómo le fue en la ruta, no siempre el mismo texto.
  const total = resumen.entregados + resumen.noEntregados;
  const efectividad = total > 0 ? resumen.entregados / total : 1;
  let emoji, titulo, subtitulo;
  if (total === 0) {
    emoji = "🏁"; titulo = `¡Listo, ${repartidor.nombres}!`;
    subtitulo = "Ruta finalizada. Nos vemos en la próxima 💪";
  } else if (resumen.noEntregados === 0) {
    emoji = "🎉"; titulo = `¡Ruta perfecta, ${repartidor.nombres}!`;
    subtitulo = `Entregaste el 100% de tus pedidos hoy (${resumen.entregados} de ${total}). ¡Excelente trabajo!`;
  } else if (efectividad >= 0.8) {
    emoji = "👏"; titulo = `¡Muy buen trabajo, ${repartidor.nombres}!`;
    subtitulo = `Terminaste tu ruta con ${resumen.entregados} de ${total} entregas. Descansa, mañana seguimos 💪`;
  } else if (efectividad >= 0.5) {
    emoji = "💪"; titulo = `¡Buen esfuerzo hoy, ${repartidor.nombres}!`;
    subtitulo = `Cerraste el día con ${resumen.entregados} de ${total} entregas. Mañana vamos por más.`;
  } else {
    emoji = "🌅"; titulo = `Terminaste tu ruta, ${repartidor.nombres}`;
    subtitulo = "El día de hoy fue difícil, pero mañana es una nueva oportunidad. ¡Vamos con todo!";
  }

  return (
    <div style={{ minHeight:"100vh", background:`linear-gradient(135deg,${C.navy},${C.navyLt})`,
      display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center",
      padding:24, textAlign:"center" }}>
      <div style={{ fontSize:64, marginBottom:16 }}>{emoji}</div>
      <div style={{ fontSize:22, fontWeight:900, color:"#E8EAF0", marginBottom:6 }}>
        {titulo}
      </div>
      <div style={{ fontSize:14, color:C.textMut, marginBottom:28, maxWidth:280 }}>
        {subtitulo}
      </div>

      <div style={{ background:C.navyMd, borderRadius:16, padding:24, width:"100%", maxWidth:320,
        border:"1px solid #1E3560", marginBottom:28 }}>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16, marginBottom:20 }}>
          <div>
            <div style={{ fontSize:28, fontWeight:900, color:C.green }}>{resumen.entregados}</div>
            <div style={{ fontSize:10, color:C.textMut, textTransform:"uppercase" }}>Entregados</div>
          </div>
          <div>
            <div style={{ fontSize:28, fontWeight:900, color:C.red }}>{resumen.noEntregados}</div>
            <div style={{ fontSize:10, color:C.textMut, textTransform:"uppercase" }}>No entregados</div>
          </div>
        </div>
        <div style={{ borderTop:"1px solid #1E3560", paddingTop:16,
          display:"flex", justifyContent:"space-between", fontSize:12 }}>
          <div>
            <div style={{ color:C.textMut }}>Inicio</div>
            <div style={{ color:"#E8EAF0", fontWeight:700 }}>{fmtHora(resumen.horaInicio)}</div>
          </div>
          <div>
            <div style={{ color:C.textMut }}>Fin</div>
            <div style={{ color:"#E8EAF0", fontWeight:700 }}>{fmtHora(resumen.horaFin)}</div>
          </div>
          {duracionMin!=null && (
            <div>
              <div style={{ color:C.textMut }}>Duración</div>
              <div style={{ color:C.gold, fontWeight:700 }}>{horas}h {mins}m</div>
            </div>
          )}
        </div>
      </div>

      <button onClick={onCerrar}
        style={{ background:`linear-gradient(135deg,${C.gold},${C.goldDk})`,
          border:"none", color:C.navy, padding:"14px 32px", borderRadius:12,
          fontSize:14, fontWeight:800, cursor:"pointer" }}>
        Volver al inicio
      </button>
    </div>
  );
}

// Agrupa los pedidos "asignado" de un repartidor por lote (cada carga masiva
// es un lote). Devuelve qué se puede iniciar/mostrar ahora y qué queda en espera
// hasta que termine la ruta activa. Se usa igual en Inicio, Ordenar ruta y Mapa,
// para que los tres muestren siempre el mismo conjunto de pedidos.
function calcularPedidosActivos(pedidos, repartidorId, rutaActiva) {
  const misAsignados = pedidos.filter(p=>p.repartidor_id===repartidorId && p.estado==="asignado");
  const misEnRuta = pedidos.filter(p=>p.repartidor_id===repartidorId && p.estado==="en_ruta");

  // Ya no se limita a un solo lote (carga) a la vez: todos los pedidos
  // asignados están disponibles para iniciar/gestionar juntos, sin importar
  // si ya hay una ruta activa o si vienen de cargas distintas.
  const pedidosIniciables = misAsignados;
  const pedidosEnEspera = [];
  const loteAIniciar = null;

  const misP = [...misEnRuta, ...pedidosIniciables].sort((a,b) => {
    const oa = a.orden_ruta ?? 999999, ob = b.orden_ruta ?? 999999;
    return oa - ob;
  });

  return { misEnRuta, pedidosIniciables, pedidosEnEspera, loteAIniciar, misP };
}

function Inicio({ repartidor, pedidos, onVerPedido, onLogout, onIniciarRuta, iniciando, onOrdenarRuta, onVerMapa, rutaActiva, onFinalizarRuta, toast }) {
  const [filtroLista, setFiltroLista] = useState("ruta");
  const [escaneando, setEscaneando] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [escuchando, setEscuchando] = useState(false);
  const recRef = useRef(null);
  const hoy = fechaLocalHoy();
  const { misEnRuta, pedidosIniciables, pedidosEnEspera, loteAIniciar, misP } =
    calcularPedidosActivos(pedidos, repartidor.id, rutaActiva);

  const buscarPorCodigo = (codigo) => {
    setEscaneando(false);
    const texto = (codigo||"").trim().toUpperCase();
    // Primero busca dentro de la ruta activa (lo esperado); si no está ahí,
    // busca en todos sus pedidos para poder avisar con precisión.
    const enRuta = misP.find(p => p.omd?.toUpperCase() === texto);
    if (enRuta) { onVerPedido(enRuta); return; }
    const enCualquierLado = pedidos.find(p => p.repartidor_id===repartidor.id && p.omd?.toUpperCase() === texto);
    if (enCualquierLado) {
      toast("Este pedido no está en tu ruta activa — está " +
        (enCualquierLado.estado==="asignado" ? "asignado pero aún no iniciado" : `en estado "${enCualquierLado.estado}"`), "error");
      return;
    }
    toast("No se encontró ningún pedido tuyo con ese código","error");
  };
  const entregadosHoy = pedidos.filter(p=>
    p.repartidor_id===repartidor.id && p.estado==="entregado" && fechaLocalDe(p.fecha_entrega)===hoy
  );
  const noEntregadosHoy = pedidos.filter(p=>
    p.repartidor_id===repartidor.id && p.estado==="no_entregado" &&
    p.historial?.some(h=>h.tipo==="estado" && fechaLocalDe(h.timestamp)===hoy)
  );
  const norm = (t) => (t||"").toString().normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
  const q = norm(busqueda).trim();
  const buscando = q.length > 0;
  const resultadosBusqueda = buscando
    ? pedidos.filter(p => p.repartidor_id===repartidor.id && q.split(/\s+/).every(w =>
        norm([p.omd, p.cliente_referencia, p.dest_nombre, p.dest_direccion, p.dest_distrito,
              p.dest_telefono, p.dest_referencia, p.descripcion].join(" ")).includes(w)))
    : [];
  const listaActual = buscando ? resultadosBusqueda
    : filtroLista==="ruta" ? misP : filtroLista==="entregados" ? entregadosHoy : noEntregadosHoy;
  const SR = typeof window!=="undefined" ? (window.SpeechRecognition || window.webkitSpeechRecognition) : null;
  const dictar = async () => {
    // APK (Capacitor): el WebView de Android no trae Web Speech; se usa el plugin nativo
    const nativo = window.Capacitor?.isNativePlatform?.() && window.Capacitor?.Plugins?.SpeechRecognition;
    if (nativo) {
      try {
        const disp = await nativo.available();
        if (!disp?.available) { toast("Este celular no tiene reconocimiento de voz. Usa el micrófono del teclado.","error"); return; }
        const perm = await nativo.requestPermissions();
        if (perm?.speechRecognition && perm.speechRecognition !== "granted") { toast("Permite el micrófono para dictar","error"); return; }
        setEscuchando(true);
        const r = await nativo.start({ language:"es-PE", maxResults:1, prompt:"Di el pedido, nombre o dirección", partialResults:false, popup:true });
        let t = (r?.matches?.[0] || "").replace(/[.,;]+$/,"").trim();
        if (/^[a-zA-Z]{1,3}(\s?\d){3,}$/.test(t)) t = t.replace(/\s+/g,"");
        if (t) setBusqueda(t);
      } catch(e) { toast("No se pudo dictar, intenta de nuevo o usa el micrófono del teclado","error"); }
      finally { setEscuchando(false); }
      return;
    }
    if (!SR) { toast("Tu navegador no permite dictado. Usa Chrome en Android o el micrófono del teclado.","error"); return; }
    if (escuchando) { try{ recRef.current?.stop(); }catch(e){} return; }
    try {
      const rec = new SR();
      rec.lang = "es-PE"; rec.interimResults = false; rec.maxAlternatives = 1;
      rec.onresult = (e) => {
        let t = e.results[0][0].transcript.replace(/[.,;]+$/,"").trim();
        // "B Z 0 0 0 ..." dictado con espacios: si parece código, juntarlo
        if (/^[a-zA-Z]{1,3}(\s?\d){3,}$/.test(t)) t = t.replace(/\s+/g,"");
        setBusqueda(t);
      };
      rec.onerror = (e) => { setEscuchando(false); toast(e.error==="not-allowed" ? "Permite el micrófono en el navegador" : "No se pudo dictar, intenta de nuevo","error"); };
      rec.onend = () => setEscuchando(false);
      recRef.current = rec; setEscuchando(true); rec.start();
    } catch(e) { setEscuchando(false); toast("No se pudo activar el micrófono","error"); }
  };

  return (
    <div style={{ padding:16 }}>
      <div style={{ background:`linear-gradient(135deg,${C.navy},${C.navyLt})`,
        borderRadius:16, padding:20, marginBottom:16,
        display:"flex", alignItems:"center", gap:14 }}>
        <div style={{ width:52, height:52, borderRadius:"50%",
          background:`linear-gradient(135deg,${C.gold},${C.goldDk})`,
          display:"flex", alignItems:"center", justifyContent:"center",
          fontSize:20, fontWeight:900, color:C.navy, flexShrink:0 }}>
          {repartidor.nombres?.[0]}{repartidor.apellidos?.[0]}
        </div>
        <div style={{ flex:1 }}>
          <div style={{ fontSize:16, fontWeight:800, color:"#E8EAF0" }}>
            {repartidor.nombres} {repartidor.apellidos}
          </div>
          <div style={{ fontSize:11, color:C.textMut }}>
            <span style={{ color:C.green }}>● </span>En línea · {fmt.fecha(new Date().toISOString())}
          </div>
        </div>
        <button onClick={()=>setEscaneando(true)}
          style={{ background:"#FFFFFF18", border:"none", color:"#fff",
            width:38, height:38, borderRadius:10, fontSize:18, cursor:"pointer",
            display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}
          title="Escanear pedido"><Ico n="camera" size={22} style={{ display:"inline-block", verticalAlign:"middle" }}/></button>
        <button onClick={onLogout}
          style={{ background:"none", border:"1px solid #1E3560",
            color:C.textMut, padding:"6px 12px", borderRadius:8,
            fontSize:11, cursor:"pointer" }}>Salir</button>
      </div>
      {escaneando && <EscanerPedido onDetectado={buscarPorCodigo} onCerrar={()=>setEscaneando(false)} toast={toast}/>}

      {pedidosIniciables.length > 0 && (
        <button onClick={()=>onIniciarRuta(pedidosIniciables, loteAIniciar)}
          disabled={iniciando}
          style={{ width:"100%", background:`linear-gradient(135deg,#7C3AED,#6D28D9)`,
            color:C.white, border:"none", padding:16, borderRadius:14,
            fontSize:15, fontWeight:800, cursor: iniciando?"default":"pointer",
            marginBottom:16, boxShadow:"0 6px 16px #6D28D944" }}>
          {iniciando ? "Iniciando..." : `Iniciar Ruta (${pedidosIniciables.length} pedido${pedidosIniciables.length===1?"":"s"})`}
        </button>
      )}

      {pedidosEnEspera.length > 0 && (
        <div style={{ background:"#FFFBEB", border:"1px solid #FDE68A", borderRadius:12,
          padding:"10px 14px", marginBottom:16, fontSize:12, color:"#92400E", fontWeight:600 }}>
          <Ico n="package" size={15} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>Tienes {pedidosEnEspera.length} pedido{pedidosEnEspera.length===1?"":"s"} de una nueva carga esperando — se habilitará{pedidosEnEspera.length===1?"":"n"} cuando termines tu ruta actual.
        </div>
      )}

      {misEnRuta.length===0 && rutaActiva && (
        <button onClick={onFinalizarRuta}
          style={{ width:"100%", background:`linear-gradient(135deg,${C.green},#059669)`,
            color:C.white, border:"none", padding:16, borderRadius:14,
            fontSize:15, fontWeight:800, cursor:"pointer",
            marginBottom:16, boxShadow:"0 6px 16px #10B98144" }}>
          <Ico n="flag" size={15} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>Finalizar mi ruta de hoy
        </button>
      )}

      {misP.length > 1 && (
        <button onClick={onOrdenarRuta}
          style={{ width:"100%", background:C.white, border:`2px solid ${C.gold}`,
            color:C.goldDk, padding:12, borderRadius:14,
            fontSize:13, fontWeight:800, cursor:"pointer", marginBottom:10 }}>
          <Ico n="map" size={15} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>Ordenar mi ruta ({misP.length} pedidos)
        </button>
      )}

      {misP.length > 0 && (
        <button onClick={onVerMapa}
          style={{ width:"100%", background:C.white, border:`2px solid #7C3AED`,
            color:"#7C3AED", padding:12, borderRadius:14,
            fontSize:13, fontWeight:800, cursor:"pointer", marginBottom:16 }}>
          <Ico n="pin" size={15} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>Ver mapa de mi ruta
        </button>
      )}

      <div style={{ display:"flex", alignItems:"center", gap:8, background:C.white,
        border:`1px solid ${C.border}`, borderRadius:12, padding:"4px 6px 4px 12px", marginBottom:12 }}>
        <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.5} }`}</style>
        <span style={{ fontSize:16 }}><Ico n="search" size={16} style={{ display:"inline-block", verticalAlign:"middle" }}/></span>
        <input value={busqueda} onChange={e=>setBusqueda(e.target.value)}
          placeholder={escuchando ? "Escuchando…" : "Buscar pedido, cliente, dirección, teléfono"}
          style={{ flex:1, border:"none", outline:"none", fontSize:14, padding:"10px 0",
            background:"transparent", color:C.textPri, minWidth:0 }}/>
        {busqueda && (
          <button onClick={()=>setBusqueda("")}
            style={{ background:"none", border:"none", fontSize:16, color:C.textMut, cursor:"pointer", padding:6 }}>✕</button>
        )}
        <button onClick={dictar} title="Dictar"
          style={{ width:38, height:38, borderRadius:10, border:"none", fontSize:18, cursor:"pointer",
            background: escuchando ? C.red : "#F1F5F9", color: escuchando ? "#fff" : C.textPri,
            animation: escuchando ? "pulse 1s infinite" : "none" }}><Ico n="mic" size={22} style={{ display:"inline-block", verticalAlign:"middle" }}/></button>
      </div>
      {buscando && (
        <div style={{ fontSize:12, color:C.textMut, marginBottom:10 }}>
          {resultadosBusqueda.length} resultado(s) en todos tus pedidos
        </div>
      )}

      <div style={{ display: buscando ? "none" : "grid", gridTemplateColumns:"1fr 1fr 1fr", gap:10, marginBottom:16 }}>
        {[
          { id:"ruta", label:"En ruta", value: misP.length, color:"#7C3AED", icon:"bike" },
          { id:"entregados", label:"Entregados", value: entregadosHoy.length, color:C.green, icon:"check" },
          { id:"no_entregados", label:"No entreg.", value: noEntregadosHoy.length, color:C.red, icon:"alert" },
        ].map((k,i)=>(
          <div key={i} onClick={()=>setFiltroLista(k.id)}
            style={{ background:C.white, borderRadius:12, padding:14,
              textAlign:"center", cursor:"pointer",
              border: filtroLista===k.id ? `2px solid ${k.color}` : `1px solid ${C.border}`,
              boxShadow: filtroLista===k.id ? `0 4px 12px ${k.color}33` : "0 2px 8px #0D1E3D0A",
              borderTop:`3px solid ${k.color}`, transition:"all 0.15s" }}>
            <div style={{ fontSize:20, marginBottom:4 }}><Ico n={k.icon} size={22} color={k.color} style={{ margin:"0 auto" }}/></div>
            <div style={{ fontSize:20, fontWeight:800, color:C.textPri }}>{k.value}</div>
            <div style={{ fontSize:10, color: filtroLista===k.id ? k.color : C.textMut,
              textTransform:"uppercase", fontWeight: filtroLista===k.id ? 700 : 400 }}>{k.label}</div>
          </div>
        ))}
      </div>

      {listaActual.length===0 ? (
        <div style={{ background:C.white, borderRadius:14, padding:32,
          textAlign:"center", color:C.textMut, border:`1px solid #E2E8F0` }}>
          <div style={{ fontSize:36, marginBottom:8 }}>
            <Ico n={buscando ? "search" : filtroLista==="entregados" ? "package" : "check"} size={36} color={filtroLista==="ruta" && !buscando ? C.green : C.textMut} style={{ margin:"0 auto" }}/>
          </div>
          <div style={{ fontSize:14, fontWeight:600 }}>
            {buscando ? "Sin resultados para tu búsqueda" : filtroLista==="ruta" ? "¡Sin pedidos pendientes!" : filtroLista==="entregados" ? "Aún no hay entregas hoy" : "Sin pedidos no entregados"}
          </div>
        </div>
      ) : (
        <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
          {listaActual.map((p,i) => (
            <div key={p.id} onClick={()=>onVerPedido(p)}
              style={{ background:C.white, borderRadius:14, padding:16,
                border:`1px solid #E2E8F0`, cursor:"pointer",
                boxShadow:"0 2px 8px #0D1E3D0A", position:"relative",
                paddingLeft: (filtroLista==="ruta" && !buscando) ? 44 : 16,
                borderLeft:`4px solid ${ESTADOS[p.estado]?.color||C.gold}` }}>
              {filtroLista==="ruta" && !buscando && (
                <div style={{ position:"absolute", left:14, top:16, width:24, height:24,
                  borderRadius:"50%", background:C.gold, color:C.navy, fontWeight:800,
                  fontSize:12, display:"flex", alignItems:"center", justifyContent:"center" }}>
                  {i+1}
                </div>
              )}
              <div style={{ display:"flex", justifyContent:"space-between",
                alignItems:"flex-start", marginBottom:8 }}>
                <div>
                  <div style={{ fontSize:14, fontWeight:800, color:C.navy, display:"flex", alignItems:"center", gap:6, flexWrap:"wrap" }}>{p.omd}<EtiquetaTipo p={p}/></div>
                  {p.cliente_referencia && (
                    <div style={{ fontSize:10, color:C.textMut }}>N° Orden: {p.cliente_referencia}</div>
                  )}
                </div>
                <span style={{ fontSize:11, padding:"3px 10px", borderRadius:20,
                  fontWeight:700, background:ESTADOS[p.estado]?.bg,
                  color:ESTADOS[p.estado]?.color, border:`1px solid ${ESTADOS[p.estado]?.color}33` }}>
                  {etiquetaEstado(p)}
                </span>
              </div>
              <div style={{ fontSize:14, fontWeight:600, color:C.textPri, marginBottom:4 }}>
                {p.dest_nombre}
              </div>
              <div style={{ fontSize:12, color:C.textSec, marginBottom:4 }}>
                <Ico n="pin" size={15} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>{p.dest_direccion}
              </div>
              <div style={{ display:"flex", justifyContent:"space-between",
                alignItems:"center", marginTop:8 }}>
                <span style={{ fontSize:11, color:C.textMut }}>{p.dest_distrito}</span>
                <span style={{ fontSize:12, fontWeight:800,
                  color: tipoDe(p)!=="entrega" ? TIPOS_OP[tipoDe(p)].color : p.cobro_destino ? "#C2410C" : C.green }}>
                  {tipoDe(p)==="recoleccion" ? `Recoger${p.datos_operacion?.bultos_esperados ? " "+p.datos_operacion.bultos_esperados+" bulto(s)" : ""}` : tipoDe(p)==="inversa" ? "Retirar producto" : tipoDe(p)==="cambio" ? (p.cobro_destino ? "Cambio · COD" : "Entregar y retirar") : p.cobro_destino ? "COD" : "Pagado"}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── PANTALLA DETALLE PEDIDO ───────────────────────────────────
function DetallePedido({ pedido: p, posicionRuta, onVolver, onActualizar, onActualizarLocal, toast }) {
  const [vista, setVista] = useState("detalle"); // detalle | entrega | no_entrega
  const [guardando, setGuardando] = useState(false);
  const [fotos, setFotos] = useState([]);
  const [motivo, setMotivo] = useState("");
  const [detalleOtro, setDetalleOtro] = useState("");
  const [recibidoPor, setRecibidoPor] = useState("");
  const [comentario, setComentario] = useState("");
  // Datos según el tipo de operación
  const tipo = tipoDe(p); const T = TIPOS_OP[tipo]; const dOp = p.datos_operacion || {};
  const [entregadoPor, setEntregadoPor] = useState("");
  const [dni, setDni] = useState("");
  const [estadoProducto, setEstadoProducto] = useState("");
  const [bultos, setBultos] = useState("");
  const [items, setItems] = useState([]);           // entregas vinculadas a esta recolección
  const [escaneados, setEscaneados] = useState(() => new Set());
  const [escaneando, setEscaneando] = useState(false);
  useEffect(() => {
    if (tipo!=="recoleccion") return;
    let vivo = true;
    rpcApp("rep_recoleccion_items", { p_recoleccion: p.id }).then(({ data }) => { if (vivo && Array.isArray(data)) setItems(data); }).catch(()=>{});
    return () => { vivo = false; };
  }, [p.id, tipo]);
  const esperados = parseInt(dOp.bultos_esperados) || items.length || 0;
  const marcarEscaneo = (texto) => {
    const cod = String(texto||"").trim().toUpperCase();
    const it = items.find(x => (x.omd||"").toUpperCase()===cod || (x.cliente_referencia||"").toUpperCase()===cod);
    if (!it) { toast(`El código ${cod} no está en esta recolección`, "error"); return; }
    setEscaneados(prev => { const n = new Set(prev); n.add(it.id); return n; });
    toast(`${it.omd} ✓`);
  };

  const confirmarEvidencia = async (nuevoEstado) => {
    if (fotos.length < 2) { toast("Se requieren mínimo 2 fotos de evidencia","error"); return; }
    if (fotos.some(f=>f.rota)) { toast("Quita las fotos dañadas y vuelve a tomarlas antes de guardar","error"); return; }
    let datosOp = null, recoleccionIds = null;
    if (nuevoEstado === "entregado" && tipo !== "entrega") {
      if (tipo==="recoleccion") {
        const n = bultos==="" ? esperados : parseInt(bultos);
        if (!(n>=0)) { toast("Indica cuántos bultos recogiste","error"); return; }
        if (!entregadoPor.trim()) { toast("Escribe el nombre de quien entregó la mercadería","error"); return; }
        if (esperados && n!==esperados && !comentario.trim()) { toast(`Esperabas ${esperados} bulto(s) y registras ${n}: explica la diferencia en comentarios`,"error"); return; }
        datosOp = { bultos_recogidos:n, entregado_por:entregadoPor.trim(), ...(dni.trim() ? { dni:dni.trim() } : {}), ...(esperados && n!==esperados ? { diferencia_motivo:comentario.trim() } : {}), escaneados:escaneados.size };
        // Si escaneó etiquetas, solo esas quedan recolectadas; si no escaneó, se toman todas las vinculadas
        recoleccionIds = escaneados.size ? [...escaneados] : items.map(x=>x.id);
      } else {
        if (!estadoProducto) { toast("Indica en qué estado está el producto que retiras","error"); return; }
        if (tipo==="inversa" && !entregadoPor.trim()) { toast("Escribe el nombre de quien entregó el producto","error"); return; }
        if (tipo==="cambio" && !recibidoPor) { toast("Selecciona quién recibió el producto nuevo","error"); return; }
        datosOp = { estado_producto:estadoProducto, bultos_recogidos: parseInt(bultos)||1, ...(entregadoPor.trim() ? { entregado_por:entregadoPor.trim() } : {}), ...(dni.trim() ? { dni:dni.trim() } : {}) };
      }
    }
    if (nuevoEstado === "entregado" && (tipo==="entrega") && !recibidoPor) {
      toast("Selecciona quién recibió el pedido","error"); return;
    }
    if (nuevoEstado === "no_entregado" && !motivo) {
      toast("Selecciona un motivo","error"); return;
    }
    setGuardando(true);
    const motivoFinal = motivo === "Otro" ? (detalleOtro || "Otro") : motivo;
    try {
      const { offline } = await guardarEvidenciaYEstado({
        pedidoId: p.id, nuevoEstado, fotosFiles: fotos,
        motivo: motivoFinal, responsable: "",
        recibidoPor: tipo==="entrega" || tipo==="cambio" ? recibidoPor : entregadoPor.trim(), comentario: comentario.trim(),
        tipoOp: tipo, datosOp, recoleccionIds,
      });
      onActualizarLocal(p.id, nuevoEstado === "entregado"
        ? { estado:"entregado", fecha_entrega:new Date().toISOString(), recibido_por: tipo==="entrega" || tipo==="cambio" ? recibidoPor : entregadoPor.trim(), comentario_entrega:comentario.trim()||null,
            ...(datosOp ? { datos_operacion:{ ...dOp, ...datosOp } } : {}), ...((tipo==="inversa"||tipo==="cambio") ? { almacen_estado:"por_recibir" } : {}) }
        : { estado:"no_entregado", motivo_no_entrega:motivoFinal, comentario_no_entrega:comentario.trim()||null });
      toast(offline
        ? "Sin conexión: guardado en el equipo, se sincronizará al recuperar señal"
        : (nuevoEstado==="entregado" ? `¡${T.ok}! ✓` + (tipo==="recoleccion" && recoleccionIds?.length ? ` · ${recoleccionIds.length} pedido(s) marcados como recolectados` : "") : `Registrado: ${T.fail.toLowerCase()} ✓`));
      onVolver();
    } catch (err) {
      toast(err.message || "No se pudo guardar. Vuelve a tomar las fotos e intenta de nuevo.", "error");
    } finally {
      setGuardando(false);
    }
  };

  // Si el pedido tiene coordenadas, se navega al punto exacto; si no, por el texto de la dirección
  const tieneCoords = p.dest_lat && p.dest_lng && !isNaN(parseFloat(p.dest_lat)) && !isNaN(parseFloat(p.dest_lng));
  const abrirGoogleMaps = () => {
    if (tieneCoords) { window.open(`https://www.google.com/maps/dir/?api=1&destination=${p.dest_lat},${p.dest_lng}&travelmode=driving`, "_blank"); return; }
    const addr = encodeURIComponent(`${p.dest_direccion}, ${p.dest_distrito}, Lima, Perú`);
    window.open(`https://www.google.com/maps/search/?api=1&query=${addr}`, "_blank");
  };
  const abrirWaze = () => {
    if (tieneCoords) { window.open(`https://waze.com/ul?ll=${p.dest_lat},${p.dest_lng}&navigate=yes`, "_blank"); return; }
    const addr = encodeURIComponent(`${p.dest_direccion}, ${p.dest_distrito}, Lima, Perú`);
    window.open(`https://waze.com/ul?q=${addr}&navigate=yes`, "_blank");
  };
  const llamarCliente = () => {
    if (!p.dest_telefono) return;
    registrarContacto(p.id, "llamada");
    window.open(`tel:${p.dest_telefono}`);
  };
  const whatsappCliente = () => {
    const tel = p.dest_telefono?.replace(/\D/g,"");
    if (!tel) return;
    registrarContacto(p.id, "whatsapp");
    const accion = { entrega:"entregar tu pedido", recoleccion:"recoger la mercadería", inversa:"retirar el producto de tu devolución", cambio:"hacer el cambio de tu producto" }[tipo];
    window.open(`https://wa.me/51${tel}?text=${encodeURIComponent(`Hola ${p.dest_nombre}, soy repartidor de Boaz. Estoy llegando para ${accion} (${p.omd}).`)}`,"_blank");
  };

  const historial = agruparHistorial(
    [...(p.historial||[])].sort((a,b)=> new Date(b.timestamp) - new Date(a.timestamp))
  );
  const todasLasFotos = historial.filter(h=>h.esFotoGrupo).flatMap(h=>h.urls);
  const [fotoAbierta, setFotoAbierta] = useState(null); // índice dentro de todasLasFotos

  // ── Sub-vista: capturar evidencias (entrega o no entrega) ──
  if (vista === "entrega" || vista === "no_entrega") {
    const esEntrega = vista === "entrega";
    return (
      <div style={{ padding:16 }}>
        <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:20 }}>
          <button onClick={()=>setVista("detalle")}
            style={{ background:C.white, border:`1px solid #E2E8F0`,
              color:C.textSec, padding:"8px 14px", borderRadius:10,
              fontSize:13, cursor:"pointer", fontWeight:600 }}>← Cancelar</button>
          <div style={{ fontSize:16, fontWeight:800, color: esEntrega?C.green:C.red }}>
            {esEntrega ? <><Ico n="check" size={16} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>{T.btnOk}</> : <><Ico n="alert" size={16} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>{T.btnFail}</>}
          </div>
        </div>

        {esEntrega && tipo==="recoleccion" && (
          <div style={{ background:C.white, borderRadius:14, padding:18, marginBottom:14, border:`1px solid #E2E8F0`, borderLeft:`4px solid ${T.color}` }}>
            <div style={{ fontSize:11, fontWeight:700, color:C.navy, textTransform:"uppercase", marginBottom:10 }}>Bultos recogidos</div>
            <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:12 }}>
              <input type="number" inputMode="numeric" min="0" value={bultos} placeholder={String(esperados||0)} onChange={e=>setBultos(e.target.value)}
                style={{ width:110, border:"1px solid #E2E8F0", borderRadius:10, padding:"12px 14px", fontSize:18, fontWeight:800, boxSizing:"border-box" }}/>
              <span style={{ fontSize:12.5, color:C.textSec }}>{esperados ? `Esperados: ${esperados}. Déjalo vacío si coincide.` : "Cuenta los bultos que te entregan."}</span>
            </div>
            {items.length>0 && (<>
              <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:8 }}>
                <div style={{ fontSize:12, fontWeight:700, color:C.textPri }}>Etiquetas escaneadas: {escaneados.size} de {items.length}</div>
                <button onClick={()=>setEscaneando(true)} style={{ background:T.color, color:"#fff", border:"none", borderRadius:10, padding:"8px 12px", fontSize:12, fontWeight:700, cursor:"pointer", display:"flex", alignItems:"center", gap:6 }}><Ico n="scan" size={15}/>Escanear</button>
              </div>
              <div style={{ maxHeight:170, overflowY:"auto", border:"1px solid #E2E8F0", borderRadius:10, marginBottom:6 }}>
                {items.map(it => { const ok = escaneados.has(it.id); return (
                  <button key={it.id} onClick={()=>setEscaneados(prev => { const n = new Set(prev); ok ? n.delete(it.id) : n.add(it.id); return n; })}
                    style={{ display:"flex", width:"100%", alignItems:"center", gap:8, padding:"8px 10px", border:"none", borderBottom:"1px solid #F1F5F9", background: ok ? "#F0FDFA" : C.white, cursor:"pointer", textAlign:"left" }}>
                    <span style={{ width:18, height:18, borderRadius:5, border:`2px solid ${ok ? T.color : "#CBD5E1"}`, background: ok ? T.color : "transparent", color:"#fff", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>{ok && <Ico n="check" size={12} sw={3}/>}</span>
                    <b style={{ fontSize:12.5, color:C.navy }}>{it.omd}</b><span style={{ fontSize:11.5, color:C.textMut }}>{it.dest_distrito||""}</span>
                  </button>); })}
              </div>
              <div style={{ fontSize:11, color:C.textMut, marginBottom:12 }}>Escanear es opcional: si no escaneas, se marcan como recolectados todos los pedidos de la lista.</div>
            </>)}
            <div style={{ fontSize:11, fontWeight:700, color:C.navy, textTransform:"uppercase", marginBottom:8 }}>Entregó la mercadería</div>
            <input value={entregadoPor} onChange={e=>setEntregadoPor(e.target.value)} placeholder="Nombre de la persona del almacén"
              style={{ width:"100%", border:"1px solid #E2E8F0", borderRadius:10, padding:"10px 14px", fontSize:13, boxSizing:"border-box", marginBottom:8 }}/>
            <input value={dni} onChange={e=>setDni(e.target.value.replace(/\D/g,"").slice(0,12))} inputMode="numeric" placeholder="DNI (opcional)"
              style={{ width:"100%", border:"1px solid #E2E8F0", borderRadius:10, padding:"10px 14px", fontSize:13, boxSizing:"border-box", marginBottom:12 }}/>
            <div style={{ fontSize:11, fontWeight:700, color:C.navy, textTransform:"uppercase", marginBottom:8 }}>Comentarios{esperados && bultos!=="" && parseInt(bultos)!==esperados ? " (obligatorio: explica la diferencia)" : " (opcional)"}</div>
            <textarea value={comentario} onChange={e=>setComentario(e.target.value)} rows={2} placeholder="Ej. faltó 1 caja, la enviarán mañana"
              style={{ width:"100%", border:"1px solid #E2E8F0", borderRadius:10, padding:"10px 14px", fontSize:13, boxSizing:"border-box", resize:"vertical", fontFamily:"inherit" }}/>
            {escaneando && <EscanerPedido onDetectado={(t)=>{ marcarEscaneo(t); }} onCerrar={()=>setEscaneando(false)} toast={toast}/>}
          </div>
        )}

        {esEntrega && (tipo==="inversa" || tipo==="cambio") && (
          <div style={{ background:C.white, borderRadius:14, padding:18, marginBottom:14, border:`1px solid #E2E8F0`, borderLeft:`4px solid ${T.color}` }}>
            <div style={{ fontSize:11, fontWeight:700, color:C.navy, textTransform:"uppercase", marginBottom:4 }}>{tipo==="cambio" ? "Producto que retiras (anterior)" : "Producto que retiras"}</div>
            {dOp.producto_retiro && <div style={{ fontSize:13, color:C.textPri, fontWeight:600, marginBottom:10 }}>{dOp.producto_retiro}</div>}
            <div style={{ fontSize:11, fontWeight:700, color:C.navy, textTransform:"uppercase", marginBottom:8, marginTop:6 }}>¿En qué estado está?</div>
            <div style={{ display:"flex", flexDirection:"column", gap:6, marginBottom:12 }}>
              {ESTADOS_PRODUCTO.map(op => { const on = estadoProducto===op; return (
                <button key={op} onClick={()=>setEstadoProducto(op)} style={{ textAlign:"left", padding:"10px 12px", borderRadius:10, fontSize:13, fontWeight:600, cursor:"pointer",
                  border: on ? `2px solid ${T.color}` : "1px solid #E2E8F0", background: on ? T.bg : C.white, color: on ? T.color : C.textPri }}>{op}</button>); })}
            </div>
            <div style={{ display:"flex", gap:8, marginBottom:8 }}>
              <input value={entregadoPor} onChange={e=>setEntregadoPor(e.target.value)} placeholder={tipo==="cambio" ? "Quién entregó el anterior (opcional)" : "Quién te entregó el producto"}
                style={{ flex:2, minWidth:0, border:"1px solid #E2E8F0", borderRadius:10, padding:"10px 12px", fontSize:13, boxSizing:"border-box" }}/>
              <input value={bultos} onChange={e=>setBultos(e.target.value)} type="number" min="1" inputMode="numeric" placeholder="Bultos: 1"
                style={{ flex:1, minWidth:0, border:"1px solid #E2E8F0", borderRadius:10, padding:"10px 12px", fontSize:13, boxSizing:"border-box" }}/>
            </div>
            <input value={dni} onChange={e=>setDni(e.target.value.replace(/\D/g,"").slice(0,12))} inputMode="numeric" placeholder="DNI de quien entrega (opcional)"
              style={{ width:"100%", border:"1px solid #E2E8F0", borderRadius:10, padding:"10px 14px", fontSize:13, boxSizing:"border-box" }}/>
            {tipo==="inversa" && <textarea value={comentario} onChange={e=>setComentario(e.target.value)} rows={2} placeholder="Comentarios (opcional)"
              style={{ width:"100%", border:"1px solid #E2E8F0", borderRadius:10, padding:"10px 14px", fontSize:13, boxSizing:"border-box", resize:"vertical", fontFamily:"inherit", marginTop:8 }}/>}
            <div style={{ fontSize:11.5, color:C.textMut, marginTop:8 }}>Lo retirado queda «por recibir» en el almacén Boaz.</div>
          </div>
        )}

        {esEntrega && (tipo==="entrega" || tipo==="cambio") && (
          <div style={{ background:C.white, borderRadius:14, padding:18,
            marginBottom:14, border:`1px solid #E2E8F0` }}>
            <div style={{ fontSize:11, fontWeight:700, color:C.navy, textTransform:"uppercase",
              marginBottom:10 }}>{tipo==="cambio" ? "Recibió el producto nuevo" : "Recibido por"}</div>
            <div style={{ display:"flex", flexWrap:"wrap", gap:8, marginBottom:14 }}>
              {["Titular","Conserje","Familiar"].map(r=>(
                <button key={r} onClick={()=>setRecibidoPor(r)}
                  style={{ padding:"8px 14px", borderRadius:20, fontSize:12, fontWeight:700,
                    cursor:"pointer",
                    border: recibidoPor===r ? `2px solid ${C.green}` : `1px solid #E2E8F0`,
                    background: recibidoPor===r ? "#ECFDF5" : C.white,
                    color: recibidoPor===r ? C.green : C.textSec }}>
                  {r}
                </button>
              ))}
            </div>
            <div style={{ fontSize:11, fontWeight:700, color:C.navy, textTransform:"uppercase",
              marginBottom:8 }}>Comentarios (opcional)</div>
            <textarea placeholder="Notas adicionales sobre la entrega..."
              value={comentario} onChange={e=>setComentario(e.target.value)}
              rows={2}
              style={{ width:"100%", border:"1px solid #E2E8F0", borderRadius:10,
                padding:"10px 14px", fontSize:13, boxSizing:"border-box", resize:"vertical",
                fontFamily:"inherit" }}/>
          </div>
        )}

        {!esEntrega && (
          <div style={{ background:C.white, borderRadius:14, padding:18,
            marginBottom:14, border:`1px solid #E2E8F0` }}>
            <div style={{ fontSize:11, fontWeight:700, color:C.navy, textTransform:"uppercase",
              marginBottom:10 }}>Motivo</div>
            <select value={motivo} onChange={e=>setMotivo(e.target.value)}
              style={{ width:"100%", border:"1px solid #E2E8F0", borderRadius:10,
                padding:"12px 14px", fontSize:13, color:C.textPri, marginBottom:10,
                boxSizing:"border-box" }}>
              <option value="">— Selecciona un motivo —</option>
              {(MOTIVOS_POR_TIPO[tipo] || MOTIVOS_NO_ENTREGA).map(m=><option key={m} value={m}>{m}</option>)}
            </select>
            {motivo==="Otro" && (
              <input placeholder="Detalla el motivo..."
                value={detalleOtro} onChange={e=>setDetalleOtro(e.target.value)}
                style={{ width:"100%", border:"1px solid #E2E8F0", borderRadius:10,
                  padding:"10px 14px", fontSize:13, boxSizing:"border-box" }}/>
            )}
          </div>
        )}

        <div style={{ background:C.white, borderRadius:14, padding:18,
          marginBottom:14, border:`1px solid #E2E8F0` }}>
          <CapturaFotos fotos={fotos} setFotos={setFotos} minimo={2}
            label={esEntrega ? (tipo==="recoleccion" ? "Fotos de los bultos recogidos" : tipo==="inversa" ? "Fotos del producto retirado" : tipo==="cambio" ? "Fotos del cambio (producto nuevo y anterior)" : "Fotos de entrega") : "Fotos de evidencia"} />

          {!esEntrega && (
            <div style={{ marginTop:14, paddingTop:14, borderTop:"1px solid #F1F5F9" }}>
              <div style={{ fontSize:11, fontWeight:700, color:C.navy, textTransform:"uppercase",
                marginBottom:8 }}>Comentarios (opcional)</div>
              <textarea placeholder="Notas adicionales sobre la incidencia..."
                value={comentario} onChange={e=>setComentario(e.target.value)}
                rows={2}
                style={{ width:"100%", border:"1px solid #E2E8F0", borderRadius:10,
                  padding:"10px 14px", fontSize:13, boxSizing:"border-box", resize:"vertical",
                  fontFamily:"inherit" }}/>
            </div>
          )}
        </div>

        <button onClick={()=>confirmarEvidencia(esEntrega ? "entregado" : "no_entregado")}
          disabled={guardando}
          style={{ width:"100%", background: esEntrega
              ? `linear-gradient(135deg,${C.green},#059669)`
              : `linear-gradient(135deg,${C.red},#B91C1C)`,
            color:C.white, border:"none", padding:16, borderRadius:12,
            fontSize:15, fontWeight:800, cursor: guardando?"default":"pointer" }}>
          {guardando ? "Guardando..." : (esEntrega ? T.btnOk : `Confirmar: ${T.fail.toLowerCase()}`)}
        </button>
      </div>
    );
  }

  // ── Vista principal de detalle ──
  return (
    <div style={{ padding:16 }}>
      <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:20 }}>
        <button onClick={onVolver}
          style={{ background:C.white, border:`1px solid #E2E8F0`,
            color:C.textSec, padding:"8px 14px", borderRadius:10,
            fontSize:13, cursor:"pointer", fontWeight:600 }}>← Volver</button>
        <div>
          <div style={{ fontSize:18, fontWeight:900, color:C.navy }}>{p.omd}</div>
          {p.cliente_referencia && (
            <div style={{ fontSize:11, color:C.textMut, marginBottom:2 }}>N° Orden: {p.cliente_referencia}</div>
          )}
          <div style={{ display:"flex", gap:6, alignItems:"center", flexWrap:"wrap" }}>
          <EtiquetaTipo p={p} size={11}/>
          <span style={{ fontSize:11, padding:"2px 10px", borderRadius:20, fontWeight:700,
            background:ESTADOS[p.estado]?.bg, color:ESTADOS[p.estado]?.color }}>
            {etiquetaEstado(p)}
          </span>
          </div>
        </div>
      </div>

      <div style={{ background:C.white, borderRadius:14, padding:18,
        marginBottom:12, border:`1px solid #E2E8F0`,
        borderLeft:`4px solid ${tipo==="entrega" ? C.gold : T.color}` }}>
        <div style={{ fontSize:11, fontWeight:700, color:C.navy, textTransform:"uppercase",
          letterSpacing:"0.8px", marginBottom:12 }}><Ico n={T.icon} size={15} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>{tipo==="recoleccion" ? "Punto de recolección" : tipo==="inversa" ? "Retirar donde" : tipo==="cambio" ? "Cliente del cambio" : "Destinatario"}</div>
        <div style={{ fontSize:16, fontWeight:800, color:C.textPri, marginBottom:4 }}>
          {p.dest_nombre}
        </div>
        <div style={{ fontSize:13, color:C.textSec, marginBottom:4 }}>
          <Ico n="pin" size={15} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>{p.dest_direccion}
        </div>
        <div style={{ fontSize:13, color:C.textSec, marginBottom:4 }}>
          <Ico n="building" size={15} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>{p.dest_distrito}
        </div>
        {p.dest_referencia && (
          <div style={{ fontSize:12, color:C.textMut, marginBottom:12 }}>
            <Ico n="home" size={15} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>Ref: {p.dest_referencia}
          </div>
        )}
        {!p.dest_referencia && <div style={{ marginBottom:8 }}/>}

        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginBottom:8 }}>
          <button onClick={abrirGoogleMaps}
            style={{ background:C.navy, color:C.white, border:"none",
              padding:"10px 6px", borderRadius:10, fontSize:11,
              fontWeight:700, cursor:"pointer", textAlign:"center" }}>
            <Ico n="map" size={15} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>Google Maps
          </button>
          <button onClick={abrirWaze}
            style={{ background:"#33CCFF", color:C.navy, border:"none",
              padding:"10px 6px", borderRadius:10, fontSize:11,
              fontWeight:700, cursor:"pointer", textAlign:"center" }}>
            <Ico n="truck" size={15} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>Waze
          </button>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
          <button onClick={llamarCliente}
            style={{ background:C.green, color:C.white, border:"none",
              padding:"10px 6px", borderRadius:10, fontSize:11,
              fontWeight:700, cursor:"pointer", textAlign:"center" }}>
            <Ico n="phone" size={15} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>Llamar
          </button>
          <button onClick={whatsappCliente}
            style={{ background:"#25D366", color:C.white, border:"none",
              padding:"10px 6px", borderRadius:10, fontSize:11,
              fontWeight:700, cursor:"pointer", textAlign:"center" }}>
            <Ico n="message" size={15} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>WhatsApp
          </button>
        </div>
      </div>

      <div style={{ background:C.white, borderRadius:14, padding:18,
        marginBottom:12, border:`1px solid #E2E8F0` }}>
        <div style={{ fontSize:11, fontWeight:700, color:C.navy, textTransform:"uppercase",
          letterSpacing:"0.8px", marginBottom:12 }}><Ico n="filetext" size={15} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>{tipo==="entrega" ? "Paquete" : `${T.label} · ${T.cod}`}</div>
        {tipo==="recoleccion" && (
          <div style={{ background:T.bg, borderRadius:10, padding:"10px 12px", marginBottom:12, fontSize:13, color:C.textPri }}>
            <b>Recoger {esperados || "los"} bulto(s)</b>{items.length ? ` · ${items.length} pedido(s) de entrega vinculados` : ""}
            {p.descripcion && <div style={{ fontSize:12, color:C.textSec, marginTop:4 }}>{p.descripcion}</div>}
          </div>)}
        {(tipo==="inversa" || tipo==="cambio") && (
          <div style={{ background:T.bg, borderRadius:10, padding:"10px 12px", marginBottom:12, fontSize:13, color:C.textPri }}>
            {tipo==="cambio" && p.descripcion && <div style={{ marginBottom:4 }}>Entregar: <b>{p.descripcion}</b></div>}
            <div>Retirar: <b>{dOp.producto_retiro || "producto indicado por el cliente"}</b>{dOp.bultos_esperados>1 ? ` (${dOp.bultos_esperados} bultos)` : ""}</div>
            {dOp.motivo_devolucion && <div style={{ fontSize:12, color:C.textSec, marginTop:4 }}>Motivo: {dOp.motivo_devolucion}</div>}
          </div>)}
        <div>
          <div style={{ fontSize:10, color:C.textMut, textTransform:"uppercase" }}>Peso</div>
          <div style={{ fontSize:14, fontWeight:600, color:C.textPri }}>{p.peso_kg?p.peso_kg+" kg":"—"}</div>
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
            <div style={{ fontSize:11, color:"#D97706" }}>Cobrar antes de entregar el paquete y rendir a Boaz al final de la ruta</div>
          </div>
        )}
        {p.estado==="no_entregado" && p.motivo_no_entrega && (
          <div style={{ marginTop:14, background:"#FEF2F2",
            border:"2px solid #FECACA", borderRadius:10, padding:"12px 14px" }}>
            <div style={{ fontSize:12, fontWeight:700, color:C.red, marginBottom:2 }}>
              <Ico n="alert" size={15} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>{T.fail.toUpperCase()}
            </div>
            <div style={{ fontSize:13, color:"#991B1B" }}>{p.motivo_no_entrega}</div>
            {p.comentario_no_entrega && (
              <div style={{ fontSize:12, color:"#991B1B", marginTop:6, fontStyle:"italic" }}>{p.comentario_no_entrega}</div>
            )}
          </div>
        )}
        {p.estado==="entregado" && p.recibido_por && (
          <div style={{ marginTop:14, background:"#ECFDF5",
            border:"2px solid #A7F3D0", borderRadius:10, padding:"12px 14px" }}>
            <div style={{ fontSize:12, fontWeight:700, color:C.green, marginBottom:2 }}>
              <Ico n="check" size={15} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>{tipo==="entrega" || tipo==="cambio" ? "RECIBIDO POR" : `${T.ok.toUpperCase()} · ENTREGÓ`}: {p.recibido_por?.toUpperCase()}
            </div>
            {p.comentario_entrega && (
              <div style={{ fontSize:13, color:"#065F46" }}>{p.comentario_entrega}</div>
            )}
          </div>
        )}
      </div>

      <div style={{ background:C.white, borderRadius:14, padding:18,
        marginBottom:12, border:`1px solid #E2E8F0` }}>
        <div style={{ fontSize:11, fontWeight:700, color:C.navy, textTransform:"uppercase",
          letterSpacing:"0.8px", marginBottom:14 }}><Ico n="refresh" size={15} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>Actualizar estado</div>

        <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
          {p.estado==="en_ruta" && (
            <>
              <button onClick={()=>{ setFotos([]); setRecibidoPor(""); setComentario(""); setEntregadoPor(""); setDni(""); setEstadoProducto(""); setBultos(""); setVista("entrega"); }}
                style={{ background:`linear-gradient(135deg,${C.green},#059669)`,
                  color:C.white, border:"none", padding:16, borderRadius:12,
                  fontSize:15, fontWeight:800, cursor:"pointer" }}>
                <Ico n="check" size={15} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>{T.btnOk}
              </button>
              <button onClick={()=>{ setFotos([]); setMotivo(""); setDetalleOtro(""); setComentario(""); setVista("no_entrega"); }}
                style={{ background:`linear-gradient(135deg,${C.red},#B91C1C)`,
                  color:C.white, border:"none", padding:16, borderRadius:12,
                  fontSize:15, fontWeight:800, cursor:"pointer" }}>
                <Ico n="alert" size={15} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>{T.btnFail}
              </button>
            </>
          )}
          {p.estado==="asignado" && (
            <div style={{ background:"#FFFBEB", border:"1px solid #FDE68A", borderRadius:12,
              padding:"14px 16px", textAlign:"center" }}>
              <div style={{ fontSize:22, marginBottom:6 }}><Ico n="clock" size={22} style={{ display:"inline-block", verticalAlign:"middle" }}/></div>
              <div style={{ fontSize:13, fontWeight:700, color:"#92400E", marginBottom:4 }}>
                Todavía no puedes gestionar este pedido
              </div>
              <div style={{ fontSize:12, color:"#92400E" }}>
                Primero inicia tu ruta desde la pantalla de Inicio para poder registrar {tipo==="entrega" ? "la entrega" : tipo==="recoleccion" ? "la recolección" : tipo==="inversa" ? "el retiro" : "el cambio"}.
              </div>
            </div>
          )}
        </div>
      </div>

      <div style={{ background:C.white, borderRadius:14, padding:18,
        border:`1px solid #E2E8F0` }}>
        <div style={{ fontSize:11, fontWeight:700, color:C.navy, textTransform:"uppercase",
          letterSpacing:"0.8px", marginBottom:12 }}><Ico n="clock" size={15} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>Historial</div>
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
                    {h.tipo==="llamada" && "Llamada al cliente"}
                    {h.tipo==="whatsapp" && "Mensaje de WhatsApp"}
                    {h.tipo==="estado" && h.detalle}
                    {h.esFotoGrupo && "Fotos de evidencia"}
                  </div>
                  <div style={{ fontSize:11, color:C.textMut }}>
                    {fmt.fechaHora(h.timestamp)}
                    {h.lat && ` · GPS ${h.lat.toFixed(4)}, ${h.lng.toFixed(4)}`}
                  </div>
                  {h.esFotoGrupo && (
                    <div style={{ display:"flex", gap:8, marginTop:6, flexWrap:"wrap" }}>
                      {h.urls.map((url,ui)=>(
                        <img key={ui} src={url} alt=""
                          onClick={()=>setFotoAbierta(todasLasFotos.indexOf(url))}
                          style={{ width:60, height:60, objectFit:"cover",
                          borderRadius:6, border:"1px solid #E2E8F0", cursor:"pointer" }}/>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {fotoAbierta !== null && (
        <div onClick={()=>setFotoAbierta(null)}
          style={{ position:"fixed", inset:0, background:"#000000EE", zIndex:2000,
            display:"flex", alignItems:"center", justifyContent:"center" }}>
          <button onClick={()=>setFotoAbierta(null)}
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

// ── PANTALLA MI LIQUIDACIÓN (COD) ─────────────────────────────
function MiLiquidacion({ repartidor, pedidos, onMarcarLiquidado, liquidando }) {
  const misCOD = pedidos.filter(p=>
    p.repartidor_id===repartidor.id && p.estado==="entregado" && p.cobro_destino
  );
  const porRendir = misCOD.filter(p=>!p.liquidado_cod);
  const yaLiquidados = misCOD.filter(p=>p.liquidado_cod);
  const totalPorRendir = porRendir.reduce((a,p)=>a+(parseFloat(p.monto_cobrar)||0),0);
  const totalLiquidado = yaLiquidados.reduce((a,p)=>a+(parseFloat(p.monto_cobrar)||0),0);

  return (
    <div style={{ padding:16 }}>
      <div style={{ fontSize:16, fontWeight:800, color:C.textPri, marginBottom:16 }}>
        Mi liquidación COD
      </div>

      <div style={{ background:`linear-gradient(135deg,${C.navy},${C.navyLt})`,
        borderRadius:16, padding:20, marginBottom:16, color:C.white }}>
        <div style={{ fontSize:11, color:C.textMut, textTransform:"uppercase",
          marginBottom:4 }}>Total por rendir a Boaz</div>
        <div style={{ fontSize:36, fontWeight:900, color:C.gold }}>
          S/ {totalPorRendir.toFixed(2)}
        </div>
        <div style={{ fontSize:12, color:"#8FA3BA", marginTop:4 }}>
          {porRendir.length} entrega{porRendir.length===1?"":"s"} con cobro en efectivo (COD)
        </div>
      </div>

      {porRendir.length > 0 ? (
        <>
          <div style={{ fontSize:12, fontWeight:700, color:C.textSec,
            textTransform:"uppercase", marginBottom:10 }}>Pedidos pendientes de rendir</div>
          {porRendir.map(p=>(
            <div key={p.id} style={{ background:C.white, borderRadius:12, padding:14,
              marginBottom:8, border:`1px solid #E2E8F0`,
              display:"flex", justifyContent:"space-between", alignItems:"center" }}>
              <div>
                <div style={{ fontSize:13, fontWeight:700, color:C.navy }}>{p.omd}</div>
                <div style={{ fontSize:12, color:C.textSec }}>{p.dest_nombre}</div>
                <div style={{ fontSize:11, color:C.textMut }}>{p.dest_distrito} · {fmt.hora(p.fecha_entrega)}</div>
              </div>
              <div style={{ fontSize:16, fontWeight:800, color:"#C2410C" }}>S/ {p.monto_cobrar}</div>
            </div>
          ))}

          <button onClick={()=>onMarcarLiquidado(porRendir.map(p=>p.id))}
            disabled={liquidando}
            style={{ width:"100%", background:`linear-gradient(135deg,${C.gold},${C.goldDk})`,
              color:C.navy, border:"none", padding:16, borderRadius:12,
              fontSize:15, fontWeight:800, cursor: liquidando?"default":"pointer",
              marginTop:8 }}>
            {liquidando ? "Registrando..." : <><Ico n="dollar" size={16} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>{`Marcar como liquidado a Boaz (S/ ${totalPorRendir.toFixed(2)})`}</>}
          </button>
        </>
      ) : (
        <div style={{ background:C.white, borderRadius:14, padding:32,
          textAlign:"center", color:C.textMut, border:`1px solid #E2E8F0` }}>
          <div style={{ fontSize:32, marginBottom:8 }}><Ico n="check" size={32} style={{ display:"inline-block", verticalAlign:"middle" }}/></div>
          <div style={{ fontSize:14 }}>No tienes cobros COD pendientes de rendir</div>
        </div>
      )}

      {yaLiquidados.length > 0 && (
        <div style={{ marginTop:20 }}>
          <div style={{ fontSize:12, fontWeight:700, color:C.textSec,
            textTransform:"uppercase", marginBottom:10 }}>
            Ya liquidado ({yaLiquidados.length} pedidos · S/ {totalLiquidado.toFixed(2)})
          </div>
          {yaLiquidados.map(p=>(
            <div key={p.id} style={{ background:"#F8FAFC", borderRadius:12, padding:12,
              marginBottom:6, border:`1px solid #E2E8F0`,
              display:"flex", justifyContent:"space-between", alignItems:"center", opacity:0.7 }}>
              <div style={{ fontSize:12, color:C.textSec }}>{p.omd} · {p.dest_nombre}</div>
              <div style={{ fontSize:13, fontWeight:700, color:C.textMut }}>S/ {p.monto_cobrar} ✓</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── PANTALLA MI PERFIL ────────────────────────────────────────
function MiPerfil({ repartidor, pedidos, onLogout }) {
  const total = pedidos.filter(p=>p.repartidor_id===repartidor.id).length;
  const ent = pedidos.filter(p=>p.repartidor_id===repartidor.id&&p.estado==="entregado").length;
  const ef = total ? Math.round(ent/total*100) : 0;

  return (
    <div style={{ padding:16 }}>
      <div style={{ background:`linear-gradient(135deg,${C.navy},${C.navyLt})`,
        borderRadius:16, padding:24, marginBottom:16, textAlign:"center" }}>
        <div style={{ width:72, height:72, borderRadius:"50%",
          background:`linear-gradient(135deg,${C.gold},${C.goldDk})`,
          display:"flex", alignItems:"center", justifyContent:"center",
          fontSize:28, fontWeight:900, color:C.navy, margin:"0 auto 12px" }}>
          {repartidor.nombres?.[0]}{repartidor.apellidos?.[0]}
        </div>
        <div style={{ fontSize:20, fontWeight:800, color:"#E8EAF0" }}>
          {repartidor.nombres} {repartidor.apellidos}
        </div>
        <div style={{ fontSize:12, color:C.textMut, marginTop:4 }}>
          Repartidor Boaz
        </div>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:10, marginBottom:16 }}>
        {[
          { label:"Total", value:total, color:C.navy },
          { label:"Entregados", value:ent, color:C.green },
          { label:"Efectividad", value:ef+"%", color:C.gold },
        ].map((s,i)=>(
          <div key={i} style={{ background:C.white, borderRadius:12, padding:14,
            textAlign:"center", border:`1px solid #E2E8F0`,
            borderTop:`3px solid ${s.color}` }}>
            <div style={{ fontSize:22, fontWeight:800, color:s.color }}>{s.value}</div>
            <div style={{ fontSize:10, color:C.textMut, textTransform:"uppercase" }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ background:C.white, borderRadius:14, padding:18,
        border:`1px solid #E2E8F0`, marginBottom:16 }}>
        <div style={{ fontSize:11, fontWeight:700, color:C.navy, textTransform:"uppercase",
          letterSpacing:"0.8px", marginBottom:12 }}>Mis datos</div>
        {[
          ["phone","Teléfono",repartidor.telefono||"—"],
          ["mail","Email",repartidor.email||"—"],
          ["truck","Vehículo",repartidor.vehiculo||"—"],
          ["tag","Placa",repartidor.placa||"—"],
          ["pin","Zona",repartidor.zona_default?.replace("_"," ")||"—"],
        ].map(([ic,k,v])=>(
          <div key={k} style={{ display:"flex", gap:10, padding:"8px 0",
            borderBottom:`1px solid #F1F5F9` }}>
            <span style={{ fontSize:16 }}><Ico n={ic} size={16} color={C.textMut}/></span>
            <span style={{ fontSize:12, color:C.textSec, flex:1 }}>{k}</span>
            <span style={{ fontSize:12, fontWeight:600, color:C.textPri,
              textTransform:"capitalize" }}>{v}</span>
          </div>
        ))}
      </div>

      <button onClick={onLogout}
        style={{ width:"100%", background:"transparent",
          border:`2px solid ${C.red}`, color:C.red, padding:14,
          borderRadius:12, fontSize:14, fontWeight:700, cursor:"pointer" }}>
        Cerrar sesión
      </button>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
// APP PRINCIPAL
// ══════════════════════════════════════════════════════════════
export default function BoazApp() {
  const [repartidor, setRepartidor] = useState(null);
  const [pedidos, setPedidos] = useState([]);
  const [tab, setTab] = useState("inicio");
  const [pedidoSel, setPedidoSel] = useState(null);
  const [ordenandoRuta, setOrdenandoRuta] = useState(false);
  const [viendoMapa, setViendoMapa] = useState(false);
  const [toast, setToast] = useState(null);
  const [iniciandoRuta, setIniciandoRuta] = useState(false);
  const [liquidando, setLiquidando] = useState(false);
  const [pendientesSync, setPendientesSync] = useState(leerCola().length);
  const [rutaActiva, setRutaActiva] = useState(null);
  const [pantallaFinal, setPantallaFinal] = useState(null); // resumen a mostrar tras finalizar

  const showToast = useCallback((msg, tipo="ok") => {
    setToast({msg,tipo});
    setTimeout(()=>setToast(null),3000);
  },[]);

  const cargar = useCallback(async () => {
    if (!repartidor) return;
    const { data } = await rpcApp("rep_pedidos");
    if (data) setPedidos(data);
    const hoy = fechaLocalHoy();
    const { data: ruta } = await rpcApp("rep_ruta_activa", { p_fecha: hoy });
    setRutaActiva((ruta && ruta[0]) || null);
  },[repartidor]);

  useEffect(() => { cargar(); }, [cargar]);

  // Actualización periódica (cada 25 s, solo con la app visible) en lugar de tiempo real abierto
  useEffect(() => {
    if (!repartidor) return;
    const t = setInterval(() => { if (document.visibilityState === "visible") cargar(); }, 25000);
    return () => clearInterval(t);
  },[repartidor,cargar]);

  // Sesión vencida: volver al login
  useEffect(() => {
    const f = () => { setTokenApp(null); setRepartidor(null); showToast("Tu sesión venció. Ingresa de nuevo.","error"); };
    window.addEventListener("boaz-sesion-expirada", f);
    return () => window.removeEventListener("boaz-sesion-expirada", f);
  },[showToast]);

  // Sincronización de la cola offline
  const [sincronizando, setSincronizando] = useState(false);
  const sincronizar = useCallback(async (manual=false) => {
    if (leerCola().length === 0) {
      if (manual) { setSincronizando(true); await cargar(); setSincronizando(false); showToast("Actualizado ✓"); }
      return;
    }
    if (manual) setSincronizando(true);
    const { ok, fail } = await procesarCola();
    setPendientesSync(leerCola().length);
    await cargar();
    if (manual) setSincronizando(false);
    if (ok > 0) showToast(`${ok} cambio${ok===1?"":"s"} sincronizado${ok===1?"":"s"} ✓`);
    if (fail > 0) showToast(`${fail} pendiente${fail===1?"":"s"} de sincronizar`,"error");
  },[cargar, showToast]);

  useEffect(() => {
    sincronizar();
    const onOnline = () => sincronizar();
    window.addEventListener("online", onOnline);
    const interval = setInterval(sincronizar, 30000);
    return () => { window.removeEventListener("online", onOnline); clearInterval(interval); };
  }, [sincronizar]);

  // Actualización local optimista (para que la UI responda aunque esté offline)
  const actualizarLocal = useCallback((pedidoId, cambios) => {
    setPedidos(prev => prev.map(p => p.id===pedidoId ? { ...p, ...cambios } : p));
  },[]);

  const iniciarRuta = async (pedidosASumar, loteId) => {
    const ids = (pedidosASumar||[]).map(p=>p.id);
    if (!ids.length) return;
    setIniciandoRuta(true);
    const { offline } = await iniciarRutaMasivo(ids);
    setIniciandoRuta(false);
    setPedidos(prev => prev.map(p => ids.includes(p.id) ? { ...p, estado:"en_ruta" } : p));
    setPendientesSync(leerCola().length);
    showToast(offline ? "Sin conexión: se sincronizará al recuperar señal" : `Ruta iniciada con ${ids.length} pedidos ✓`);

    if (!rutaActiva) {
      const hoy = fechaLocalHoy();
      const { data } = await rpcApp("rep_ruta_crear", {
        p_fecha: hoy, p_lote: loteId||null, p_total: ids.length, p_inicio: new Date().toISOString(),
      });
      if (data) setRutaActiva(data);
    }
  };

  const finalizarRuta = async () => {
    if (!rutaActiva) return;
    // Cuenta solo lo resuelto desde que se inició ESTA ruta (no todo el día),
    // para no mezclar los números con otra ruta ya cerrada antes hoy mismo.
    const entregadosRuta = pedidos.filter(p=>
      p.repartidor_id===repartidor.id && p.estado==="entregado" &&
      p.fecha_entrega && p.fecha_entrega >= rutaActiva.hora_inicio
    ).length;
    const noEntregadosRuta = pedidos.filter(p=>
      p.repartidor_id===repartidor.id && p.estado==="no_entregado" &&
      p.historial?.some(h=>h.tipo==="estado" && h.timestamp >= rutaActiva.hora_inicio)
    ).length;
    const horaFin = new Date().toISOString();
    await rpcApp("rep_ruta_finalizar", { p_id: rutaActiva.id, p_fin: horaFin, p_ent: entregadosRuta, p_noent: noEntregadosRuta });
    setPantallaFinal({
      horaInicio: rutaActiva.hora_inicio, horaFin,
      entregados: entregadosRuta, noEntregados: noEntregadosRuta,
    });
    setRutaActiva(null);
  };

  const marcarLiquidado = async (ids) => {
    if (!ids.length) return;
    setLiquidando(true);
    const { error } = await rpcApp("rep_pedido_actualizar", { p_ids: ids, p_cambios: { liquidado_cod: true }, p_eventos: [] });
    setLiquidando(false);
    if (error) { showToast("Error: "+error.message,"error"); return; }
    setPedidos(prev => prev.map(p => ids.includes(p.id) ? { ...p, liquidado_cod:true } : p));
    showToast("Liquidación registrada ✓");
  };

  if (!repartidor) return <Login onLogin={r=>{setRepartidor(r);}} />;

  const pendientes = pedidos.filter(p=>p.estado==="asignado"||p.estado==="en_ruta");

  const NAV = [
    { id:"inicio",       icon:"home", label:"Inicio",    badge: pendientes.length||null },
    { id:"liquidacion",  icon:"dollar", label:"Liquidación" },
    { id:"perfil",       icon:"user", label:"Perfil" },
  ];

  return (
    <div style={{ minHeight:"100vh", background:C.bg,
      fontFamily:"'Segoe UI','Inter',sans-serif",
      maxWidth:430, margin:"0 auto", position:"relative" }}>

      <div style={{ background:C.navy, padding:"12px 16px",
        display:"flex", alignItems:"center", justifyContent:"space-between",
        position:"sticky", top:0, zIndex:100,
        boxShadow:"0 2px 12px #0D1E3D44" }}>
        <div style={{ display:"flex", alignItems:"center", gap:4, fontSize:18, fontWeight:900 }}>
          <span style={{ color:"#E8EAF0" }}>BOA</span>
          <span style={{ color:C.gold }}>Z</span>
          <span style={{ fontSize:11, color:C.textMut, fontWeight:500, marginLeft:4 }}>App</span>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:8 }}>
          {pendientesSync > 0 && (
            <span title="Cambios pendientes de sincronizar" style={{ fontSize:10, color:C.gold,
              background:"#2A1F0D", padding:"3px 8px", borderRadius:10, fontWeight:700 }}>
              {pendientesSync} por sincronizar
            </span>
          )}
          <button onClick={()=>sincronizar(true)} disabled={sincronizando}
            title="Forzar sincronización"
            style={{ background:"none", border:"none", cursor: sincronizando?"default":"pointer",
              fontSize:16, padding:4, lineHeight:1,
              animation: sincronizando ? "girar 1s linear infinite" : "none" }}>
            <Ico n="refresh" size={20} color="#E8EAF0" style={{ display:"inline-block", verticalAlign:"middle" }}/>
          </button>
          <style>{`@keyframes girar { from { transform:rotate(0deg); } to { transform:rotate(360deg); } }`}</style>
          <div style={{ fontSize:12, color:C.textMut }}>
            {repartidor.nombres} {repartidor.apellidos?.[0]}.
          </div>
        </div>
      </div>

      <div style={{ paddingBottom:80 }}>
        {pedidoSel ? (
          <DetallePedido
            pedido={pedidos.find(p=>p.id===pedidoSel.id) || pedidoSel}
            posicionRuta={(() => {
              const { misP } = calcularPedidosActivos(pedidos, repartidor.id, rutaActiva);
              const idx = misP.findIndex(p=>p.id===pedidoSel.id);
              return idx>=0 ? { numero: idx+1, total: misP.length } : null;
            })()}
            onVolver={()=>setPedidoSel(null)}
            onActualizar={cargar}
            onActualizarLocal={actualizarLocal}
            toast={showToast}
          />
        ) : ordenandoRuta ? (
          <OrdenarRuta
            pedidosIniciales={calcularPedidosActivos(pedidos, repartidor.id, rutaActiva).misP}
            onVolver={()=>setOrdenandoRuta(false)}
            onGuardado={(ordenGuardado)=>{
              setPedidos(prev => prev.map(p => {
                const idx = ordenGuardado.findIndex(o=>o.id===p.id);
                return idx>=0 ? { ...p, orden_ruta: idx } : p;
              }));
              setOrdenandoRuta(false);
            }}
            toast={showToast}
          />
        ) : pantallaFinal ? (
          <PantallaFinalRuta resumen={pantallaFinal} repartidor={repartidor}
            onCerrar={()=>setPantallaFinal(null)}/>
        ) : viendoMapa ? (
          <MapaRuta
            pedidos={pedidos.filter(p => p.repartidor_id===repartidor.id && (
              p.estado==="asignado" || p.estado==="en_ruta" ||
              (p.estado==="entregado" && fechaLocalDe(p.fecha_entrega)===fechaLocalHoy()) ||
              (p.estado==="no_entregado" && p.historial?.some(h=>h.tipo==="estado" && fechaLocalDe(h.timestamp)===fechaLocalHoy()))
            ))}
            onVolver={()=>setViendoMapa(false)}
            onVerPedido={setPedidoSel}
          />
        ) : (
          <>
            {tab==="inicio"      && <Inicio repartidor={repartidor} pedidos={pedidos} onVerPedido={setPedidoSel} onLogout={()=>setRepartidor(null)} onIniciarRuta={iniciarRuta} iniciando={iniciandoRuta} onOrdenarRuta={()=>setOrdenandoRuta(true)} onVerMapa={()=>setViendoMapa(true)} rutaActiva={rutaActiva} onFinalizarRuta={finalizarRuta} toast={showToast}/>}
            {tab==="liquidacion" && <MiLiquidacion repartidor={repartidor} pedidos={pedidos} onMarcarLiquidado={marcarLiquidado} liquidando={liquidando}/>}
            {tab==="perfil"      && <MiPerfil repartidor={repartidor} pedidos={pedidos} onLogout={()=>setRepartidor(null)}/>}
          </>
        )}
      </div>

      {!pedidoSel && !ordenandoRuta && !viendoMapa && !pantallaFinal && (
        <div style={{ position:"fixed", bottom:0, left:"50%", transform:"translateX(-50%)",
          width:"100%", maxWidth:430, background:C.white,
          borderTop:`1px solid #E2E8F0`, display:"flex",
          boxShadow:"0 -4px 20px #0D1E3D14", zIndex:100 }}>
          {NAV.map(n=>(
            <button key={n.id} onClick={()=>setTab(n.id)}
              style={{ flex:1, background:"none", border:"none",
                padding:"10px 0 12px", cursor:"pointer",
                display:"flex", flexDirection:"column", alignItems:"center", gap:3,
                color: tab===n.id?C.navy:C.textMut,
                borderTop: tab===n.id?`3px solid ${C.gold}`:"3px solid transparent",
                transition:"all 0.15s", position:"relative" }}>
              <span style={{ fontSize:20 }}><Ico n={n.icon} size={22}/></span>
              <span style={{ fontSize:10, fontWeight: tab===n.id?700:400 }}>{n.label}</span>
              {n.badge&&n.badge>0&&(
                <span style={{ position:"absolute", top:6, right:"calc(50% - 18px)",
                  background:C.red, color:C.white, fontSize:9, fontWeight:800,
                  padding:"1px 5px", borderRadius:10 }}>{n.badge}</span>
              )}
            </button>
          ))}
        </div>
      )}

      {toast && (
        <div style={{ position:"fixed", top:70, left:"50%",
          transform:"translateX(-50%)", zIndex:9999,
          background:toast.tipo==="error"?C.red:toast.tipo==="warn"?C.orange:C.green,
          color:C.white, padding:"10px 20px", borderRadius:20,
          fontSize:13, fontWeight:700, boxShadow:"0 4px 20px #0003",
          maxWidth:360, textAlign:"center" }}>
          <Ico n={toast.tipo==="error"?"xcircle":toast.tipo==="warn"?"alert":"check"} size={16} style={{ display:"inline-block", verticalAlign:"-3px", marginRight:6 }}/>{toast.msg}
        </div>
      )}
    </div>
  );
}
