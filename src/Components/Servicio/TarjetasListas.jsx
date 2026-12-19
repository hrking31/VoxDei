import { MusicalNoteIcon, PencilSquareIcon, TrashIcon } from "@heroicons/react/24/solid";
import { REJILLA } from "../Imagenes/estilosCabina.js";

const ICONO = "flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-app-cabina-borde bg-app-cabina-tecla";

// Lo creado, cada tarjeta con su portada. Tocar un carrusel lo proyecta; tocar un
// servicio lo pone en la columna derecha. `primeros`: los cuadros que van antes;
// sin tarjetas se avisa con `vacio`.
export default function TarjetasListas({ titulo, listas, primeros, vacio, alTocar, alEditar, alEliminar }) {
  return (
    <section aria-label={titulo} className="flex flex-col gap-2">
      <ul className={REJILLA}>
        {primeros}
        {listas.map((lista) => {
          const carrusel = lista.tipo === "carrusel";
          const portada = lista.elementos?.[0];
          const cuantos = lista.elementos?.length ?? 0;

          return (
            <li key={lista.id} className="flex min-w-0 flex-col gap-2 rounded-2xl border border-app-acento/50 bg-app-cabina-panel p-2">
              <button
                type="button"
                onClick={() => alTocar(lista)}
                aria-label={`${carrusel ? "Proyectar carrusel" : "Usar servicio"}: ${lista.nombre}`}
                className="flex cursor-pointer flex-col gap-1 text-left"
              >
                <span className="relative block aspect-video w-full overflow-hidden rounded-xl bg-app-negro">
                  {portada?.miniatura || portada?.url ? (
                    <img src={portada.miniatura || portada.url} alt="" loading="lazy" className="h-full w-full object-cover" />
                  ) : (
                    portada && <MusicalNoteIcon className="m-auto h-full w-10 text-app-acento" aria-hidden="true" />
                  )}
                  <span className="absolute left-1.5 top-1.5 rounded-full bg-app-acento px-2 py-0.5 text-xs font-bold text-app-cabina">
                    {carrusel ? "Carrusel" : "Servicio"}
                  </span>
                </span>
                <strong className="truncate text-sm text-app-texto">{lista.nombre}</strong>
                <span className="text-xs text-app-muted">
                  {cuantos} {cuantos === 1 ? "elemento" : "elementos"}
                  {carrusel ? ` · cambia cada ${lista.segundos} s` : ""}
                </span>
              </button>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => alEditar(lista)} aria-label={`Editar ${lista.nombre}`} title="Editar" className={`${ICONO} text-app-muted hover:text-app-acento`}>
                  <PencilSquareIcon className="h-4 w-4" aria-hidden="true" />
                </button>
                <button type="button" onClick={() => alEliminar(lista)} aria-label={`Eliminar ${lista.nombre}`} title="Eliminar" className={`${ICONO} text-app-error`}>
                  <TrashIcon className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      {!listas.length && <p className="m-0 text-sm text-app-muted">{vacio}</p>}
    </section>
  );
}
