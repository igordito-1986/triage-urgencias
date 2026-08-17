import { useState } from "react";
import { CLASES, TRIAGE } from "../../lib/triage.js";
import { etaTexto } from "../../lib/format.js";

const ESTADO_UI = {
  esperando: { titulo: "Su posición en la cola", color: "azul" },
  llamado: { titulo: "Su turno está siendo llamado", color: "amarillo" },
  en_atencion: { titulo: "Está siendo atendido", color: "verde" },
  alta: { titulo: "Turno finalizado", color: "verde" },
  cancelado: { titulo: "Turno cancelado", color: "rojo" },
};

export default function BuscadorMovil() {
  const [codigo, setCodigo] = useState("");
  const [cargando, setCargando] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  async function buscar(e) {
    e.preventDefault();
    const c = codigo.trim().toUpperCase();
    if (!c) return;
    setCargando(true);
    setError(null);
    setData(null);
    try {
      const r = await fetch(`/api/publico/${encodeURIComponent(c)}`);
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Error al consultar");
      setData(j);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }

  const ui = data ? (ESTADO_UI[data.estado] ?? ESTADO_UI.esperando) : null;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 bg-noche-900 p-6">
      <div className="text-center">
        <h1 className="text-3xl font-black text-slate-50">Consulta de turno</h1>
        <p className="mt-2 text-lg text-slate-400">
          Ingrese el código que recibió al registrarse
        </p>
      </div>

      <form onSubmit={buscar} className="flex w-full max-w-xl flex-col gap-4">
        <input
          value={codigo}
          onChange={(e) => setCodigo(e.target.value.toUpperCase())}
          placeholder="URG-A01"
          autoFocus
          className="tnum rounded-2xl border border-noche-700 bg-noche-800 px-6 py-5 text-center text-3xl font-black uppercase tracking-[0.3em] text-slate-50 placeholder-slate-600 outline-none focus:border-triaje-azul md:text-4xl"
        />
        <button
          type="submit"
          disabled={cargando || !codigo.trim()}
          className="rounded-2xl bg-triaje-azul px-6 py-5 text-2xl font-black uppercase tracking-widest text-white transition hover:bg-blue-500 disabled:opacity-40"
        >
          {cargando ? "Consultando…" : "Consultar"}
        </button>
      </form>

      {error && (
        <div className="w-full max-w-xl rounded-2xl border border-triaje-rojo/50 bg-triaje-rojo/10 px-6 py-5 text-center text-2xl font-bold text-triaje-rojo">
          {error}
        </div>
      )}

      {data && ui && (
        <div className="w-full max-w-xl rounded-3xl border border-noche-700 bg-noche-800 p-8 text-center">
          <div className="mb-4 flex items-center justify-center gap-3">
            <span
              className={`rounded-full border px-4 py-1 text-lg font-black uppercase tracking-widest ${CLASES[data.triaje].badge}`}
            >
              {data.triaje} · {TRIAGE[data.triaje].label}
            </span>
          </div>
          <div className="tnum text-5xl font-black tracking-wider text-slate-50">
            {data.codigo}
          </div>
          <div
            className={`mt-4 text-2xl font-black uppercase tracking-wide ${CLASES[data.triaje].texto}`}
          >
            {ui.titulo}
          </div>

          {data.estado === "esperando" && (
            <div className="mt-6 space-y-3">
              <div className="tnum text-6xl font-black text-slate-50 md:text-7xl">
                Nº {data.posicion}{" "}
                <span className="text-3xl text-slate-400">de {data.totalEnCola}</span>
              </div>
              <div className="text-xl font-semibold text-slate-400">
                Tiempo estimado de espera
              </div>
              <div className="tnum text-4xl font-black text-slate-50">
                {etaTexto(data.etaMin)}
              </div>
            </div>
          )}

          {(data.estado === "llamado" || data.estado === "en_atencion") && (
            <div className="mt-6">
              <div className="text-xl font-semibold text-slate-400">Diríjase a</div>
              <div className="tnum text-6xl font-black text-slate-50">
                {data.box ?? "—"}
              </div>
            </div>
          )}

          {(data.estado === "alta" || data.estado === "cancelado") && (
            <p className="mt-4 text-xl text-slate-400">Gracias por su paciencia</p>
          )}
        </div>
      )}

      <a href="#/monitor" className="text-lg font-bold text-triaje-azul hover:underline">
        ← Volver al monitor
      </a>
    </div>
  );
}