import EnLaGuia from "./EnLaGuia.jsx";
import BotonesTemplo from "./BotonesTemplo.jsx";
import PestanasColumna from "./PestanasColumna.jsx";
import ImagenesHoy from "../Imagenes/ImagenesHoy.jsx";
import SelectorFondo from "../Fondos/SelectorFondo.jsx";
import VideosHoy from "../Fondos/VideosHoy.jsx";

// Lo que una vista pone en la columna derecha, bajo la guía del templo: los
// botones de qué se ve. Con `pestanas`
// (lo que recibe `PestanasColumna`) debajo va una cosa a la vez; sin ellas
// (Ticker), cuánto se oscurece el fondo y los videos y las imágenes del servicio
// seguidos. `alPie` queda fijo abajo de la columna.
export default function BarraDeVista({ pestanas, alPie }) {
  return (
    <EnLaGuia>
      <div data-barra-de-vista className="flex min-h-0 flex-1 flex-col gap-4">
        {/* Con esta marca la guía esconde su lista «Título visible…»: sobra */}
        <div data-botones-visibilidad>
          <BotonesTemplo />
        </div>
        {pestanas ? (
          <div className="scrollbar-custom flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto">
            <PestanasColumna {...pestanas} />
          </div>
        ) : (
          <>
            <SelectorFondo />
            <VideosHoy />
            <ImagenesHoy />
          </>
        )}
        {alPie && <div className="mt-auto shrink-0 border-t border-app-border pt-3">{alPie}</div>}
      </div>
    </EnLaGuia>
  );
}
