import { useAuth } from "../Context/AuthContext";
import { useAppContext } from "../Context/AppContext";
import { ROL_OPERADOR, ROLES_PROYECCION, tieneRol } from "../Roles/Roles.js";

// Quién puede escribir en la pantalla del templo.
//
//   const { puedoProyectar, exigirTurno } = useTurno();
//
// Pastor y pastora, siempre. El operador, siempre salvo mientras el pastor tiene
// una pieza de prédica en pantalla (nodo predicaAlAire): entonces solo puede usar
// Ticker. Ticker pide su permiso con `useTurno({ ticker: true })`, y un botón suelto
// del ticker (como el de la guía del templo) con `exigirTurno({ ticker: true })`.
//
// Guardia para el inicio de cada función que escribe en la pantalla:
//   if (!exigirTurno()) return;
// Si no se puede proyectar, avisa por qué y devuelve false. Todo envío nuevo a
// la pantalla debe llevar esa guardia.
export function useTurno({ ticker = false } = {}) {
  const { userData } = useAuth();
  const { predicaAlAire, showNotif } = useAppContext();

  const esOperador = tieneRol(userData, [ROL_OPERADOR]);
  const conRol = tieneRol(userData, ROLES_PROYECCION);
  const limitado = (esTicker) => esOperador && Boolean(predicaAlAire) && !esTicker;

  const puedoProyectar = conRol && !limitado(ticker);

  const exigirTurno = ({ ticker: esTicker = ticker } = {}) => {
    if (conRol && !limitado(esTicker)) return true;
    if (conRol) showNotif?.("warning", "El pastor está predicando: por ahora solo puedes usar Ticker.");
    return false;
  };

  return { puedoProyectar, exigirTurno };
}
