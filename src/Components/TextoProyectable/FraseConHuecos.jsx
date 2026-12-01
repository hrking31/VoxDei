import { Hueco, TextoEditable } from "./Hueco.jsx";

// La plantilla elegida (su borrador), escrita en la pantalla o en la franja: los
// espacios por llenar van con línea punteada y el resto de la frase también se
// corrige ahí mismo. `onCambio(indice, texto)`.
export default function FraseConHuecos({ borrador, onCambio, linea }) {
  return borrador.map((parte, i) =>
    parte.clave ? (
      <Hueco key={i} nombre={parte.clave} valor={parte.valor} onChange={(valor) => onCambio(i, valor)} linea={linea} />
    ) : (
      <TextoEditable key={i} etiqueta={`Frase, parte ${i + 1}`} texto={parte.texto} onChange={(texto) => onCambio(i, texto)} />
    )
  );
}
