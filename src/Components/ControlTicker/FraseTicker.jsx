import FraseConHuecos from "../TextoProyectable/FraseConHuecos.jsx";
import { URGENTE } from "./anuncio.js";

// La plantilla que se corrige sobre la franja: entera, en los renglones que haga
// falta (la franja achica la letra).
export default function FraseTicker({ borrador, urgente, onCambio }) {
  return (
    <div data-frase className="w-full wrap-break-word whitespace-pre-wrap">
      {urgente && <span>{URGENTE}</span>}
      <FraseConHuecos borrador={borrador} onCambio={onCambio} />
    </div>
  );
}
