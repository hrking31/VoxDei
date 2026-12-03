import { useRef, useState } from "react";
import { httpsCallable } from "firebase/functions";
import { deleteDoc } from "firebase/firestore";
import { ref as storageRef, deleteObject } from "firebase/storage";
import { functions, storage } from "../Firebase/Firebase.js";
import { docIglesia, FONDOS } from "../Firebase/RutasIglesia.js";
import { useAppContext } from "../Context/AppContext";
import { useAuth } from "../Context/AuthContext";
import { useTurno } from "../Hooks/useTurno.js";
import { useFondoTemplo } from "../Fondos/useFondoTemplo.js";
import { useFondosVideo } from "../Fondos/useFondosVideo.js";
import { quitarVideo } from "../Fondos/accionesFondo.js";
import { guardarBorrador, useBorrador } from "../Servicio/listas.js";
import { alternarVideo, elementoFondo, mismoVideo } from "../Servicio/elementosVideo.js";
import { MAXIMO_FONDOS } from "../Fondos/limitesFondos.js";
import { BotonesTemas, CreditoPixabay, VerMas } from "./BotonesTemas.jsx";
import Buscando from "./Buscando.jsx";
import BotonesFicha from "../Servicio/BotonesFicha.jsx";

const BOTON = "cursor-pointer rounded px-2 py-1 text-xs font-bold disabled:cursor-default disabled:opacity-60";

const duracion = (segundos) => `${Math.floor(segundos / 60)}:${String(segundos % 60).padStart(2, "0")}`;

