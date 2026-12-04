import { useState } from "react";
import ImagenesHoy from "../Imagenes/ImagenesHoy.jsx";
import SelectorFondo from "../Fondos/SelectorFondo.jsx";
import VideosHoy from "../Fondos/VideosHoy.jsx";
import ControlYouTube from "../Video/ControlYouTube.jsx";
import SelectorColumna from "./SelectorColumna.jsx";
import SinNada from "./SinNada.jsx";

const FONDOS = [
  ["imagenes", "Imágenes"],
  ["videos", "Videos"],
];

// El selector de la columna derecha y lo que muestra: lo propio de la vista
// (`propia` = { clave, nombre, contenido }; versículos o canciones), las imágenes
// o los videos del servicio. Abre en `inicial`, o en lo propio. Lo propio sigue
// montado al mirar otra cosa, para no perder lo elegido, y ahí no va «Oscurecer».
// En «Videos» va además el control del video de YouTube, si hay uno puesto.
export default function PestanasColumna({ propia, inicial }) {
  const [vista, setVista] = useState(inicial ?? propia.clave);

  return (
    <>
      <SelectorColumna vistas={propia ? [[propia.clave, propia.nombre], ...FONDOS] : FONDOS} vista={vista} alElegir={setVista} />
      {propia && (
        <div data-vista-propia className={vista === propia.clave ? "flex min-h-0 flex-1 flex-col gap-4" : "hidden"}>
          {propia.contenido}
        </div>
      )}
      {vista === "videos" && <ControlYouTube />}
      {vista !== propia?.clave && <SelectorFondo noConYouTube={vista === "videos"} />}
      {vista === "videos" && <VideosHoy vacio={<SinNada texto="No hay videos en el servicio." />} />}
      {vista === "imagenes" && <ImagenesHoy vacio={<SinNada texto="No hay imágenes en el servicio." />} />}
    </>
  );
}
