import { useEffect, useState } from "react";
import { onSnapshot } from "firebase/firestore";
import { colIglesia, FONDOS } from "../Firebase/RutasIglesia";

// Los videos de fondo que la iglesia ya guardó, del más viejo al más nuevo.
export function useFondosVideo(groupId) {
  const [fondos, setFondos] = useState([]);

  useEffect(() => {
    if (!groupId) return undefined;
    return onSnapshot(
      colIglesia(groupId, FONDOS),
      (foto) => {
        const lista = foto.docs.map((d) => ({ id: d.id, ...d.data() }));
        lista.sort((a, b) => (a.createdAt?.seconds ?? 0) - (b.createdAt?.seconds ?? 0));
        setFondos(lista);
      },
      (error) => console.error("Error al leer los videos de fondo:", error)
    );
  }, [groupId]);

  return fondos;
}
