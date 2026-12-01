import { useLayoutEffect, useRef } from "react";
import { mayorFactor } from "./ajusteTexto.js";

// El bloque de un mensaje que, con `activo`, achica su letra hasta caber en el
// espacio que le da su contenedor (que necesita alto propio: `min-h-0`). Lo
// usan la pantalla del templo y la escena que la imita, para que se vean igual;
// también la franja del Ticker mientras se escribe, que no baja de `minimo`.
export default function TextoAjustado({ activo, minimo, style, refBloque, children, ...resto }) {
  const propio = useRef(null);

  useLayoutEffect(() => {
    const bloque = propio.current;
    if (!bloque) return undefined;
    let vigente = true;
    const elegido = style.fontSize ?? "";

    const ajustar = () => {
      if (!vigente) return;
      bloque.style.fontSize = elegido;
      if (!activo) return;
      const alto = bloque.parentElement?.clientHeight || 0;
      const base = parseFloat(getComputedStyle(bloque).fontSize);
      if (!(alto > 0) || !(base > 0)) return;
      const factor = mayorFactor((f) => {
        bloque.style.fontSize = `${base * f}px`;
        return bloque.offsetHeight <= alto && bloque.scrollWidth <= bloque.clientWidth + 1;
      }, minimo);
      bloque.style.fontSize = factor === 1 ? elegido : `${base * factor}px`;
    };

    ajustar();
    // La letra puede cargar después, y el espacio cambia al encender el título o
    // el ticker, o al cambiar el tamaño de la ventana.
    document.fonts?.ready?.then(ajustar);
    const observador = activo && typeof ResizeObserver !== "undefined" && bloque.parentElement ? new ResizeObserver(ajustar) : null;
    observador?.observe(bloque.parentElement);
    return () => {
      vigente = false;
      observador?.disconnect();
    };
  });

  return (
    <div
      {...resto}
      style={style}
      ref={(nodo) => {
        propio.current = nodo;
        if (refBloque) refBloque.current = nodo;
      }}
    >
      {children}
    </div>
  );
}
