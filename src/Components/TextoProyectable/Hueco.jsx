import { useLayoutEffect, useRef } from "react";

// Las dos piezas de una plantilla que se corrige sobre la misma pantalla o
// franja (Mensajes y Ticker). Toman la letra de donde las pongan.

// Un espacio por llenar, con línea punteada. `linea` es su grosor: más gruesa en
// la pantalla de Mensajes, que se dibuja reducida.
export function Hueco({ nombre, valor, onChange, linea = "border-b-2" }) {
  return (
    // El texto invisible le da al campo el ancho exacto de lo escrito.
    <span className="inline-grid max-w-full">
      <span aria-hidden="true" className="invisible col-start-1 row-start-1 overflow-hidden px-4 whitespace-pre">
        {valor || nombre}
      </span>
      <input
        aria-label={nombre}
        placeholder={nombre}
        value={valor}
        size={1}
        maxLength={200}
        onChange={(e) => onChange(e.target.value)}
        className={`col-start-1 row-start-1 w-full min-w-0 border-0 border-dashed border-app-acento bg-transparent px-4 text-center text-app-haz outline-none placeholder:opacity-50 focus:border-solid focus:bg-app-acento/10 ${linea}`}
      />
    </span>
  );
}

// El resto de la frase: se corrige ahí mismo, tocando cualquier palabra.
export function TextoEditable({ etiqueta, texto, onChange }) {
  const campo = useRef(null);

  // El contenido lo maneja el navegador mientras se escribe: solo se pone cuando
  // cambia desde fuera (otra plantilla, un emoji), para no mover el cursor.
  useLayoutEffect(() => {
    if (campo.current.textContent !== texto) campo.current.textContent = texto;
  }, [texto]);

  return (
    <span
      ref={campo}
      role="textbox"
      aria-label={etiqueta}
      contentEditable="plaintext-only"
      suppressContentEditableWarning
      onInput={(e) => onChange(e.currentTarget.textContent)}
      className="min-w-1 cursor-text rounded outline-none focus:bg-app-acento/10"
    />
  );
}
