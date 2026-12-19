import { useEffect, useState } from "react";
import { SwatchIcon, XMarkIcon } from "@heroicons/react/24/solid";
import ElegirImagen from "./ElegirImagen.jsx";
import { textoDePunto } from "./utilesPredica.js";
import { MAXIMO_FONDOS_PREDICA, agregarFondo, alternarPieza, cambiarOscuroFondo, fondosValidos, ponerPiezas, quitarFondo } from "./utilesFondosPredica.js";
import { OSCURO_MAXIMO } from "../Fondos/limitesFondos.js";

// Cómo se llama cada pantalla en la lista: el punto con su número, el versículo por su cita.
const etiquetaDe = (pieza, numeros) =>
  pieza.tipo === "titulo" ? textoDePunto(numeros[pieza.id], pieza.contenido) : pieza.tipo === "versiculo" ? pieza.contenido?.cita || "Versículo" : String(pieza.contenido || "");

// La marca de agua de una pantalla del bosquejo que lleva fondo (1-12-2026, pedido del usuario): la
// imagen, tenue y desvaneciéndose hacia la izquierda, al fondo del recuadro, para verlo a simple
// vista. Quien la use pone `relative isolate` en el recuadro: así queda detrás del texto.
export function MarcaFondo({ fondo }) {
  return (
    <span
      aria-hidden="true"
      data-marca-fondo={fondo.id}
      title={`Fondo: ${fondo.nombre || "imagen"}`}
      className="pointer-events-none absolute inset-y-0 right-0 -z-10 w-1/3 max-w-48 overflow-hidden rounded-r-xl"
    >
      <img src={fondo.url} alt="" className="h-full w-full object-cover opacity-35" />
      <span className="absolute inset-0 bg-linear-to-r from-app-dark to-transparent" />
    </span>
  );
}

