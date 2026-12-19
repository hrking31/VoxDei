import MarcoLateral from "../Servicio/MarcoLateral.jsx";
import PanelLista from "../Servicio/PanelLista.jsx";
import { mover } from "../Servicio/listas.js";
import { SEGUNDOS_PASE, TECLA_PROYECTAR, tecla } from "./estilosCabina.js";

// La barra izquierda mientras se arma un carrusel: las fotos elegidas en orden,
// cada cuánto cambian, el nombre y «Crear carrusel».
// `carrusel` = { id?, ids[], nombre, segundos }.
export default function PanelCarrusel({ carrusel, imagenes, alCambiar, alGuardar, alCancelar }) {
  const { ids, nombre, segundos } = carrusel;
  // Una imagen borrada mientras se armaba ya no cuenta.
  const elegidas = ids.map((id) => imagenes.find((img) => img.id === id)).filter(Boolean);
  const faltan = elegidas.length < 2;

  const cambiar = (cambios) => alCambiar({ ...carrusel, ...cambios });

  const pie = (
    <>
      <label className="flex flex-col gap-1 text-xs font-bold text-app-muted">
        Nombre del carrusel
        <input
          type="text"
          value={nombre}
          onChange={(e) => cambiar({ nombre: e.target.value })}
          className="min-h-11 w-full rounded-xl border border-app-cabina-borde bg-app-cabina-tecla px-3 text-sm text-app-texto focus:border-app-acento focus:outline-none"
        />
      </label>

      <div role="group" aria-label="Segundos por imagen" className="flex flex-wrap items-center gap-2">
        <span className="w-full text-xs font-bold text-app-muted">Cambiar cada</span>
        {SEGUNDOS_PASE.map((valor) => (
          <button key={valor} type="button" aria-pressed={segundos === valor} onClick={() => cambiar({ segundos: valor })} className={tecla(segundos === valor)}>
            {valor} s
          </button>
        ))}
      </div>

      {faltan && <p className="m-0 text-xs text-app-muted">Elige al menos dos fotos.</p>}
      <button type="button" disabled={faltan} onClick={() => alGuardar(elegidas)} className={TECLA_PROYECTAR}>
        {carrusel.id ? "Guardar cambios" : "Crear carrusel"}
      </button>
      <button type="button" onClick={alCancelar} className={tecla(false)}>
        Cancelar
      </button>
    </>
  );

  return (
    <MarcoLateral titulo={carrusel.id ? "Editar carrusel" : "Crear carrusel"} cuantos={elegidas.length} pie={pie}>
      {!elegidas.length ? (
        <p className="m-0 text-sm text-app-muted">Toca las fotos en el orden en que quieres que salgan.</p>
      ) : (
        <PanelLista
          elementos={elegidas.map((img) => ({ clave: img.id, nombre: img.name || "imagen", etiqueta: "", miniatura: img.url }))}
          alMover={(elemento, paso) => cambiar({ ids: mover(elegidas.map((img) => img.id), elegidas.findIndex((img) => img.id === elemento.clave), paso) })}
          alQuitar={(elemento) => cambiar({ ids: ids.filter((id) => id !== elemento.clave) })}
        />
      )}
    </MarcoLateral>
  );
}
