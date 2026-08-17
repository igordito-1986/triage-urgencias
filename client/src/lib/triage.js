export const TRIAGE = {
  C1: { label: "Vital", color: "rojo" },
  C2: { label: "Emergencia", color: "naranja" },
  C3: { label: "Urgencia", color: "amarillo" },
  C4: { label: "Menor", color: "verde" },
  C5: { label: "Sin urgencia", color: "azul" },
};

export const ORDEN = ["C1", "C2", "C3", "C4", "C5"];

export const BOXES = [
  "Triage",
  "A1",
  "A2",
  "A3",
  "ESI 4-5",
  "Trauma",
  "CX",
  "Fast Track",
  "ESI 2",
  "Sector 1",
  "Sector 2",
  "Sector B",
  "Sector L",
];

export const SECTORES = ["Sector 1", "Sector 2", "Sector B", "Sector L"];

export const BOX_CLASES = {
  Triage: { badge: "border-violet-400/40 bg-violet-400/15 text-violet-300", fondo: "bg-violet-400", texto: "text-violet-300" },
  A1: { badge: "border-sky-400/40 bg-sky-400/15 text-sky-300", fondo: "bg-sky-400", texto: "text-sky-300" },
  A2: { badge: "border-cyan-400/40 bg-cyan-400/15 text-cyan-300", fondo: "bg-cyan-400", texto: "text-cyan-300" },
  A3: { badge: "border-indigo-400/40 bg-indigo-400/15 text-indigo-300", fondo: "bg-indigo-400", texto: "text-indigo-300" },
  "ESI 4-5": { badge: "border-emerald-400/40 bg-emerald-400/15 text-emerald-300", fondo: "bg-emerald-400", texto: "text-emerald-300" },
  Trauma: { badge: "border-red-400/40 bg-red-400/15 text-red-300", fondo: "bg-red-400", texto: "text-red-300" },
  CX: { badge: "border-fuchsia-400/40 bg-fuchsia-400/15 text-fuchsia-300", fondo: "bg-fuchsia-400", texto: "text-fuchsia-300" },
  "Fast Track": { badge: "border-teal-400/40 bg-teal-400/15 text-teal-300", fondo: "bg-teal-400", texto: "text-teal-300" },
  "ESI 2": { badge: "border-orange-400/40 bg-orange-400/15 text-orange-300", fondo: "bg-orange-400", texto: "text-orange-300" },
  "Sector 1": { badge: "border-blue-400/40 bg-blue-400/15 text-blue-300", fondo: "bg-blue-400", texto: "text-blue-300" },
  "Sector 2": { badge: "border-slate-400/40 bg-slate-400/15 text-slate-300", fondo: "bg-slate-400", texto: "text-slate-300" },
  "Sector B": { badge: "border-lime-400/40 bg-lime-400/15 text-lime-300", fondo: "bg-lime-400", texto: "text-lime-300" },
  "Sector L": { badge: "border-rose-400/40 bg-rose-400/15 text-rose-300", fondo: "bg-rose-400", texto: "text-rose-300" },
};

const BOX_DEFAULT = { badge: "border-slate-400/40 bg-slate-400/15 text-slate-300", fondo: "bg-slate-400", texto: "text-slate-300" };

export const boxClase = (box) => BOX_CLASES[box] ?? BOX_DEFAULT;

export function rutResumido(rut) {
  if (!rut) return null;
  const limpio = String(rut).replace(/[^0-9kK]/g, "");
  if (limpio.length < 4) return null;
  return `…${limpio.slice(0, -1).slice(-3)}-${limpio.slice(-1).toUpperCase()}`;
}

export const COLOR_HEX = {
  C1: "#ef4444",
  C2: "#f97316",
  C3: "#facc15",
  C4: "#22c55e",
  C5: "#3b82f6",
};

export const CLASES = {
  C1: {
    texto: "text-triaje-rojo",
    fondo: "bg-triaje-rojo",
    borde: "border-triaje-rojo",
    badge: "border-triaje-rojo/40 bg-triaje-rojo/15 text-triaje-rojo",
    gradiente: "from-triaje-rojo/25 via-triaje-rojo/5 to-transparent",
  },
  C2: {
    texto: "text-triaje-naranja",
    fondo: "bg-triaje-naranja",
    borde: "border-triaje-naranja",
    badge: "border-triaje-naranja/40 bg-triaje-naranja/15 text-triaje-naranja",
    gradiente: "from-triaje-naranja/25 via-triaje-naranja/5 to-transparent",
  },
  C3: {
    texto: "text-triaje-amarillo",
    fondo: "bg-triaje-amarillo",
    borde: "border-triaje-amarillo",
    badge: "border-triaje-amarillo/40 bg-triaje-amarillo/15 text-triaje-amarillo",
    gradiente: "from-triaje-amarillo/25 via-triaje-amarillo/5 to-transparent",
  },
  C4: {
    texto: "text-triaje-verde",
    fondo: "bg-triaje-verde",
    borde: "border-triaje-verde",
    badge: "border-triaje-verde/40 bg-triaje-verde/15 text-triaje-verde",
    gradiente: "from-triaje-verde/25 via-triaje-verde/5 to-transparent",
  },
  C5: {
    texto: "text-triaje-azul",
    fondo: "bg-triaje-azul",
    borde: "border-triaje-azul",
    badge: "border-triaje-azul/40 bg-triaje-azul/15 text-triaje-azul",
    gradiente: "from-triaje-azul/25 via-triaje-azul/5 to-transparent",
  },
};