import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BOXES, COLOR_HEX, CLASES, ORDEN } from "../../lib/triage.js";

const PRESETS = [
  { id: "hoy", label: "Hoy", dias: 0 },
  { id: "7d", label: "7 días", dias: 6 },
  { id: "30d", label: "30 días", dias: 29 },
  { id: "todo", label: "Todo" },
];

const TIPO_BADGE = {
  registro: "border-sky-400/40 bg-sky-400/15 text-sky-300",
  llamado: "border-amber-400/40 bg-amber-400/15 text-amber-300",
  rellamado: "border-orange-400/40 bg-orange-400/15 text-orange-300",
  box: "border-violet-400/40 bg-violet-400/15 text-violet-300",
  recategorizar: "border-cyan-400/40 bg-cyan-400/15 text-cyan-300",
  alta: "border-emerald-400/40 bg-emerald-400/15 text-emerald-300",
  cancelar: "border-rose-400/40 bg-rose-400/15 text-rose-300",
};

const BOX_HEX = {
  Triage: "#a78bfa",
  A1: "#38bdf8",
  A2: "#22d3ee",
  A3: "#818cf8",
  "ESI 4-5": "#34d399",
  Trauma: "#f87171",
  CX: "#e879f9",
  "Fast Track": "#2dd4bf",
  "ESI 2": "#fb923c",
  "Sector 1": "#60a5fa",
  "Sector 2": "#94a3b8",
  "Sector B": "#a3e635",
  "Sector L": "#fb7185",
};

const ESTADO_LABEL = {
  esperando: "En espera",
  llamado: "Llamado",
  en_atencion: "En atención",
  alta: "Alta",
  cancelado: "Cancelado",
};

