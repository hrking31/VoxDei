import { ref, set, update } from "firebase/database";
import { updateDoc } from "firebase/firestore";
import { database } from "../Firebase/Firebase";
import { docIglesia, FONDOS } from "../Firebase/RutasIglesia";
import { limitarOscuro } from "./utilesFondo.js";

// «Videos de hoy»: los videos guardados que se usarán en el servicio llevan
// `hoy: true` en su ficha. No toca la pantalla, así que no pide turno.
export function marcarParaHoy(groupId, id, hoy) {
  return updateDoc(docIglesia(groupId, FONDOS, id), { hoy });
}

// El video de la pantalla del templo, como las imágenes: `displayVideo/{groupId}`
// dice cuál es (de YouTube o de fondo, solo uno a la vez) y
// `displayVisibleVideo/{groupId}` si se ve. Se escribe con `update` para no perder
// el oscurecido. Quien llame a estas funciones debe haber pasado antes por
// exigirTurno().
const escribirVideo = (groupId, cambios) => update(ref(database, `displayVideo/${groupId}`), { ...cambios, timestamp: Date.now() });

const SIN_VIDEO = { url: "", miniatura: "", videoId: "", titulo: "", estado: "", posicion: 0, marcaTiempo: 0 };

const verVideo = (groupId, visibleVideo) => set(ref(database, `displayVisibleVideo/${groupId}`), { visibleVideo, timestamp: Date.now() });

// Esconden o muestran el video sin olvidar cuál es.
export const ocultarVideo = (groupId) => verVideo(groupId, false);
export const mostrarVideo = (groupId) => verVideo(groupId, true);

// Un video de fondo: detrás del texto, en bucle y sin sonido.
export function ponerFondo(groupId, { url, miniatura }) {
  return Promise.all([escribirVideo(groupId, { ...SIN_VIDEO, tipo: "fondo", url, miniatura }), mostrarVideo(groupId)]);
}

// Un video de YouTube, desde el principio. La marca de tiempo permite al
// proyector calcular el desfase si la orden llega con retraso.
export function ponerYouTube(groupId, { videoId, titulo }) {
  const video = { ...SIN_VIDEO, tipo: "youtube", videoId, titulo, estado: "reproduciendo", marcaTiempo: Date.now() };
  return Promise.all([escribirVideo(groupId, video), mostrarVideo(groupId)]);
}

// Pausar, seguir o mover el video de YouTube que está puesto.
export function ordenarYouTube(groupId, { estado, posicion }) {
  return escribirVideo(groupId, { estado, posicion, marcaTiempo: Date.now() });
}

// Olvida el video elegido (al borrarlo); el oscurecido se conserva.
export function quitarVideo(groupId) {
  return Promise.all([escribirVideo(groupId, { ...SIN_VIDEO, tipo: "ninguno" }), ocultarVideo(groupId)]);
}

// Cuánto se oscurece el fondo cuando hay texto encima. Vale para el video y para
// la imagen, y se guarda aunque no haya video elegido.
export function cambiarOscuro(groupId, oscuro) {
  return escribirVideo(groupId, { oscuro: limitarOscuro(oscuro) });
}
