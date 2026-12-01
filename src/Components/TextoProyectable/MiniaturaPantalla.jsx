import { memo, useRef } from "react";
import EscenaGuia from "../PantallaGuia/EscenaGuia.jsx";
import { useEscala } from "./useEscala.js";

// Un favorito dibujado como copia de la pantalla del templo: el mensaje en el
// centro o, con `deTicker`, el anuncio quieto en su franja. `memo`: escribir
// arriba no vuelve a dibujar las seis.
function MiniaturaPantalla({ texto, deTicker = false, medidas, estilos }) {
  const caja = useRef(null);
  const escala = useEscala(caja, medidas.ancho);

  return (
    <div ref={caja} data-miniatura className="relative w-full overflow-hidden" style={{ aspectRatio: `${medidas.ancho} / ${medidas.alto}` }}>
      <div className="absolute top-0 left-0 origin-top-left" style={{ width: medidas.ancho, height: medidas.alto, transform: `scale(${escala})` }}>
        <EscenaGuia
          centro={deTicker ? null : { tipo: "mensaje", contenido: texto, ajustar: true }}
          titulo=""
          ticker={deTicker ? texto : ""}
          tickerQuieto
          estilos={estilos}
          medidas={medidas}
        />
      </div>
    </div>
  );
}

export default memo(MiniaturaPantalla);
