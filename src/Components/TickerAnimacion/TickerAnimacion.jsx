import { useEffect, useRef } from "react";
import { escalar } from "../Estilos/EstilosProyeccion";
import { velocidadTicker } from "./ritmoTicker.js";

// Lo más que avanza de un cuadro al siguiente: si la ventana estuvo oculta, el
// anuncio sigue desde donde iba en vez de saltar.
const SALTO_MAXIMO_MS = 100;

// La franja con el anuncio corriendo. La usan la pantalla del templo y la vista
// previa de la sección Ticker (que la pega a su caja con `className`, no vuelve
// a empezar con cada letra: `reiniciarAlCambiar={false}`, y corre al ritmo del
// templo: `emPorSegundo`, en vez del que saldría de su propio tamaño).
// `alMedirTexto` recibe el ancho del anuncio y el tamaño de su letra, para
// calcular cuánto dura la vuelta.
export default function TickerAnimacion({
  message,
  ritmo,
  emPorSegundo,
  style,
  estilos,
  className = "fixed bottom-0 left-0 z-40 w-screen",
  reiniciarAlCambiar = true,
  alMedirTexto,
}) {
  const containerRef = useRef(null);
  const textRef = useRef(null);
  const posicion = useRef(null);
  const mensajeAnterior = useRef(message);
  const alMedirRef = useRef(alMedirTexto);
  alMedirRef.current = alMedirTexto;

  useEffect(() => {
    const container = containerRef.current;
    const text = textRef.current;
    if (!container || !text) return undefined;

    const cambio = mensajeAnterior.current !== message;
    mensajeAnterior.current = message;
    // Empieza desde la derecha.
    if (posicion.current === null || (cambio && reiniciarAlCambiar)) posicion.current = container.offsetWidth;
    const pintar = () => {
      text.style.transform = `translateX(${posicion.current}px)`;
    };
    pintar();
    const letraDe = () => parseFloat(getComputedStyle(text).fontSize) || 16;
    alMedirRef.current?.(text.offsetWidth, letraDe());

    let cuadro;
    let antes = null;
    const animar = (ahora) => {
      const letra = letraDe();
      const velocidad = emPorSegundo ? emPorSegundo * letra : velocidadTicker({ letra, ancho: container.offsetWidth, ritmo });
      if (antes !== null) posicion.current -= (velocidad * Math.min(ahora - antes, SALTO_MAXIMO_MS)) / 1000;
      antes = ahora;
      // Cuando el texto salga completamente, vuelve a empezar
      if (posicion.current < -text.offsetWidth) posicion.current = container.offsetWidth;
      pintar();
      cuadro = requestAnimationFrame(animar);
    };
    cuadro = requestAnimationFrame(animar);

    // Sin esto, cada cambio dejaba otra animación corriendo.
    return () => cancelAnimationFrame(cuadro);
  }, [message, ritmo, emPorSegundo, reiniciarAlCambiar, style.tickerText, estilos.ticker.tamano]);

  return (
    <div
      ref={containerRef}
      data-ticker
      className={`flex items-center overflow-hidden ${className}`}
      style={{
        backgroundColor: estilos.ticker.colorFondo,
        height: escalar(style.tickerHeight, estilos.ticker.altura),
      }}
    >
      {/* Texto en movimiento */}
      <div
        ref={textRef}
        className="absolute left-0 font-bold whitespace-nowrap"
        style={{
          color: estilos.ticker.colorTexto,
          fontSize: escalar(style.tickerText, estilos.ticker.tamano),
        }}
      >
        {message}
      </div>
    </div>
  );
}
