// Botón de varias opciones, una al lado de la otra: la velocidad del ticker.
export default function SelectorModo({ etiqueta, opciones, valor, onChange }) {
  return (
    <div role="group" aria-label={etiqueta} className="inline-flex gap-1 rounded bg-app-cabina p-1">
      {opciones.map((opcion) => (
        <button
          key={opcion.valor}
          type="button"
          aria-pressed={valor === opcion.valor}
          onClick={() => onChange(opcion.valor)}
          className={`cursor-pointer rounded-xs px-3 py-1 text-xs font-bold whitespace-nowrap ${
            valor === opcion.valor ? "bg-app-agua text-app-cabina" : "text-app-muted hover:text-app-agua"
          }`}
        >
          {opcion.nombre}
        </button>
      ))}
    </div>
  );
}
