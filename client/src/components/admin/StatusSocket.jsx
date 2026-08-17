export default function StatusSocket({ conectado }) {
  return (
    <div
      className={`flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-bold uppercase tracking-wider ${
        conectado
          ? "border-triaje-verde/40 bg-triaje-verde/10 text-triaje-verde"
          : "border-triaje-rojo/40 bg-triaje-rojo/10 text-triaje-rojo"
      }`}
    >
      <span
        className={`h-2.5 w-2.5 animate-pulse rounded-full ${
          conectado ? "bg-triaje-verde" : "bg-triaje-rojo"
        }`}
      />
      {conectado ? "En vivo" : "Reconectando…"}
    </div>
  );
}