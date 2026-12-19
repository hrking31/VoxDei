import { useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import { escalar, fondoDe, sombraDe } from "../Estilos/EstilosProyeccion.js";
import { TAMANOS_PANTALLA, aPx } from "../ControlDisplay/tamanosPantalla.js";
import { FACTOR_LEGIBLE, mayorFactor } from "../ControlDisplay/ajusteTexto.js";
import { useEscala } from "../TextoProyectable/useEscala.js";

const AYUDA = "Escribe aquí lo que verá la congregación";

// Réplica de la pantalla del templo en la que se escribe (30-11-2026): dibujada
// al tamaño real de la ventana que proyecta, con el estilo, el margen, el título
// y el hueco del ticker de verdad, y reducida a la caja. La letra se achica sola
// como en el templo.
//
// `reglaRef.current.cabe(texto, factor)` dice si un texto cabe a ese tamaño (lo
// usa la división automática) y `alMedir` recibe, para el texto actual,
// `factor` (cuánto hay que achicar la letra; 1 = nada) y `llenado` (cuánto de la
// pantalla ocupa; 1 es el límite: la letra más pequeña que aún se lee bien o,
// con el ajuste apagado, la elegida).
//
// Con `frase` (una plantilla por llenar) se muestra eso en vez del cuadro de
// escritura, con la misma letra; `texto` sigue siendo lo que se mide.
export default function PantallaMensaje({ texto, onChange, soloLectura = false, medidas, estilos, titulo = "", conTicker = false, textareaRef, reglaRef, alMedir, frase = null }) {
  const { ancho, alto, tipo } = medidas;
  const tam = TAMANOS_PANTALLA[tipo] || TAMANOS_PANTALLA.proyector;
  const caja = useRef(null);
  const hueco = useRef(null);
  const regla = useRef(null);
  const escala = useEscala(caja, ancho);
  const [factor, setFactor] = useState(1);

  const base = (aPx(tam.text, ancho) * estilos.texto.tamano) / 100;
  const ajusta = estilos.legibilidad.ajusteAutomatico;
  const forma = {
    color: estilos.texto.color,
    fontSize: `${base}px`,
    fontWeight: estilos.texto.negrita ? 700 : 400,
    lineHeight: `${estilos.texto.interlineado}%`,
    textAlign: estilos.texto.alineacion,
    textShadow: sombraDe(estilos),
  };

  // Mide con un bloque invisible del mismo ancho que el texto del templo:
  // cuánto del alto disponible ocupa y si además cabe de ancho.
  const medir = useCallback(
    (contenido, f) => {
      const bloque = regla.current;
      const disponible = hueco.current?.clientHeight || 0;
      if (!bloque || !(disponible > 0)) return { ocupa: 0, deAncho: true };
      bloque.textContent = contenido;
      bloque.style.fontSize = `${base * f}px`;
      const medida = { ocupa: bloque.offsetHeight / disponible, deAncho: bloque.scrollWidth <= bloque.clientWidth + 1 };
      bloque.textContent = "";
      return medida;
    },
    [base]
  );
  const cabe = useCallback(
    (contenido, f) => {
      const { ocupa, deAncho } = medir(contenido, f);
      return ocupa <= 1 && deAncho;
    },
    [medir]
  );
  useImperativeHandle(reglaRef, () => ({ cabe }), [cabe]);

  // La letra puede terminar de cargar después del primer dibujo: se mide otra vez.
  const [letraCargada, setLetraCargada] = useState(false);
  useEffect(() => {
    document.fonts?.ready?.then(() => setLetraCargada(true));
  }, []);

  // Se mide cuando cambia el texto o algo que le quite o le dé espacio.
  useLayoutEffect(() => {
    const necesario = texto ? mayorFactor((f) => cabe(texto, f)) : 1;
    setFactor(necesario);
    alMedir?.({ factor: necesario, llenado: texto ? medir(texto, ajusta ? FACTOR_LEGIBLE : 1).ocupa : 0 });
  }, [texto, cabe, medir, ajusta, medidas, estilos, titulo, conTicker, letraCargada, alMedir]);

  const letra = { ...forma, fontSize: `${base * (ajusta ? factor : 1)}px` };

  return (
    <div
      ref={caja}
      data-pantalla-mensaje
      data-pantalla-oscura
      className="relative w-full overflow-hidden rounded"
      style={{ aspectRatio: `${ancho} / ${alto}` }}
    >
      <div className="absolute top-0 left-0 origin-top-left overflow-hidden" style={{ width: ancho, height: alto, transform: `scale(${escala})`, ...fondoDe(estilos) }}>
        <div className="absolute inset-0 flex flex-col" style={{ padding: `${estilos.legibilidad.margen}%` }}>
          {titulo && (
            <div className="px-6 pb-1">
              <h1
                className="m-0"
                style={{
                  color: estilos.titulo.color,
                  fontSize: escalar(`${aPx(tam.text, ancho)}px`, estilos.titulo.tamano),
                  fontWeight: estilos.titulo.negrita ? 700 : 400,
                  textTransform: estilos.titulo.mayusculas ? "uppercase" : "none",
                  textAlign: estilos.titulo.alineacion,
                  textShadow: forma.textShadow,
                }}
              >
                {titulo}
              </h1>
            </div>
          )}

          <div ref={hueco} className="flex min-h-0 flex-1 items-center justify-center px-8">
            <div className="relative grid w-full">
              <div ref={regla} aria-hidden="true" className="invisible absolute inset-x-0 top-0 whitespace-pre-wrap" style={forma} />
              {frase ? (
                <div data-frase className="col-start-1 row-start-1 whitespace-pre-wrap" style={letra}>
                  {frase}
                </div>
              ) : (
                <>
                  {/* El espejo da el alto; el cuadro de escritura va encima, en la misma celda. */}
                  <div aria-hidden="true" className="invisible col-start-1 row-start-1 whitespace-pre-wrap" style={letra}>
                    {/* El espacio del final cuenta el renglón que abre un salto de línea. */}
                    {`${texto || AYUDA} `}
                  </div>
                  <textarea
                    ref={textareaRef}
                    name="message"
                    aria-label="Mensaje"
                    className="col-start-1 row-start-1 h-full w-full resize-none overflow-hidden border-0 bg-transparent p-0 outline-none placeholder:opacity-35"
                    style={letra}
                    value={texto}
                    onChange={(e) => onChange?.(e.target.value)}
                    readOnly={soloLectura}
                    placeholder={AYUDA}
                    maxLength={2000}
                    rows={1}
                  />
                </>
              )}
            </div>
          </div>

          {conTicker && <div style={{ height: escalar(`${aPx(tam.tickerHeight, ancho)}px`, estilos.ticker.altura) }} />}
        </div>
        {conTicker && (
          <div
            className="absolute inset-x-0 bottom-0 opacity-60"
            style={{ height: escalar(`${aPx(tam.tickerHeight, ancho)}px`, estilos.ticker.altura), backgroundColor: estilos.ticker.colorFondo }}
          />
        )}
      </div>
    </div>
  );
}
