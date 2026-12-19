import { useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { MusicalNoteIcon } from "@heroicons/react/24/solid";
import { useEditorCancion } from "../Canciones/useEditorCancion.js";
import CamposCancion from "../Canciones/CamposCancion.jsx";

// Alta y edición de una canción del catálogo en su propia pantalla (celular y
// tableta; en el computador se escribe en el centro de Canciones). Sin id es una
// canción nueva; con id se corrige una que subió esta misma iglesia.
export default function ControlCancionEditar() {
  const navigate = useNavigate();
  const { id } = useParams();
  const abierta = useMemo(() => ({ id }), [id]);
  const volver = () => navigate("/ViewCanciones");
  const editor = useEditorCancion(abierta, { alTerminar: volver, alNoSePuede: volver });
  const { cargando, guardando } = editor;
  const editando = Boolean(id);

  if (cargando) {
    return (
      <div className="h-pantalla flex items-center justify-center bg-linear-to-b from-app-dark/50 to-app-light/50">
        <p className="text-app-muted">Cargando la canción...</p>
      </div>
    );
  }

  // La pantalla mide exactamente lo que la ventana y no se desplaza: lo único
  // que crece es la letra, y esa se desplaza por dentro.
  return (
    <div className="h-pantalla flex flex-col overflow-hidden bg-linear-to-b from-app-dark/50 to-app-light/50">
      {/* ENCABEZADO, con los botones de guardar y volver */}
      <div className="shrink-0 border-b border-app-acento bg-app-light px-2">
        <div className="flex items-center justify-between gap-2 py-1">
          <h1 className="font-bold text-app-acento flex items-center gap-1 truncate">
            <MusicalNoteIcon className="w-5 h-5 shrink-0" />
            <span className="truncate">
              {editando ? "Editar canción" : "Nueva canción"}
            </span>
          </h1>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={editor.guardar}
              disabled={guardando}
              className={`w-20 h-8 text-xs sm:text-sm font-bold rounded ${
                guardando
                  ? "bg-app-border text-app-muted cursor-not-allowed"
                  : "bg-app-verde text-app-blanco"
              }`}
            >
              Guardar
            </button>

            {/* Vuelve al catálogo sin guardar: hace de cancelar */}
            <button
              onClick={volver}
              className="w-20 h-8 text-xs sm:text-sm font-bold text-app-muted rounded inset-shadow-sm inset-shadow-app-muted hover:text-app-acento"
            >
              Canciones
            </button>
          </div>
        </div>
      </div>

      <CamposCancion editor={editor} />
    </div>
  );
}
