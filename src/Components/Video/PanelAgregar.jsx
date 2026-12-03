import MarcoLateral from "../Servicio/MarcoLateral.jsx";
import PanelLista from "../Servicio/PanelLista.jsx";
import { TECLA_PROYECTAR, tecla } from "../Imagenes/estilosCabina.js";
import { miniaturaDe } from "./YouTube";

// La barra izquierda al agregar videos de YouTube: los que se pasaron a la lista
// y «Guardar». `elegidos` = [{ videoId, titulo, url }]; `progreso` = { van, total }.
export default function PanelAgregar({ elegidos, progreso, alQuitar, alGuardar, alCancelar }) {
  const ocupado = Boolean(progreso);

  const pie = (
    <>
      {ocupado && (
        <p role="status" className="m-0 text-sm font-bold">
          Guardando {progreso.van} de {progreso.total}…
        </p>
      )}
      <button type="button" onClick={alGuardar} disabled={ocupado || !elegidos.length} className={TECLA_PROYECTAR}>
        Guardar
      </button>
      <button type="button" onClick={alCancelar} disabled={ocupado} className={tecla(false)}>
        Cancelar
      </button>
    </>
  );

  return (
    <MarcoLateral titulo="Agregar video" cuantos={elegidos.length} pie={pie}>
      {!elegidos.length ? (
        <p className="m-0 text-sm text-app-muted">Pega el enlace, ponle un nombre y pásalo a la lista.</p>
      ) : (
        <PanelLista
          elementos={elegidos.map((v) => ({ clave: v.videoId, nombre: v.titulo, miniatura: miniaturaDe(v.videoId) }))}
          alQuitar={(e) => alQuitar(e.clave)}
        />
      )}
    </MarcoLateral>
  );
}
