// Cuánto de la imagen se puede recortar para que llene toda la pantalla (30 %): una foto
// 3:2 o 4:3 en una pantalla 16:9 pierde de 16 a 25 % de arriba y abajo y se ve a pantalla
// completa; una vertical de celular o una cuadrada perdería más y se deja entera.
export const RECORTE_MAXIMO = 0.3;

// «llena»: la imagen cubre toda la pantalla, recortando lo que sobra. «entera»: se ve completa y
// lo que sobra se rellena con ella misma, desenfocada. Sin saber alguna medida, «entera».
export function ajusteDe(anchoImagen, altoImagen, anchoPantalla, altoPantalla) {
  if (!(anchoImagen > 0) || !(altoImagen > 0) || !(anchoPantalla > 0) || !(altoPantalla > 0)) return "entera";
  const de = anchoImagen / altoImagen;
  const a = anchoPantalla / altoPantalla;
  // Al cubrir, se pierde la fracción por la que las dos formas se diferencian.
  const recorte = 1 - Math.min(de, a) / Math.max(de, a);
  return recorte <= RECORTE_MAXIMO ? "llena" : "entera";
}
