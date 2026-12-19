import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/solid";

// «Anterior» y «Siguiente» («Empezar» antes de enviar nada), iguales en Prédica
// y en las canciones. `alto`: las medidas de cada uno según la pantalla.
export default function BotonesAvance({ alAnterior, alSiguiente, sinAnterior, sinSiguiente, empezar = false, alto }) {
  return (
    <div className="flex gap-3">
      <button
        type="button"
        onClick={alAnterior}
        disabled={sinAnterior}
        className={`flex shrink-0 items-center justify-center gap-2 rounded-2xl border border-app-border bg-app-light font-semibold text-app-texto disabled:opacity-40 ${alto.anterior}`}
      >
        <ChevronLeftIcon className="h-5 w-5" aria-hidden="true" />
        Anterior
      </button>
      <button
        type="button"
        onClick={alSiguiente}
        disabled={sinSiguiente}
        className={`flex flex-1 items-center justify-center gap-3 rounded-2xl bg-app-acento font-bold text-app-sobre-color shadow-lg disabled:opacity-40 ${alto.siguiente}`}
      >
        {empezar ? "Empezar" : "Siguiente"}
        <ChevronRightIcon className="h-6 w-6" aria-hidden="true" />
      </button>
    </div>
  );
}
