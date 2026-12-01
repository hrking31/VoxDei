// Cómo se hace caber un mensaje en la pantalla del templo (30-11-2026): se
// achica la letra y, si aun así queda demasiado pequeña, se parte en varias
// pantallas. Lógica pura: quien la usa dice si algo cabe (`cabe`), midiendo.
//
// Los factores son sobre el tamaño de letra elegido en Estilos y colores.

// Desde aquí la letra se considera cómoda; por debajo se ofrece dividir.
export const FACTOR_PARTE = 0.9;
// Por debajo ya cuesta leerlo desde el fondo del templo.
export const FACTOR_LEGIBLE = 0.65;
// Lo más que se achica antes que dejar que el texto se salga.
export const FACTOR_MINIMO = 0.25;

const PRECISION = 0.01;

// El mayor factor entre `minimo` y 1 con el que cabe. Si no cabe ni con el
// mínimo, devuelve el mínimo.
export function mayorFactor(cabe, minimo = FACTOR_MINIMO) {
  if (cabe(1)) return 1;
  let bajo = minimo;
  let alto = 1;
  while (alto - bajo > PRECISION) {
    const medio = (bajo + alto) / 2;
    if (cabe(medio)) bajo = medio;
    else alto = medio;
  }
  return bajo;
}

// Qué decirle a quien escribe, según cuánto hay que achicar la letra.
export function estadoDeTexto(factor) {
  if (factor >= FACTOR_PARTE) return { clave: "bien", texto: "Se lee bien" };
  if (factor >= FACTOR_LEGIBLE) return { clave: "achicado", texto: "Mucho texto: la letra se achica" };
  return { clave: "largo", texto: "Muy largo: conviene dividirlo" };
}

// Dónde conviene cortar, de lo mejor a lo último: al final de una frase o de un
// renglón, después de una pausa y, si no queda otra, entre palabras. Nunca se
// parte una palabra.
const CORTES = [/[.!?…]["»”')\]]*\s*$|\n\s*$/, /[,;:]\s*$/];

// Trozos que caben solos (o palabras sueltas), cortados por el mejor sitio.
function trocear(palabras, nivel, cabe) {
  const grupos = [];
  let grupo = [];
  for (const palabra of palabras) {
    grupo.push(palabra);
    if (nivel >= CORTES.length || CORTES[nivel].test(palabra)) {
      grupos.push(grupo);
      grupo = [];
    }
  }
  if (grupo.length) grupos.push(grupo);

  return grupos.flatMap((g) => (g.length === 1 || cabe(g.join("").trim()) ? [g.join("")] : trocear(g, nivel + 1, cabe)));
}

// Junta trozos seguidos mientras la parte siga siendo admisible.
function empaquetar(trozos, admite) {
  const partes = [];
  let actual = "";
  for (const trozo of trozos) {
    if (actual && !admite((actual + trozo).trim())) {
      partes.push(actual.trim());
      actual = trozo;
    } else actual += trozo;
  }
  if (actual.trim()) partes.push(actual.trim());
  return partes;
}

// El texto repartido en las pantallas que hagan falta, de largo parecido (para
// que la última no quede con dos palabras sueltas).
export function dividirTexto(texto, cabe) {
  const limpio = String(texto || "").trim();
  if (!limpio) return [];
  if (cabe(limpio)) return [limpio];

  const trozos = trocear(limpio.match(/\S+\s*/g), 0, cabe);
  const seguidas = empaquetar(trozos, cabe);
  const paso = Math.max(1, Math.round(limpio.length * 0.02));
  for (let tope = Math.ceil(limpio.length / seguidas.length); tope < limpio.length; tope += paso) {
    const parejas = empaquetar(trozos, (parte) => parte.length <= tope && cabe(parte));
    if (parejas.length === seguidas.length) return parejas;
  }
  return seguidas;
}
