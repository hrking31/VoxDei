import { useState } from "react";
import { ChevronDownIcon, ChevronUpIcon } from "@heroicons/react/24/solid";

// En el celular y la tableta, donde no cabe la barra izquierda: lo del servicio (o
// lo que se está armando) va en una bandeja fija abajo que se abre y se cierra.
// Imágenes y Video.
export default function BandejaHoy({ titulo, children }) {
  const [visible, setVisible] = useState(false);
  const Flecha = visible ? ChevronDownIcon : ChevronUpIcon;

  return (
    <div className="sticky bottom-0 z-10 flex flex-col border-t border-app-acento bg-app-cabina-lado">
      <button
        type="button"
        onClick={() => setVisible(!visible)}
        aria-expanded={visible}
        className="flex min-h-12 cursor-pointer items-center justify-between gap-2 px-4 text-sm font-bold text-app-acento"
      >
        {titulo}
        <Flecha className="h-5 w-5" aria-hidden="true" />
      </button>
      {visible && <div className="scrollbar-custom flex max-h-lista-favoritos flex-col overflow-y-auto p-3">{children}</div>}
    </div>
  );
}
