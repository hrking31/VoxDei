import { useState } from "react";
import TickerAnimacion from "../TickerAnimacion/TickerAnimacion.jsx";
import { escalar } from "../Estilos/EstilosProyeccion.js";
import { HUECO } from "../TextoProyectable/plantillas.js";
import TextoAjustado from "../ControlDisplay/TextoAjustado.jsx";

const INDICACION = "Escribe aquí el anuncio";
// Mientras se escribe la letra se achica hasta aquí; con más texto, la franja se
// desplaza hacia abajo.
const LETRA_MINIMA = 0.35;

// Letra y alto de la franja de la sección: grandes, con la misma proporción
// aproximada que en el templo. En el computador (`alta`) crecen además con el
// alto de la ventana.
const TAMANOS_VISTA = { tickerText: "clamp(2.25rem,5vw,4rem)", tickerHeight: "clamp(5rem,10vw,8rem)" };
const TAMANOS_ALTA = { tickerText: "clamp(4rem,9svh,5rem)", tickerHeight: "clamp(8rem,18svh,11rem)" };

// La franja del anuncio, grande y a todo lo ancho, donde además se escribe
// (30-11-2026). Mientras se escribe (o no hay texto) está quieta y muestra todo
// el anuncio, en los renglones que haga falta y con la letra achicada; al tocar
// fuera o pulsar Enter, corre en grande como en el templo: `emPorSegundo` es su
// ritmo de lectura allá.
//
// Con `frase` (la plantilla por llenar) se muestra eso en vez del cuadro libre;
// `texto` sigue siendo lo que corre y lo que se mide.
export default function VistaTicker({ texto, onChange, estilos, ritmo, emPorSegundo, alMedirTexto, campoRef, frase = null, alta = false }) {
  const [escribiendo, setEscribiendo] = useState(false);
  const tamanos = alta ? TAMANOS_ALTA : TAMANOS_VISTA;
  // Con un espacio de plantilla sin llenar se queda quieta, mostrando los espacios.
  const corre = !escribiendo && texto.trim() !== "" && !texto.includes(HUECO);

  return (
    <div
      data-vista-ticker
      data-corriendo={corre || undefined}
      className="relative overflow-hidden rounded"
      onFocus={() => setEscribiendo(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setEscribiendo(false);
      }}
      onKeyDown={(e) => {
        // Enter termina de escribir: en un campo o en el texto de la plantilla.
        if (e.key !== "Enter" || !e.target.matches("input, textarea, [contenteditable]")) return;
        e.preventDefault();
        e.target.blur();
      }}
    >
      {/* La animación sigue montada aunque no se vea: mide el largo del anuncio. */}
      <div aria-hidden="true" className={corre ? undefined : "invisible"}>
        <TickerAnimacion
          message={texto}
          ritmo={ritmo}
          emPorSegundo={emPorSegundo}
          style={tamanos}
          estilos={estilos}
          className="relative w-full"
          reiniciarAlCambiar={false}
          alMedirTexto={alMedirTexto}
        />
      </div>

      <div
        className={`scrollbar-oculta absolute inset-0 flex overflow-y-auto font-bold ${corre ? "opacity-0" : ""}`}
        style={{ backgroundColor: estilos.ticker.colorFondo, color: estilos.ticker.colorTexto }}
      >
        <TextoAjustado
          activo
          minimo={LETRA_MINIMA}
          style={{ fontSize: escalar(tamanos.tickerText, estilos.ticker.tamano) }}
          className="m-auto w-full px-6 leading-snug"
        >
          {frase || (
            <div className="grid">
              {/* El texto invisible le da al cuadro el alto de sus renglones. */}
              <span aria-hidden="true" className="invisible col-start-1 row-start-1 wrap-break-word whitespace-pre-wrap">
                {texto || INDICACION}{" "}
              </span>
              <textarea
                ref={campoRef}
                name="ticker"
                aria-label="Anuncio"
                rows={1}
                value={texto}
                // El anuncio es de un solo renglón: los saltos pegados se vuelven espacios.
                onChange={(e) => onChange(e.target.value.replace(/[\r\n]+/g, " "))}
                placeholder={INDICACION}
                className="col-start-1 row-start-1 h-full w-full min-w-0 resize-none overflow-hidden border-0 bg-transparent p-0 wrap-break-word outline-none placeholder:opacity-50"
              />
            </div>
          )}
        </TextoAjustado>
      </div>

      {/* Corriendo, tocar la franja vuelve a escribir en ella. */}
      {corre && (
        <button
          type="button"
          aria-label="Escribir en la franja"
          // El botón no toma el foco: si lo tomara, la franja se detendría, el
          // botón desaparecería antes del clic y el cursor no quedaría puesto.
          // Con el teclado se llega directo al campo.
          tabIndex={-1}
          onMouseDown={(e) => e.preventDefault()}
          onClick={(e) => e.currentTarget.parentElement.querySelector("input, textarea, [contenteditable]")?.focus()}
          className="absolute inset-0 cursor-text"
        />
      )}
    </div>
  );
}
