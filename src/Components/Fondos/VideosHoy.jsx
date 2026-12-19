import { TrashIcon } from "@heroicons/react/24/outline";
import { useAppContext } from "../Context/AppContext";
import { useAuth } from "../Context/AuthContext";
import { guardarVideosDelServicio, useOrdenDeVideos, useVideosDelServicio } from "../Servicio/listas.js";
import { claveDe, enOrdenDelServicio } from "../Servicio/elementosVideo.js";
import Distintivo from "../Imagenes/Distintivo.jsx";
import { miniaturaDe } from "../Video/YouTube";
import { useFondosVideo } from "./useFondosVideo.js";
import { useVideoEnPantalla } from "./useVideoEnPantalla.js";
import { marcarParaHoy } from "./accionesFondo.js";

// En la columna derecha: los videos del servicio, a un toque, en el orden en que
// se armó. Cada uno con su icono (los de YouTube, además, con su nombre). Tocar
// otra vez el que está en el templo (borde rojo) lo esconde. Sin ninguno, no ocupa
// sitio (o pinta `vacio`). (Llegan al tocar un servicio guardado en la sección Video.)
export default function VideosHoy({ vacio = null }) {
  const { userData } = useAuth();
  const { showNotif, confirmAction } = useAppContext();
  const { estaAlAire, tocar } = useVideoEnPantalla();
  const fondos = useFondosVideo(userData.groupId).filter((video) => video.hoy);
  const deYouTube = useVideosDelServicio(userData.groupId);
  const orden = useOrdenDeVideos(userData.groupId);

  const cuantos = deYouTube.length + fondos.length;
  if (!cuantos) return vacio;

  const vaciar = async () => {
    if (!(await confirmAction("¿Quitar los videos del servicio? Siguen guardados."))) return;
    try {
      await guardarVideosDelServicio(userData.groupId, []);
      await Promise.all(fondos.map((video) => marcarParaHoy(userData.groupId, video.id, false)));
    } catch (error) {
      console.error("Error al vaciar los videos del servicio:", error);
      showNotif("error", "No se pudo guardar el cambio");
    }
  };

  const videos = enOrdenDelServicio(
    [
      ...deYouTube.map((video) => ({ ...video, clase: "youtube" })),
      ...fondos.map((video, i) => ({ ...video, clase: "fondo", numero: i + 1 })),
    ],
    orden
  );

  const miniatura = (video) => {
    const deAfuera = video.clase === "youtube";
    const elemento = deAfuera
      ? { clase: "youtube", videoId: video.videoId, titulo: video.titulo }
      : { clase: "fondo", url: video.url, miniatura: video.miniatura };
    const alAire = estaAlAire(elemento);

    return (
      <li key={claveDe(video)}>
        <button
          type="button"
          onClick={() => tocar(elemento)}
          aria-label={deAfuera ? `Proyectar video: ${video.titulo}` : `Proyectar video ${video.numero}`}
          aria-pressed={alAire}
          title={deAfuera ? video.titulo : undefined}
          className={`relative block aspect-video w-full cursor-pointer overflow-hidden rounded border-2 bg-app-negro ${
            alAire ? "border-app-rojo-neon" : "border-app-border hover:border-app-acento"
          }`}
        >
          <img src={deAfuera ? miniaturaDe(video.videoId) : video.miniatura} alt="" loading="lazy" className="h-full w-full object-cover" />
          {deAfuera ? (
            <span className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 bg-app-velo px-1 py-0.5">
              <span className="truncate text-diminuto font-bold text-app-texto">{video.titulo}</span>
              <Distintivo tipo="youtube" chico />
            </span>
          ) : (
            <Distintivo tipo="fondo" chico className="absolute bottom-0.5 right-0.5" />
          )}
        </button>
      </li>
    );
  };

  return (
    <section aria-label="Videos del servicio" className="flex shrink-0 flex-col gap-2">
      <h2 className="m-0 flex items-center gap-2 text-sm font-bold text-app-acento">
        Videos del servicio
        <span className="rounded-full bg-app-border/40 px-2 py-0.5 text-xs font-normal text-app-muted">{cuantos}</span>
        <button type="button" onClick={vaciar} aria-label="Vaciar los videos del servicio" title="Quitar todos del servicio" className="ml-auto flex h-8 w-8 cursor-pointer items-center justify-center text-app-muted hover:text-app-error">
          <TrashIcon className="h-5 w-5" aria-hidden="true" />
        </button>
      </h2>
      <ul className="m-0 grid list-none grid-cols-2 gap-2 p-0">{videos.map(miniatura)}</ul>
    </section>
  );
}
