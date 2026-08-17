import { Router } from "express";
import db, { nextCodigo, registrarEvento } from "../db.js";
import {
  BOXES,
  SECTORES,
  categoriaMenosOcupada,
  generarCodigo,
  normalizarRut,
} from "../triage.js";

const VALIDOS = ["C1", "C2", "C3", "C4", "C5"];
const ACTIVOS = ["esperando", "llamado", "en_atencion"];

export default function crearRouter(store) {
  const router = Router();

  const validarCategoria = (box) => {
    if (box == null || box === "") return { box: null };
    if (!BOXES.includes(box)) return { error: "Categoría de box inválida" };
    return { box };
  };

  router.get("/", (req, res) => {
    res.json(db.prepare("SELECT * FROM pacientes ORDER BY hora_ingreso ASC").all());
  });

  router.post("/", (req, res) => {
    const { triaje, nombre, rut } = req.body ?? {};
    if (!VALIDOS.includes(triaje)) {
      return res.status(400).json({ error: "Categoría de triaje inválida" });
    }
    const rutNormalizado = normalizarRut(rut);
    if (!rutNormalizado) {
      return res.status(400).json({ error: "RUT inválido o incompleto" });
    }
    const codigo = generarCodigo(nextCodigo());
    const info = db
      .prepare(
        "INSERT INTO pacientes (codigo, nombre, rut, triaje, hora_ingreso) VALUES (?, ?, ?, ?, ?)"
      )
      .run(
        codigo,
        typeof nombre === "string" && nombre.trim() ? nombre.trim() : null,
        rutNormalizado,
        triaje,
        new Date().toISOString()
      );
    const paciente = db.prepare("SELECT * FROM pacientes WHERE id = ?").get(info.lastInsertRowid);
    registrarEvento(paciente, "registro");
    store.emitNuevoPaciente(paciente);
    res.status(201).json(paciente);
  });

  router.post("/:id/llamar", (req, res) => {
    const p = store.getPaciente(req.params.id);
    if (!p) return res.status(404).json({ error: "Paciente no encontrado" });
    if (p.estado !== "esperando") {
      return res.status(400).json({ error: `El paciente está en estado: ${p.estado}` });
    }
    const categoria = validarCategoria(req.body?.box);
    if (categoria.error) return res.status(400).json(categoria);
    const anterior = db.prepare("SELECT * FROM pacientes WHERE estado = 'llamado'").get();
    if (anterior) {
      db.prepare("UPDATE pacientes SET estado = 'en_atencion' WHERE id = ?").run(anterior.id);
    }
    const box =
      categoria.box ?? categoriaMenosOcupada(db.prepare("SELECT * FROM pacientes").all());
    db.prepare("UPDATE pacientes SET estado = 'llamado', box = ?, hora_llamado = ? WHERE id = ?").run(
      box,
      new Date().toISOString(),
      p.id
    );
    const actualizado = store.getPaciente(p.id);
    registrarEvento(actualizado, "llamado", box);
    store.emitLlamado(actualizado, false);
    res.json(actualizado);
  });

  router.post("/:id/rellamar", (req, res) => {
    const p = store.getPaciente(req.params.id);
    if (!p) return res.status(404).json({ error: "Paciente no encontrado" });
    if (p.estado !== "llamado") {
      return res.status(400).json({ error: "El paciente no está en estado de llamada" });
    }
    db.prepare("UPDATE pacientes SET hora_llamado = ? WHERE id = ?").run(new Date().toISOString(), p.id);
    const actualizado = store.getPaciente(p.id);
    registrarEvento(actualizado, "rellamado", actualizado.box ?? null);
    store.emitLlamado(actualizado, true);
    res.json(actualizado);
  });

  router.post("/:id/box", (req, res) => {
    const p = store.getPaciente(req.params.id);
    if (!p) return res.status(404).json({ error: "Paciente no encontrado" });
    if (!ACTIVOS.includes(p.estado)) {
      return res.status(400).json({ error: `El paciente está en estado: ${p.estado}` });
    }
    const categoria = validarCategoria(req.body?.box);
    if (categoria.error) return res.status(400).json(categoria);
    const box =
      categoria.box ??
      p.box ??
      categoriaMenosOcupada(db.prepare("SELECT * FROM pacientes").all());
    db.prepare(
      "UPDATE pacientes SET estado = 'en_atencion', box = ?, hora_llamado = COALESCE(hora_llamado, ?) WHERE id = ?"
    ).run(box, new Date().toISOString(), p.id);
    const actualizado = store.getPaciente(p.id);
    registrarEvento(actualizado, "box", box);
    store.emitEstado(actualizado);
    res.json(actualizado);
  });

  router.post("/:id/recategorizar", (req, res) => {
    const p = store.getPaciente(req.params.id);
    if (!p) return res.status(404).json({ error: "Paciente no encontrado" });
    if (!["esperando", "llamado", "en_atencion"].includes(p.estado)) {
      return res.status(400).json({ error: `El paciente está en estado: ${p.estado}` });
    }
    const categoria = validarCategoria(req.body?.box);
    if (categoria.error) return res.status(400).json(categoria);
    if (!categoria.box) {
      return res.status(400).json({ error: "Debe seleccionar una categoría" });
    }
    const nuevoEstado =
      SECTORES.includes(categoria.box) && !["alta", "cancelado"].includes(p.estado)
        ? "en_atencion"
        : p.estado;
    db.prepare("UPDATE pacientes SET box = ?, estado = ? WHERE id = ?").run(
      categoria.box,
      nuevoEstado,
      p.id
    );
    const actualizado = store.getPaciente(p.id);
    registrarEvento(actualizado, "recategorizar", categoria.box);
    store.emitEstado(actualizado);
    res.json(actualizado);
  });

  router.post("/:id/alta", (req, res) => {
    const p = store.getPaciente(req.params.id);
    if (!p) return res.status(404).json({ error: "Paciente no encontrado" });
    if (!ACTIVOS.includes(p.estado)) {
      return res.status(400).json({ error: `El paciente está en estado: ${p.estado}` });
    }
    db.prepare("UPDATE pacientes SET estado = 'alta', hora_fin = ? WHERE id = ?").run(
      new Date().toISOString(),
      p.id
    );
    const actualizado = store.getPaciente(p.id);
    registrarEvento(actualizado, "alta");
    store.emitEstado(actualizado);
    res.json(actualizado);
  });

  router.post("/:id/cancelar", (req, res) => {
    const p = store.getPaciente(req.params.id);
    if (!p) return res.status(404).json({ error: "Paciente no encontrado" });
    if (!["esperando", "llamado"].includes(p.estado)) {
      return res.status(400).json({ error: `El paciente está en estado: ${p.estado}` });
    }
    db.prepare("UPDATE pacientes SET estado = 'cancelado', hora_fin = ? WHERE id = ?").run(
      new Date().toISOString(),
      p.id
    );
    const actualizado = store.getPaciente(p.id);
    registrarEvento(actualizado, "cancelar");
    store.emitEstado(actualizado);
    res.json(actualizado);
  });

  return router;
}