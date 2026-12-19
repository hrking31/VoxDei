import { ChevronDownIcon, ChevronUpIcon, MusicalNoteIcon, PhotoIcon, XMarkIcon } from "@heroicons/react/24/solid";

// Las dos flechas, en una sola pieza
const FLECHA = "flex h-5 w-9 cursor-pointer items-center justify-center text-app-texto hover:text-app-acento disabled:cursor-default disabled:opacity-30";
// `box-content`: el borde se suma al alto y la ✕ queda igual que las flechas
const QUITAR =
  "box-content flex h-5 w-9 shrink-0 cursor-pointer items-center justify-center rounded-md border border-app-cabina-borde bg-app-cabina text-app-texto hover:border-app-error hover:bg-app-error/15 hover:text-app-error";
const CUADRO = "relative flex h-10 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border-2 border-app-cabina-borde bg-app-cabina";

// Los elementos elegidos en la barra izquierda, como tarjetas bajas: la miniatura
// con su número a un lado y, al otro, el nombre sobre los botones. Las flechas los
// cambian de lugar (sin `alMover` no salen: el orden no importa) y la ✕ los quita.
// Cada elemento: { clave, nombre, miniatura, etiqueta }. `etiqueta` es lo que se
// lee en la tarjeta si no es el nombre (vacía, nada). Con `alFondo` (canciones) la
// miniatura es el botón para escoger su fondo.
export default function PanelLista({ elementos, alMover, alQuitar, alFondo }) {
  const miniatura = (elemento, i) => {
    // Sin miniatura: las canciones, con o sin fondo por escoger
    const Icono = alFondo ? PhotoIcon : MusicalNoteIcon;
    const contenido = (
      <>
        {elemento.miniatura ? (
          <img src={elemento.miniatura} alt="" loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <Icono className="h-5 w-5 text-app-acento" aria-hidden="true" />
        )}
        <span className="absolute left-0 top-0 min-w-4 rounded-br-md bg-app-acento px-1 text-xs font-bold text-app-sobre-color">{i + 1}</span>
      </>
    );
    if (!alFondo) return <span className={CUADRO}>{contenido}</span>;
    return (
      <button
        type="button"
        onClick={() => alFondo(elemento)}
        aria-label={`Fondo de ${elemento.nombre}`}
        title="Escoger el fondo"
        className={`${CUADRO} cursor-pointer hover:border-app-acento ${elemento.miniatura ? "" : "border-dashed"}`}
      >
        {contenido}
      </button>
    );
  };

  return (
    <ol className="m-0 flex list-none flex-col gap-2 p-0">
      {elementos.map((elemento, i) => (
        <li key={elemento.clave} className="flex items-center gap-2 rounded-xl border border-app-cabina-borde bg-app-cabina-tecla p-1 transition-colors hover:border-app-acento">
          {miniatura(elemento, i)}
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            {(elemento.etiqueta ?? elemento.nombre) && (
              <span title={elemento.etiqueta ?? elemento.nombre} className="truncate text-xs font-semibold text-app-texto">
                {elemento.etiqueta ?? elemento.nombre}
              </span>
            )}
            <div className="flex items-center justify-end gap-2">
              {alMover && (
                <div className="flex overflow-hidden rounded-md border border-app-cabina-borde bg-app-cabina">
                  <button type="button" onClick={() => alMover(elemento, -1)} disabled={i === 0} aria-label={`Subir ${elemento.nombre}`} className={FLECHA}>
                    <ChevronUpIcon className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => alMover(elemento, 1)}
                    disabled={i === elementos.length - 1}
                    aria-label={`Bajar ${elemento.nombre}`}
                    className={`${FLECHA} border-l border-app-cabina-borde`}
                  >
                    <ChevronDownIcon className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              )}
              <button type="button" onClick={() => alQuitar(elemento)} aria-label={`Quitar ${elemento.nombre}`} title="Quitar" className={QUITAR}>
                <XMarkIcon className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
