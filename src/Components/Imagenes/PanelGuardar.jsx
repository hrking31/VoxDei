import MarcoLateral from "../Servicio/MarcoLateral.jsx";
import PanelLista from "../Servicio/PanelLista.jsx";
import { TECLA_PROYECTAR, tecla } from "./estilosCabina.js";

// La barra izquierda al buscar en internet: las fotos elegidas y «Guardar».
// `progreso` = { van, total } mientras se guardan.
export default function PanelGuardar({ elegidas, progreso, alQuitar, alGuardar, alCancelar, ayuda = "Toca las fotos que quieras guardar." }) {
  const ocupado = Boolean(progreso);

  const pie = (
    <>
      {ocupado && (
        <p role="status" className="m-0 text-sm font-bold">
          Guardando {progreso.van} de {progreso.total}…
        </p>
      )}
      <button type="button" onClick={alGuardar} disabled={ocupado || !elegidas.length} className={TECLA_PROYECTAR}>
        Guardar
      </button>
      <button type="button" onClick={alCancelar} disabled={ocupado} className={tecla(false)}>
        Cancelar
      </button>
    </>
  );

  return (
    <MarcoLateral titulo="Guardar en galería" cuantos={elegidas.length} pie={pie}>
      {!elegidas.length ? (
        <p className="m-0 text-sm text-app-muted">{ayuda}</p>
      ) : (
        <PanelLista
          elementos={elegidas.map((imagen) => ({ clave: imagen.id, nombre: `de ${imagen.autor}`, etiqueta: "", miniatura: imagen.miniatura }))}
          alQuitar={(elemento) => alQuitar(elemento.clave)}
        />
      )}
    </MarcoLateral>
  );
}
