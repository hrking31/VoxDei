import { arrayUnion, setDoc } from "firebase/firestore";
import { docIglesia, REPERTORIO, REPERTORIO_ACTUAL } from "../Firebase/RutasIglesia";

// Las canciones que ya se enviaron al templo, junto a las del servicio
// (`repertorio/actual.proyectadas`): en la lista se ven apagadas. No es crítico:
// si falla, la proyección sigue igual.
export async function marcarProyectada(groupId, id) {
  try {
    await setDoc(docIglesia(groupId, REPERTORIO, REPERTORIO_ACTUAL), { proyectadas: arrayUnion(id) }, { merge: true });
  } catch (error) {
    console.error("No se pudo anotar la canción proyectada:", error);
  }
}

// Al cambiar las canciones del servicio solo conservan la marca las que ya
// estaban y siguen: una que vuelve a entrar llega sin marca.
export const marcasQueSiguen = (proyectadas, antes, ahora) => proyectadas.filter((id) => antes.includes(id) && ahora.includes(id));
