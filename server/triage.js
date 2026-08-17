export const TRIAGE = {
  C1: { label: "Vital", color: "rojo", servicio: 0 },
  C2: { label: "Emergencia", color: "naranja", servicio: 10 },
  C3: { label: "Urgencia", color: "amarillo", servicio: 15 },
  C4: { label: "Menor", color: "verde", servicio: 20 },
  C5: { label: "Sin urgencia", color: "azul", servicio: 30 },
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

const NIVEL = { C1: 1, C2: 2, C3: 3, C4: 4, C5: 5 };
const LETRAS = "ABCDEFGHJKMNPQRSTUVWXYZ";

export function normalizarRut(rut) {
  if (rut == null) return null;
  const limpio = String(rut).replace(/[^0-9kK]/g, "");
  if (!/^\d{7,8}[0-9kK]$/.test(limpio)) return null;
  const cuerpo = limpio.slice(0, -1);
  const dv = limpio.slice(-1).toUpperCase();
  let suma = 0;
  let peso = 2;
  for (let i = cuerpo.length - 1; i >= 0; i--) {
    suma += Number(cuerpo[i]) * peso;
    peso = peso === 7 ? 2 : peso + 1;
  }
  const resto = 11 - (suma % 11);
  const dvEsperado = resto === 11 ? "0" : resto === 10 ? "K" : String(resto);
  if (dvEsperado !== dv) return null;
  return `${cuerpo}-${dv}`;
}

export function rutResumido(rut) {
  if (rut == null) return null;
  const limpio = String(rut).replace(/[^0-9kK]/g, "");
  if (limpio.length < 4) return null;
  const cuerpo = limpio.slice(0, -1);
  const dv = limpio.slice(-1).toUpperCase();
  return `…${cuerpo.slice(-3)}-${dv}`;
}

export function categoriaMenosOcupada(pacientes) {
  const conteo = {};
  for (const b of BOXES) conteo[b] = 0;
  for (const p of pacientes) {
    if (["llamado", "en_atencion"].includes(p.estado) && BOXES.includes(p.box)) {
      conteo[p.box]++;
    }
  }
  let mejor = BOXES[0];
  for (const b of BOXES) if (conteo[b] < conteo[mejor]) mejor = b;
  return mejor;
}

export function generarCodigo(n) {
  const letra = LETRAS[Math.floor((n - 1) / 100) % LETRAS.length];
  const numero = String(((n - 1) % 100) + 1).padStart(2, "0");
  return `URG-${letra}${numero}`;
}

export function ordenCola(a, b) {
  return (
    NIVEL[a.triaje] - NIVEL[b.triaje] ||
    new Date(a.hora_ingreso) - new Date(b.hora_ingreso)
  );
}

export function calcularCola(pacientes, boxes) {
  const esperando = pacientes
    .filter((p) => p.estado === "esperando")
    .sort(ordenCola);
  const sumaPrevia = { C1: 0, C2: 0, C3: 0, C4: 0, C5: 0 };
  return esperando.map((p, i) => {
    let total = 0;
    for (const t of ORDEN) {
      if (NIVEL[t] <= NIVEL[p.triaje]) total += sumaPrevia[t];
    }
    sumaPrevia[p.triaje] += TRIAGE[p.triaje].servicio;
    return { ...p, posicion: i + 1, etaMin: Math.round(total / Math.max(boxes, 1)) };
  });
}

export function nivelOcupacion(pacientes, boxes) {
  const activos = pacientes.filter((p) =>
    ["esperando", "llamado", "en_atencion"].includes(p.estado)
  ).length;
  const ratio = activos / Math.max(boxes * 2, 1);
  if (ratio >= 0.8) return { nivel: "Alta", color: "rojo" };
  if (ratio >= 0.45) return { nivel: "Media", color: "amarillo" };
  return { nivel: "Baja", color: "verde" };
}