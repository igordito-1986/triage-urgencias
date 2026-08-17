export function horaLocal(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleTimeString("es-ES", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function etaTexto(min) {
  if (min == null) return "—";
  if (min <= 0) return "Inmediato";
  if (min < 60) return `≈ ${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `≈ ${h} h ${String(m).padStart(2, "0")} min`;
}