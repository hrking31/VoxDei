import { miniaturaDe } from "../Video/YouTube";

// La forma de un video en la galería, en lo que se prepara y en un servicio
// guardado. Cada clase lleva solo sus campos: Firestore no admite `undefined`.
export const elementoYouTube = (video) => ({
  clase: "youtube",
  id: video.id,
  nombre: video.titulo ?? "",
  videoId: video.videoId,
  miniatura: miniaturaDe(video.videoId),
});

export const elementoFondo = (ficha) => ({
  clase: "fondo",
  id: ficha.id,
  nombre: "Video de fondo",
  url: ficha.url,
  miniatura: ficha.miniatura ?? "",
});

// Cuándo se guardó. Los recién creados aún no tienen la hora del servidor.
const momento = ({ createdAt }) => (createdAt ? createdAt.seconds + (createdAt.nanoseconds ?? 0) / 1e9 : Number.MAX_SAFE_INTEGER);

// En las tarjetas de la barra izquierda solo se lee el nombre de los de YouTube
export const etiquetaDeVideo = (video) => (video.clase === "youtube" ? video.nombre : "");

// La galería: YouTube y fondos mezclados, en el orden en que se guardaron.
export const galeriaDeVideos = (videos, fondos) =>
  [...videos.map((v) => [momento(v), elementoYouTube(v)]), ...fondos.map((f) => [momento(f), elementoFondo(f)])]
    .sort(([a], [b]) => a - b)
    .map(([, elemento]) => elemento);

// Cómo se distingue un video entre los de YouTube y los de fondo
export const claveDe = (video) => `${video.clase}-${video.id}`;

// Los videos en el orden del servicio (`orden` = claves); los que no estén
// anotados quedan al final.
export function enOrdenDelServicio(videos, orden) {
  const puesto = (video) => (orden.includes(claveDe(video)) ? orden.indexOf(claveDe(video)) : orden.length);
  return [...videos].sort((a, b) => puesto(a) - puesto(b));
}
