import { useRef } from "react";
import { ArrowLeftIcon } from "@heroicons/react/24/solid";
import { tecla } from "../Imagenes/estilosCabina.js";
import { idDeYouTube, miniaturaDe } from "./YouTube";

const CAMPO = "min-h-11 w-full rounded-xl border border-app-cabina-borde bg-app-cabina-tecla px-3 text-sm text-app-texto focus:border-app-acento focus:outline-none";

// El centro al agregar videos de YouTube: el enlace, el nombre y cómo se ve.
// «Pasar a la lista» (o Enter) lo manda a la barra izquierda (PanelAgregar), de
// donde se guardan juntos, y deja el formulario limpio para el siguiente.
// `alPasar` devuelve `true` si el video pasó.
export default function AgregarVideo({ enlace, titulo, alCambiarEnlace, alCambiarTitulo, alPasar, ocupado }) {
  const campoEnlace = useRef(null);
  const videoId = idDeYouTube(enlace);
  const listo = Boolean(videoId && titulo.trim()) && !ocupado;

  const pasar = (e) => {
    e.preventDefault();
    if (listo && alPasar()) campoEnlace.current?.focus();
  };

  return (
    <form onSubmit={pasar} className="mx-auto flex w-full max-w-xl flex-col gap-3 rounded-3xl border border-app-cabina-borde bg-app-cabina-panel p-4">
      <label className="flex flex-col gap-1 text-xs font-bold text-app-muted">
        Enlace
        <input
          ref={campoEnlace}
          type="text"
          value={enlace}
          onChange={(e) => alCambiarEnlace(e.target.value)}
          placeholder="Pega aquí el enlace de YouTube"
          className={CAMPO}
        />
      </label>
      {enlace && !videoId && <p className="m-0 text-xs text-app-error">Ese enlace no parece de YouTube.</p>}

      <label className="flex flex-col gap-1 text-xs font-bold text-app-muted">
        Nombre
        <input type="text" value={titulo} onChange={(e) => alCambiarTitulo(e.target.value)} placeholder="Nombre para reconocerlo" className={CAMPO} />
      </label>

      {videoId && <img src={miniaturaDe(videoId)} alt="Vista del video" className="aspect-video w-full rounded-xl bg-app-negro object-cover" />}

      <button type="submit" disabled={!listo} className={tecla(listo)}>
        <ArrowLeftIcon className="h-4 w-4" aria-hidden="true" />
        Pasar a la lista
      </button>

      <p className="m-0 text-xs text-app-muted">
        El video se queda en YouTube: aquí solo se guarda el enlace. La pantalla de proyección necesita internet mientras se reproduce.
      </p>
    </form>
  );
}
