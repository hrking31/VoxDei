import { TrashIcon } from "@heroicons/react/24/outline";
import { useAppContext } from "../Context/AppContext";
import { useAuth } from "../Context/AuthContext";
import { useTurno } from "../Hooks/useTurno.js";
import { useEspejoTemplo } from "../PantallaGuia/useEspejoTemplo.js";
import { proyectarPieza } from "../Predica/accionesPredica.js";
import { guardarImagenesHoy } from "./guardarImagenesHoy.js";
import Distintivo from "./Distintivo.jsx";
import { origenDeImagen } from "./origenImagen.js";

function Lista({ imagenes }) {
  const { userData } = useAuth();
  const { visibleImagen, setVisibleImagen, showNotif, confirmAction } = useAppContext();
  const { exigirTurno } = useTurno();
  const espejo = useEspejoTemplo(userData.groupId);

  const vaciar = async () => {
    if (!(await confirmAction("¿Quitar las imágenes del servicio? Siguen guardadas."))) return;
    try {
      await guardarImagenesHoy(userData.groupId, []);
    } catch (error) {
      console.error("Error al vaciar las imágenes del servicio:", error);
      showNotif("error", "No se pudo guardar el cambio");
    }
  };

  const proyectar = async ({ url }) => {
    if (!exigirTurno()) return;
    setVisibleImagen(true);
    try {
      await proyectarPieza(userData.groupId, { tipo: "imagen", contenido: { url } }, { comoFondo: true });
    } catch (error) {
      console.error("Error al proyectar la imagen:", error);
      showNotif("error", "Error al proyectar la imagen");
    }
  };

  return (
    <section aria-label="Imágenes del servicio" className="flex min-h-40 flex-1 flex-col gap-2">
      <h2 className="m-0 flex items-center gap-2 text-sm font-bold text-app-acento">
        Imágenes del servicio
        <span className="rounded-full bg-app-border/40 px-2 py-0.5 text-xs font-normal text-app-muted">{imagenes.length}</span>
        <button type="button" onClick={vaciar} aria-label="Vaciar las imágenes del servicio" title="Quitar todas del servicio" className="ml-auto flex h-8 w-8 cursor-pointer items-center justify-center text-app-muted hover:text-app-error">
          <TrashIcon className="h-5 w-5" aria-hidden="true" />
        </button>
      </h2>
      <ul className="scrollbar-custom m-0 grid min-h-0 list-none grid-cols-2 content-start gap-2 overflow-y-auto p-0">
        {imagenes.map((imagen, i) => {
          const alAire = Boolean(visibleImagen) && espejo.imagenes.includes(imagen.url);

          return (
            <li key={imagen.id}>
              <button
                type="button"
                onClick={() => proyectar(imagen)}
                title={imagen.name || `Imagen ${i + 1}`}
                aria-label={`Proyectar ${imagen.name || `imagen ${i + 1}`}`}
                aria-pressed={alAire}
                className={`relative block aspect-video w-full cursor-pointer overflow-hidden rounded border-2 bg-app-negro ${
                  alAire ? "border-app-rojo-neon" : "border-app-border hover:border-app-acento"
                }`}
              >
                <img src={imagen.url} alt="" loading="lazy" className="h-full w-full object-cover" />
                <Distintivo tipo={origenDeImagen(imagen)} chico className="absolute bottom-0.5 right-0.5" />
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

// En la columna derecha del computador: las imágenes elegidas para el servicio,
// a un toque. La que está en el templo va con borde rojo; queda detrás del texto, si
// el texto está encendido. Sin ninguna, no ocupa sitio (o pinta `vacio`).
export default function ImagenesHoy({ vacio = null }) {
  const { imagenesHoy = [] } = useAppContext();
  return imagenesHoy.length ? <Lista imagenes={imagenesHoy} /> : vacio;
}
