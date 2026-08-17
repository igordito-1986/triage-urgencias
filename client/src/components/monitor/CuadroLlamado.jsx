import { useEffect } from "react";
import { reproducirLlamada } from "../../lib/sonido.js";
import { CLASES, TRIAGE } from "../../lib/triage.js";

export default function CuadroLlamado({ llamada = null }) {
  useEffect(() => {
    if (llamada) reproducirLlamada();
  }, [llamada]);

  if (!llamada) {
    return (
      <section className="flex h-full min-h-[16rem] flex-col items-center justify-center rounded-3xl border border-dashed border-noche-700 bg-noche-800/40 p-8 text-center">
        <div className="text-5xl font-black text-slate-600 md:text-6xl">
          Espere su turno
        </div>
        <p className="mt-3 text-xl font-semibold text-slate-500 md:text-2xl">
          Cuando sea llamado, su código aparecerá aquí
        </p>
      </section>
    );
  }

  const t = TRIAGE[llamada.triaje] ?? TRIAGE.C3;
  const c = CLASES[llamada.triaje] ?? CLASES.C3;

  return (
    <section
      className={`relative flex h-full min-h-[16rem] animate-pulse-call flex-col items-center justify-center overflow-hidden rounded-3xl border-2 bg-gradient-to-br p-8 text-center ${c.gradiente} ${c.borde}`}
    >
      <div className="mb-4 flex flex-wrap items-center justify-center gap-3">
        <span
          className={`rounded-full border px-5 py-1.5 text-lg font-black uppercase tracking-widest md:text-xl ${c.badge}`}
        >
          {llamada.triaje} · {t.label}
        </span>
        {llamada.rellamada && (
          <span className="animate-pulse rounded-full border border-triaje-amarillo/50 bg-triaje-amarillo/15 px-5 py-1.5 text-lg font-black uppercase tracking-widest text-triaje-amarillo md:text-xl">
            Re-llamada
          </span>
        )}
      </div>

      <div className="text-xl font-semibold uppercase tracking-[0.4em] text-slate-300 md:text-2xl">
        Su turno
      </div>
      <div
        className={`tnum text-[clamp(4rem,12vw,10rem)] font-black leading-none tracking-wider ${c.texto}`}
      >
        {llamada.codigo}
      </div>
      <div className="mt-5 text-xl font-semibold text-slate-200 md:text-2xl">Diríjase a</div>
      <div
        className={`tnum text-[clamp(2.5rem,7vw,6rem)] font-black leading-none ${c.texto}`}
      >
        {llamada.box ?? "—"}
      </div>
    </section>
  );
}