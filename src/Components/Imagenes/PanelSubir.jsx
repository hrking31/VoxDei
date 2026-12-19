import { ArrowUpTrayIcon } from "@heroicons/react/24/solid";
import MarcoLateral from "../Servicio/MarcoLateral.jsx";
import PanelLista from "../Servicio/PanelLista.jsx";
import { TECLA_PROYECTAR, tecla } from "./estilosCabina.js";

// La barra izquierda al subir fotos: las elegidas y «Subir». Nada se sube hasta
// tocarlo. `elegidas` = [{ id, archivo, url }]; `progreso` = { van, total }.
export default function PanelSubir({ elegidas, progreso, alQuitar, alSubir, alCancelar }) {
  const ocupado = Boolean(progreso);

  const pie = (
    <>
      {ocupado && (
        <p role="status" className="m-0 text-sm font-bold">
          Subiendo {progreso.van} de {progreso.total}…
        </p>
      )}
      <button type="button" onClick={alSubir} disabled={ocupado || !elegidas.length} className={TECLA_PROYECTAR}>
        <ArrowUpTrayIcon className="h-5 w-5" aria-hidden="true" />
        Subir
      </button>
      <button type="button" onClick={alCancelar} disabled={ocupado} className={tecla(false)}>
        Cancelar
      </button>
    </>
  );

  return (
    <MarcoLateral titulo="Subir imágenes" cuantos={elegidas.length} pie={pie}>
      {!elegidas.length ? (
        <p className="m-0 text-sm text-app-muted">Elige las fotos que quieras subir.</p>
      ) : (
        <PanelLista elementos={elegidas.map((foto) => ({ clave: foto.id, nombre: foto.archivo.name, etiqueta: "", miniatura: foto.url }))} alQuitar={(e) => alQuitar(e.clave)} />
      )}
    </MarcoLateral>
  );
}
