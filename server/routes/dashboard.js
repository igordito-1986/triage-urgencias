import { Router } from "express";
import db from "../db.js";
import { BOXES, ORDEN } from "../triage.js";

const TIPO_LABEL = {
  registro: "Registro",
  llamado: "Llamado",
  rellamado: "Re-llamado",
  box: "Pase a box",
  recategorizar: "Re-categorización",
  alta: "Alta",
  cancelar: "Cancelación",
};

const ACTIVOS = ["esperando", "llamado", "en_atencion"];

function parseRango(query) {
  const hoy = new Date();
  const todo = !query.desde && !query.hasta;
  const desde = todo
    ? new Date("2000-01-01T00:00:00")
    : new Date(`${query.desde}T00:00:00`);
  const hasta = todo ? hoy : new Date(`${query.hasta}T23:59:59.999`);
  if (Number.isNaN(desde.getTime()) || Number.isNaN(hasta.getTime())) {
    return { error: "Rango de fechas inválido" };
  }
  return {
    desdeISO: desde.toISOString(),
    hastaISO: hasta.toISOString(),
    desde: new Date(desde.toDateString()),
    hasta: new Date(hasta.toDateString()),
  };
}

function minutos(desdeISO, hastaISO) {
  if (!desdeISO || !hastaISO) return null;
  return Math.round((new Date(hastaISO) - new Date(desdeISO)) / 60000);
}

function promedio(numeros) {
  const validos = numeros.filter((n) => n != null);
  if (validos.length === 0) return null;
  return Math.round((validos.reduce((a, b) => a + b, 0) / validos.length) * 10) / 10;
}