// «Fondos» de Preparar (1-12-2026, pedido del usuario): imágenes que van DETRÁS de las
// pantallas que se marquen al predicar. No las controlan los botones Imagen y Video: se ven con
// su pantalla y se van con ella. Las imágenes que son una pantalla más del bosquejo son otra
// cosa (entran al botón Imagen y las tapa el versículo siguiente).
//
// El botón va en la barra de abajo, junto a Imagen: `variante` "barra" (computador y tableta;
// con `soloIcono`, solo el ícono) o "icono" (celular).
//
// La ventana trabaja sobre un BORRADOR: nada cambia en la prédica hasta pulsar «Aplicar»;
// «Cancelar» (o la X) lo descarta. Una pantalla que ya tiene fondo no sale en la lista de los
// demás: así quedan a la vista solo las que faltan.
export default function FondosPredica({ predica, numeros, onCambiar, showNotif, compacto = false, variante = "barra", soloIcono = false }) {
  const [abierto, setAbierto] = useState(false);
  const [borrador, setBorrador] = useState([]);
  const guardados = fondosValidos(predica.fondos);
  const nombre = guardados.length > 0 ? `Fondos de la prédica (${guardados.length})` : "Fondos de la prédica";
  // Las imágenes del bosquejo no llevan fondo: son la imagen misma.
  const pantallas = predica.piezas.filter((p) => p.tipo !== "imagen");
  const hayCambios = abierto && JSON.stringify(borrador) !== JSON.stringify(guardados);

  const abrir = () => {
    setBorrador(guardados);
    setAbierto(true);
  };
  const descartar = () => setAbierto(false);
  const aplicar = () => {
    onCambiar(() => ({ fondos: borrador }));
    setAbierto(false);
  };
  const cambiar = (transformar) => setBorrador((actual) => transformar(actual));

  // Con cambios sin aplicar, Escape y tocar fuera no cierran: solo «Cancelar» y la X descartan.
  useEffect(() => {
    if (!abierto) return undefined;
    const alPulsar = (e) => e.key === "Escape" && !hayCambios && setAbierto(false);
    window.addEventListener("keydown", alPulsar);
    return () => window.removeEventListener("keydown", alPulsar);
  }, [abierto, hayCambios]);

  return (
    <>
      {variante === "icono" ? (
        // Celular: solo el ícono, como los de al lado (Punto, Mensaje, Imagen…).
        <button
          type="button"
          data-fondos-predica
          aria-label={nombre}
          title={nombre}
          onMouseDown={(e) => e.preventDefault()}
          onClick={abrir}
          className="flex h-9 min-w-0 flex-1 items-center justify-center rounded-xl text-app-texto transition active:bg-app-border/40"
        >
          <SwatchIcon className="h-6 w-6" aria-hidden="true" />
        </button>
      ) : (
        // Computador y tableta: del mismo tamaño que Punto, Mensaje e Imagen; en la tableta, solo el ícono.
        <button
          type="button"
          data-fondos-predica
          aria-label={nombre}
          title={soloIcono ? nombre : "Imágenes de fondo para las pantallas de esta prédica"}
          onMouseDown={(e) => e.preventDefault()}
          onClick={abrir}
          className={`flex h-11 items-center justify-center gap-2 rounded-xl border border-app-border text-sm font-bold text-app-texto transition hover:border-app-agua hover:text-app-agua ${
            soloIcono ? "w-14 shrink-0" : "min-w-0 flex-1"
          }`}
        >
          <SwatchIcon className="h-5 w-5 shrink-0" aria-hidden="true" />
          {!soloIcono && `Fondos${guardados.length > 0 ? ` · ${guardados.length}` : ""}`}
        </button>
      )}

      {abierto && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-app-velo p-3 sm:p-6" onClick={() => !hayCambios && descartar()}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-fondos-predica"
            className="flex h-[90svh] w-full max-w-5xl flex-col gap-4 rounded-2xl border border-app-border bg-app-dark p-5 shadow-xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <h2 id="titulo-fondos-predica" className="m-0 text-xl font-bold text-app-texto">
                Fondos de la prédica
              </h2>
              <button type="button" onClick={descartar} aria-label="Cerrar sin aplicar" className="grid h-10 w-10 place-items-center rounded-xl text-app-muted hover:text-app-texto">
                <XMarkIcon className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <p className="m-0 text-sm text-app-muted">
              Elige una imagen y marca en qué pantallas va detrás. Se ve con su pantalla, sin usar el botón Imagen. Una pantalla lleva un solo fondo: las que ya tienen uno no salen en los demás. Los cambios se guardan al pulsar «Aplicar».
            </p>

            <div className="scrollbar-custom flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto pr-1">
              <div className="grid gap-4 lg:grid-cols-2">
                {borrador.map((fondo) => {
                  const marcadas = pantallas.filter((p) => fondo.piezas.includes(p.id));
                  // Las que ya tiene otro fondo no salen aquí.
                  const disponibles = pantallas.filter((p) => !borrador.some((otro) => otro.id !== fondo.id && otro.piezas.includes(p.id)));
                  return (
                    <section key={fondo.id} aria-label={`Fondo ${fondo.nombre || "sin nombre"}`} data-fondo-predica className="flex flex-col gap-3 rounded-xl border border-app-border p-4">
                      <div className="flex items-center gap-3">
                        <img src={fondo.url} alt="" className="aspect-video h-20 rounded-lg object-cover" />
                        <div className="min-w-0 flex-1">
                          <p className="m-0 truncate text-base font-bold text-app-texto">{fondo.nombre || "Imagen"}</p>
                          <p className="m-0 text-xs text-app-muted">
                            {marcadas.length} {marcadas.length === 1 ? "pantalla marcada" : "pantallas marcadas"} · {disponibles.length - marcadas.length} libres
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => cambiar((f) => quitarFondo(f, fondo.id))}
                          className="cursor-pointer rounded-lg border border-app-border px-3 py-1.5 text-xs font-bold text-app-error hover:border-app-error"
                        >
                          Quitar fondo
                        </button>
                      </div>

                      <label className="flex flex-col gap-1 text-xs font-bold text-app-muted">
                        <span>Oscurecer: {fondo.oscuro}%</span>
                        <input
                          type="range"
                          min={0}
                          max={OSCURO_MAXIMO}
                          step={5}
                          value={fondo.oscuro}
                          onChange={(e) => cambiar((f) => cambiarOscuroFondo(f, fondo.id, Number(e.target.value)))}
                          className="w-full cursor-pointer accent-app-agua"
                        />
                      </label>

                      {disponibles.length > 0 ? (
                        <div className="flex flex-col gap-1">
                          <div className="flex gap-2 text-xs">
                            <button
                              type="button"
                              onClick={() => cambiar((f) => ponerPiezas(f, fondo.id, disponibles.map((p) => p.id), true))}
                              className="cursor-pointer rounded border border-app-border px-2 py-0.5 font-bold text-app-muted hover:text-app-acento"
                            >
                              Todas
                            </button>
                            <button
                              type="button"
                              onClick={() => cambiar((f) => ponerPiezas(f, fondo.id, disponibles.map((p) => p.id), false))}
                              className="cursor-pointer rounded border border-app-border px-2 py-0.5 font-bold text-app-muted hover:text-app-acento"
                            >
                              Ninguna
                            </button>
                          </div>
                          <ul className="scrollbar-custom m-0 flex max-h-72 list-none flex-col gap-0.5 overflow-y-auto p-0">
                            {disponibles.map((pieza) => (
                              <li key={pieza.id}>
                                <label className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-app-texto hover:bg-app-aviso">
                                  <input
                                    type="checkbox"
                                    checked={fondo.piezas.includes(pieza.id)}
                                    onChange={() => cambiar((f) => alternarPieza(f, fondo.id, pieza.id))}
                                    className="h-4 w-4 shrink-0 accent-app-agua"
                                  />
                                  <span className="min-w-0 truncate">{etiquetaDe(pieza, numeros)}</span>
                                </label>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : (
                        pantallas.length > 0 && <p className="m-0 text-xs text-app-muted">Todas las pantallas ya tienen fondo.</p>
                      )}
                    </section>
                  );
                })}
              </div>

              {pantallas.length === 0 && <p className="m-0 text-sm text-app-muted">Agrega puntos, mensajes o versículos al bosquejo para poder marcarles un fondo.</p>}

              {borrador.length < MAXIMO_FONDOS_PREDICA ? (
                <div data-agregar-fondo className="flex flex-col gap-2">
                  <p className="m-0 text-sm font-bold text-app-agua">Agregar un fondo</p>
                  <div className="flex gap-2">
                    <ElegirImagen showNotif={showNotif} compacto={compacto} onElegida={({ url, nombre: nombreImagen }) => cambiar((f) => agregarFondo(f, { url, nombre: nombreImagen }))} />
                  </div>
                </div>
              ) : (
                <p className="m-0 text-xs text-app-muted">Ya tienes {MAXIMO_FONDOS_PREDICA} fondos. Quita uno para agregar otro.</p>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-app-border pt-4">
              <span className="text-xs text-app-muted">{hayCambios ? "Hay cambios sin aplicar" : "Sin cambios"}</span>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={descartar}
                  className="h-11 cursor-pointer rounded-xl border border-app-border px-6 text-sm font-bold text-app-texto hover:border-app-texto"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={aplicar}
                  disabled={!hayCambios}
                  className="h-11 cursor-pointer rounded-xl bg-app-agua px-8 text-sm font-bold text-app-sobre-color transition disabled:cursor-default disabled:opacity-40"
                >
                  Aplicar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
