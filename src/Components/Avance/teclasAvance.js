// Las teclas que avanzan y retroceden al predicar y al proyectar canciones: las
// flechas, la barra espaciadora y las que mandan los controles de
// presentaciones. Devuelve 1 (siguiente), -1 (anterior) o 0 (ninguna).
const SIGUIENTE = ["ArrowRight", "ArrowDown", "PageDown", " "];
const ANTERIOR = ["ArrowLeft", "ArrowUp", "PageUp"];

export function sentidoDeTecla(evento) {
  if (evento.altKey || evento.ctrlKey || evento.metaKey) return 0;
  if (SIGUIENTE.includes(evento.key)) return 1;
  return ANTERIOR.includes(evento.key) ? -1 : 0;
}
