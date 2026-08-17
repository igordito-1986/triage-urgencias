export default function Marquesina({ anuncios = [] }) {
  const textos =
    anuncios.length > 0
      ? anuncios.map((a) => a.texto)
      : ["Bienvenido al servicio de urgencias"];
  const contenido = textos.join("  •  ");

  return (
    <footer className="relative flex h-16 shrink-0 items-center overflow-hidden border-t border-noche-700 bg-noche-800/80">
      <div className="flex w-max animate-marquesina hover:[animation-play-state:paused]">
        {[0, 1].map((i) => (
          <div key={i} className="flex items-center whitespace-nowrap pr-16">
            <svg
              className="mr-4 h-8 w-8 shrink-0 text-triaje-azul"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="12" cy="12" r="10" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 16v-4M12 8h.01" />
            </svg>
            <span className="text-xl font-semibold tracking-wide text-slate-200">
              {contenido}
            </span>
          </div>
        ))}
      </div>
    </footer>
  );
}