import { useState } from "react";
import {
  BOXES,
  boxClase,
  CLASES,
  COLOR_HEX,
  rutResumido,
} from "../../lib/triage.js";
import { horaLocal, etaTexto } from "../../lib/format.js";

const ICONOS = {
  llamar: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M11 5L6 9H2v6h4l5 4V5z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.54 8.46a5 5 0 010 7.07" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M19.07 4.93a10 10 0 010 14.14" />
    </svg>
  ),
  rellamar: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <polyline points="23 4 23 10 17 10" />
      <path d="M20.49 15a9 9 0 11-2.12-9.36L23 10" />
    </svg>
  ),
  box: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <polyline points="9 18 15 12 9 6" />
    </svg>
  ),
  alta: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  recategorizar: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <polyline points="17 1 21 5 17 9" />
      <path d="M3 11V9a4 4 0 014-4h14" />
      <polyline points="7 23 3 19 7 15" />
      <path d="M21 13v2a4 4 0 01-4 4H3" />
    </svg>
  ),
  cancelar: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  ),
};

const ESTADO_UI = {
  esperando: { texto: "En espera", clase: "bg-slate-700/40 text-slate-300" },
  llamado: {
    texto: "Llamado",
    clase: "animate-pulse bg-triaje-amarillo/10 text-triaje-amarillo",
  },
  en_atencion: { texto: "En atención", clase: "bg-triaje-verde/10 text-triaje-verde" },
  alta: { texto: "Alta", clase: "bg-slate-800 text-slate-400" },
  cancelado: { texto: "Cancelado", clase: "bg-triaje-rojo/10 text-triaje-rojo" },
};

const BOTONES = {
  llamar:
    "inline-flex items-center gap-2 rounded-xl bg-triaje-azul px-3 py-2 text-sm font-bold uppercase tracking-wide text-white transition hover:bg-blue-500",
  rellamar:
    "inline-flex items-center gap-2 rounded-xl border border-triaje-amarillo/40 bg-triaje-amarillo/10 px-3 py-2 text-sm font-bold uppercase tracking-wide text-triaje-amarillo transition hover:bg-triaje-amarillo/20",
  box: "inline-flex items-center gap-2 rounded-xl border border-triaje-verde/40 bg-triaje-verde/10 px-3 py-2 text-sm font-bold uppercase tracking-wide text-triaje-verde transition hover:bg-triaje-verde/20",
  alta: "inline-flex items-center gap-2 rounded-xl bg-triaje-verde px-3 py-2 text-sm font-bold uppercase tracking-wide text-white transition hover:bg-green-600",
  recategorizar:
    "inline-flex items-center gap-2 rounded-xl border border-blue-400/40 bg-blue-400/10 px-3 py-2 text-sm font-bold uppercase tracking-wide text-blue-300 transition hover:bg-blue-400/20",
  cancelar:
    "inline-flex items-center gap-2 rounded-xl border border-triaje-rojo/40 px-3 py-2 text-sm font-bold uppercase tracking-wide text-triaje-rojo transition hover:bg-triaje-rojo/10",
};

const SELECT_BOX =
  "rounded-xl border border-noche-700 bg-noche-900 px-3 py-2 text-sm font-bold text-slate-200 outline-none focus:border-triaje-azul";

