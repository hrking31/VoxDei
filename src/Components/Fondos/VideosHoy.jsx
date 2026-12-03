import { useEffect, useState } from "react";
import { onValue, ref, set } from "firebase/database";
import { XCircleIcon } from "@heroicons/react/24/outline";
import { database } from "../Firebase/Firebase";
import { useAppContext } from "../Context/AppContext";
import { useAuth } from "../Context/AuthContext";
import { useTurno } from "../Hooks/useTurno.js";
import { apagarImagen } from "../Predica/accionesPredica.js";
import { guardarVideosDelServicio, useVideosDelServicio } from "../Servicio/listas.js";
import { miniaturaDe } from "../Video/YouTube";
import { useFondoTemplo } from "./useFondoTemplo.js";
import { useFondosVideo } from "./useFondosVideo.js";
import { marcarParaHoy, ponerVideo, quitarVideo } from "./accionesFondo.js";
import { videoAlAire } from "./utilesFondo.js";

// En la columna derecha: los videos del servicio, a un toque; tocar otra vez el
// que está en pantalla (borde rojo) lo quita. Sin ninguno, no ocupa sitio. Un
// video de fondo queda en bucle y sin sonido detrás del texto; uno de YouTube se
// reproduce. (Llegan al tocar un servicio guardado en la sección Video.)
//
// `youTube` = { alProyectar, estaAlAire }: lo pasa la sección Video, que además
// maneja la pausa y la posición.
//
// Imagen y Video se excluyen: al elegir un video de fondo se apaga la imagen (y
// al revés: ver accionesPredica.encenderImagen).
export default function VideosHoy({ youTube }) {
  const { userData } = useAuth();
  const { showNotif, confirmAction, setVisibleImagen, visibleVideo, setVisibleVideo } = useAppContext();
  const { exigirTurno } = useTurno();
  const fondo = useFondoTemplo(userData.groupId);
  const fondos = useFondosVideo(userData.groupId).filter((video) => video.hoy);
  const deYouTube = useVideosDelServicio(userData.groupId);
  // El video de YouTube que tiene la pantalla
  const [puesto, setPuesto] = useState(null);

  useEffect(() => {
    if (!userData.groupId) return undefined;
    return onValue(
      ref(database, `displayVideo/${userData.groupId}`),
      (foto) => setPuesto(foto.val()?.videoId ?? null),
      (error) => console.error("Error al leer el video de la pantalla:", error)
    );
  }, [userData.groupId]);

  const cuantos = deYouTube.length + fondos.length;
  if (!cuantos) return null;

  const fondoAlAire = (video) => videoAlAire(fondo)?.url === video.url;
  const youTubeAlAire = (video) => (youTube ? youTube.estaAlAire(video) : Boolean(visibleVideo) && puesto === video.videoId);

  const mostrarYouTube = async (visible) => {
    setVisibleVideo(visible);
    await set(ref(database, `displayVisibleVideo/${userData.groupId}`), { visibleVideo: visible, timestamp: Date.now() });
  };

  const tocarYouTube = async (video) => {
    if (youTube) return youTube.alProyectar(video);
    if (!exigirTurno()) return;
    try {
      if (youTubeAlAire(video)) return await mostrarYouTube(false);
      await set(ref(database, `displayVideo/${userData.groupId}`), {
        fuente: "youtube",
        marcaTiempo: Date.now(),
        videoId: video.videoId,
        titulo: video.titulo,
        estado: "reproduciendo",
        posicion: 0,
      });
      await mostrarYouTube(true);
    } catch (error) {
      console.error("Error al proyectar el video:", error);
      showNotif("error", "Error al proyectar el video");
    }
  };

  const tocarFondo = async (video) => {
    if (!exigirTurno()) return;
    try {
      if (fondoAlAire(video)) {
        await quitarVideo(userData.groupId, fondo.oscuro);
        return;
      }
      setVisibleImagen(false);
      await apagarImagen(userData.groupId);
      await ponerVideo(userData.groupId, { url: video.url, miniatura: video.miniatura, oscuro: fondo.oscuro });
    } catch (error) {
      console.error("Error al proyectar el video:", error);
      showNotif("error", "Error al proyectar el video");
    }
  };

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

  const miniatura = ({ clave, etiqueta, alAire, alTocar, imagen, rotulo, titulo }) => (
    <li key={clave}>
      <button
        type="button"
        onClick={alTocar}
        aria-label={etiqueta}
        aria-pressed={alAire}
        title={titulo}
        className={`relative block aspect-video w-full cursor-pointer overflow-hidden rounded border-2 bg-app-negro ${
          alAire ? "border-app-rojo-neon" : "border-app-border hover:border-app-main"
        }`}
      >
        <img src={imagen} alt="" loading="lazy" className="h-full w-full object-cover" />
        <span className="absolute bottom-0.5 left-0.5 rounded bg-app-negro/70 px-1 text-diminuto font-bold text-app-texto">{rotulo}</span>
      </button>
    </li>
  );

  return (
    <section aria-label="Videos del servicio" className="flex shrink-0 flex-col gap-2">
      <h2 className="m-0 flex items-center gap-2 text-sm font-bold text-app-main">
        Videos del servicio
        <span className="rounded-full bg-app-border/40 px-2 py-0.5 text-xs font-normal text-app-muted">{cuantos}</span>
        <button type="button" onClick={vaciar} aria-label="Vaciar los videos del servicio" title="Quitar todos del servicio" className="ml-auto flex h-8 w-8 cursor-pointer items-center justify-center text-app-muted hover:text-app-main">
          <XCircleIcon className="h-5 w-5" aria-hidden="true" />
        </button>
      </h2>
      <ul className="m-0 grid list-none grid-cols-2 gap-2 p-0">
        {deYouTube.map((video) =>
          miniatura({
            clave: `yt-${video.id}`,
            etiqueta: `Proyectar video: ${video.titulo}`,
            alAire: youTubeAlAire(video),
            alTocar: () => tocarYouTube(video),
            imagen: miniaturaDe(video.videoId),
            rotulo: "YouTube",
            titulo: video.titulo,
          })
        )}
        {fondos.map((video, i) =>
          miniatura({
            clave: `fondo-${video.id}`,
            etiqueta: `Proyectar video ${i + 1}`,
            alAire: fondoAlAire(video),
            alTocar: () => tocarFondo(video),
            imagen: video.miniatura,
            rotulo: "Fondo",
          })
        )}
      </ul>
    </section>
  );
}
