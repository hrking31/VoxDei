import { useEffect } from "react";
import { createPortal } from "react-dom";
import { useAuth } from "../Context/AuthContext";
import { useImagenesIglesia } from "../Imagenes/imagenesIglesia.js";
import { useFondosVideo } from "../Fondos/useFondosVideo.js";
import { tecla } from "../Imagenes/estilosCabina.js";

const CUADRO = "block aspect-video w-full cursor-pointer overflow-hidden rounded-lg border-2 bg-app-negro hover:border-app-acento";

// La ventana para escoger el fondo de una canción del servicio: los videos de
// fondo y las imágenes que la iglesia ya guardó, o ninguno. Va en un portal
// porque la barra izquierda es un contenedor y encerraría un `fixed`.
export default function ElegirFondo({ nombre, actual, alElegir, alCerrar }) {
  const { userData } = useAuth();
  const videos = useFondosVideo(userData.groupId);
  const imagenes = useImagenesIglesia(userData.groupId);

  useEffect(() => {
    const alPulsar = (evento) => evento.key === "Escape" && alCerrar();
    window.addEventListener("keydown", alPulsar);
    return () => window.removeEventListener("keydown", alPulsar);
  }, [alCerrar]);

  const grupo = (titulo, fondos, vacio) => (
    <section aria-label={titulo} className="flex flex-col gap-2">
      <h3 className="m-0 text-sm font-bold text-app-muted">{titulo}</h3>
      {fondos.length ? (
        <ul className="m-0 grid list-none grid-cols-3 gap-2 p-0 md:grid-cols-4">
          {fondos.map((fondo) => (
            <li key={fondo.url}>
              <button
                type="button"
                onClick={() => alElegir({ clase: fondo.clase, url: fondo.url, miniatura: fondo.miniatura })}
                aria-pressed={actual?.url === fondo.url}
                aria-label={`Poner de fondo: ${fondo.nombre}`}
                className={`${CUADRO} ${actual?.url === fondo.url ? "border-app-acento" : "border-app-cabina-borde"}`}
              >
                <img src={fondo.miniatura} alt="" loading="lazy" className="h-full w-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="m-0 text-sm text-app-muted">{vacio}</p>
      )}
    </section>
  );

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-app-velo p-4" onClick={alCerrar}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Fondo de ${nombre}`}
        onClick={(evento) => evento.stopPropagation()}
        className="flex max-h-full w-full max-w-3xl flex-col gap-4 rounded-2xl border border-app-cabina-borde bg-app-cabina p-4 text-app-texto"
      >
        <h2 className="m-0 truncate text-lg font-bold text-app-acento">Fondo de «{nombre}»</h2>
        <div className="scrollbar-custom flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto">
          {grupo(
            "Videos de fondo",
            videos.map((v) => ({ clase: "video", url: v.url, miniatura: v.miniatura, nombre: v.name })),
            "Aún no tienes videos de fondo. Se guardan en la sección Video."
          )}
          {grupo(
            "Imágenes",
            (imagenes ?? []).map((i) => ({ clase: "imagen", url: i.url, miniatura: i.url, nombre: i.name })),
            imagenes ? "Aún no tienes imágenes. Se guardan en la sección Imágenes." : "Cargando imágenes…"
          )}
        </div>
        <div className="grid shrink-0 grid-cols-2 gap-2">
          <button type="button" onClick={() => alElegir(null)} className={tecla(!actual)}>
            Sin fondo
          </button>
          <button type="button" onClick={alCerrar} className={tecla(false)}>
            Cancelar
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