function csvEscapar(valor) {
  const s = valor == null ? "" : String(valor);
  return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function csvLinea(campos) {
  return campos.map(csvEscapar).join(",");
}

function enviarCSV(res, nombre, columnas, filas) {
  const lineas = [csvLinea(columnas), ...filas.map((f) => csvLinea(f))];
  res
    .set({
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${nombre}"`,
    })
    .send(`\uFEFF${lineas.join("\r\n")}`);
}

export default function crearRouter() {
  const router = Router();

  router.get("/resumen", (req, res) => {
    const rango = parseRango(req.query);
    if (rango.error) return res.status(400).json({ error: rango.error });

    const pacientes = db
      .prepare(
        "SELECT * FROM pacientes WHERE hora_ingreso >= ? AND hora_ingreso <= ? ORDER BY hora_ingreso ASC"
      )
      .all(rango.desdeISO, rango.hastaISO);

    const eventos = db
      .prepare("SELECT * FROM eventos WHERE fecha >= ? AND fecha <= ? ORDER BY fecha ASC")
      .all(rango.desdeISO, rango.hastaISO);

    const porTriaje = {};
    for (const t of ORDEN) porTriaje[t] = 0;
    const porBox = {};
    for (const b of BOXES) porBox[b] = 0;
    for (const p of pacientes) {
      porTriaje[p.triaje] = (porTriaje[p.triaje] ?? 0) + 1;
      if (BOXES.includes(p.box)) porBox[p.box]++;
    }

    const esperas = pacientes
      .filter((p) => p.hora_llamado)
      .map((p) => minutos(p.hora_ingreso, p.hora_llamado));
    const atenciones = pacientes
      .filter((p) => p.hora_fin && p.hora_llamado)
      .map((p) => minutos(p.hora_llamado, p.hora_fin));
    const totales = pacientes
      .filter((p) => p.hora_fin && p.hora_ingreso)
      .map((p) => minutos(p.hora_ingreso, p.hora_fin));

    const atendidos = pacientes.filter((p) => p.estado === "alta").length;
    const cancelados = pacientes.filter((p) => p.estado === "cancelado").length;

    const eventosPorTipo = {};
    for (const e of eventos) {
      eventosPorTipo[e.tipo] = (eventosPorTipo[e.tipo] ?? 0) + 1;
    }

    const fechasEventos = [...new Set(eventos.map((e) => e.fecha.slice(0, 10)))].sort();
    const flujoDiario = fechasEventos.map((dia) => ({
      dia,
      registrados: eventos.filter((e) => e.tipo === "registro" && e.fecha.slice(0, 10) === dia).length,
      llamados: eventos.filter((e) => e.tipo === "llamado" && e.fecha.slice(0, 10) === dia).length,
      altas: eventos.filter((e) => e.tipo === "alta" && e.fecha.slice(0, 10) === dia).length,
    }));

    res.json({
      rango: { desde: rango.desdeISO, hasta: rango.hastaISO },
      totales: {
        registrados: pacientes.length,
        atendidos,
        cancelados,
        enCurso: pacientes.filter((p) => ACTIVOS.includes(p.estado)).length,
        eventos: eventos.length,
      },
      promedios: {
        esperaMin: promedio(esperas),
        atencionMin: promedio(atenciones),
        totalMin: promedio(totales),
      },
      porTriaje,
      porBox,
      eventosPorTipo,
      flujoDiario,
    });
  });

  router.get("/registro", (req, res) => {
    const rango = parseRango(req.query);
    if (rango.error) return res.status(400).json({ error: rango.error });

    const eventos = db
      .prepare(
        `SELECT e.id, e.codigo, e.tipo, e.detalle, e.fecha, p.nombre, p.rut, p.triaje, p.estado
         FROM eventos e LEFT JOIN pacientes p ON p.id = e.paciente_id
         WHERE e.fecha >= ? AND e.fecha <= ?
         ORDER BY e.fecha DESC`
      )
      .all(rango.desdeISO, rango.hastaISO);

    res.json({
      rango: { desde: rango.desdeISO, hasta: rango.hastaISO },
      eventos: eventos.map((e) => ({ ...e, tipoLabel: TIPO_LABEL[e.tipo] ?? e.tipo })),
    });
  });

  router.get("/exportar.csv", (req, res) => {
    const rango = parseRango(req.query);
    if (rango.error) return res.status(400).json({ error: rango.error });

    const eventos = db
      .prepare(
        `SELECT e.codigo, e.tipo, e.detalle, e.fecha, p.nombre, p.rut, p.triaje
         FROM eventos e LEFT JOIN pacientes p ON p.id = e.paciente_id
         WHERE e.fecha >= ? AND e.fecha <= ?
         ORDER BY e.fecha ASC`
      )
      .all(rango.desdeISO, rango.hastaISO);

    const filas = eventos.map((e) => [
      new Date(e.fecha).toLocaleString("es-CL", { timeZone: "America/Santiago" }),
      TIPO_LABEL[e.tipo] ?? e.tipo,
      e.codigo,
      e.nombre ?? "",
      e.rut ?? "",
      e.triaje ?? "",
      e.detalle ?? "",
    ]);

    enviarCSV(
      res,
      `registro-eventos-${rango.desdeISO.slice(0, 10)}-${rango.hastaISO.slice(0, 10)}.csv`,
      ["Fecha", "Tipo", "Código", "Nombre", "RUT", "Triaje", "Detalle"],
      filas
    );
  });

  router.get("/pacientes.csv", (req, res) => {
    const rango = parseRango(req.query);
    if (rango.error) return res.status(400).json({ error: rango.error });

    const pacientes = db
      .prepare(
        "SELECT * FROM pacientes WHERE hora_ingreso >= ? AND hora_ingreso <= ? ORDER BY hora_ingreso ASC"
      )
      .all(rango.desdeISO, rango.hastaISO);

    const filas = pacientes.map((p) => [
      p.codigo,
      p.nombre ?? "",
      p.rut ?? "",
      p.triaje,
      p.estado,
      p.box ?? "",
      new Date(p.hora_ingreso).toLocaleString("es-CL", { timeZone: "America/Santiago" }),
      p.hora_llamado ? new Date(p.hora_llamado).toLocaleString("es-CL", { timeZone: "America/Santiago" }) : "",
      p.hora_fin ? new Date(p.hora_fin).toLocaleString("es-CL", { timeZone: "America/Santiago" }) : "",
      minutos(p.hora_ingreso, p.hora_llamado) ?? "",
      minutos(p.hora_llamado, p.hora_fin) ?? "",
    ]);

    enviarCSV(
      res,
      `registro-pacientes-${rango.desdeISO.slice(0, 10)}-${rango.hastaISO.slice(0, 10)}.csv`,
      [
        "Código",
        "Nombre",
        "RUT",
        "Triaje",
        "Estado",
        "Box/Categoría",
        "Ingreso",
        "Llamado",
        "Fin",
        "Espera (min)",
        "Atención (min)",
      ],
      filas
    );
  });

  return router;
}