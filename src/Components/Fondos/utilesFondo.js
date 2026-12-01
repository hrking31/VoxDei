import { OSCURO_INICIAL, OSCURO_MAXIMO } from "./limitesFondos.js";

export const limitarOscuro = (valor) => Math.min(OSCURO_MAXIMO, Math.max(0, Math.round(Number(valor) || 0)));

const esHttps = (texto) => typeof texto === "string" && texto.startsWith("https://");

// Lo que dice el nodo `displayFondo`: SIEMPRE devuelve algo, porque el
// oscurecido vale aunque no haya video (también oscurece la imagen de atrás).
//   tipo      "video" (uno elegido) o "ninguno"
//   oculto    el botón «Video» lo esconde sin olvidar cuál era (solo con video)
//   oscuro    cuánto se oscurece el fondo (video o imagen) cuando hay texto encima
// La pantalla del templo y la mini pantalla del panel leen el nodo con esto, así
// que ven lo mismo.
export function fondoValido(datos) {
  const esVideo = datos?.tipo === "video" && esHttps(datos.url);
  return {
    tipo: esVideo ? "video" : "ninguno",
    url: esVideo ? datos.url : "",
    miniatura: esVideo && esHttps(datos.miniatura) ? datos.miniatura : "",
    oscuro: datos?.oscuro === undefined ? OSCURO_INICIAL : limitarOscuro(datos.oscuro),
    oculto: esVideo && datos.oculto === true,
  };
}

// El fondo que una prédica puso detrás de una pantalla, leído del mensaje o el
// versículo que se proyectó: `{ url, oscuro }` o `null`. No lo controlan los
// botones Imagen y Video: viaja con su pantalla.
export function fondoDeNodo(datos) {
  if (!esHttps(datos?.fondoUrl)) return null;
  return { url: datos.fondoUrl, oscuro: limitarOscuro(datos.fondoOscuro) };
}

// El video que de verdad se ve, o `null` (ninguno elegido o escondido).
export const videoAlAire = (fondo) => (fondo?.tipo === "video" && !fondo.oculto ? fondo : null);
