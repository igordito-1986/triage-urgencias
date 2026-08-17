import { useEffect, useState } from "react";

const OCUPACION = {
  rojo: { texto: "text-triaje-rojo", punto: "bg-triaje-rojo" },
  amarillo: { texto: "text-triaje-amarillo", punto: "bg-triaje-amarillo" },
  verde: { texto: "text-triaje-verde", punto: "bg-triaje-verde" },
  gris: { texto: "text-slate-400", punto: "bg-slate-500" },
};

export default function HeaderMonitor({ snapshot = null, conectado = false }) {
  const [ahora, setAhora] = useState(() => new Date());

  useEffect(() => {
    const t = setInterval(() => setAhora(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const ocupacion = snapshot?.estadisticas?.ocupacion ?? { nivel: "—", color: "gris" };
  const oc = OCUPACION[ocupacion.color] ?? OCUPACION.gris;

  return (
    <header className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-b border-noche-700 bg-noche-800/70 px-6 py-4 md:px-10">
      <div>
        <div className="text-sm font-black uppercase tracking-[0.35em] text-triaje-verde">
          Urgencias
        </div>
        <h1 className="text-2xl font-black leading-tight text-slate-50 md:text-3xl">
          {snapshot?.centro ?? "Conectando…"}
        </h1>
      </div>

      <div className="text-center">
        <div className="tnum text-5xl font-black leading-none text-slate-50 md:text-6xl">
          {ahora.toLocaleTimeString("es-ES", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          })}
        </div>
        <div className="mt-1 text-base font-semibold uppercase tracking-wider text-slate-400">
          {ahora.toLocaleDateString("es-ES", {
            weekday: "long",
            day: "numeric",
            month: "long",
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
        <div className="flex items-center gap-3">
          <span className={`h-4 w-4 rounded-full ${oc.punto} animate-pulse`} />
          <div>
            <div className="text-xs font-bold uppercase tracking-widest text-slate-400">
              Ocupación
            </div>
            <div className={`text-2xl font-black leading-none ${oc.texto}`}>
              {ocupacion.nivel}
            </div>
          </div>
        </div>
        <div className="border-l border-noche-700 pl-8">
          <div className="text-xs font-bold uppercase tracking-widest text-slate-400">
            En cola
          </div>
          <div className="tnum text-2xl font-black leading-none text-slate-50">
            {snapshot?.estadisticas?.enCola ?? "—"}
          </div>
        </div>
        <div className="border-l border-noche-700 pl-8">
          <div className="text-xs font-bold uppercase tracking-widest text-slate-400">
            En atención
          </div>
          <div className="tnum text-2xl font-black leading-none text-triaje-verde">
            {snapshot?.estadisticas?.enAtencionTotal ?? "—"}
          </div>
        </div>
        <div className="border-l border-noche-700 pl-8">
          <div className="text-xs font-bold uppercase tracking-widest text-slate-400">
            Hospitalizados
          </div>
          <div className="tnum text-2xl font-black leading-none text-blue-300">
            {snapshot?.estadisticas?.hospitalizados ?? "—"}
          </div>
        </div>
        <div className="border-l border-noche-700 pl-8">
          <div className="text-xs font-bold uppercase tracking-widest text-slate-400">
            Atendidos hoy
          </div>
          <div className="tnum text-2xl font-black leading-none text-slate-50">
            {snapshot?.estadisticas?.atendidosHoy ?? "—"}
          </div>
        </div>
        <div className="hidden border-l border-noche-700 pl-8 md:block">
          <div className="text-xs font-bold uppercase tracking-widest text-slate-400">
            Conexión
          </div>
          <div
            className={`flex items-center gap-2 text-lg font-black leading-none ${
              conectado ? "text-triaje-verde" : "text-triaje-rojo"
            }`}
          >
            <span
              className={`h-3 w-3 rounded-full ${
                conectado ? "bg-triaje-verde" : "bg-triaje-rojo"
              } animate-pulse`}
            />
            {conectado ? "En vivo" : "Sin conexión"}
          </div>
        </div>
      </div>
    </header>
  );
}