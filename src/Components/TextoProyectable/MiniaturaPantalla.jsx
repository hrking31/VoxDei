import { memo, useRef } from "react";
import EscenaGuia from "../PantallaGuia/EscenaGuia.jsx";
import { useEscala } from "./useEscala.js";

// Un favorito dibujado como copia de la pantalla del templo. `memo`: escribir
// arriba no vuelve a dibujar las seis.
//
// - Mensaje: la pantalla entera, dibujada al tamaño real de la ventana que
//   proyecta y reducida.
// - Ticker (`deTicker`, 19-12-2026, pedido del usuario): NO la pantalla, solo la
//   barra del ticker, con el color y el texto de los estilos de la iglesia. A la
//   escala de la pantalla el anuncio quedaría de ~5 px e ilegible, así que la
//   barra se dibuja ya del tamaño de la tarjeta, con el anuncio completo (hasta
//   tres renglones, con puntos suspensivos si no cabe).
function MiniaturaPantalla({ texto, deTicker = false, medidas, estilos }) {
  const caja = useRef(null);
  const escala = useEscala(caja, medidas.ancho);

  if (deTicker) {
    return (
      <div
        data-miniatura
        data-escena-ticker
        className="flex min-h-9 w-full items-center overflow-hidden px-3 py-1.5 text-xs leading-snug font-bold sm:text-sm"
        style={{ backgroundColor: estilos.ticker.colorFondo, color: estilos.ticker.colorTexto }}
      >
        <span className="line-clamp-3 wrap-break-words">{texto}</span>
      </div>
    );
  }

  return (
    <div ref={caja} data-miniatura className="relative w-full overflow-hidden" style={{ aspectRatio: `${medidas.ancho} / ${medidas.alto}` }}>
      <div className="absolute top-0 left-0 origin-top-left" style={{ width: medidas.ancho, height: medidas.alto, transform: `scale(${escala})` }}>
        <EscenaGuia centro={{ tipo: "mensaje", contenido: texto, ajustar: true }} titulo="" ticker="" tickerQuieto estilos={estilos} medidas={medidas} />
      </div>
    </div>
  );
}

export default memo(MiniaturaPantalla);
