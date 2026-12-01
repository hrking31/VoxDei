import { useLayoutEffect, useState } from "react";

// Si la caja mide al menos `ancho` × `alto` píxeles; se vuelve a mirar cuando
// cambia de tamaño. La caja no debe crecer con lo que tenga dentro.
export function useCabe(caja, ancho, alto) {
  const [cabe, setCabe] = useState(false);

  useLayoutEffect(() => {
    const el = caja.current;
    if (!el) return undefined;
    const medir = () => setCabe(el.clientWidth >= ancho && el.clientHeight >= alto);
    medir();
    if (typeof ResizeObserver === "undefined") return undefined;
    const observador = new ResizeObserver(medir);
    observador.observe(el);
    return () => observador.disconnect();
  }, [caja, ancho, alto]);

  return cabe;
}
