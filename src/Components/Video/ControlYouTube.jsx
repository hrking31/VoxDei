import { PauseIcon, PlayIcon } from "@heroicons/react/24/solid";
import { useAuth } from "../Context/AuthContext";
import { useTurno } from "../Hooks/useTurno.js";
import { ordenarYouTube } from "../Fondos/accionesFondo.js";
import { useVideoTemplo } from "../Fondos/useVideoTemplo.js";
import { posicionActual } from "../Fondos/utilesFondo.js";

// Convierte segundos a m:ss
const enMinutos = (segundos) => {
  const total = Math.max(0, Math.floor(segundos || 0));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
};

// Pausar y mover el video de YouTube que está puesto en la pantalla. Con un video
// de fondo, o sin video, no aparece.
export default function ControlYouTube() {
  const { userData } = useAuth();
  const { exigirTurno } = useTurno();
  const video = useVideoTemplo(userData.groupId);

  if (video.tipo !== "youtube") return null;

  const reproduciendo = video.estado === "reproduciendo";
  const posicion = video.posicion ?? 0;

  const ordenar = (orden) => {
    if (!exigirTurno()) return;
    ordenarYouTube(userData.groupId, orden);
  };

  return (
    <div role="group" aria-label="Control del video de YouTube" className="flex shrink-0 items-center gap-2">
      <button
        type="button"
        onClick={() => ordenar({ estado: reproduciendo ? "pausado" : "reproduciendo", posicion: posicionActual(video) })}
        aria-label={reproduciendo ? "Pausar" : "Reproducir"}
        title={reproduciendo ? "Pausar" : "Reproducir"}
        className="flex h-10 w-12 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-app-acento text-app-cabina"
      >
        {reproduciendo ? <PauseIcon className="h-5 w-5" aria-hidden="true" /> : <PlayIcon className="h-5 w-5" aria-hidden="true" />}
      </button>
      <input
        type="range"
        min="0"
        max="3600"
        step="5"
        value={posicion}
        onChange={(e) => ordenar({ estado: video.estado, posicion: Number(e.target.value) })}
        className="min-w-0 flex-1 accent-app-acento"
        title="Mover el video"
      />
      <span className="w-12 text-right text-xs text-app-muted">{enMinutos(posicion)}</span>
    </div>
  );
}
