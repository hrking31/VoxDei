import { StarIcon } from "@heroicons/react/24/solid";

// Los botones de la consola en Mensajes y Ticker. `onLimpiar` solo llega donde
// hay algo que limpiar.
export default function AccionesTexto({ onLimpiar, onProyectar, textoProyectar = "Proyectar", onGuardar, tituloGuardar = "Agregar a favoritos", hayTexto }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-6">
      {onLimpiar && (
        <button
          type="button"
          onClick={onLimpiar}
          className="cursor-pointer rounded bg-app-cabina-tecla px-5 py-2 text-sm font-bold text-app-muted shadow-cabina-canto hover:text-app-error"
        >
          Limpiar
        </button>
      )}

      <button
        type="button"
        onClick={onProyectar}
        disabled={!hayTexto}
        className={`min-w-44 rounded px-8 py-2 font-bold ${
          hayTexto ? "cursor-pointer bg-app-success text-app-cabina shadow-cabina-proyectar" : "cursor-default bg-app-cabina-tecla text-app-border shadow-cabina-canto"
        }`}
      >
        {textoProyectar}
      </button>

      <button
        type="button"
        onClick={onGuardar}
        disabled={!hayTexto}
        title={tituloGuardar}
        aria-label={tituloGuardar}
        className={`rounded p-1 transition ${hayTexto ? "cursor-pointer text-app-acento hover:bg-app-cabina-tecla" : "cursor-default text-app-border"}`}
      >
        <StarIcon className="h-7 w-7" />
      </button>
    </div>
  );
}
