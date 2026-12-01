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

// El video de la pantalla del templo: un solo nodo, `displayFondo/{groupId}`. Es
// una capa de fondo (detrás del texto), no una pieza. Quien lo llame debe haber
// pasado antes por exigirTurno().
export function ponerVideo(groupId, { url, miniatura, oscuro }) {
  return set(ref(database, `displayFondo/${groupId}`), {
    tipo: "video",
    url,
    miniatura,
    oscuro: limitarOscuro(oscuro),
    oculto: false,
    timestamp: Date.now(),
  });
}

// Quita el video elegido; el oscurecido se conserva.
export function quitarVideo(groupId, oscuro) {
  return set(ref(database, `displayFondo/${groupId}`), {
    tipo: "ninguno",
    url: "",
    miniatura: "",
    oscuro: limitarOscuro(oscuro),
    oculto: false,
    timestamp: Date.now(),
  });
}

// Esconde el video sin olvidar cuál era (botón «Video»). Sin leer nada: si no hay
// video, `oculto` no cuenta (fondoValido). Lo usa también quien enciende la
// imagen: Imagen y Video se excluyen, el último que se enciende manda.
export function ocultarVideo(groupId) {
  return update(ref(database, `displayFondo/${groupId}`), { oculto: true, timestamp: Date.now() });
}

// Vuelve a mostrar el video elegido.
export function mostrarVideo(groupId) {
  return update(ref(database, `displayFondo/${groupId}`), { oculto: false, timestamp: Date.now() });
}

// Cuánto se oscurece el fondo cuando hay texto encima. Vale para el video y para
// la imagen, y se guarda aunque no haya video elegido.
export function cambiarOscuro(groupId, oscuro) {
  return update(ref(database, `displayFondo/${groupId}`), { oscuro: limitarOscuro(oscuro), timestamp: Date.now() });
}
