import { DatabaseSync } from "node:sqlite";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { generarCodigo } from "./triage.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const db = new DatabaseSync(path.join(__dirname, "data.db"));
db.exec("PRAGMA journal_mode = WAL");

const colsPacientes = db.prepare("PRAGMA table_info(pacientes)").all();
const colBox = colsPacientes.find((c) => c.name === "box");
const necesitaMigracion =
  colsPacientes.length > 0 &&
  ((colBox && !/TEXT/i.test(colBox.type)) || !colsPacientes.find((c) => c.name === "rut"));
if (necesitaMigracion) {
  db.exec("DROP TABLE IF EXISTS pacientes");
}

db.exec(`
  CREATE TABLE IF NOT EXISTS centro (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    nombre TEXT NOT NULL,
    boxes INTEGER NOT NULL DEFAULT 4
  );

  CREATE TABLE IF NOT EXISTS numerador (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    valor INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS pacientes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    codigo TEXT NOT NULL UNIQUE,
    nombre TEXT,
    rut TEXT,
    triaje TEXT NOT NULL CHECK (triaje IN ('C1','C2','C3','C4','C5')),
    estado TEXT NOT NULL DEFAULT 'esperando'
      CHECK (estado IN ('esperando','llamado','en_atencion','alta','cancelado')),
    box TEXT,
    hora_ingreso TEXT NOT NULL,
    hora_llamado TEXT,
    hora_fin TEXT
  );

  CREATE TABLE IF NOT EXISTS anuncios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    texto TEXT NOT NULL,
    activo INTEGER NOT NULL DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS eventos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    paciente_id INTEGER,
    codigo TEXT NOT NULL,
    tipo TEXT NOT NULL
      CHECK (tipo IN ('registro','llamado','rellamado','box','recategorizar','alta','cancelar')),
    detalle TEXT,
    fecha TEXT NOT NULL
  );
`);

if (!db.prepare("SELECT id FROM centro WHERE id = 1").get()) {
  db.prepare("INSERT INTO centro (id, nombre, boxes) VALUES (1, ?, ?)").run(
    "Hospital Central · Servicio de Urgencias",
    4
  );
}

if (!db.prepare("SELECT id FROM numerador WHERE id = 1").get()) {
  db.prepare("INSERT INTO numerador (id, valor) VALUES (1, 0)").run();
}

if (db.prepare("SELECT COUNT(*) AS n FROM anuncios").get().n === 0) {
  const ins = db.prepare("INSERT INTO anuncios (texto) VALUES (?)");
  ins.run("Tenga su documento de identidad a mano");
  ins.run("Su turno será llamado 3 veces; si no responde, su llamada se pospone");
  ins.run("Mantenga silencio en la sala de espera");
  ins.run("Los acompañantes deben permanecer en la sala de espera");
}

export function nextCodigo() {
  db.prepare("UPDATE numerador SET valor = valor + 1 WHERE id = 1").run();
  return db.prepare("SELECT valor FROM numerador WHERE id = 1").get().valor;
}

export function registrarEvento(paciente, tipo, detalle = null) {
  db.prepare(
    "INSERT INTO eventos (paciente_id, codigo, tipo, detalle, fecha) VALUES (?, ?, ?, ?, ?)"
  ).run(
    paciente?.id ?? null,
    paciente?.codigo ?? "?",
    tipo,
    detalle,
    new Date().toISOString()
  );
}

export function seedDemo() {
  if (db.prepare("SELECT COUNT(*) AS n FROM pacientes").get().n > 0) return;
  const ahora = Date.now();
  const demo = [
    { triaje: "C2", min: 6, nombre: "Jorge Ramírez", rut: "50505050-9", estado: "esperando" },
    { triaje: "C3", min: 11, nombre: null, rut: "20202020-8", estado: "esperando" },
    { triaje: "C4", min: 16, nombre: "María Fernández", rut: "88888888-8", estado: "esperando" },
    { triaje: "C4", min: 21, nombre: null, rut: "60606060-2", estado: "esperando" },
    { triaje: "C5", min: 26, nombre: null, rut: "90909090-3", estado: "esperando" },
    { triaje: "C2", min: 3, nombre: "Pedro Fuentes", rut: "44444444-4", estado: "llamado", box: "CX", hora_llamado_min: 1 },
    { triaje: "C4", min: 7, nombre: "Ana Silva", rut: "77777777-7", estado: "en_atencion", box: "A1", hora_llamado_min: 3 },
    { triaje: "C3", min: 11, nombre: "Luis Paredes", rut: "12345678-5", estado: "en_atencion", box: "Trauma", hora_llamado_min: 5 },
    { triaje: "C5", min: 15, nombre: "Carla Muñoz", rut: "30303030-1", estado: "en_atencion", box: "Triage", hora_llamado_min: 7 },
    { triaje: "C3", min: 19, nombre: "Ricardo Soto", rut: "55555555-5", estado: "en_atencion", box: "Sector 1", hora_llamado_min: 9 },
    { triaje: "C4", min: 23, nombre: "Patricia Díaz", rut: "70707070-6", estado: "en_atencion", box: "Sector B", hora_llamado_min: 11 },
  ];
  const ins = db.prepare(
    "INSERT INTO pacientes (codigo, nombre, rut, triaje, estado, box, hora_ingreso, hora_llamado) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
  );
  db.exec("BEGIN");
  try {
    for (const d of demo) {
      ins.run(
        generarCodigo(nextCodigo()),
        d.nombre,
        d.rut,
        d.triaje,
        d.estado,
        d.box ?? null,
        new Date(ahora - d.min * 60000).toISOString(),
        d.hora_llamado_min != null
          ? new Date(ahora - d.hora_llamado_min * 60000).toISOString()
          : null
      );
    }
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

export default db;