import { Router } from "express";

export default function crearRouter(store) {
  const router = Router();

  router.get("/:codigo", (req, res) => {
    const codigo = String(req.params.codigo ?? "").trim().toUpperCase();
    if (!/^URG-[A-Z]\d{2}$/.test(codigo)) {
      return res.status(400).json({ error: "Formato de código inválido" });
    }
    const snapshot = store.getSnapshot();
    const p = snapshot.pacientes.find((x) => x.codigo === codigo);
    if (!p) return res.status(404).json({ error: "Código no encontrado" });
    if (p.estado === "alta" || p.estado === "cancelado") {
      return res.json({ codigo, estado: p.estado, triaje: p.triaje, box: null, posicion: null, totalEnCola: snapshot.cola.length, etaMin: 0 });
    }
    const enCola = snapshot.cola.find((x) => x.id === p.id) ?? null;
    res.json({
      codigo,
      estado: p.estado,
      triaje: p.triaje,
      box: p.box,
      posicion: enCola?.posicion ?? null,
      totalEnCola: snapshot.cola.length,
      etaMin: enCola?.etaMin ?? 0,
    });
  });

  return router;
}