function fmtFechaLocal(iso) {
  return new Date(iso).toLocaleString("es-CL", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function fmtMin(m) {
  if (m == null) return "—";
  if (m >= 60) {
    const h = Math.floor(m / 60);
    const min = Math.round(m % 60);
    return min === 0 ? `${h} h` : `${h} h ${min} min`;
  }
  return `${Math.round(m)} min`;
}

function aYMD(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

function useRango() {
  const [preset, setPreset] = useState("7d");
  const [desdeCustom, setDesdeCustom] = useState("");
  const [hastaCustom, setHastaCustom] = useState("");

  const rango = useMemo(() => {
    const hoy = new Date();
    if (preset === "todo") return { todo: true, desde: null, hasta: null };
    if (preset === "custom") {
      if (!desdeCustom || !hastaCustom) return null;
      return { todo: false, desde: desdeCustom, hasta: hastaCustom };
    }
    const p = PRESETS.find((x) => x.id === preset);
    const desde = new Date(hoy);
    desde.setDate(hoy.getDate() - p.dias);
    return { todo: false, desde: aYMD(desde), hasta: aYMD(hoy) };
  }, [preset, desdeCustom, hastaCustom]);

  const params = rango
    ? rango.todo
      ? ""
      : `?desde=${rango.desde}&hasta=${rango.hasta}`
    : null;

  return { preset, setPreset, desdeCustom, setDesdeCustom, hastaCustom, setHastaCustom, params, rango };
}

function Tarjeta({ valor, etiqueta, claseValor = "text-slate-50" }) {
  return (
    <div className="rounded-2xl border border-noche-700 bg-noche-800/60 p-4">
      <div className={`tnum text-3xl font-black ${claseValor}`}>{valor}</div>
      <div className="text-xs font-bold uppercase tracking-wider text-slate-400">{etiqueta}</div>
    </div>
  );
}

function GraficoCard({ titulo, children }) {
  return (
    <div className="rounded-2xl border border-noche-700 bg-noche-800/60 p-5">
      <h3 className="mb-4 text-sm font-black uppercase tracking-widest text-slate-400">{titulo}</h3>
      {children}
    </div>
  );
}

export default function DashboardEstadisticas() {
  const { preset, setPreset, desdeCustom, setDesdeCustom, hastaCustom, setHastaCustom, params, rango } =
    useRango();
  const [resumen, setResumen] = useState(null);
  const [registro, setRegistro] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [filtroTipo, setFiltroTipo] = useState("todos");
  const [error, setError] = useState(null);

  const cargar = useCallback(async () => {
    if (!params) return;
    setCargando(true);
    setError(null);
    try {
      const [r, e] = await Promise.all([
        fetch(`/api/dashboard/resumen${params}`).then((x) => x.json()),
        fetch(`/api/dashboard/registro${params}`).then((x) => x.json()),
      ]);
      setResumen(r);
      setRegistro(e);
    } catch (err) {
      setError("No se pudo cargar el dashboard");
    } finally {
      setCargando(false);
    }
  }, [params]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const porTriaje = useMemo(
    () => ORDEN.map((t) => ({ triaje: t, pacientes: resumen?.porTriaje?.[t] ?? 0 })),
    [resumen]
  );
  const porBox = useMemo(() => {
    const datos = BOXES.map((b) => ({ box: b, pacientes: resumen?.porBox?.[b] ?? 0 }))
      .filter((d) => d.pacientes > 0)
      .sort((a, b) => b.pacientes - a.pacientes);
    return datos.length > 0 ? datos : null;
  }, [resumen]);

  const tiposEvento = useMemo(
    () => (registro ? [...new Set(registro.eventos.map((e) => e.tipo))] : []),
    [registro]
  );
  const eventosVisibles = useMemo(
    () =>
      registro
        ? filtroTipo === "todos"
          ? registro.eventos
          : registro.eventos.filter((e) => e.tipo === filtroTipo)
        : [],
    [registro, filtroTipo]
  );

  const tot = resumen?.totales;
  const prom = resumen?.promedios;

  return (
    <div className="min-h-screen bg-noche-900 p-4 md:p-6">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-50">Dashboard de registros</h1>
          <p className="text-sm font-semibold text-slate-400">
            Historial completo y descargas · datos con RUT solo visibles en este panel
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <a
            href={`/api/dashboard/exportar.csv${params ?? ""}`}
            aria-disabled={!params}
            className="rounded-xl bg-triaje-azul px-4 py-2 text-sm font-bold text-white transition hover:bg-triaje-azul/80 disabled:pointer-events-none disabled:opacity-40"
          >
            ⬇ Registro (CSV)
          </a>
          <a
            href={`/api/dashboard/pacientes.csv${params ?? ""}`}
            aria-disabled={!params}
            className="rounded-xl border border-noche-700 px-4 py-2 text-sm font-bold text-slate-200 transition hover:bg-noche-800 disabled:pointer-events-none disabled:opacity-40"
          >
            ⬇ Pacientes (CSV)
          </a>
          <a
            href="#/admin"
            className="rounded-xl border border-noche-700 px-4 py-2 text-sm font-bold text-slate-200 transition hover:bg-noche-800"
          >
            ← Recepción
          </a>
        </div>
      </header>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              onClick={() => setPreset(p.id)}
              className={`rounded-full px-4 py-1.5 text-sm font-bold uppercase tracking-wide transition ${
                preset === p.id
                  ? "bg-triaje-azul text-white"
                  : "border border-noche-700 text-slate-300 hover:bg-noche-800"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <input
            type="date"
            value={desdeCustom}
            onChange={(e) => {
              setPreset("custom");
              setDesdeCustom(e.target.value);
            }}
            className="rounded-xl border border-noche-700 bg-noche-800 px-3 py-1.5 text-sm font-semibold text-slate-200"
          />
          <span className="text-slate-500">→</span>
          <input
            type="date"
            value={hastaCustom}
            onChange={(e) => {
              setPreset("custom");
              setHastaCustom(e.target.value);
            }}
            className="rounded-xl border border-noche-700 bg-noche-800 px-3 py-1.5 text-sm font-semibold text-slate-200"
          />
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-2xl border border-triaje-rojo/40 bg-triaje-rojo/10 p-4 font-bold text-triaje-rojo">
          {error}
        </div>
      )}

      {cargando ? (
        <div className="rounded-2xl border border-noche-700 p-10 text-center text-lg font-semibold text-slate-500">
          Cargando datos…
        </div>
      ) : (
        <>
          <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
            <Tarjeta valor={tot?.registrados ?? "—"} etiqueta="Registrados" />
            <Tarjeta valor={tot?.atendidos ?? "—"} etiqueta="Atendidos" claseValor="text-triaje-verde" />
            <Tarjeta valor={tot?.cancelados ?? "—"} etiqueta="Cancelados" claseValor="text-rose-300" />
            <Tarjeta valor={tot?.enCurso ?? "—"} etiqueta="En curso" claseValor="text-blue-300" />
            <Tarjeta valor={fmtMin(prom?.esperaMin)} etiqueta="Espera promedio" />
            <Tarjeta valor={fmtMin(prom?.atencionMin)} etiqueta="Atención promedio" />
          </div>

          <div className="mb-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
            <GraficoCard titulo="Flujo diario">
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={resumen?.flujoDiario ?? []}>
                    <defs>
                      <linearGradient id="gradReg" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#38bdf8" stopOpacity={0.5} />
                        <stop offset="100%" stopColor="#38bdf8" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="gradAltas" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#22c55e" stopOpacity={0.5} />
                        <stop offset="100%" stopColor="#22c55e" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="dia" tick={{ fill: "#94a3b8", fontSize: 12 }} stroke="#475569" />
                    <YAxis allowDecimals={false} tick={{ fill: "#94a3b8", fontSize: 12 }} stroke="#475569" />
                    <Tooltip
                      contentStyle={{ background: "#0f172a", border: "1px solid #334155", borderRadius: 12 }}
                      labelStyle={{ color: "#e2e8f0", fontWeight: 700 }}
                    />
                    <Legend wrapperStyle={{ color: "#cbd5e1" }} />
                    <Area type="monotone" dataKey="registrados" name="Registrados" stroke="#38bdf8" fill="url(#gradReg)" strokeWidth={2} />
                    <Area type="monotone" dataKey="llamados" name="Llamados" stroke="#facc15" fill="transparent" strokeWidth={2} />
                    <Area type="monotone" dataKey="altas" name="Altas" stroke="#22c55e" fill="url(#gradAltas)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </GraficoCard>

            <GraficoCard titulo="Distribución por triaje">
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={porTriaje}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="triaje" tick={{ fill: "#94a3b8", fontSize: 12 }} stroke="#475569" />
                    <YAxis allowDecimals={false} tick={{ fill: "#94a3b8", fontSize: 12 }} stroke="#475569" />
                    <Tooltip
                      cursor={{ fill: "rgba(148,163,184,0.08)" }}
                      contentStyle={{ background: "#0f172a", border: "1px solid #334155", borderRadius: 12 }}
                      labelStyle={{ color: "#e2e8f0", fontWeight: 700 }}
                    />
                    <Bar dataKey="pacientes" name="Pacientes" radius={[6, 6, 0, 0]}>
                      {porTriaje.map((d) => (
                        <Cell key={d.triaje} fill={COLOR_HEX[d.triaje]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </GraficoCard>

            <GraficoCard titulo="Por categoría de box">
              <div className="h-64">
                {porBox ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={porBox} layout="vertical" margin={{ left: 8, right: 16 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                      <XAxis type="number" allowDecimals={false} tick={{ fill: "#94a3b8", fontSize: 12 }} stroke="#475569" />
                      <YAxis type="category" dataKey="box" width={90} tick={{ fill: "#94a3b8", fontSize: 12 }} stroke="#475569" />
                      <Tooltip
                        cursor={{ fill: "rgba(148,163,184,0.08)" }}
                        contentStyle={{ background: "#0f172a", border: "1px solid #334155", borderRadius: 12 }}
                        labelStyle={{ color: "#e2e8f0", fontWeight: 700 }}
                      />
                      <Bar dataKey="pacientes" name="Pacientes" radius={[0, 6, 6, 0]}>
                        {porBox.map((d) => (
                          <Cell key={d.box} fill={BOX_HEX[d.box] ?? "#94a3b8"} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full items-center justify-center text-sm font-semibold text-slate-500">
                    Sin pacientes con categoría en el rango
                  </div>
                )}
              </div>
            </GraficoCard>
          </div>

          <div className="rounded-2xl border border-noche-700 bg-noche-800/60 p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-sm font-black uppercase tracking-widest text-slate-400">
                Registro de eventos ({eventosVisibles.length})
              </h3>
              <select
                value={filtroTipo}
                onChange={(e) => setFiltroTipo(e.target.value)}
                className="rounded-xl border border-noche-700 bg-noche-800 px-3 py-1.5 text-sm font-semibold text-slate-200"
              >
                <option value="todos">Todos los tipos</option>
                {tiposEvento.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div className="max-h-[480px] overflow-auto rounded-xl border border-noche-700">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="sticky top-0 bg-noche-900 text-xs font-black uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Fecha</th>
                    <th className="px-4 py-3">Tipo</th>
                    <th className="px-4 py-3">Código</th>
                    <th className="px-4 py-3">Nombre</th>
                    <th className="px-4 py-3">RUT</th>
                    <th className="px-4 py-3">Triaje</th>
                    <th className="px-4 py-3">Detalle</th>
                  </tr>
                </thead>
                <tbody>
                  {eventosVisibles.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-10 text-center font-semibold text-slate-500">
                        No hay eventos en el rango seleccionado
                      </td>
                    </tr>
                  ) : (
                    eventosVisibles.map((e) => (
                      <tr key={e.id} className="border-t border-noche-700/60 text-slate-200 hover:bg-noche-900/60">
                        <td className="tnum px-4 py-2.5">{fmtFechaLocal(e.fecha)}</td>
                        <td className="px-4 py-2.5">
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-xs font-black uppercase ${TIPO_BADGE[e.tipo] ?? "border-slate-400/40 bg-slate-400/15 text-slate-300"}`}
                          >
                            {e.tipoLabel ?? e.tipo}
                          </span>
                        </td>
                        <td className="tnum px-4 py-2.5 font-bold text-sky-300">{e.codigo}</td>
                        <td className="px-4 py-2.5">{e.nombre ?? "—"}</td>
                        <td className="tnum px-4 py-2.5">{e.rut ?? "—"}</td>
                        <td className="px-4 py-2.5">
                          {e.triaje ? (
                            <span
                              className={`rounded-full border px-2.5 py-0.5 text-xs font-black uppercase ${CLASES[e.triaje].badge}`}
                            >
                              {e.triaje}
                            </span>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="px-4 py-2.5 text-slate-400">
                          {e.detalle ?? (e.estado ? ESTADO_LABEL[e.estado] ?? e.estado : "—")}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}