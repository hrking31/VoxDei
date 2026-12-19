import { StarIcon } from "@heroicons/react/24/solid";
import { REJILLA } from "../Imagenes/estilosCabina.js";
import { cuantasLaminas } from "./UtilesCanciones";

const ICONO = "absolute flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-app-velo disabled:cursor-default";

// Las canciones como cuadros, del tamaño de una foto. Tocar uno abre la canción;
// mientras se elige (`marcadas` = id en orden; null si no), los pone o los quita,
// numerados: en dorado o, para eliminarlos, en rojo. Con `paraEditar`, tocar abre
// la canción para corregirla. Sin nada de eso, cada cuadro lleva la estrella (al
// servicio se pasan creando uno).
export default function GaleriaCanciones({ canciones, primeros, vacio, marcadas, paraEliminar = false, paraEditar = false, favoritas, alAbrir, alMarcar, alFavorita }) {
  const armando = marcadas !== null;

  return (
    <div className="flex flex-col gap-3">
      <ul className={REJILLA}>
        {primeros}
        {canciones.map((cancion) => {
          const orden = armando ? marcadas.indexOf(cancion.id) + 1 : 0;
          const favorita = favoritas.includes(cancion.id);
          const borde = orden ? (paraEliminar ? "border-app-error" : "border-app-acento") : "border-app-cabina-borde hover:border-app-acento";

          return (
            <li key={cancion.id} className="relative min-w-0">
              <button
                type="button"
                onClick={() => (armando ? alMarcar(cancion) : alAbrir(cancion))}
                aria-label={armando ? `Elegir: ${cancion.titulo}` : `${paraEditar ? "Editar" : "Abrir"} ${cancion.titulo}`}
                aria-pressed={armando ? orden > 0 : undefined}
                title={cancion.titulo}
                className={`flex aspect-video w-full cursor-pointer flex-col items-center justify-center gap-1 overflow-hidden rounded-xl border-2 bg-app-cabina-panel px-3 py-9 text-center ${borde}`}
              >
                <strong className="line-clamp-2 text-sm text-app-texto">{cancion.titulo}</strong>
                <span className="text-xs text-app-muted">{cuantasLaminas(cancion)}</span>
              </button>

              {!armando && !paraEditar && (
                <>
                  <button
                    type="button"
                    onClick={() => alFavorita(cancion)}
                    aria-label={`${favorita ? "Quitar de favoritas" : "Hacer favorita"}: ${cancion.titulo}`}
                    aria-pressed={favorita}
                    title={favorita ? "Quitar de favoritas" : "Hacer favorita"}
                    className={`${ICONO} right-1.5 top-1.5 ${favorita ? "text-app-acento" : "text-app-muted hover:text-app-acento"}`}
                  >
                    <StarIcon className="h-4 w-4" aria-hidden="true" />
                  </button>
                </>
              )}

              {orden > 0 && (
                <span
                  data-orden
                  className={`pointer-events-none absolute inset-0 m-auto flex h-12 w-12 items-center justify-center rounded-full text-xl font-bold text-app-cabina ${
                    paraEliminar ? "bg-app-error" : "bg-app-acento"
                  }`}
                >
                  {orden}
                </span>
              )}
            </li>
          );
        })}
      </ul>
      {!canciones.length && <p className="m-0 text-sm text-app-muted">{vacio}</p>}
    </div>
  );
}
