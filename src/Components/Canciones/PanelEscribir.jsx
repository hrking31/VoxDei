import { useAppContext } from "../Context/AppContext";
import { useAuth } from "../Context/AuthContext";
import { useMedidasTemplo } from "../PantallaGuia/useEspejoTemplo.js";
import MiniaturaPantalla from "../TextoProyectable/MiniaturaPantalla.jsx";
import MarcoLateral from "../Servicio/MarcoLateral.jsx";
import { TECLA_PROYECTAR, tecla } from "../Imagenes/estilosCabina.js";
import { partirLetra } from "./UtilesCanciones";

// La barra izquierda mientras se escribe una canción en el computador: cómo se
// verá cada lámina en el templo (cambia al escribir; no proyecta nada) y, al pie,
// Guardar y Cancelar. `editor`: lo que entrega `useEditorCancion`.
export default function PanelEscribir({ editor, alCancelar }) {
  const { userData } = useAuth();
  const { estilos } = useAppContext();
  const medidas = useMedidasTemplo(userData.groupId);
  const laminas = partirLetra(editor.letra);

  const pie = (
    <>
      <button type="button" onClick={editor.guardar} disabled={editor.cargando || editor.guardando} className={TECLA_PROYECTAR}>
        Guardar
      </button>
      <button type="button" onClick={alCancelar} disabled={editor.guardando} className={tecla(false)}>
        Cancelar
      </button>
    </>
  );

  return (
    <MarcoLateral titulo="Láminas" cuantos={laminas.length} pie={pie}>
      <ol aria-label="Cómo quedará la canción" className="m-0 flex list-none flex-col gap-2 p-0">
        {laminas.map((texto, i) => (
          <li key={i} className="flex items-center gap-2">
            <span className="w-5 shrink-0 text-center text-sm font-bold text-app-acento">{i + 1}</span>
            <div className="min-w-0 flex-1 overflow-hidden rounded-lg border-2 border-app-cabina-borde">
              <MiniaturaPantalla texto={texto} medidas={medidas} estilos={estilos} />
            </div>
          </li>
        ))}
      </ol>
    </MarcoLateral>
  );
}
