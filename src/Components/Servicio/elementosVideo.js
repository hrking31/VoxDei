import { miniaturaDe } from "../Video/YouTube";

// La forma de un video dentro de lo que se prepara y de un servicio guardado.
// Cada clase lleva solo sus campos: Firestore no admite `undefined`.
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

export const mismoVideo = (a, b) => a.clase === b.clase && a.id === b.id;

// Lo que se prepara, con el video puesto o quitado.
export const alternarVideo = (elementos, video) =>
  elementos.some((e) => mismoVideo(e, video)) ? elementos.filter((e) => !mismoVideo(e, video)) : [...elementos, video];
