import { useState } from "react";
import { ChevronDownIcon, ChevronRightIcon, StarIcon, TrashIcon } from "@heroicons/react/24/solid";
import MiniaturaPantalla from "../TextoProyectable/MiniaturaPantalla.jsx";
import { temaValido } from "./temas.js";

// Los favoritos que comparten Ticker y Mensajes, por temas desplegables: solo
// hay uno abierto a la vez y su lista se desplaza por dentro. Cada favorito es
// una copia de la pantalla del templo: tocarla lo lleva a corregir; debajo,
// proyectar, eliminar y cambiarlo de tema. El que está en pantalla va en verde.
//
// `etiqueta` es el nombre en singular ("Mensaje" / "Ticker").
export default function FavoritosTexto({
  etiqueta,
  temas,
  items,
  numProyectado,
  medidas,
  estilos,
  onProyectar,
  onEditar,
  onEliminar,
  onMover,
}) {
  const [abierto, setAbierto] = useState(null);
  const nombre = etiqueta.toLowerCase();

  return (
    <div>
      <div className="flex items-center gap-2 mb-2">
        <h2 className="font-bold text-app-agua flex items-center gap-1 min-w-0">
          <StarIcon className="w-5 h-5 shrink-0" />
          <span className="truncate">Favoritos</span>
        </h2>

        {/* La cuenta, en un chip gris para no competir con el título */}
        <span className="shrink-0 rounded-full bg-app-border/40 px-2 py-0.5 text-xs text-app-muted">
          {items.length}
        </span>
      </div>

      <div className="space-y-1">
        {temas.map((tema) => {
          const suyos = items.filter((item) => temaValido(temas, item.tema) === tema.id);
          const desplegado = abierto === tema.id;
          const alAire = suyos.some((item) => item.num === numProyectado);
          const Flecha = desplegado ? ChevronDownIcon : ChevronRightIcon;

          return (
            <div key={tema.id} className="rounded border border-app-cabina-borde bg-app-cabina-panel">
              <button
                type="button"
                aria-expanded={desplegado}
                onClick={() => setAbierto(desplegado ? null : tema.id)}
                className={`flex w-full cursor-pointer items-center gap-2 px-2 py-2 text-sm font-bold hover:text-app-agua ${
                  alAire ? "text-app-success" : desplegado ? "text-app-agua" : "text-app-muted"
                }`}
              >
                <Flecha className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{tema.nombre}</span>
                <span className="ml-auto text-xs font-normal">{suyos.length}</span>
              </button>

              {desplegado &&
                (suyos.length === 0 ? (
                  <p className="m-0 px-2 pb-2 text-xs text-app-muted">Sin favoritos en este tema.</p>
                ) : (
                  <ul className="scrollbar-custom m-0 flex max-h-lista-favoritos list-none flex-col gap-3 overflow-y-auto p-2">
                    {suyos.map((item) => {
                      const enPantalla = numProyectado === item.num;

                      return (
                        <li key={item.num} className="flex shrink-0 flex-col gap-1">
                          <span className={`truncate text-xs font-bold ${enPantalla ? "text-app-success" : "text-app-acento"}`}>
                            {etiqueta} {item.num}
                            {enPantalla && " · en pantalla"}
                          </span>

                          <div
                            className={`relative overflow-hidden rounded-lg border-2 transition-colors ${
                              enPantalla ? "border-app-success" : "border-app-border hover:border-app-acento"
                            }`}
                          >
                            <MiniaturaPantalla texto={item.text} deTicker={etiqueta === "Ticker"} medidas={medidas} estilos={estilos} />
                            <button
                              type="button"
                              onClick={() => onEditar(item)}
                              title="Editar"
                              aria-label={`Editar ${nombre} ${item.num}`}
                              className="absolute inset-0 cursor-pointer"
                            />
                          </div>

                          <div className="flex gap-1">
                            <button
                              type="button"
                              onClick={() => onProyectar(item)}
                              title="Proyectar"
                              aria-label={`Proyectar ${nombre} ${item.num}`}
                              className={`flex-1 cursor-pointer rounded-lg border py-1 text-xs font-bold ${
                                enPantalla
                                  ? "border-app-success text-app-success"
                                  : "border-app-border text-app-muted hover:border-app-acento hover:text-app-acento"
                              }`}
                            >
                              Proyectar
                            </button>
                            <select
                              value={tema.id}
                              onChange={(e) => onMover(item, e.target.value)}
                              title="Cambiar de tema"
                              aria-label={`Tema de ${nombre} ${item.num}`}
                              className="min-w-0 cursor-pointer rounded-lg border border-app-border bg-app-light px-1 text-xs text-app-muted"
                            >
                              {temas.map((t) => (
                                <option key={t.id} value={t.id}>
                                  {t.nombre}
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              onClick={() => onEliminar(item)}
                              title="Eliminar"
                              aria-label={`Eliminar ${nombre} ${item.num}`}
                              className="cursor-pointer rounded-lg border border-app-border px-2 text-app-muted hover:border-app-error hover:text-app-error"
                            >
                              <TrashIcon className="h-4 w-4" />
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
