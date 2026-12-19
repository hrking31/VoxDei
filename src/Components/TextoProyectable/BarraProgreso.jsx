const TONOS = {
  bien: { texto: "text-app-success", barra: "bg-app-success" },
  achicado: { texto: "text-app-acento", barra: "bg-app-acento" },
  largo: { texto: "text-app-error", barra: "bg-app-error" },
};

// El medidor de luces que va bajo la réplica en Mensajes y Ticker: cuánto lleva
// (`llenado`, de 0 a 1 o más), qué significa (`texto`, con el color de `tono`) y
// un dato a la derecha (`dato`). Sin `tono` está apagado.
export default function BarraProgreso({ llenado, tono, texto, dato }) {
  const colores = TONOS[tono];
  const ancho = colores ? Math.round(Math.min(Math.max(llenado, 0), 1) * 100) : 0;

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
      <div
        role="progressbar"
        aria-label="Cuánto texto lleva"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={ancho}
        className="riel-led h-3 min-w-24 flex-1 overflow-hidden rounded-xs"
      >
        <div className={`luces-led h-full transition-all ${colores?.barra ?? ""}`} style={{ width: `${ancho}%` }} />
      </div>
      <p role="status" className={`m-0 font-bold ${colores?.texto ?? "text-app-muted"}`}>
        {texto}
      </p>
      {dato && <span className="text-app-muted tabular-nums">{dato}</span>}
    </div>
  );
}
