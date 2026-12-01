import { serverTimestamp, setDoc } from "firebase/firestore";
import { docIglesia, REPERTORIO, REPERTORIO_ACTUAL } from "../Firebase/RutasIglesia";

// «Imágenes de hoy» (1-12-2026): las que se van a usar en el servicio, en el
// orden en que se eligieron. Viven junto a las «Canciones de hoy», con una copia
// de lo necesario para mostrarlas: { id, url, name }. Se escribe con `merge`
// para no tocar las canciones.
export function guardarImagenesHoy(groupId, imagenes) {
  return setDoc(docIglesia(groupId, REPERTORIO, REPERTORIO_ACTUAL), { imagenes, updatedAt: serverTimestamp() }, { merge: true });
}

export const fichaDeHoy = (imagen) => ({ id: imagen.id, url: imagen.url, name: imagen.name ?? "" });
