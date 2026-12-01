import { useState } from "react";

function Tecla({ plantilla, elegida, onElegir, className }) {
  return (
    <button
      type="button"
      aria-pressed={plantilla.id === elegida}
      onClick={() => onElegir(plantilla.id)}
      className={`tecla-color flex cursor-pointer items-center rounded text-sm font-semibold text-app-texto ${className}`}
    >
      <span aria-hidden="true" className="text-lg leading-none">
        {plantilla.icono}
      </span>
      <span className="truncate">{plantilla.nombre}</span>
    </button>
  );
}

// El teclado de plantillas de la cabina: arriba las categorías, cada una con su
// color, y debajo las teclas de la elegida. Con `todas` (hay sitio de sobra) no
// hay que elegir: una columna por categoría, con todas sus teclas. `extra` es lo
// que acompaña a una categoría ({ id: contenido }).
export default function SelectorPlantillas({ categorias, elegida, onElegir, extra = {}, todas = false }) {
  const [categoria, setCategoria] = useState(categorias[0].id);
  const actual = categorias.find((c) => c.id === categoria);

  if (todas) {
    const filas = Math.max(...categorias.map((c) => c.plantillas.length));
    // La columna que trae algo más (`extra`) es más ancha.
    const columnas = categorias.map((c) => `minmax(0, ${extra[c.id] ? "var(--ancho-columna-ancha)" : "1fr"})`).join(" ");

    return (
      <section aria-label="Plantillas" className="grid h-full grid-rows-1 gap-3" style={{ gridTemplateColumns: columnas }}>
        {categorias.map((c) => (
          <div
            key={c.id}
            role="group"
            aria-label={c.nombre}
            data-color={c.color}
            className="columna-teclas min-h-0 min-w-0 gap-1.5"
            style={{ "--filas": filas }}
          >
            <h2 className="m-0 border-b-2 border-b-(--categoria) pb-1 text-center text-sm font-bold text-app-texto">{c.nombre}</h2>
            {c.plantillas.map((p) => (
              <Tecla key={p.id} plantilla={p} elegida={elegida} onElegir={onElegir} className="min-w-0 gap-1.5 px-2" />
            ))}
            {/* Lo que acompaña a la categoría ocupa las filas que le sobran. */}
            {extra[c.id] && <div style={{ gridRow: `${c.plantillas.length + 2} / -1` }}>{extra[c.id]}</div>}
          </div>
        ))}
      </section>
    );
  }

  return (
    <section aria-label="Plantillas" className="space-y-2">
      <div role="group" aria-label="Categorías" className="flex flex-wrap justify-center gap-2">
        {categorias.map((c) => (
          <button
            key={c.id}
            type="button"
            data-color={c.color}
            aria-pressed={c.id === categoria}
            onClick={() => setCategoria(c.id)}
            className="tecla-color cursor-pointer rounded px-4 pt-1.5 pb-2 text-sm font-bold text-app-texto"
          >
            {c.nombre}
          </button>
        ))}
      </div>

      {/* Las teclas se reparten el alto: más altas si caben en un solo renglón. */}
      <div role="group" aria-label={actual.nombre} data-color={actual.color} className="flex min-h-20 flex-wrap content-stretch items-stretch justify-center gap-2">
        {actual.plantillas.map((p) => (
          <Tecla key={p.id} plantilla={p} elegida={elegida} onElegir={onElegir} className="gap-2 px-4 py-1.5" />
        ))}
        {extra[actual.id]}
      </div>
    </section>
  );
}
