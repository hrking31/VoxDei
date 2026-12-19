import { useEffect } from "react";
import BotonesAvance from "../Avance/BotonesAvance.jsx";
import AyudaAvance from "../Avance/AyudaAvance.jsx";
import { sentidoDeTecla } from "../Avance/teclasAvance.js";

// Las láminas de la canción abierta: tocar una la envía al templo, y el teclado o
// un control de presentaciones avanzan y retroceden. Solo mandan mientras las
// láminas están a la vista: si el centro muestra otra cosa, no se proyecta sin
// querer. En el computador (`conBotones`) llena el alto que le dan: las láminas
// se desplazan y abajo quedan fijos «Anterior» y «Siguiente».
export default function LaminasCancion({ cancion, indiceActual, alProyectar, conBotones = false }) {
  const siguiente = () => alProyectar(indiceActual === null ? 0 : indiceActual + 1);
  const anterior = () => indiceActual !== null && alProyectar(indiceActual - 1);

  useEffect(() => {
    const manejarTecla = (evento) => {
      const etiqueta = evento.target.tagName;
      if (etiqueta === "TEXTAREA" || etiqueta === "INPUT") return;

      const sentido = sentidoDeTecla(evento);
      if (!sentido) return;
      evento.preventDefault();
      if (sentido > 0) siguiente();
      else anterior();
    };

    window.addEventListener("keydown", manejarTecla);
    return () => window.removeEventListener("keydown", manejarTecla);
  });

  const rejilla = (
    <div className="mx-auto w-full max-w-6xl grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 md:gap-3 justify-items-center">
      {cancion.diapositivas.map((bloque, indice) => (
        <button
          key={indice}
          onClick={() => alProyectar(indice)}
          className={`w-full text-center p-3 md:p-5 rounded-lg border-2 transition-colors whitespace-pre-wrap ${
            indiceActual === indice ? "border-app-success bg-app-success/10" : "border-app-border hover:border-app-acento"
          }`}
        >
          <span className="block text-xs font-bold text-app-acento mb-1">
            Lámina {indice + 1}
            {indiceActual === indice && " · en pantalla"}
          </span>
          <span className="text-sm md:text-base lg:text-lg text-app-muted leading-relaxed">{bloque}</span>
        </button>
      ))}
    </div>
  );

  if (!conBotones) return <div className="p-2 sm:p-4">{rejilla}</div>;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 p-4">
      <div data-laminas className="scrollbar-custom min-h-0 flex-1 overflow-y-auto">
        {rejilla}
      </div>
      <div className="mx-auto flex w-full max-w-6xl shrink-0 flex-col gap-3">
        <BotonesAvance
          alAnterior={anterior}
          alSiguiente={siguiente}
          sinAnterior={indiceActual === null || indiceActual === 0}
          sinSiguiente={indiceActual === cancion.diapositivas.length - 1}
          empezar={indiceActual === null}
          alto={{ anterior: "h-18 w-44 text-base", siguiente: "h-18 text-xl" }}
        />
        <AyudaAvance />
      </div>
    </div>
  );
}
