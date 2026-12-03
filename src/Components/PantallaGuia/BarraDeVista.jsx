import EnLaGuia from "./EnLaGuia.jsx";
import BotonesTemplo from "./BotonesTemplo.jsx";
import ImagenesHoy from "../Imagenes/ImagenesHoy.jsx";
import SelectorFondo from "../Fondos/SelectorFondo.jsx";
import VideosHoy from "../Fondos/VideosHoy.jsx";

// Lo que una vista pone en la columna derecha, bajo la guía del templo: los
// botones de qué se ve, sus propios controles (`children`), cuánto se oscurece el
// fondo y los videos y las imágenes del servicio. `youTube` = { alProyectar,
// estaAlAire }: la sección Video proyecta los de YouTube con sus propios controles.
export default function BarraDeVista({ children, youTube }) {
  return (
    <EnLaGuia>
      <div data-barra-de-vista className="flex min-h-0 flex-1 flex-col gap-4">
        {/* Con esta marca la guía esconde su lista «Título visible…»: sobra */}
        <div data-botones-visibilidad>
          <BotonesTemplo />
        </div>
        {children}
        <SelectorFondo />
        <VideosHoy youTube={youTube} />
        <ImagenesHoy />
      </div>
    </EnLaGuia>
  );
}
