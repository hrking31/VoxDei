import { useState } from "react";
import { useAppContext } from "../Context/AppContext";
import { useAuth } from "../Context/AuthContext";
import { useTurno } from "../Hooks/useTurno.js";
import { useVideoTemplo } from "./useVideoTemplo.js";
import { cambiarOscuro } from "./accionesFondo.js";
import { OSCURO_MAXIMO } from "./limitesFondos.js";
import { fondoAlAire } from "./utilesFondo.js";

// «Oscurecer el fondo»: cuánta sombra lleva el video o la imagen de atrás cuando
// hay texto encima, para que la letra se lea. Sin texto encima no se aplica: el
// fondo se ve a todo brillo. Solo aparece si hay un video o una imagen al aire.
// El fondo se elige con las miniaturas de Videos e Imágenes del servicio.
// `noConYouTube` (pestaña «Videos»): con un video de YouTube seleccionado ahí va
// su control, no esta barra.
export default function SelectorFondo({ noConYouTube = false }) {
  const { userData } = useAuth();
  const { visibleImagen, visibleVideo, showNotif } = useAppContext();
  const { exigirTurno } = useTurno();
  const video = useVideoTemplo(userData.groupId);
  // Mientras se arrastra la barra solo cambia lo que se ve aquí; se envía al soltar.
  const [arrastre, setArrastre] = useState(null);

  if (noConYouTube && video.tipo === "youtube") return null;
  if (!fondoAlAire(video, visibleVideo) && !visibleImagen) return null;

  const oscurecer = async (valor) => {
    setArrastre(null);
    if (!exigirTurno()) return;
    try {
      await cambiarOscuro(userData.groupId, valor);
    } catch (error) {
      console.error("Error al cambiar el oscurecido:", error);
      showNotif("error", "No se pudo cambiar el oscurecido");
    }
  };

  const oscuro = arrastre ?? video.oscuro;

  return (
    <section aria-label="Oscurecer el fondo" className="flex shrink-0 flex-col gap-1">
      <label className="flex flex-col gap-1 text-xs font-bold text-app-muted">
        <span>Oscurecer el fondo: {oscuro}%</span>
        <input
          type="range"
          min={0}
          max={OSCURO_MAXIMO}
          step={5}
          value={oscuro}
          onChange={(e) => setArrastre(Number(e.target.value))}
          onPointerUp={(e) => oscurecer(Number(e.currentTarget.value))}
          onKeyUp={(e) => oscurecer(Number(e.currentTarget.value))}
          className="w-full cursor-pointer accent-app-acento"
        />
      </label>
    </section>
  );
}
