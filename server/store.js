import db from "./db.js";
import {
  BOXES,
  SECTORES,
  calcularCola,
  nivelOcupacion,
  rutResumido,
} from "./triage.js";

const ORDEN = ["C1", "C2", "C3", "C4", "C5"];

export function crearStore(io) {
  const getConfig = () => db.prepare("SELECT * FROM centro WHERE id = 1").get();
  const getPacientes = () =>
    db.prepare("SELECT * FROM pacientes ORDER BY hora_ingreso ASC").all();
  const getAnuncios = () =>
    db.prepare("SELECT * FROM anuncios WHERE activo = 1 ORDER BY id").all();
  const getPaciente = (id) =>
    db.prepare("SELECT * FROM pacientes WHERE id = ?").get(id);

  const getEnAtencion = (pacientes) => {
    const enAtencion = pacientes
      .filter((p) => ["llamado", "en_atencion"].includes(p.estado))
      .sort(
        (a, b) =>
          BOXES.indexOf(a.box) - BOXES.indexOf(b.box) ||
          new Date(a.hora_llamado ?? a.hora_ingreso) - new Date(b.hora_llamado ?? b.hora_ingreso)
      )
      .map((p) => ({ ...p, rutResumido: rutResumido(p.rut) }));
    const enAtencionPorBox = {};
    for (const b of BOXES) enAtencionPorBox[b] = 0;
    for (const p of enAtencion) if (BOXES.includes(p.box)) enAtencionPorBox[p.box]++;
    return { enAtencion, enAtencionPorBox };
  };

  const getSnapshot = () => {
    const config = getConfig();
    const pacientes = getPacientes();
    const cola = calcularCola(pacientes, config.boxes);
    const hoy = new Date().toDateString();
    const porTriaje = {};
    for (const t of ORDEN) porTriaje[t] = cola.filter((p) => p.triaje === t).length;
    const { enAtencion, enAtencionPorBox } = getEnAtencion(pacientes);
    return {
      centro: config.nombre,
      boxes: config.boxes,
      pacientes,
      cola,
      enAtencion,
      estadisticas: {
        ocupacion: nivelOcupacion(pacientes, config.boxes),
        enCola: cola.length,
        enAtencionTotal: enAtencion.length,
        enAtencionPorBox,
        atendidosHoy: pacientes.filter(
          (p) => p.estado === "alta" && p.hora_fin && new Date(p.hora_fin).toDateString() === hoy
        ).length,
        porTriaje,
        hospitalizados: pacientes.filter(
          (p) =>
            SECTORES.includes(p.box) &&
            !["alta", "cancelado"].includes(p.estado)
        ).length,
      },
      anuncios: getAnuncios(),
      hora: new Date().toISOString(),
    };
  };

  const emitCola = () => io.emit("cola:actualizada", getSnapshot());
  const emitNuevoPaciente = (p) => {
    io.emit("paciente:nuevo", p);
    emitCola();
  };
  const emitLlamado = (p, rellamada) => {
    io.emit("paciente:llamado", {
      id: p.id,
      codigo: p.codigo,
      box: p.box,
      triaje: p.triaje,
      rellamada,
    });
    emitCola();
  };
  const emitEstado = (p) => {
    io.emit("paciente:estado", p);
    emitCola();
  };

  return { getConfig, getPaciente, getSnapshot, emitCola, emitNuevoPaciente, emitLlamado, emitEstado };
}