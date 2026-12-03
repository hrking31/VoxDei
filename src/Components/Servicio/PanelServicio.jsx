import { useState } from "react";
import { useAppContext } from "../Context/AppContext";
import { TECLA_PROYECTAR, tecla } from "../Imagenes/estilosCabina.js";
import MarcoLateral from "./MarcoLateral.jsx";
import PanelLista from "./PanelLista.jsx";
import { nombreDeRespaldo, proximosServicios } from "./proximosServicios.js";

const OTRO = "__otro";
const CAMPO = "min-h-11 w-full rounded-xl border border-app-cabina-borde bg-app-cabina-tecla px-3 text-sm text-app-texto focus:border-app-main focus:outline-none";

// «Preparar servicio»: lo elegido y, al pie, crear el servicio. El nombre
// propuesto es el próximo servicio del cronograma; se puede elegir otro o
// escribirlo. `editando` = { id, nombre } cuando se corrige uno ya guardado.
// Montarlo con `key={editando?.id}` para que el nombre empiece de nuevo.
export default function PanelServicio({ elementos, alMover, alQuitar, editando, alGuardar, alCancelar, ayuda = "Toca la estrella y aparecerá aquí.", cancelarSiempre = false }) {
  const { servicios = [], desfaseReloj = 0 } = useAppContext();
  const [ahora] = useState(() => Date.now() + desfaseReloj);
  const sugerencias = proximosServicios(servicios, ahora);
  const [nombre, setNombre] = useState(editando?.nombre ?? "");
  const [otro, setOtro] = useState(false);
  const escribiendo = otro || !sugerencias.length || Boolean(nombre && !sugerencias.includes(nombre));
  const nombreFinal = nombre.trim() || sugerencias[0] || nombreDeRespaldo(ahora);
  const hay = elementos.length > 0;

  const pie = (
    <>
      <label className="flex flex-col gap-1 text-xs font-bold text-app-muted">
        Servicio
        {escribiendo ? (
          <input
            type="text"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder={sugerencias[0] || nombreDeRespaldo(ahora)}
            className={CAMPO}
          />
        ) : (
          <select
            value={nombre || sugerencias[0]}
            onChange={(e) => {
              setOtro(e.target.value === OTRO);
              setNombre(e.target.value === OTRO ? "" : e.target.value);
            }}
            className={CAMPO}
          >
            {sugerencias.map((texto) => (
              <option key={texto} value={texto}>
                {texto}
              </option>
            ))}
            <option value={OTRO}>Escribir otro nombre…</option>
          </select>
        )}
      </label>
      {escribiendo && sugerencias.length > 0 && (
        <button
          type="button"
          onClick={() => {
            setOtro(false);
            setNombre("");
          }}
          className="cursor-pointer self-start text-xs text-app-muted underline hover:text-app-main"
        >
          Elegir del cronograma
        </button>
      )}

      <button type="button" disabled={!hay} onClick={() => alGuardar(nombreFinal)} className={TECLA_PROYECTAR}>
        {editando ? "Guardar cambios" : "Crear servicio"}
      </button>
      {(hay || editando || cancelarSiempre) && (
        <button type="button" onClick={alCancelar} className={tecla(false)}>
          Cancelar
        </button>
      )}
    </>
  );

  return (
    <MarcoLateral titulo={editando ? "Editar servicio" : "Preparar servicio"} cuantos={elementos.length} pie={pie}>
      {hay ? (
        <PanelLista elementos={elementos} alMover={alMover} alQuitar={alQuitar} />
      ) : (
        <p className="m-0 text-sm text-app-muted">{ayuda}</p>
      )}
    </MarcoLateral>
  );
}
