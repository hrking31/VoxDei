import { StarIcon, TrashIcon } from "@heroicons/react/24/solid";
import { StarIcon as StarVaciaIcon } from "@heroicons/react/24/outline";

const ICONO = "flex shrink-0 cursor-pointer items-center justify-center";

// La estrella (preparar para un servicio) y la caneca de una foto o un video. La
// estrella va rellena y dorada cuando ya está en la barra izquierda.
// `sobreFoto`: encima de la miniatura (estrella arriba, caneca abajo, a la
// derecha; el contenedor debe ser `relative`). Sin él, en fila, para las listas.
export default function BotonesFicha({ marcado, alAlternar, alEliminar, etiquetaServicio, etiquetaEliminar, sobreFoto = false }) {
  const Estrella = marcado ? StarIcon : StarVaciaIcon;
  const colorEstrella = marcado
    ? "border-app-main bg-app-main text-app-cabina"
    : sobreFoto
      ? "border-transparent bg-app-velo text-app-texto hover:text-app-main"
      : "border-app-cabina-borde bg-app-cabina-tecla text-app-texto hover:border-app-main hover:text-app-main";
  const colorCaneca = sobreFoto ? "border-transparent bg-app-velo" : "border-app-cabina-borde bg-app-cabina-tecla";

  const botones = (
    <>
      <button
        type="button"
        onClick={alAlternar}
        aria-pressed={marcado}
        aria-label={etiquetaServicio}
        title={marcado ? "Quitar de lo que preparas" : "Usar en servicio"}
        className={`${ICONO} rounded-xl border ${sobreFoto ? "absolute right-1.5 top-1.5 h-10 w-10" : "h-9 w-9"} ${colorEstrella}`}
      >
        <Estrella className="h-5 w-5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={alEliminar}
        aria-label={etiquetaEliminar}
        title="Eliminar"
        className={`${ICONO} rounded-lg border text-app-muted hover:text-app-error ${sobreFoto ? "absolute bottom-1.5 right-1.5 h-8 w-8" : "h-9 w-9"} ${colorCaneca}`}
      >
        <TrashIcon className="h-4 w-4" aria-hidden="true" />
      </button>
    </>
  );

  return sobreFoto ? botones : <div className="flex shrink-0 justify-end gap-2">{botones}</div>;
}
