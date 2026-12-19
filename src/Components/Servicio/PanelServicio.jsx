import { useState } from "react";
import { TECLA_PROYECTAR, tecla } from "../Imagenes/estilosCabina.js";
import MarcoLateral from "./MarcoLateral.jsx";
import PanelLista from "./PanelLista.jsx";
import { nombreDeRespaldo } from "./nombreServicio.js";

const CAMPO = "min-h-11 w-full rounded-xl border border-app-cabina-borde bg-app-cabina-tecla px-3 text-sm text-app-texto focus:border-app-acento focus:outline-none";

// «Preparar servicio»: lo elegido y, al pie, crear el servicio. El nombre
// propuesto es el próximo servicio del cronograma; se puede elegir otro o
// escribirlo. `editando` = { id, nombre } cuando se corrige uno ya guardado.
// Montarlo con `key={editando?.id}` para que el nombre empiece de nuevo.
export default function PanelServicio({ elementos, alMover, alQuitar, alFondo, editando, alGuardar, alCancelar, ayuda }) {
  const [ahora] = useState(() => Date.now());
  const [nombre, setNombre] = useState(editando?.nombre ?? "");
  const nombreFinal = nombre.trim() || nombreDeRespaldo(ahora);
  const hay = elementos.length > 0;

  const pie = (
    <>
      <label className="flex flex-col gap-1 text-xs font-bold text-app-muted">
        Servicio
        <input
          type="text"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          placeholder={nombreDeRespaldo(ahora)}
          className={CAMPO}
        />
      </label>
      <button type="button" disabled={!hay} onClick={() => alGuardar(nombreFinal)} className={TECLA_PROYECTAR}>
        {editando ? "Guardar cambios" : "Crear servicio"}
      </button>
      <button type="button" onClick={alCancelar} className={tecla(false)}>
        Cancelar
      </button>
    </>
  );

  return (
    <MarcoLateral titulo={editando ? "Editar servicio" : "Preparar servicio"} cuantos={elementos.length} pie={pie}>
      {hay ? (
        <PanelLista elementos={elementos} alMover={alMover} alQuitar={alQuitar} alFondo={alFondo} />
      ) : (
        <p className="m-0 text-sm text-app-muted">{ayuda}</p>
      )}
    </MarcoLateral>
  );
}