export default function FilaPaciente({ paciente, etaMin = null }) {
  const c = CLASES[paciente.triaje];
  const estado = ESTADO_UI[paciente.estado];
  const [boxSel, setBoxSel] = useState(paciente.box ?? "");
  const rut = rutResumido(paciente.rut);
  const conSelector = paciente.estado === "esperando" || paciente.estado === "llamado" || paciente.estado === "en_atencion";

  function recategorizar() {
    if (!boxSel) {
      window.alert("Seleccione una categoría para re-categorizar");
      return;
    }
    accion(`/api/pacientes/${paciente.id}/recategorizar`, { conBox: true });
  }

  async function accion(url, { confirmar = false, conBox = false } = {}) {
    if (confirmar && !window.confirm(`¿Cancelar el turno de ${paciente.codigo}?`)) return;
    try {
      const opciones = { method: "POST" };
      if (conBox && boxSel) {
        opciones.headers = { "Content-Type": "application/json" };
        opciones.body = JSON.stringify({ box: boxSel });
      }
      const r = await fetch(url, opciones);
      if (!r.ok) {
        const j = await r.json().catch(() => ({}));
        window.alert(j.error || "Error al ejecutar la acción");
      }
    } catch {
      window.alert("Error de conexión");
    }
  }

  return (
    <div
      className={`rounded-2xl border border-noche-700 bg-noche-900/60 p-4 ${
        paciente.estado === "llamado" ? "ring-2 ring-triaje-amarillo/50" : ""
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span
            className="h-12 w-2 rounded-full"
            style={{ backgroundColor: COLOR_HEX[paciente.triaje] }}
          />
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="tnum text-2xl font-black text-slate-50">
                {paciente.codigo}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-black uppercase tracking-wider ${estado.clase}`}
              >
                {estado.texto}
              </span>
              {paciente.box && (
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-black uppercase tracking-wide ${boxClase(paciente.box).badge}`}
                >
                  {paciente.box}
                </span>
              )}
            </div>
            <div className="mt-1 flex flex-wrap gap-4 text-sm font-semibold text-slate-400">
              <span className="text-slate-200">
                {paciente.nombre ?? "Paciente anónimo"}
              </span>
              {rut && <span className="tnum">{rut}</span>}
              <span className="tnum">Ingreso {horaLocal(paciente.hora_ingreso)}</span>
              {etaMin != null && (
                <span className="tnum text-triaje-azul">Espera {etaTexto(etaMin)}</span>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {conSelector && (
            <select
              value={boxSel}
              onChange={(e) => setBoxSel(e.target.value)}
              className={SELECT_BOX}
              title="Categoría de box"
            >
              <option value="">Auto</option>
              {BOXES.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          )}

          {paciente.estado === "esperando" && (
            <>
              <button
                onClick={() => recategorizar()}
                className={BOTONES.recategorizar}
              >
                {ICONOS.recategorizar} Re-categorizar
              </button>
              <button
                onClick={() => accion(`/api/pacientes/${paciente.id}/llamar`, { conBox: true })}
                className={BOTONES.llamar}
              >
                {ICONOS.llamar} Llamar
              </button>
              <button
                onClick={() => accion(`/api/pacientes/${paciente.id}/cancelar`, { confirmar: true })}
                className={BOTONES.cancelar}
              >
                {ICONOS.cancelar} Cancelar
              </button>
            </>
          )}
          {paciente.estado === "llamado" && (
            <>
              <button
                onClick={() => recategorizar()}
                className={BOTONES.recategorizar}
              >
                {ICONOS.recategorizar} Re-categorizar
              </button>
              <button
                onClick={() => accion(`/api/pacientes/${paciente.id}/rellamar`)}
                className={BOTONES.rellamar}
              >
                {ICONOS.rellamar} Re-llamar
              </button>
              <button
                onClick={() => accion(`/api/pacientes/${paciente.id}/box`, { conBox: true })}
                className={BOTONES.box}
              >
                {ICONOS.box} Pasar a Box
              </button>
              <button
                onClick={() => accion(`/api/pacientes/${paciente.id}/cancelar`, { confirmar: true })}
                className={BOTONES.cancelar}
              >
                {ICONOS.cancelar} Cancelar
              </button>
            </>
          )}
          {paciente.estado === "en_atencion" && (
            <>
              <button
                onClick={() => recategorizar()}
                className={BOTONES.recategorizar}
              >
                {ICONOS.recategorizar} Re-categorizar
              </button>
              <button
                onClick={() => accion(`/api/pacientes/${paciente.id}/alta`)}
                className={BOTONES.alta}
              >
                {ICONOS.alta} Dar de alta
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}