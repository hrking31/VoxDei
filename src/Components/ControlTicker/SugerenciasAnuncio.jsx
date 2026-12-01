import { CAMPOS_ANUNCIO } from "./anuncio.js";

// Con un toque, cada sugerencia llena su espacio de «Qué · Cuándo · Dónde».
// Cada campo va en su propio bloque, con su color.
export default function SugerenciasAnuncio({ onDato }) {
  return (
    <div className="flex basis-full flex-wrap content-start gap-3">
      {CAMPOS_ANUNCIO.map(({ clave, color, sugerencias }) => (
        <div key={clave} role="group" aria-label={`Sugerencias de ${clave}`} data-color={color} className="bloque-color min-w-56 flex-1 space-y-2 rounded p-2">
          <p className="m-0 text-sm font-bold text-(--categoria)">{clave}</p>
          <div className="flex flex-wrap gap-1.5">
            {sugerencias.map((sugerencia) => (
              <button
                key={sugerencia}
                type="button"
                onClick={() => onDato(clave, sugerencia)}
                className="ficha-color cursor-pointer rounded-full px-2.5 py-1 text-xs text-app-texto"
              >
                {sugerencia}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
