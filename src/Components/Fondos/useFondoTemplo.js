import { useEffect, useState } from "react";
import { onValue, ref } from "firebase/database";
import { database } from "../Firebase/Firebase";
import { fondoValido } from "./utilesFondo.js";

// El fondo que hay ahora en la pantalla del templo (el video elegido y cuánto se
// oscurece), leído del mismo nodo que ControlDisplay. Solo lee. Sin nodo: ningún
// video y el oscurecido de arranque.
export function useFondoTemplo(groupId) {
  const [fondo, setFondo] = useState(() => fondoValido(null));

  useEffect(() => {
    if (!groupId) return undefined;
    const dejar = onValue(
      ref(database, `displayFondo/${groupId}`),
      (foto) => setFondo(fondoValido(foto.val())),
      () => {}
    );
    return () => dejar();
  }, [groupId]);

  return fondo;
}
