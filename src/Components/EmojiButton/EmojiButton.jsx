import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Picker from "@emoji-mart/react";
import data from "@emoji-mart/data";
import { posicionFlotante } from "./posicionFlotante.js";

// Lo que mide el selector mientras todavía no se ha dibujado.
const MEDIDA_SELECTOR = { ancho: 352, alto: 435 };
const MARGEN = 8;

// El selector se abre donde quepa entero junto al botón. Se cierra al elegir, al
// tocar en otro lado o con Escape.
export default function EmojiButton({ onSelect, disabled }) {
  const [showPicker, setShowPicker] = useState(false);
  const [sitio, setSitio] = useState(null);
  const caja = useRef(null);
  const panel = useRef(null);

  useLayoutEffect(() => {
    if (!showPicker) return undefined;
    const colocar = () => {
      if (!caja.current || !panel.current) return;
      const ventana = { ancho: window.innerWidth, alto: window.innerHeight };
      const medida = {
        ancho: panel.current.offsetWidth || MEDIDA_SELECTOR.ancho,
        alto: panel.current.scrollHeight || MEDIDA_SELECTOR.alto,
      };
      setSitio({ ...posicionFlotante(caja.current.getBoundingClientRect(), medida, ventana, MARGEN), maxHeight: ventana.alto - 2 * MARGEN });
    };
    colocar();
    // El selector se dibuja un momento después, y la página puede moverse.
    const observador = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(colocar);
    observador?.observe(panel.current);
    window.addEventListener("resize", colocar);
    window.addEventListener("scroll", colocar, true);
    return () => {
      observador?.disconnect();
      window.removeEventListener("resize", colocar);
      window.removeEventListener("scroll", colocar, true);
    };
  }, [showPicker]);

  useEffect(() => {
    if (!showPicker) return undefined;
    // El selector tiene su propio árbol por dentro: se mira el camino del toque.
    const alTocar = (e) => {
      const camino = e.composedPath();
      if (![caja.current, panel.current].some((nodo) => nodo && camino.includes(nodo))) setShowPicker(false);
    };
    const alTeclear = (e) => {
      if (e.key === "Escape") setShowPicker(false);
    };
    document.addEventListener("pointerdown", alTocar, true);
    document.addEventListener("keydown", alTeclear);
    return () => {
      document.removeEventListener("pointerdown", alTocar, true);
      document.removeEventListener("keydown", alTeclear);
    };
  }, [showPicker]);

  return (
    <div ref={caja} className="relative inline-block">
      {/* Botón */}
      <button
        type="button"
        aria-label="Más emojis"
        aria-expanded={showPicker}
        onClick={() => setShowPicker(!showPicker)}
        className={`text-2xl bg-transparent border-none transition-opacity
          ${
            disabled
              ? "opacity-40 cursor-not-allowed"
              : "hover:opacity-80 cursor-pointer "
          }`}
        disabled={disabled}
      >
        {showPicker ? "😎" : "😀"}
      </button>

      {/* Va en el cuerpo de la página: así nada de la sección lo recorta ni
          cambia respecto a qué se mide «fixed». */}
      {showPicker &&
        createPortal(
          <div ref={panel} data-selector-emojis className="scrollbar-oculta fixed z-9000 w-max overflow-y-auto rounded-xl bg-app-light shadow-lg" style={sitio ?? undefined}>
            <Picker
              data={data}
              onEmojiSelect={(emoji) => {
                onSelect(emoji.native);
                setShowPicker(false);
              }}
              theme="dark"
            />
          </div>,
          document.body
        )}
    </div>
  );
}
