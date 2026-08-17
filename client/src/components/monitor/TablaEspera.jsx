import { useEffect, useState } from "react";
import { CLASES, COLOR_HEX, ORDEN, TRIAGE } from "../../lib/triage.js";
import { horaLocal, etaTexto } from "../../lib/format.js";

export default function TablaEspera({ cola = [], llamadaId = null }) {
  const [flashId, setFlashId] = useState(null);

  useEffect(() => {
    if (!llamadaId) return;
    setFlashId(llamadaId);
    const t = setTimeout(() => setFlashId(null), 8000);
    return () => clearTimeout(t);
  }, [llamadaId]);

  const grupos = ORDEN.map((t) => ({
    triaje: t,
    items: cola.filter((p) => p.triaje === t),
  })).filter((g) => g.items.length > 0);

  return (
    <section className="flex min-h-0 flex-col overflow-hidden rounded-3xl border border-noche-700 bg-noche-800/50">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-noche-700 px-6 py-4">
        <h2 className="text-2xl font-black text-slate-50">Lista de espera</h2>
        <div className="flex flex-wrap gap-2">
          {ORDEN.map((t) => (
            <span
              key={t}
              className={`rounded-full border px-3 py-1 text-sm font-bold uppercase tracking-wide ${CLASES[t].badge}`}
            >
              {t}
            </span>
          ))}
        </div>
      </header>

      <div className="min-h-0 flex-1 space-y-6 overflow-y-auto p-6">
        {grupos.length === 0 ? (
          <div className="flex h-full items-center justify-center text-center text-2xl font-semibold text-slate-500">
            No hay pacientes en espera
          </div>
        ) : (
          grupos.map((g) => (
            <div key={g.triaje}>
              <div className="mb-2 flex items-center gap-2">
                <span className={`h-4 w-4 rounded-full ${CLASES[g.triaje].fondo}`} />
                <h3
                  className={`text-xl font-black uppercase tracking-wider ${CLASES[g.triaje].texto}`}
                >
                  {g.triaje} · {TRIAGE[g.triaje].label}
                </h3>
                <span className="text-lg font-semibold text-slate-500">
                  {g.items.length} {g.items.length === 1 ? "paciente" : "pacientes"}
                </span>
              </div>
              <div className="space-y-2">
                {g.items.map((p) => (
                  <div
                    key={p.id}
                    className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-noche-700 bg-noche-900/60 px-5 py-4 ${
                      flashId === p.id ? "animate-flash-row" : ""
                    } ${p.posicion === 1 ? "ring-1 ring-triaje-verde/60" : ""}`}
                    style={{ borderLeft: `6px solid ${COLOR_HEX[g.triaje]}` }}
                  >
                    <div className="flex items-center gap-4">
                      <span className="tnum text-2xl font-black tracking-wide text-slate-50 md:text-3xl">
                        {p.codigo}
                      </span>
                      <span className="hidden text-lg text-slate-500 sm:inline">
                        Ingreso {horaLocal(p.hora_ingreso)}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      {p.posicion === 1 && (
                        <span className="rounded-full bg-triaje-verde/15 px-3 py-1 text-sm font-bold uppercase text-triaje-verde">
                          Siguiente
                        </span>
                      )}
                      <span
                        className={`tnum text-2xl font-black md:text-3xl ${
                          p.etaMin <= 0 ? "text-triaje-rojo" : "text-slate-100"
                        }`}
                      >
                        {etaTexto(p.etaMin)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}