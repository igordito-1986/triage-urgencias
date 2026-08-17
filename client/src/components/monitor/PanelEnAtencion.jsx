import { BOXES, boxClase, CLASES, TRIAGE } from "../../lib/triage.js";
import { horaLocal } from "../../lib/format.js";

export default function PanelEnAtencion({ enAtencion = [], porBox = {}, hospitalizados = 0 }) {
  const total = enAtencion.length;

  return (
    <section className="flex min-h-0 flex-col overflow-hidden rounded-3xl border border-noche-700 bg-noche-800/50">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-noche-700 px-6 py-4">
        <h2 className="text-2xl font-black text-slate-50">En atención</h2>
        <div className="flex items-center gap-2">
          <span className="tnum rounded-full bg-blue-400/15 px-4 py-1 text-xl font-black text-blue-300">
            Hosp. {hospitalizados}
          </span>
          <span className="tnum rounded-full bg-triaje-verde/15 px-4 py-1 text-xl font-black text-triaje-verde">
            {total}
          </span>
        </div>
      </header>

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-6">
        <div className="flex flex-wrap gap-2">
          {BOXES.map((b) => (
            <span
              key={b}
              className={`flex items-center gap-2 rounded-full border px-3 py-1 text-sm font-bold uppercase tracking-wide ${boxClase(b).badge} ${
                (porBox[b] ?? 0) === 0 ? "opacity-30" : ""
              }`}
            >
              {b}
              <span className="tnum">{porBox[b] ?? 0}</span>
            </span>
          ))}
        </div>

        {total === 0 ? (
          <div className="flex h-full items-center justify-center text-center text-2xl font-semibold text-slate-500">
            Sin pacientes en atención
          </div>
        ) : (
          enAtencion.map((p) => (
            <div
              key={p.id}
              className={`rounded-2xl border border-noche-700 bg-noche-900/60 p-4 ${
                p.estado === "llamado" ? "ring-2 ring-triaje-amarillo/50" : ""
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className={`h-10 w-2 shrink-0 rounded-full ${boxClase(p.box).fondo}`} />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xl font-black leading-tight text-slate-50">
                        {p.nombre ?? "Anónimo"}
                      </span>
                      {p.rutResumido && (
                        <span className="tnum text-lg font-bold text-slate-400">
                          {p.rutResumido}
                        </span>
                      )}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-400">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-black uppercase tracking-wide ${boxClase(p.box).badge}`}
                      >
                        {p.box}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-black uppercase tracking-wide ${CLASES[p.triaje].badge}`}
                      >
                        {p.triaje} · {TRIAGE[p.triaje].label}
                      </span>
                      <span className="tnum">
                        {horaLocal(p.hora_llamado ?? p.hora_ingreso)}
                      </span>
                    </div>
                  </div>
                </div>
                {p.estado === "llamado" && (
                  <span className="animate-pulse rounded-full bg-triaje-amarillo/15 px-3 py-1 text-xs font-black uppercase tracking-wider text-triaje-amarillo">
                    Llamado
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}