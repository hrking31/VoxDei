import { TrashIcon } from "@heroicons/react/24/solid";
import MarcoLateral from "../Servicio/MarcoLateral.jsx";
import PanelLista from "../Servicio/PanelLista.jsx";
import { tecla } from "./estilosCabina.js";

// La barra izquierda al eliminar: las fotos elegidas y el botón rojo que las
// borra. `progreso` = { van, total } mientras se borran.
export default function PanelEliminar({
  elegidas,
  progreso,
  alQuitar,
  alEliminar,
  alCancelar,
  titulo = "Eliminar imágenes",
  ayuda = "Toca las fotos que quieras eliminar.",
}) {
  const ocupado = Boolean(progreso);

  const pie = (
    <>
      {ocupado && (
        <p role="status" className="m-0 text-sm font-bold">
          Eliminando {progreso.van} de {progreso.total}…
        </p>
      )}
      <button
        type="button"
        onClick={alEliminar}
        disabled={ocupado || !elegidas.length}
        className="flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-app-error bg-app-error px-3 text-sm font-bold text-app-cabina disabled:cursor-default disabled:opacity-50"
      >
        <TrashIcon className="h-5 w-5" aria-hidden="true" />
        Eliminar
      </button>
      <button type="button" onClick={alCancelar} disabled={ocupado} className={tecla(false)}>
        Cancelar
      </button>
    </>
  );

  return (
    <MarcoLateral titulo={titulo} claseTitulo="text-app-error" cuantos={elegidas.length} pie={pie}>
      {!elegidas.length ? (
        <p className="m-0 text-sm text-app-muted">{ayuda}</p>
      ) : (
        <PanelLista
          elementos={elegidas.map((img) => ({ clave: img.id, nombre: img.name || "imagen", etiqueta: img.etiqueta, miniatura: img.url }))}
          alQuitar={(elemento) => alQuitar(elemento.clave)}
        />
      )}
    </MarcoLateral>
  );
}
