import { useState, useEffect, useCallback } from "react";
import { ref, set, update } from "firebase/database";
import {
  addDoc,
  deleteDoc,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import {
  VideoCameraIcon,
  PlayIcon,
  PauseIcon,
  PlusIcon,
  TagIcon,
  BookmarkIcon,
} from "@heroicons/react/24/solid";
import { database } from "../Firebase/Firebase";
import { colIglesia, docIglesia, VIDEOS } from "../Firebase/RutasIglesia";
import { idDeYouTube, miniaturaDe } from "../Video/YouTube";
import { useAppContext } from "../Context/AppContext";
import { useAuth } from "../../Components/Context/AuthContext";
import FranjaTurno from "../Cronograma/FranjaTurno.jsx";
import { useTurno } from "../Hooks/useTurno.js";
import BotonImagen from "../ModalVisibilidad/BotonImagen.jsx";
import { useVisibleImagen } from "../Hooks/useVisibleImagen.js";
import BarraDeVista from "../PantallaGuia/BarraDeVista.jsx";
import { useEnGuia } from "../PantallaGuia/AccionesGuia.js";
import BuscadorVideos from "../Imagenes/BuscadorVideos.jsx";
import BandejaHoy from "../Imagenes/BandejaHoy.jsx";
import { tecla } from "../Imagenes/estilosCabina.js";
import PanelServicio from "../Servicio/PanelServicio.jsx";
import BotonesFicha from "../Servicio/BotonesFicha.jsx";
import TarjetasListas from "../Servicio/TarjetasListas.jsx";
import {
  BORRADOR_VACIO,
  borrarLista,
  guardarBorrador,
  guardarLista,
  guardarVideosDelServicio,
  mover,
  useBorrador,
  useListas,
  useVideosDelServicio,
} from "../Servicio/listas.js";
import { alternarVideo, elementoYouTube, mismoVideo } from "../Servicio/elementosVideo.js";
import DosColumnas from "../TextoProyectable/DosColumnas.jsx";
import VideosHoy from "../Fondos/VideosHoy.jsx";
import { useFondosVideo } from "../Fondos/useFondosVideo.js";
import { marcarParaHoy } from "../Fondos/accionesFondo.js";

// Convierte segundos a m:ss
const enMinutos = (segundos) => {
  const total = Math.max(0, Math.floor(segundos || 0));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
};

export default function ControlVideo() {
  const { userData } = useAuth();
  const {
    visibleVideo,
    setVisibleVideo,
    visibleTitulo,
    setVisibleTitulo,
    visibleTicker,
    setVisibleTicker,
    showNotif,
    confirmAction,
  } = useAppContext();

  // Solo quien tiene el turno del cronograma (o un pastor) envía a la pantalla.
  // Guardar y borrar enlaces sí se puede siempre: es preparar, no proyectar.
  const { exigirTurno } = useTurno();
  const { visibleImagen, toggleVisibleImagen } = useVisibleImagen(exigirTurno);
  const enGuia = useEnGuia();

  // "youtube" (enlaces guardados) o "fondos" (videos de Pixabay guardados en la iglesia)
  const [origen, setOrigen] = useState("youtube");
  const [videos, setVideos] = useState([]);
  const [titulo, setTitulo] = useState("");
  const [enlace, setEnlace] = useState("");
  const [enPantalla, setEnPantalla] = useState(null);
  const [reproduciendo, setReproduciendo] = useState(false);
  const [posicion, setPosicion] = useState(0);
  // Lo que se prepara en la barra izquierda: { elementos, editando }
  const borrador = useBorrador(userData.groupId, "videos");
  const delServicio = useVideosDelServicio(userData.groupId);
  const fondos = useFondosVideo(userData.groupId);
  const listas = useListas(userData.groupId, "videos");

  // Lista de videos guardados de la iglesia
  useEffect(() => {
    if (!userData?.groupId) return;

    const unsubscribe = onSnapshot(
      colIglesia(userData.groupId, VIDEOS),
      (snapshot) => {
        const data = snapshot.docs
          .map((documento) => ({ id: documento.id, ...documento.data() }))
          .sort((a, b) => String(a.titulo).localeCompare(String(b.titulo)));
        setVideos(data);
      },
      (error) => {
        console.error("Error al cargar los videos:", error);
        showNotif("error", "No se pudieron cargar los videos");
      }
    );

    return () => unsubscribe();
  }, [userData?.groupId]);

  // Manda una orden a la pantalla. La marca de tiempo permite al proyector
  // calcular el desfase si la orden llega con retraso.
  const enviarOrden = useCallback(
    (datos) => {
      set(ref(database, `displayVideo/${userData.groupId}`), {
        fuente: "youtube",
        marcaTiempo: Date.now(),
        ...datos,
      });
    },
    [userData?.groupId]
  );

  const encenderVideo = (estado) => {
    if (!exigirTurno()) return;
    const nuevoEstado = estado ?? !visibleVideo;
    setVisibleVideo(nuevoEstado);

    set(ref(database, `displayVisibleVideo/${userData.groupId}`), {
      visibleVideo: nuevoEstado,
      timestamp: Date.now(),
    });
  };

  // Guardar un enlace nuevo
  const guardarVideo = async () => {
    const videoId = idDeYouTube(enlace);

    if (!videoId) {
      showNotif("error", "Ese enlace de YouTube no se reconoce");
      return;
    }

    if (!titulo.trim()) {
      showNotif("warning", "Ponle un nombre para reconocerlo después");
      return;
    }

    try {
      await addDoc(colIglesia(userData.groupId, VIDEOS), {
        titulo: titulo.trim(),
        url: enlace.trim(),
        videoId,
        createdAt: serverTimestamp(),
      });

      setTitulo("");
      setEnlace("");
      showNotif("success", "Video guardado");
    } catch (error) {
      console.error("Error al guardar el video:", error);
      showNotif("error", "No se pudo guardar el video");
    }
  };

  const eliminarVideo = async (video) => {
    const accepted = await confirmAction(`¿Eliminar "${video.titulo}"?`);
    if (!accepted) return;

    try {
      await deleteDoc(docIglesia(userData.groupId, VIDEOS, video.id));

      if (enPantalla?.id === video.id) {
        setEnPantalla(null);
        setReproduciendo(false);
      }
      if (delServicio.some((v) => v.id === video.id)) {
        await guardarVideosDelServicio(userData.groupId, delServicio.filter((v) => v.id !== video.id));
      }
      if (estaMarcado(video)) await preparar(alternarVideo(borrador.elementos, elementoYouTube(video)));

      showNotif("success", "Video eliminado");
    } catch (error) {
      console.error("Error al eliminar el video:", error);
      showNotif("error", "No se pudo eliminar el video");
    }
  };

  // Mandar el video a la pantalla y arrancarlo
  const proyectar = (video) => {
    if (!exigirTurno()) return;
    setEnPantalla(video);
    setPosicion(0);
    setReproduciendo(true);

    enviarOrden({
      videoId: video.videoId,
      titulo: video.titulo,
      estado: "reproduciendo",
      posicion: 0,
    });

    encenderVideo(true);
    showNotif("success", `▶️ ${video.titulo}`);
  };

  const alternarReproduccion = () => {
    if (!enPantalla || !exigirTurno()) return;

    const nuevoEstado = !reproduciendo;
    setReproduciendo(nuevoEstado);

    enviarOrden({
      videoId: enPantalla.videoId,
      titulo: enPantalla.titulo,
      estado: nuevoEstado ? "reproduciendo" : "pausado",
      posicion,
    });
  };

  const moverA = (segundos) => {
    if (!enPantalla || !exigirTurno()) return;

    setPosicion(segundos);

    enviarOrden({
      videoId: enPantalla.videoId,
      titulo: enPantalla.titulo,
      estado: reproduciendo ? "reproduciendo" : "pausado",
      posicion: segundos,
    });
  };

  // Preparar y usar un servicio no toca la pantalla, así que no pide turno.
  const intentar = async (accion) => {
    try {
      await accion();
      return true;
    } catch (error) {
      console.error("Error al guardar el servicio:", error);
      showNotif("error", "No se pudo guardar el cambio");
      return false;
    }
  };

  const preparar = (elementos, editando = borrador.editando) =>
    intentar(() => guardarBorrador(userData.groupId, "videos", { elementos, editando }));
  const dejarDePreparar = () => intentar(() => guardarBorrador(userData.groupId, "videos", BORRADOR_VACIO));

  const estaMarcado = (video) => borrador.elementos.some((e) => mismoVideo(e, elementoYouTube(video)));

  const crearServicio = async (nombre) => {
    const { editando, elementos } = borrador;
    const hecho = await intentar(() => guardarLista(userData.groupId, { id: editando?.id, medio: "videos", tipo: "servicio", nombre, elementos }));
    if (!hecho) return;
    showNotif("success", editando ? "Servicio actualizado" : "Servicio creado");
    dejarDePreparar();
  };

  const claves = (grupo) => grupo.map((e) => e.id).sort().join();

  // Pasa los videos de un servicio guardado a la columna derecha, para proyectarlos
  const usarServicio = async (lista) => {
    const ahora = [...delServicio, ...fondos.filter((f) => f.hoy)];
    if (ahora.length && claves(ahora) !== claves(lista.elementos)) {
      if (!(await confirmAction(`¿Poner «${lista.nombre}» en el servicio? Reemplaza los videos que están ahora.`))) return;
    }
    const hecho = await intentar(async () => {
      await guardarVideosDelServicio(
        userData.groupId,
        lista.elementos.filter((e) => e.clase === "youtube").map((e) => ({ id: e.id, titulo: e.nombre, videoId: e.videoId }))
      );
      const suyos = new Set(lista.elementos.filter((e) => e.clase === "fondo").map((e) => e.id));
      await Promise.all(fondos.filter((f) => Boolean(f.hoy) !== suyos.has(f.id)).map((f) => marcarParaHoy(userData.groupId, f.id, suyos.has(f.id))));
    });
    if (hecho) showNotif("success", `«${lista.nombre}» está en el servicio`);
  };

  // El lápiz: abre un servicio guardado en la barra izquierda
  const editarServicio = async (lista) => {
    if (borrador.elementos.length && borrador.editando?.id !== lista.id) {
      if (!(await confirmAction(`¿Editar «${lista.nombre}»? Se pierde lo que estás preparando.`))) return;
    }
    preparar(lista.elementos, { id: lista.id, nombre: lista.nombre });
  };

  const eliminarLista = async (lista) => {
    if (!(await confirmAction(`¿Eliminar «${lista.nombre}»? Los videos siguen guardados.`))) return;
    if ((await intentar(() => borrarLista(userData.groupId, lista.id))) && borrador.editando?.id === lista.id) dejarDePreparar();
  };

  const panel = (
    <PanelServicio
      key={borrador.editando?.id ?? "nuevo"}
      elementos={borrador.elementos.map((e) => ({ clave: `${e.clase}-${e.id}`, nombre: e.nombre, miniatura: e.miniatura }))}
      alMover={(e, paso) => preparar(mover(borrador.elementos, borrador.elementos.findIndex((v) => `${v.clase}-${v.id}` === e.clave), paso))}
      alQuitar={(e) => preparar(borrador.elementos.filter((v) => `${v.clase}-${v.id}` !== e.clave))}
      editando={borrador.editando}
      alGuardar={crearServicio}
      alCancelar={dejarDePreparar}
    />
  );

  // Los videos de YouTube de la columna derecha se manejan con los controles de
  // esta sección; tocar el que está en pantalla lo quita.
  const youTube = {
    estaAlAire: (video) => Boolean(visibleVideo) && enPantalla?.videoId === video.videoId,
    alProyectar: (video) => (youTube.estaAlAire(video) ? encenderVideo(false) : proyectar(video)),
  };

  // Visibilidad del título y del ticker, por si se quieren dejar encima
  const toggleVisibleTitulo = () => {
    if (!exigirTurno()) return;
    const nuevoEstado = !visibleTitulo;
    setVisibleTitulo(nuevoEstado);

    update(ref(database, `displayVisibleTitulo/${userData.groupId}`), {
      visibleTitulo: nuevoEstado,
      timestamp: Date.now(),
    });
  };

  const toggleVisibleTicker = () => {
    if (!exigirTurno()) return;
    const nuevoEstado = !visibleTicker;
    setVisibleTicker(nuevoEstado);

    set(ref(database, `displayVisibleTicker/${userData.groupId}`), {
      visibleTicker: nuevoEstado,
      timestamp: Date.now(),
    });
  };

  // Pausar y mover el video: en el encabezado (celular) o en la columna de la
  // derecha (computador).
  const controlesReproduccion = enPantalla && (
    <div className="flex items-center gap-2 pb-2">
      <button
        onClick={alternarReproduccion}
        className="px-4 py-2 rounded bg-app-main text-app-cabina font-bold flex items-center gap-1"
      >
        {reproduciendo ? (
          <>
            <PauseIcon className="w-5 h-5" /> Pausar
          </>
        ) : (
          <>
            <PlayIcon className="w-5 h-5" /> Reproducir
          </>
        )}
      </button>

      <input
        type="range"
        min="0"
        max="3600"
        step="5"
        value={posicion}
        onChange={(e) => moverA(Number(e.target.value))}
        className="min-w-0 flex-1 accent-app-main"
        title="Mover el video"
      />

      <span className="text-xs text-app-muted w-12 text-right">
        {enMinutos(posicion)}
      </span>
    </div>
  );

  // Ocupa al menos todo el alto, para que el crédito de Pixabay quede al pie
  const centro = (
    <div className={`flex flex-1 flex-col ${enGuia ? "min-h-pantalla" : ""}`}>
      <div role="group" aria-label="Origen de los videos" className="flex gap-2 p-2 sm:px-4">
        {[
          ["youtube", "Videos de YouTube"],
          ["fondos", "Videos de fondo"],
        ].map(([id, nombre]) => (
          <button key={id} type="button" aria-pressed={origen === id} onClick={() => setOrigen(id)} className={tecla(origen === id)}>
            {nombre}
          </button>
        ))}
      </div>

      <div className="px-2 pb-2 empty:hidden sm:px-4">
        <TarjetasListas titulo="Mis servicios" listas={listas} alTocar={usarServicio} alEditar={editarServicio} alEliminar={eliminarLista} />
      </div>

      {/* Buscar y guardar videos de Pixabay para el fondo y para proyectar */}
      {origen === "fondos" && <BuscadorVideos />}

      <div hidden={origen !== "youtube"}>
        <div className="p-2 sm:p-4 grid grid-cols-1 gap-4">
          {/* AGREGAR */}
          <div className="bg-app-cabina-panel border border-app-cabina-borde rounded-2xl p-3 h-fit">
            <h2 className="font-bold text-app-main mb-2">Agregar un video</h2>

            <input
              type="text"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Nombre para reconocerlo"
              className="w-full mb-2 p-2 rounded border border-app-border text-app-muted focus:outline-none focus:ring-2 focus:ring-app-main"
            />

            <input
              type="text"
              value={enlace}
              onChange={(e) => setEnlace(e.target.value)}
              placeholder="Pega aquí el enlace de YouTube"
              className="w-full p-2 rounded border border-app-border text-app-muted focus:outline-none focus:ring-2 focus:ring-app-main"
            />

            {enlace && !idDeYouTube(enlace) && <p className="text-xs text-app-error mt-1">Ese enlace no parece de YouTube.</p>}

            <button
              onClick={guardarVideo}
              className="w-full mt-2 py-2 rounded bg-app-main text-app-cabina font-bold flex items-center justify-center gap-1"
            >
              <PlusIcon className="w-5 h-5" />
              Guardar video
            </button>

            <p className="text-[11px] text-app-muted mt-2">
              El video se queda en YouTube: aquí solo se guarda el enlace. La pantalla de proyección necesita internet mientras se
              reproduce.
            </p>
          </div>

          {/* LISTA */}
          <div>
            <h2 className="font-bold text-app-main mb-2">Videos guardados ({videos.length})</h2>

            {videos.length === 0 ? (
              <p className="text-app-muted text-sm">Todavía no hay videos guardados.</p>
            ) : (
              <div className="flex flex-col gap-2">
                {videos.map((video) => (
                  <div
                    key={video.id}
                    className={`flex flex-wrap items-center gap-3 border rounded-lg p-2 transition-colors ${
                      enPantalla?.id === video.id ? "border-app-main bg-app-main/10" : "border-app-border hover:border-app-main"
                    }`}
                  >
                    <img src={miniaturaDe(video.videoId)} alt="" className="w-24 h-14 object-cover rounded shrink-0" />

                    <button onClick={() => proyectar(video)} className="flex-1 text-left min-w-0">
                      <span className="block font-semibold text-app-main truncate">{video.titulo}</span>
                      <span className="text-xs text-app-muted">{enPantalla?.id === video.id ? "en pantalla" : "Tocar para proyectar"}</span>
                    </button>

                    <BotonesFicha
                      marcado={estaMarcado(video)}
                      alAlternar={() => preparar(alternarVideo(borrador.elementos, elementoYouTube(video)))}
                      alEliminar={() => eliminarVideo(video)}
                      etiquetaServicio={`Usar en servicio: ${video.titulo}`}
                      etiquetaEliminar={`Eliminar ${video.titulo}`}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div data-cabina data-sin-espacio-nieve className="flex min-h-pantalla flex-col bg-app-cabina text-app-texto">
      {/* ENCABEZADO (sin columna derecha) */}
      {!enGuia && (
      <div className="sticky top-0 border-b border-app-main bg-app-light z-10 px-2">
        <div className="-mx-2">
          <FranjaTurno />
        </div>
        <div className="flex items-center justify-between gap-2 py-2">
          <h1 className={`font-bold text-app-main items-center gap-1 truncate ${enPantalla ? "flex" : "hidden lg:flex"}`}>
            <VideoCameraIcon className="w-5 h-5 shrink-0" />
            <span className="truncate">
              {enPantalla ? enPantalla.titulo : "Video"}
            </span>
          </h1>

          <div className="flex items-center gap-2 shrink-0 ml-auto">

            <button onClick={toggleVisibleTicker} title="Ticker">
              <TagIcon
                className={`w-7 h-7 ${
                  visibleTicker ? "text-app-main" : "text-app-muted"
                }`}
              />
            </button>

            <button onClick={toggleVisibleTitulo} title="Título">
              <BookmarkIcon
                className={`w-7 h-7 ${
                  visibleTitulo ? "text-app-accent" : "text-app-muted"
                }`}
              />
            </button>

            <BotonImagen visible={visibleImagen} onClick={toggleVisibleImagen} tamano="w-7 h-7" />

            <button
              onClick={() => encenderVideo()}
              title={
                visibleVideo
                  ? "Quitar el video de la pantalla"
                  : "Mostrar el video en la pantalla"
              }
            >
              <VideoCameraIcon
                className={`w-7 h-7 ${
                  visibleVideo ? "text-app-main" : "text-app-muted"
                }`}
              />
            </button>
          </div>
        </div>

        {controlesReproduccion}
      </div>
      )}

      {enGuia ? (
        <DosColumnas fija nombre="Preparar" lista={panel}>
          {centro}
        </DosColumnas>
      ) : (
        <>
          <div className="flex flex-1 flex-col">{centro}</div>
          <BandejaHoy titulo="Servicio">
            <div className="flex flex-col gap-4">
              <VideosHoy youTube={youTube} />
              {panel}
            </div>
          </BandejaHoy>
        </>
      )}

      {enGuia && (
        <BarraDeVista youTube={youTube}>
          <div data-controles-video className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => encenderVideo()}
              aria-pressed={Boolean(visibleVideo)}
              className={`flex h-10 items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold transition ${
                visibleVideo ? "border-app-main bg-app-main/10 text-app-main" : "border-app-border text-app-muted"
              }`}
            >
              <VideoCameraIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
              {visibleVideo ? "Quitar el video" : "Mostrar el video"}
            </button>
            {controlesReproduccion}
          </div>
        </BarraDeVista>
      )}
    </div>
  );
}
