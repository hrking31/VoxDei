import { OSCURO_INICIAL, OSCURO_MAXIMO } from "./limitesFondos.js";

export const limitarOscuro = (valor) => Math.min(OSCURO_MAXIMO, Math.max(0, Math.round(Number(valor) || 0)));

const esHttps = (texto) => typeof texto === "string" && texto.startsWith("https://");
const comoTexto = (valor) => (typeof valor === "string" ? valor : "");

// Lo que dice el nodo `displayVideo`, el único video de la pantalla del templo.
// SIEMPRE devuelve algo, porque el oscurecido vale aunque no haya video (también
// oscurece la imagen de atrás). Si se ve o no, lo dice `displayVisibleVideo`.
//   tipo      "youtube" (en el centro, con sonido), "fondo" (detrás del texto,
//             en bucle y sin sonido) o "ninguno". Sin `tipo` pero con `videoId`
//             (envíos de antes) es de YouTube.
//   oscuro    cuánto se oscurece el fondo (video o imagen) cuando hay texto encima
// La pantalla del templo y el panel leen el nodo con esto, así que ven lo mismo.
export function videoValido(datos) {
  const esFondo = datos?.tipo === "fondo" && esHttps(datos.url);
  const esYouTube = !esFondo && datos?.tipo !== "fondo" && datos?.tipo !== "ninguno" && Boolean(comoTexto(datos?.videoId));
  return {
    tipo: esFondo ? "fondo" : esYouTube ? "youtube" : "ninguno",
    url: esFondo ? datos.url : "",
    miniatura: esFondo && esHttps(datos.miniatura) ? datos.miniatura : "",
    videoId: esYouTube ? datos.videoId : "",
    titulo: esYouTube ? comoTexto(datos.titulo) : "",
    estado: esYouTube ? comoTexto(datos.estado) : "",
    posicion: esYouTube ? Number(datos.posicion) || 0 : 0,
    marcaTiempo: esYouTube ? Number(datos.marcaTiempo) || 0 : 0,
    oscuro: datos?.oscuro === undefined ? OSCURO_INICIAL : limitarOscuro(datos.oscuro),
  };
}

// El fondo que una prédica puso detrás de una pantalla, leído del mensaje o el
// versículo que se proyectó: `{ url, oscuro }` o `null`. No lo controlan los
// botones Imagen y Video: viaja con su pantalla.
export function fondoDeNodo(datos) {
  if (!esHttps(datos?.fondoUrl)) return null;
  return { url: datos.fondoUrl, oscuro: limitarOscuro(datos.fondoOscuro) };
}

// El video de fondo que de verdad se ve, o `null`.
export const fondoAlAire = (video, visible) => (visible && video?.tipo === "fondo" ? video : null);

// ¿Es este video de la galería o del servicio el que está anotado en la pantalla?
// `elemento` = { clase: "youtube" | "fondo", videoId | url }.
export const esElVideo = (video, elemento) =>
  elemento.clase === "fondo"
    ? video?.tipo === "fondo" && video.url === elemento.url
    : video?.tipo === "youtube" && video.videoId === elemento.videoId;

// Por dónde va el video de YouTube: la posición de la última orden y, si se está
// reproduciendo, lo que ha pasado desde entonces.
export function posicionActual(video, ahora = Date.now()) {
  const corrido = video.estado === "reproduciendo" && video.marcaTiempo ? (ahora - video.marcaTiempo) / 1000 : 0;
  return Math.max(0, Math.round(video.posicion + corrido));
}
