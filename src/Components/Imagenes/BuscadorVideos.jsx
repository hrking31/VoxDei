import { useRef, useState } from "react";
import { httpsCallable } from "firebase/functions";
import { functions } from "../Firebase/Firebase.js";
import { MAXIMO_FONDOS } from "../Fondos/limitesFondos.js";
import { BotonesTemas, CreditoPixabay, VerMas } from "./BotonesTemas.jsx";
import Buscando from "./Buscando.jsx";

const duracion = (segundos) => `${Math.floor(segundos / 60)}:${String(segundos % 60).padStart(2, "0")}`;

// Videos de Pixabay para poner de fondo (1-12-2026). Tocar uno lo pone o lo quita
// de los `elegidos`, que se guardan juntos desde la barra izquierda. Caben
// MAXIMO_FONDOS por iglesia: `guardados` es cuántos hay ya.
export default function BuscadorVideos({ elegidos, guardados, yaGuardado, alAlternar }) {
  // La búsqueda a la vista: { tema, videos, pagina, hayMas }
  const [busqueda, setBusqueda] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [fallo, setFallo] = useState(false);
  // Solo cuenta la respuesta del último tema tocado.
  const turnoBusqueda = useRef(0);

  const lleno = guardados + elegidos.length >= MAXIMO_FONDOS;

  const buscar = async (tema, pagina = 1) => {
    const esta = ++turnoBusqueda.current;
    setCargando(true);
    setFallo(false);
    if (pagina === 1) setBusqueda({ tema, videos: [], pagina, hayMas: false });
    try {
      const { data } = await httpsCallable(functions, "buscarVideos")({ tema, pagina });
      if (esta !== turnoBusqueda.current) return;
      setBusqueda((previa) => ({
        tema,
        pagina,
        hayMas: data.hayMas,
        videos: [...(pagina === 1 ? [] : previa.videos), ...data.videos.map((video) => ({ ...video, tema, pagina }))],
      }));
    } catch (error) {
      console.error("Error al buscar videos:", error);
      if (esta === turnoBusqueda.current) setFallo(true);
    } finally {
      if (esta === turnoBusqueda.current) setCargando(false);
    }
  };

  return (
    <div className="flex flex-1 flex-col gap-3">
      <BotonesTemas activo={busqueda?.tema} alElegir={buscar}>
        <p className="m-0 self-end text-sm leading-none text-app-muted">
          {busqueda ? "Toca los videos que quieras guardar." : "Toca un tema para ver videos."}
        </p>
      </BotonesTemas>

      <p className="m-0 text-xs text-app-muted">
        Tienes {guardados} de {MAXIMO_FONDOS} videos de fondo.
        {lleno && " No caben más: elimina alguno para guardar otro."}
      </p>

      {busqueda && (
        <ul className="m-0 grid list-none grid-cols-2 gap-2 p-0 sm:grid-cols-3 lg:grid-cols-4">
          {busqueda.videos.map((video) => {
            const guardado = yaGuardado(video.id);
            const elegido = elegidos.some((otro) => otro.id === video.id);

            return (
              <li key={video.id}>
                <button
                  type="button"
                  disabled={guardado || (lleno && !elegido)}
                  onClick={() => alAlternar(video)}
                  aria-label={`Elegir video de ${video.autor}`}
                  aria-pressed={elegido}
                  className={`relative block w-full cursor-pointer overflow-hidden rounded-xl border-2 disabled:cursor-default ${
                    elegido || guardado ? "border-app-acento" : "border-app-cabina-borde hover:border-app-acento"
                  }`}
                >
                  <img src={video.miniatura} alt={`Video de ${video.autor}`} loading="lazy" className="h-40 w-full object-cover" />
                  {video.duracion > 0 && (
                    <span className="absolute right-1 top-1 rounded bg-app-negro/70 px-1 text-xs font-bold text-app-texto">{duracion(video.duracion)}</span>
                  )}
                  {(elegido || guardado) && (
                    <span className="absolute inset-x-0 bottom-0 bg-app-acento py-1 text-xs font-bold text-app-cabina">
                      {guardado ? "Ya lo tienes" : "✓ Elegido"}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {cargando && <Buscando texto="Buscando videos…" desplazar={Boolean(busqueda?.videos.length)} />}
      {fallo && (
        <p role="alert" className="text-sm text-app-error">
          El buscador no está disponible. Revisa tu conexión e inténtalo de nuevo.
        </p>
      )}
      {!cargando && busqueda?.hayMas && <VerMas texto="Ver más videos" onClick={() => buscar(busqueda.tema, busqueda.pagina + 1)} />}

      <CreditoPixabay de="Videos" />
    </div>
  );
}
