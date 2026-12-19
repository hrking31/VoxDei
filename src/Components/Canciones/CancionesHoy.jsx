import { TrashIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { cuantasLaminas } from "./UtilesCanciones";

// En la columna derecha del computador: las canciones del servicio, en orden.
// Tocar una la abre; la papelera de arriba las quita todas y la ✕ de cada fila,
// solo esa. La que está abierta (`actual`) va resaltada y las que ya se enviaron
// al templo (`proyectadas`), apagadas. La que tiene fondo (`fondos`) muestra su
// miniatura. Sin ninguna, no ocupa sitio.
export default function CancionesHoy({ canciones, actual, proyectadas = [], fondos = [], alAbrir, alQuitar, alVaciar }) {
  if (!canciones.length) return null;

  return (
    <section aria-label="Canciones del servicio" className="flex shrink-0 flex-col gap-2">
      <h2 className="m-0 flex items-center gap-2 text-sm font-bold text-app-acento">
        Canciones del servicio
        <span className="rounded-full bg-app-border/40 px-2 py-0.5 text-xs font-normal text-app-muted">{canciones.length}</span>
        <button type="button" onClick={alVaciar} aria-label="Vaciar las canciones del servicio" title="Quitar todas del servicio" className="ml-auto flex h-8 w-8 cursor-pointer items-center justify-center text-app-muted hover:text-app-error">
          <TrashIcon className="h-5 w-5" aria-hidden="true" />
        </button>
      </h2>
      <ol className="m-0 flex list-none flex-col gap-1.5 p-0">
        {canciones.map((cancion, i) => (
          <li
            key={cancion.id}
            data-proyectada={proyectadas.includes(cancion.id) || undefined}
            className={`flex items-center gap-2 rounded-lg border px-2 ${
              cancion.id === actual ? "border-app-acento bg-app-acento/10" : `border-app-border hover:border-app-acento ${proyectadas.includes(cancion.id) ? "opacity-50" : ""}`
            }`}
          >
            <span className="w-4 shrink-0 text-center text-sm font-bold text-app-acento">{i + 1}</span>
            <button type="button" onClick={() => alAbrir(cancion)} aria-current={cancion.id === actual ? "true" : undefined} aria-label={`Abrir del servicio: ${cancion.titulo}`} className="min-w-0 flex-1 cursor-pointer py-1.5 text-left">
              <span className="block truncate text-sm font-semibold text-app-texto">{cancion.titulo}</span>
              <span className="block text-xs text-app-muted">{cuantasLaminas(cancion)}</span>
            </button>
            {fondos.some((f) => f.id === cancion.id) && (
              <img src={fondos.find((f) => f.id === cancion.id).miniatura} alt="Con fondo" title="Con fondo" loading="lazy" className="h-8 w-12 shrink-0 rounded object-cover" />
            )}
            <button type="button" onClick={() => alQuitar(cancion)} aria-label={`Quitar del servicio: ${cancion.titulo}`} title="Quitar" className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center text-app-muted hover:text-app-error">
              <XMarkIcon className="h-4 w-4" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}
