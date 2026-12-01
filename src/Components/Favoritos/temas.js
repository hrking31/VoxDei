// Los favoritos de Mensajes y Ticker van por temas (30-11-2026): los mismos
// nombres de las categorías de plantillas, y «General» para lo escrito a mano y
// lo guardado antes de que hubiera temas.

export const TEMA_GENERAL = "general";

// Los temas de una vista, con «General» primero (esté o no entre sus categorías).
export const temasDe = (categorias) => [
  { id: TEMA_GENERAL, nombre: "General" },
  ...categorias.filter((c) => c.id !== TEMA_GENERAL).map(({ id, nombre }) => ({ id, nombre })),
];

export const temaValido = (temas, tema) => (temas.some((t) => t.id === tema) ? tema : TEMA_GENERAL);

// El número (y con él el documento) de un favorito nuevo: el primero libre.
export function siguienteNumero(items) {
  const usados = new Set(items.map((item) => item.num));
  let num = 1;
  while (usados.has(num)) num++;
  return num;
}
