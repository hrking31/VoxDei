import { useAppContext } from "../Context/AppContext";
import { useAuth } from "../Context/AuthContext";
import { useTurno } from "../Hooks/useTurno.js";
import { apagarImagen } from "../Predica/accionesPredica.js";
import { ocultarVideo, ponerFondo, ponerYouTube } from "./accionesFondo.js";
import { useVideoTemplo } from "./useVideoTemplo.js";
import { esElVideo } from "./utilesFondo.js";

// Lo que comparten la sección Video y los «Videos del servicio»: cuál está en el
// templo y qué pasa al tocar uno. Todo se lee de la pantalla, así que la marca
// sobrevive a cambiar de sección, recargar o proyectar desde otro equipo.
// Imagen y Video se excluyen: al mostrar un video se apaga la imagen.
export function useVideoEnPantalla() {
  const { userData } = useAuth();
  const { visibleVideo, setVisibleVideo, setVisibleImagen, showNotif } = useAppContext();
  const { exigirTurno } = useTurno();
  const video = useVideoTemplo(userData.groupId);

  const estaAlAire = (elemento) => Boolean(visibleVideo) && esElVideo(video, elemento);

  const apagarLaImagen = () => {
    setVisibleImagen(false);
    return apagarImagen(userData.groupId);
  };

  // Tocar un video lo proyecta; tocar el que está en el templo lo esconde.
  // `elemento` = { clase, videoId, titulo } o { clase: "fondo", url, miniatura }.
  const tocar = async (elemento) => {
    if (!exigirTurno()) return;
    try {
      if (estaAlAire(elemento)) {
        setVisibleVideo(false);
        await ocultarVideo(userData.groupId);
        return;
      }
      setVisibleVideo(true);
      const poner = elemento.clase === "fondo" ? ponerFondo : ponerYouTube;
      await Promise.all([apagarLaImagen(), poner(userData.groupId, elemento)]);
      if (elemento.clase !== "fondo") showNotif("success", elemento.titulo);
    } catch (error) {
      console.error("Error al proyectar el video:", error);
      showNotif("error", "Error al proyectar el video");
    }
  };

  return { video, estaAlAire, tocar };
}