// Videos de Pixabay para poner de fondo (1-12-2026). Guardar uno lo descarga a la
// iglesia (función del servidor); caben MAXIMO_FONDOS y, para guardar otro, hay
// que borrar uno.
export default function BuscadorVideos() {
  const { userData } = useAuth();
  const { showNotif, confirmAction } = useAppContext();
  const { exigirTurno } = useTurno();
  const guardados = useFondosVideo(userData.groupId);
  const alAire = useFondoTemplo(userData.groupId);
  // Lo que se prepara en la barra izquierda
  const borrador = useBorrador(userData.groupId, "videos");
  const estaMarcado = (ficha) => borrador.elementos.some((e) => mismoVideo(e, elementoFondo(ficha)));
  // La búsqueda a la vista: { tema, videos, pagina, hayMas }
  const [busqueda, setBusqueda] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [fallo, setFallo] = useState(false);
  // Los videos que se están descargando ahora.
  const [guardando, setGuardando] = useState([]);
  // Solo cuenta la respuesta del último tema tocado.
  const turnoBusqueda = useRef(0);

  const lleno = guardados.length >= MAXIMO_FONDOS;
  const fichaDe = (video) => `pixabay-${video.id}`;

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
        videos: [...(pagina === 1 ? [] : previa.videos), ...data.videos.map((video) => ({ ...video, pagina }))],
      }));
    } catch (error) {
      console.error("Error al buscar videos:", error);
      if (esta === turnoBusqueda.current) setFallo(true);
    } finally {
      if (esta === turnoBusqueda.current) setCargando(false);
    }
  };

  const guardar = async (video) => {
    setGuardando((previos) => [...previos, video.id]);
    try {
      await httpsCallable(functions, "guardarFondoPixabay")({ tema: busqueda.tema, pagina: video.pagina, id: video.id });
      showNotif("success", "Video guardado");
    } catch (error) {
      console.error("Error al guardar el video:", error);
      // El servidor dice por qué (por ejemplo, que ya hay 5); si no, un aviso general.
      showNotif("error", error?.code === "functions/resource-exhausted" ? error.message : "No se pudo guardar el video");
    } finally {
      setGuardando((previos) => previos.filter((id) => id !== video.id));
    }
  };

  const preparar = (elementos) => guardarBorrador(userData.groupId, "videos", { ...borrador, elementos });

  const alternar = async (ficha) => {
    try {
      await preparar(alternarVideo(borrador.elementos, elementoFondo(ficha)));
    } catch (error) {
      console.error("Error al preparar el video:", error);
      showNotif("error", "No se pudo guardar el cambio");
    }
  };

  const borrar = async (ficha) => {
    if (!(await confirmAction("¿Borrar este video? Si está de fondo, se quita de la pantalla."))) return;
    // Un video que se borra no puede seguir al aire: la pantalla quedaría negra.
    const estaAlAire = alAire.url === ficha.url;
    if (estaAlAire && !exigirTurno()) return;

    try {
      if (estaAlAire) await quitarVideo(userData.groupId, alAire.oscuro);
      // El archivo puede no existir ya; eso no debe impedir borrar la ficha.
      if (ficha.storagePath) {
        try {
          await deleteObject(storageRef(storage, ficha.storagePath));
        } catch (error) {
          console.warn("No se pudo borrar el archivo:", error.message);
        }
      }
      await deleteDoc(docIglesia(userData.groupId, FONDOS, ficha.id));
      if (estaMarcado(ficha)) await preparar(alternarVideo(borrador.elementos, elementoFondo(ficha)));
      showNotif("success", "Video borrado");
    } catch (error) {
      console.error("Error al borrar el video:", error);
      showNotif("error", "No se pudo borrar el video");
    }
  };

  return (
    <div className="flex flex-1 flex-col gap-3 p-2">
      <section aria-label="Mis videos de fondo" className="space-y-2">
        <h2 className="m-0 flex items-center gap-2 text-sm font-bold text-app-main">
          Mis videos de fondo
          <span className="rounded-full bg-app-border/40 px-2 py-0.5 text-xs font-normal text-app-muted">
            {guardados.length} de {MAXIMO_FONDOS}
          </span>
        </h2>
        {guardados.length ? (
          <ul className="m-0 grid list-none grid-cols-3 gap-2 p-0 sm:grid-cols-5">
            {guardados.map((ficha) => (
              <li key={ficha.id} className="flex flex-col gap-1">
                <div className="relative">
                  <img src={ficha.miniatura} alt="Video de fondo" className="aspect-video w-full rounded object-cover" />
                  <BotonesFicha
                    sobreFoto
                    marcado={estaMarcado(ficha)}
                    alAlternar={() => alternar(ficha)}
                    alEliminar={() => borrar(ficha)}
                    etiquetaServicio={estaMarcado(ficha) ? "Quitar de lo que preparas" : "Usar en servicio"}
                    etiquetaEliminar="Borrar video de fondo"
                  />
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="m-0 text-sm text-app-muted">Aún no guardas ninguno. Elige un tema y toca «Guardar».</p>
        )}
        {lleno && <p className="m-0 text-xs text-app-muted">Ya tienes {MAXIMO_FONDOS} videos. Borra uno para guardar otro.</p>}
      </section>

      <BotonesTemas activo={busqueda?.tema} alElegir={buscar} />

      {!busqueda && <p className="text-sm text-app-muted">Toca un tema para ver videos.</p>}

      {busqueda && (
        <ul className="m-0 grid list-none grid-cols-2 gap-2 p-0 sm:grid-cols-3 lg:grid-cols-4">
          {busqueda.videos.map((video) => {
            const yaGuardado = guardados.some((ficha) => ficha.id === fichaDe(video));
            const bajando = guardando.includes(video.id);
            const nombre = `video de ${video.autor}`;

            return (
              <li key={video.id} className="flex flex-col gap-1 rounded-lg border border-app-border p-1">
                <div className="relative">
                  <img src={video.miniatura} alt={`Video de ${video.autor}`} loading="lazy" className="h-40 w-full rounded object-cover" />
                  {video.duracion > 0 && (
                    <span className="absolute bottom-1 right-1 rounded bg-app-negro/70 px-1 text-xs font-bold text-app-texto">{duracion(video.duracion)}</span>
                  )}
                </div>
                <button
                  type="button"
                  disabled={bajando || yaGuardado || lleno}
                  onClick={() => guardar(video)}
                  aria-label={`Guardar ${nombre}`}
                  className={`${BOTON} border border-app-main text-app-main`}
                >
                  {bajando ? "Guardando…" : yaGuardado ? "✓ Guardado" : "Guardar"}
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
