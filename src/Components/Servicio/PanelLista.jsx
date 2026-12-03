import { ChevronDownIcon, ChevronUpIcon, XMarkIcon } from "@heroicons/react/24/solid";

const FLECHA =
  "flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-app-cabina-borde bg-app-cabina-tecla text-app-texto hover:border-app-main disabled:cursor-default disabled:opacity-30";

// Los elementos elegidos en la barra izquierda: las flechas los cambian de lugar
// (sin `alMover` no salen: el orden no importa) y la ✕ los quita.
// Cada elemento: { clave, nombre, miniatura }.
export default function PanelLista({ elementos, alMover, alQuitar }) {
  return (
    <ol className="m-0 flex list-none flex-col gap-2 p-0">
      {elementos.map((elemento, i) => (
        <li key={elemento.clave} className="flex items-center gap-2">
          <span className="w-5 shrink-0 text-center text-sm font-bold text-app-main">{i + 1}</span>
          <span className="block h-12 w-20 shrink-0 overflow-hidden rounded-lg border-2 border-app-cabina-borde bg-app-negro">
            <img src={elemento.miniatura} alt="" loading="lazy" className="h-full w-full object-cover" />
          </span>
          <span className="min-w-0 flex-1 truncate text-xs text-app-muted">{elemento.nombre}</span>
          {alMover && (
            <>
              <button type="button" onClick={() => alMover(elemento, -1)} disabled={i === 0} aria-label={`Subir ${elemento.nombre}`} className={FLECHA}>
                <ChevronUpIcon className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => alMover(elemento, 1)}
                disabled={i === elementos.length - 1}
                aria-label={`Bajar ${elemento.nombre}`}
                className={FLECHA}
              >
                <ChevronDownIcon className="h-4 w-4" aria-hidden="true" />
              </button>
            </>
          )}
          <button type="button" onClick={() => alQuitar(elemento)} aria-label={`Quitar ${elemento.nombre}`} className={FLECHA}>
            <XMarkIcon className="h-4 w-4" aria-hidden="true" />
          </button>
        </li>
      ))}
    </ol>
  );
}
