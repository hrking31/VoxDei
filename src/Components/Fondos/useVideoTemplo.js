import { useEffect, useState } from "react";
import { onValue, ref } from "firebase/database";
import { database } from "../Firebase/Firebase";
import { videoValido } from "./utilesFondo.js";

// El video anotado en la pantalla del templo (cuál es, por dónde va y cuánto se
// oscurece el fondo), leído del mismo nodo que ControlDisplay. Solo lee. Sin nodo:
// ningún video y el oscurecido de arranque.
export function useVideoTemplo(groupId) {
  const [video, setVideo] = useState(() => videoValido(null));

  useEffect(() => {
    if (!groupId) return undefined;
    const dejar = onValue(
      ref(database, `displayVideo/${groupId}`),
      (foto) => setVideo(videoValido(foto.val())),
      (error) => console.error("Error al leer el video de la pantalla:", error)
    );
    return () => dejar();
  }, [groupId]);

  return video;
}
