import Distintivo from "../Imagenes/Distintivo.jsx";
import FotoConCarga from "../Imagenes/FotoConCarga.jsx";
import { REJILLA } from "../Imagenes/estilosCabina.js";

// Los videos de la iglesia en una sola cuadrícula, en el orden en que se
// guardaron. Cada uno lleva su icono: los de YouTube, además, su nombre; los
// fondos no tienen. Tocar uno lo proyecta; mientras se elige (`marcadas` = claves
// en orden; null si no), los pone o los quita, numerados: en dorado o, para
// eliminarlos, en rojo.
// Cada video: { clave, clase: "youtube" | "fondo", nombre, miniatura }.
export default function GaleriaVideos({ videos, primeros, marcadas, paraEliminar = false, estaAlAire, alProyectar, alMarcar }) {
  const armando = marcadas !== null;
  let fondos = 0;

  const cuadro = (video) => {
    const deYouTube = video.clase === "youtube";
    const nombre = deYouTube ? video.nombre : `video de fondo ${++fondos}`;
    const alAire = !armando && estaAlAire(video);
    const orden = armando ? marcadas.indexOf(video.clave) + 1 : 0;
    const borde = alAire
      ? "border-app-rojo-neon shadow-cabina-vivo"
      : orden
        ? paraEliminar ? "border-app-error" : "border-app-acento"
        : "border-app-cabina-borde hover:border-app-acento";

    return (
      <li key={video.clave} className="min-w-0">
        <button
          type="button"
          onClick={() => (armando ? alMarcar(video) : alProyectar(video))}
          aria-label={armando ? `Elegir: ${nombre}` : `Proyectar ${nombre}`}
          aria-pressed={armando ? orden > 0 : alAire}
          className={`relative block aspect-video w-full cursor-pointer overflow-hidden rounded-xl border-2 bg-app-negro ${borde}`}
        >
          <FotoConCarga src={video.miniatura} />

          {deYouTube ? (
            <span data-youtube className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-app-velo px-2 py-1">
              <span className="truncate text-xs font-bold text-app-texto">{video.nombre}</span>
              <Distintivo tipo="youtube" />
            </span>
          ) : (
            <Distintivo tipo="fondo" className="absolute bottom-1 right-2" />
          )}

          {alAire && (
            <span className="absolute left-2 top-2 rounded-full bg-app-rojo-neon px-2 py-0.5 text-xs font-bold text-app-cabina">En el templo</span>
          )}

          {orden > 0 && (
            <span
              data-orden
              className={`absolute inset-0 m-auto flex h-12 w-12 items-center justify-center rounded-full text-xl font-bold text-app-cabina ${
                paraEliminar ? "bg-app-error" : "bg-app-acento"
              }`}
            >
              {orden}
            </span>
          )}
        </button>
      </li>
    );
  };

  return (
    <div className="flex flex-col gap-3">
      <ul className={REJILLA}>
        {primeros}
        {videos.map(cuadro)}
      </ul>
      {!videos.length && <p className="m-0 text-sm text-app-muted">Aún no tienes videos. Toca «Agregar video» o «Buscar en internet».</p>}
    </div>
  );
}
