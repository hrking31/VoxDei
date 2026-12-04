import { useAppContext } from "../Context/AppContext";
import { useAuth } from "../Context/AuthContext";
import { cambiarVisible } from "../Predica/accionesPredica.js";

// Al enviar una lámina o un versículo: si «Texto» estaba apagado (por ejemplo,
// para dejar la imagen sola), se vuelve a encender; si no, no saldría nada.
// Quien lo usa ya comprobó el turno.
export function useEncenderTexto() {
  const { userData } = useAuth();
  const { visibleTexto, setVisibleTexto } = useAppContext();

  return () => {
    if (visibleTexto) return;
    setVisibleTexto(true);
    cambiarVisible(userData.groupId, "texto", true);
  };
}
