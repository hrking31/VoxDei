import { REJILLA } from "./estilosCabina.js";
import FotoConCarga from "./FotoConCarga.jsx";
import Distintivo from "./Distintivo.jsx";
import { origenDeImagen } from "./origenImagen.js";

// Las imágenes guardadas: tocar una la proyecta. Mientras se elige algo
// (`marcadas` = lista de id en orden; null si no), tocarlas las pone o las quita,
// numeradas: en dorado para un carrusel o un servicio y en rojo para eliminarlas
// (`paraEliminar`). `primeros`: los cuadros que van antes de las fotos.
export default function MisImagenes({ imagenes, primeros, marcadas, paraEliminar = false, estaAlAire, alProyectar, alMarcar }) {
  const armando = marcadas !== null;

  return (
    <div className="flex flex-col gap-3">
      <ul className={REJILLA}>
        {primeros}
        {imagenes.map((img, i) => {
          const nombre = img.name || `imagen ${i + 1}`;
          const alAire = !armando && estaAlAire(img);
          const orden = armando ? marcadas.indexOf(img.id) + 1 : 0;
          const borde = alAire
            ? "border-app-rojo-neon shadow-cabina-vivo"
            : orden
              ? paraEliminar ? "border-app-error" : "border-app-acento"
              : "border-app-cabina-borde hover:border-app-acento";

          return (
            <li key={img.id} className="relative min-w-0">
              <button
                type="button"
                onClick={() => (armando ? alMarcar(img) : alProyectar(img))}
                aria-label={armando ? `Elegir: ${nombre}` : `Proyectar ${nombre}`}
                aria-pressed={armando ? orden > 0 : alAire}
                title={img.name}
                className={`block aspect-video w-full cursor-pointer overflow-hidden rounded-xl border-2 bg-app-negro ${borde}`}
              >
                <FotoConCarga src={img.url} />
                <Distintivo tipo={origenDeImagen(img)} className="absolute bottom-2 right-2" />
              </button>

              {alAire && (
                <span className="pointer-events-none absolute bottom-2 left-2 rounded-full bg-app-rojo-neon px-2 py-0.5 text-xs font-bold text-app-cabina">
                  En el templo
                </span>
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
      {!imagenes.length && <p className="m-0 text-sm text-app-muted">Aún no tienes imágenes. Toca «Subir imágenes» o «Buscar en internet».</p>}
    </div>
  );
}
