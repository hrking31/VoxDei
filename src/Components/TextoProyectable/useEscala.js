import { useLayoutEffect, useState } from "react";

// Cuánto hay que reducir una réplica dibujada al tamaño real de la pantalla del
// templo (`ancho` px) para que quepa en su caja.
export function useEscala(caja, ancho) {
  const [escala, setEscala] = useState(0.2);

  useLayoutEffect(() => {
    const el = caja.current;
    if (!el) return undefined;
    const ajustar = () => {
      if (el.clientWidth > 0) setEscala(el.clientWidth / ancho);
    };
    ajustar();
    if (typeof ResizeObserver === "undefined") return undefined;
    const observador = new ResizeObserver(ajustar);
    observador.observe(el);
    return () => observador.disconnect();
  }, [caja, ancho]);

  return escala;
}
