// Dónde abrir una ventana flotante junto a un botón sin que se salga de la
// pantalla: debajo si cabe; si no, encima; si tampoco, a un lado. `boton` es su
// rectángulo; `panel` y `ventana` son { ancho, alto }.
export function posicionFlotante(boton, panel, ventana, margen = 8) {
  const ancho = Math.min(panel.ancho, ventana.ancho - 2 * margen);
  const alto = Math.min(panel.alto, ventana.alto - 2 * margen);
  const dentro = (valor, tamano, total) => Math.max(margen, Math.min(valor, total - tamano - margen));

  const centrada = dentro((boton.left + boton.right - ancho) / 2, ancho, ventana.ancho);
  if (boton.bottom + alto + 2 * margen <= ventana.alto) return { left: centrada, top: boton.bottom + margen };
  if (boton.top - alto - 2 * margen >= 0) return { left: centrada, top: boton.top - alto - margen };

  const top = dentro((boton.top + boton.bottom - alto) / 2, alto, ventana.alto);
  if (boton.left - ancho - 2 * margen >= 0) return { left: boton.left - ancho - margen, top };
  if (boton.right + ancho + 2 * margen <= ventana.ancho) return { left: boton.right + margen, top };
  return { left: centrada, top };
}
