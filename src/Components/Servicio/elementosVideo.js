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
