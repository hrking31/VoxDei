import { useState } from "react";
import { HexColorPicker } from "react-colorful";
import { CheckIcon } from "@heroicons/react/24/solid";
import { useTema } from "./TemaContext.js";
import { ACENTOS, ACENTO_FABRICA } from "./temaAcento.js";

// Color de acento de la aplicación: lo que hoy se ve dorado. Vale solo en este
// dispositivo y no cambia la pantalla del templo (eso es lo de arriba).
export default function SelectorAcento() {
  const { acento, cambiarAcento } = useTema();
  const [otro, setOtro] = useState(false);
  const esDeLista = ACENTOS.some((a) => a.color === acento);

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-app-muted">
        Cambia el color de los botones y detalles de la aplicación en este dispositivo. No cambia lo que se ve en la
        pantalla del templo.
      </p>
      <div role="group" aria-label="Colores de acento" className="flex flex-wrap gap-2">
        {ACENTOS.map((a) => (
          <button
            key={a.id}
            type="button"
            title={a.nombre}
            aria-label={a.nombre}
            aria-pressed={acento === a.color}
            onClick={() => cambiarAcento(a.color)}
            style={{ backgroundColor: a.color }}
            className="grid h-9 w-9 place-items-center rounded-full border-2 border-app-border text-app-sobre-color transition hover:scale-110 aria-pressed:border-app-texto"
          >
            {acento === a.color && <CheckIcon className="h-5 w-5" aria-hidden="true" />}
          </button>
        ))}
        <button
          type="button"
          aria-expanded={otro}
          onClick={() => setOtro(!otro)}
          className={`h-9 rounded-full border-2 px-3 text-xs font-semibold transition ${
            !esDeLista || otro ? "border-app-texto text-app-texto" : "border-app-border text-app-muted hover:text-app-texto"
          }`}
        >
          Otro color
        </button>
      </div>
      {otro && <HexColorPicker color={acento} onChange={cambiarAcento} />}
      {acento !== ACENTO_FABRICA && (
        <button
          type="button"
          onClick={() => {
            cambiarAcento(ACENTO_FABRICA);
            setOtro(false);
          }}
          className="self-start rounded px-3 py-1.5 text-xs font-bold text-app-acento inset-shadow-sm inset-shadow-app-acento transition hover:bg-app-acento hover:text-app-sobre-color"
        >
          Volver al dorado
        </button>
      )}
    </div>
  );
}
