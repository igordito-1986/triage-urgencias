import { useState } from "react";
import { CLASES, ORDEN, TRIAGE } from "../../lib/triage.js";

const RUT_REGEX = /^\d{7,8}[0-9kK]$/;

export default function FormularioPaciente() {
  const [triaje, setTriaje] = useState("C3");
  const [nombre, setNombre] = useState("");
  const [rut, setRut] = useState("");
  const [errorRut, setErrorRut] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [exito, setExito] = useState(null);

  async function registrar(e) {
    e.preventDefault();
    const rutLimpio = rut.replace(/[./-]/g, "").toUpperCase();
    if (!RUT_REGEX.test(rutLimpio)) {
      setErrorRut("RUT inválido. Use el formato 12.345.678-9");
      return;
    }
    setErrorRut(null);
    setEnviando(true);
    setExito(null);
    try {
      const r = await fetch("/api/pacientes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          triaje,
          nombre: nombre.trim() || null,
          rut: rut.trim(),
        }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Error al registrar");
      setExito(j);
      setNombre("");
      setRut("");
    } catch (err) {
      setExito({ error: err.message });
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form
      onSubmit={registrar}
      className="rounded-2xl border border-noche-700 bg-noche-800/60 p-5"
    >
      <h2 className="mb-4 text-sm font-black uppercase tracking-widest text-slate-400">
        Nuevo paciente
      </h2>

      <div className="mb-4">
        <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-400">
          Categoría de triaje
        </label>
        <div className="grid grid-cols-5 gap-2">
          {ORDEN.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTriaje(t)}
              className={`rounded-xl border-2 py-3 text-center transition ${
                triaje === t
                  ? `${CLASES[t].badge} ring-2 ring-white/30`
                  : "border-noche-700 bg-noche-900 text-slate-500 hover:text-slate-300"
              }`}
            >
              <div className="text-lg font-black">{t}</div>
              <div className="text-[10px] font-bold uppercase leading-tight">
                {TRIAGE[t].label}
              </div>
            </button>
          ))}
        </div>
      </div>

      <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-400">
        RUT <span className="text-triaje-rojo">*</span>
      </label>
      <input
        value={rut}
        onChange={(e) => setRut(e.target.value.toUpperCase())}
        placeholder="12.345.678-9"
        maxLength={12}
        className="tnum mb-4 w-full rounded-xl border border-noche-700 bg-noche-900 px-4 py-3 text-lg font-semibold text-slate-50 placeholder-slate-600 outline-none focus:border-triaje-azul"
      />
      {errorRut && (
        <div className="mb-4 -mt-2 text-sm font-bold text-triaje-rojo">{errorRut}</div>
      )}

      <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-400">
        Nombre (opcional)
      </label>
      <input
        value={nombre}
        onChange={(e) => setNombre(e.target.value)}
        placeholder="Solo visible en este panel"
        className="mb-4 w-full rounded-xl border border-noche-700 bg-noche-900 px-4 py-3 text-lg font-semibold text-slate-50 placeholder-slate-600 outline-none focus:border-triaje-azul"
      />

      <button
        type="submit"
        disabled={enviando}
        className="w-full rounded-xl bg-triaje-azul py-3 text-lg font-black uppercase tracking-widest text-white transition hover:bg-blue-500 disabled:opacity-40"
      >
        {enviando ? "Registrando…" : "Registrar paciente"}
      </button>

      {exito && (
        <div
          className={`mt-4 rounded-xl border p-4 text-center ${
            exito.error
              ? "border-triaje-rojo/50 bg-triaje-rojo/10 text-triaje-rojo"
              : "border-triaje-verde/50 bg-triaje-verde/10 text-triaje-verde"
          }`}
        >
          {exito.error ? (
            <div className="text-sm font-bold">{exito.error}</div>
          ) : (
            <>
              <div className="text-xs font-bold uppercase tracking-widest">
                Paciente registrado
              </div>
              <div className="tnum text-3xl font-black">{exito.codigo}</div>
              <div className="mt-1 text-xs font-semibold text-slate-400">
                Entregue este código al paciente
              </div>
            </>
          )}
        </div>
      )}
    </form>
  );
}