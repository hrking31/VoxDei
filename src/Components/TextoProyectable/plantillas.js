// Cómo funcionan las plantillas de Mensajes y Ticker. Cada vista tiene sus
// categorías: [{ id, nombre, plantillas: [{ id, icono, nombre, texto, campos }] }],
// con los espacios por llenar entre llaves en `texto` y en `campos` los que ya
// traen algo escrito.
//
// Al elegir una plantilla se hace un **borrador**: su copia, por partes
// ([{ texto } | { clave, valor }]). Todo lo que se corrige en la pantalla va al
// borrador; la plantilla no cambia y la próxima vez sale como venía.

// Un espacio sin llenar se ve como esta raya: mientras esté, no se proyecta.
export const HUECO = "______";

// Parte la frase en texto fijo y espacios («{nombre}»).
export const partesDe = (texto) =>
  texto
    .split(/(\{[^}]+\})/)
    .filter(Boolean)
    .map((parte) => ({ texto: parte, clave: parte.match(/^\{([^}]+)\}$/)?.[1] }));

export const plantillaDe = (categorias, id) => categorias.flatMap((c) => c.plantillas).find((p) => p.id === id);

// En qué categoría está una plantilla: es el tema con el que se guarda.
export const categoriaDe = (categorias, id) => categorias.find((c) => c.plantillas.some((p) => p.id === id))?.id;

export const tieneHuecos =(plantilla) => partesDe(plantilla.texto).some((p) => p.clave);

export const borradorDe = (plantilla) =>
  partesDe(plantilla.texto).map(({ texto, clave }) => (clave ? { clave, valor: plantilla.campos?.[clave] || "" } : { texto }));

// El borrador con la parte `indice` corregida.
export const cambiarParte = (borrador, indice, nuevo) =>
  borrador.map((parte, i) => (i !== indice ? parte : parte.clave ? { ...parte, valor: nuevo } : { texto: nuevo }));

// El borrador con algo añadido al final (un emoji).
export function alFinal(borrador, texto) {
  const ultima = borrador[borrador.length - 1];
  if (ultima && !ultima.clave) return cambiarParte(borrador, borrador.length - 1, ultima.texto + texto);
  return [...borrador, { texto }];
}

// La frase armada.
export const componer = (borrador) => borrador.map((p) => (p.clave ? p.valor.trim() || HUECO : p.texto)).join("");
