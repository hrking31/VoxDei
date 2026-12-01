// La velocidad del ticker (30-11-2026, pedido del usuario: de acuerdo con el
// tamaño del texto y de la pantalla). Se mide en píxeles por segundo, así que
// no depende de cuántos cuadros por segundo dibuje cada equipo.
//
// Dos reglas:
//  1. Ritmo de lectura constante: tantas «letras de ancho» por segundo, sea cual
//     sea el tamaño de la letra. Un texto largo no corre más: tarda más.
//  2. Cada palabra se queda en pantalla un tiempo mínimo: en una pantalla
//     angosta o con letra enorme, el ticker va más despacio.

export const EM_POR_SEGUNDO = 3.8;
export const SEGUNDOS_EN_PANTALLA = 6;

export const RITMOS = [
  { valor: "lento", nombre: "Más lento", factor: 0.75 },
  { valor: "auto", nombre: "Automática", factor: 1 },
  { valor: "rapido", nombre: "Más rápido", factor: 1.3 },
];

// Lo guardado antes (un número) o nada: automática.
export const ritmoValido = (valor) => (RITMOS.some((r) => r.valor === valor) ? valor : "auto");

// `letra`: tamaño de la letra del ticker en px; `ancho`: de la pantalla en px.
export function velocidadTicker({ letra, ancho, ritmo }) {
  const lectura = letra * EM_POR_SEGUNDO;
  const tope = ancho > 0 ? ancho / SEGUNDOS_EN_PANTALLA : lectura;
  const { factor } = RITMOS.find((r) => r.valor === ritmoValido(ritmo));
  return Math.min(lectura, tope) * factor;
}

// Una vuelta corta se alcanza a leer entera; una larga, la gente puede no
// esperarla. Con `VUELTA_LARGA` la barra de la sección Ticker se llena.
export const VUELTA_CORTA = 25;
export const VUELTA_LARGA = 40;

export function estadoDeVuelta(segundos) {
  if (segundos <= VUELTA_CORTA) return { clave: "bien", texto: "Vuelta corta: se lee bien" };
  if (segundos <= VUELTA_LARGA) return { clave: "achicado", texto: "Vuelta algo larga" };
  return { clave: "largo", texto: "Muy largo: conviene acortarlo" };
}

// Cuánto tarda el anuncio en entrar, cruzar y salir.
export function segundosPorVuelta({ ancho, anchoTexto, velocidad }) {
  return velocidad > 0 ? Math.round((ancho + anchoTexto) / velocidad) : 0;
}
