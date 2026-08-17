import { useMemo, useState } from "react";
import { useCola } from "../../hooks/useCola.js";
import StatusSocket from "./StatusSocket.jsx";
import FormularioPaciente from "./FormularioPaciente.jsx";
import FilaPaciente from "./FilaPaciente.jsx";
import { BOXES, boxClase, CLASES, ORDEN } from "../../lib/triage.js";

const FILTROS = [
  { id: "todos", label: "Todos" },
  { id: "esperando", label: "En espera" },
  { id: "llamado", label: "Llamados" },
  { id: "en_atencion", label: "En atención" },
  { id: "alta", label: "Altas" },
  { id: "cancelado", label: "Cancelados" },
];

export default function PanelAdmin() {
  const { snapshot, conectado } = useCola();
  const [filtro, setFiltro] = useState("todos");

  const pacientes = snapshot?.pacientes ?? [];
  const etas = useMemo(
    () => new Map((snapshot?.cola ?? []).map((p) => [p.id, p.etaMin])),
    [snapshot]
  );
  const visibles =
    filtro === "todos"
      ? pacientes
      : pacientes.filter((p) => p.estado === filtro);

  return (
    <div className="min-h-screen bg-noche-900 p-4 md:p-6">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-50">Panel de recepción</h1>
          <p className="text-sm font-semibold text-slate-400">
            {snapshot?.centro ?? "Conectando…"}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <StatusSocket conectado={conectado} />
          <a
            href="#/dashboard"
            className="rounded-xl border border-noche-700 px-4 py-2 text-sm font-bold text-slate-200 transition hover:bg-noche-800"
          >
            Dashboard →
          </a>
          <a
            href="#/monitor"
            className="rounded-xl border border-noche-700 px-4 py-2 text-sm font-bold text-slate-200 transition hover:bg-noche-800"
          >
            Ver monitor →
          </a>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[400px_1fr]">
        <aside className="space-y-6">
          <FormularioPaciente />
          <div className="rounded-2xl border border-noche-700 bg-noche-800/60 p-5">
            <h2 className="mb-3 text-sm font-black uppercase tracking-widest text-slate-400">
              Resumen
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-noche-900 p-4">
                <div className="tnum text-3xl font-black text-slate-50">
                  {snapshot?.estadisticas?.enCola ?? "—"}
                </div>
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  En cola
                </div>
              </div>
              <div className="rounded-xl bg-noche-900 p-4">
                <div className="tnum text-3xl font-black text-triaje-verde">
                  {snapshot?.estadisticas?.enAtencionTotal ?? "—"}
                </div>
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  En atención
                </div>
              </div>
              <div className="rounded-xl bg-noche-900 p-4">
                <div className="tnum text-3xl font-black text-blue-300">
                  {snapshot?.estadisticas?.hospitalizados ?? "—"}
                </div>
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Hospitalizados
                </div>
              </div>
              <div className="rounded-xl bg-noche-900 p-4">
                <div className="tnum text-3xl font-black text-slate-50">
                  {snapshot?.estadisticas?.atendidosHoy ?? "—"}
                </div>
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Atendidos hoy
                </div>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {ORDEN.map((t) => (
                <span
                  key={t}
                  className={`rounded-full border px-3 py-1 text-xs font-black uppercase ${CLASES[t].badge}`}
                >
                  {t} · {snapshot?.estadisticas?.porTriaje?.[t] ?? 0}
                </span>
              ))}
            </div>
            <div className="mt-4 border-t border-noche-700 pt-3">
              <div className="mb-2 text-xs font-bold uppercase tracking-widest text-slate-400">
                En atención por categoría
              </div>
              <div className="flex flex-wrap gap-2">
                {BOXES.map((b) => (
                  <span
                    key={b}
                    className={`rounded-full border px-3 py-1 text-xs font-black uppercase ${boxClase(b).badge} ${
                      (snapshot?.estadisticas?.enAtencionPorBox?.[b] ?? 0) === 0
                        ? "opacity-40"
                        : ""
                    }`}
                  >
                    {b} · {snapshot?.estadisticas?.enAtencionPorBox?.[b] ?? 0}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </aside>

        <main className="min-w-0">
          <div className="mb-4 flex flex-wrap gap-2">
            {FILTROS.map((f) => (
              <button
                key={f.id}
                onClick={() => setFiltro(f.id)}
                className={`rounded-full px-4 py-1.5 text-sm font-bold uppercase tracking-wide transition ${
                  filtro === f.id
                    ? "bg-triaje-azul text-white"
                    : "border border-noche-700 text-slate-300 hover:bg-noche-800"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <div className="space-y-3">
            {visibles.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-noche-700 p-10 text-center text-lg font-semibold text-slate-500">
                No hay pacientes en este filtro
              </div>
            ) : (
              visibles.map((p) => (
                <FilaPaciente key={p.id} paciente={p} etaMin={etas.get(p.id)} />
              ))
            )}
          </div>
        </main>
      </div>
    </div>
  );
}