import express from "express";
import http from "node:http";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Server } from "socket.io";
import { seedDemo } from "./db.js";
import { crearStore } from "./store.js";
import crearRouterPacientes from "./routes/pacientes.js";
import crearRouterPublico from "./routes/publico.js";
import crearRouterDashboard from "./routes/dashboard.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3001;

seedDemo();

const app = express();
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*", methods: ["GET", "POST"] } });
const store = crearStore(io);

app.get("/api/estado", (req, res) => res.json(store.getSnapshot()));
app.get("/api/anuncios", (req, res) => res.json(store.getSnapshot().anuncios));
app.use("/api/pacientes", crearRouterPacientes(store));
app.use("/api/publico", crearRouterPublico(store));
app.use("/api/dashboard", crearRouterDashboard());

io.on("connection", (socket) => {
  socket.emit("cola:actualizada", store.getSnapshot());
});

setInterval(() => store.emitCola(), 30000);

const clientDist = path.join(__dirname, "..", "client", "dist");
if (existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get(/^\/(?!api|socket\.io).*/, (req, res) =>
    res.sendFile(path.join(clientDist, "index.html"))
  );
}

server.listen(PORT, () => {
  console.log(`API + Socket.io en http://localhost:${PORT}`);
  console.log(`  Monitor:  http://localhost:${PORT}/#/monitor`);
  console.log(`  Admin:    http://localhost:${PORT}/#/admin`);
  console.log(`  Buscador: http://localhost:${PORT}/#/buscar`);
});