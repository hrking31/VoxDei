import { useAppContext } from "../Context/AppContext";
import { useAuth } from "../Context/AuthContext";
import { useTurno } from "../Hooks/useTurno.js";
import { apagarImagen } from "../Predica/accionesPredica.js";
import { useFondoTemplo } from "./useFondoTemplo.js";
import { useFondosVideo } from "./useFondosVideo.js";
import { ponerVideo, quitarVideo } from "./accionesFondo.js";
import { videoAlAire } from "./utilesFondo.js";

// En la columna derecha: los videos elegidos para el servicio, a un toque. El
// elegido queda al fondo, en bucle y sin sonido, detrás del texto si el texto
// está encendido; volver a tocarlo lo quita. El que está al aire va en verde.
// Sin ninguno, no ocupa sitio. (Se eligen en Video → Videos de fondo.)
//
// Imagen y Video se excluyen: al elegir un video se apaga la imagen (y al
// revés: ver accionesPredica.encenderImagen).
export default function VideosHoy() {
  const { userData } = useAuth();
  const { showNotif, setVisibleImagen } = useAppContext();
  const { exigirTurno } = useTurno();
  const fondo = useFondoTemplo(userData.groupId);
  const videos = useFondosVideo(userData.groupId).filter((video) => video.hoy);

  if (!videos.length) return null;

  const alAire = (video) => videoAlAire(fondo)?.url === video.url;

  const tocar = async (video) => {
    if (!exigirTurno()) return;
    try {
      if (alAire(video)) {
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

  return (
    <section aria-label="Videos de hoy" className="flex shrink-0 flex-col gap-2">
      <h2 className="m-0 flex items-center gap-2 text-sm font-bold text-app-agua">
        Videos de hoy
        <span className="rounded-full bg-app-border/40 px-2 py-0.5 text-xs font-normal text-app-muted">{videos.length}</span>
      </h2>
      <ul className="m-0 grid list-none grid-cols-2 gap-2 p-0">
        {videos.map((video, i) => (
          <li key={video.id}>
            <button
              type="button"
              onClick={() => tocar(video)}
              aria-label={`Proyectar video ${i + 1}`}
              aria-pressed={alAire(video)}
              className={`relative block aspect-video w-full cursor-pointer overflow-hidden rounded border-2 bg-app-negro ${
                alAire(video) ? "border-app-success" : "border-app-border hover:border-app-main"
              }`}
            >
              <img src={video.miniatura} alt="" loading="lazy" className="h-full w-full object-cover" />
              <span className="absolute bottom-0.5 left-0.5 rounded bg-app-negro/70 px-1 text-diminuto font-bold text-app-texto">Video</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
