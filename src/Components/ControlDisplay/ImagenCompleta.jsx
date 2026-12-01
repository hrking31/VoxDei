import { useCallback, useEffect, useRef, useState } from "react";
import { ajusteDe } from "./ajusteImagen.js";

// La imagen a pantalla completa, sin márgenes (30-11-2026, pedido del usuario:
// quedaba un espacio entre la imagen y el borde de la pantalla).
//
// Cómo se acomoda (1-12-2026, pedido del usuario): si la forma de la imagen lo permite (se
// recortaría 30 % o menos), llena TODA la pantalla (`object-cover`), como el video; si no (una
// foto vertical de celular, por ejemplo), se ve entera, sin recortar, y lo que sobra se rellena
// con la misma imagen desenfocada y oscurecida. Se decide al cargarla y al cambiar el tamaño.
// El título y el ticker se dibujan por encima: quien la use la pone antes.
// La usan la pantalla del templo y sus vistas previas.
export default function ImagenCompleta({ src, alt = "", style }) {
  const caja = useRef(null);
  const foto = useRef(null);
  // Sin medidas todavía (o sin saber), se ve entera.
  const [ajuste, setAjuste] = useState("entera");

  const medir = useCallback(() => {
    const marco = caja.current;
    const imagen = foto.current;
    if (!marco || !imagen) return;
    setAjuste(ajusteDe(imagen.naturalWidth, imagen.naturalHeight, marco.clientWidth, marco.clientHeight));
  }, []);

  useEffect(() => {
    // Una imagen que ya estaba en caché no vuelve a avisar que cargó.
    medir();
    if (typeof ResizeObserver === "undefined" || !caja.current) return undefined;
    const observador = new ResizeObserver(medir);
    observador.observe(caja.current);
    return () => observador.disconnect();
  }, [medir, src]);

  const llena = ajuste === "llena";

  return (
    <div ref={caja} data-imagen-completa data-ajuste={ajuste} className="absolute inset-0 overflow-hidden" style={style}>
      {!llena && (
        <img
          src={src}
          alt=""
          aria-hidden="true"
          data-imagen-relleno
          className="absolute inset-0 h-full w-full scale-110 object-cover blur-2xl brightness-50"
        />
      )}
      <img
        ref={foto}
        src={src}
        alt={alt}
        data-imagen-entera
        onLoad={medir}
        className={`h-full w-full ${llena ? "absolute inset-0 object-cover" : "relative object-contain"}`}
      />
    </div>
  );
}
