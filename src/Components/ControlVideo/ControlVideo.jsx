import { useState, useEffect, useCallback } from "react";
import { ref, set } from "firebase/database";
import { addDoc, deleteDoc, onSnapshot, serverTimestamp } from "firebase/firestore";
import { ref as storageRef, deleteObject } from "firebase/storage";
import { httpsCallable } from "firebase/functions";
import { CalendarDaysIcon, GlobeAltIcon, LinkIcon, PauseIcon, PlayIcon, TrashIcon, VideoCameraIcon } from "@heroicons/react/24/solid";
import { database, storage, functions } from "../Firebase/Firebase";
import { colIglesia, docIglesia, FONDOS, VIDEOS } from "../Firebase/RutasIglesia";
import { idDeYouTube } from "../Video/YouTube";
import GaleriaVideos from "../Video/GaleriaVideos.jsx";
import AgregarVideo from "../Video/AgregarVideo.jsx";
import PanelAgregar from "../Video/PanelAgregar.jsx";
import { useAppContext } from "../Context/AppContext";
import { useAuth } from "../../Components/Context/AuthContext";
import FranjaTurno from "../Cronograma/FranjaTurno.jsx";
import { useTurno } from "../Hooks/useTurno.js";
import BarraDeVista from "../PantallaGuia/BarraDeVista.jsx";
import BotonesTemplo from "../PantallaGuia/BotonesTemplo.jsx";
import MiniPantalla from "../PantallaGuia/MiniPantalla.jsx";
import { useEnGuia } from "../PantallaGuia/AccionesGuia.js";
import BuscadorVideos from "../Imagenes/BuscadorVideos.jsx";
import BandejaHoy from "../Imagenes/BandejaHoy.jsx";
import Buscando from "../Imagenes/Buscando.jsx";
import Accesos from "../Imagenes/Accesos.jsx";
import PanelOpciones from "../Imagenes/PanelOpciones.jsx";
import PanelGuardar from "../Imagenes/PanelGuardar.jsx";
import PanelEliminar from "../Imagenes/PanelEliminar.jsx";
import PanelServicio from "../Servicio/PanelServicio.jsx";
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
import { elementoFondo, elementoYouTube } from "../Servicio/elementosVideo.js";
import DosColumnas from "../TextoProyectable/DosColumnas.jsx";
import SelectorFondo from "../Fondos/SelectorFondo.jsx";
import VideosHoy from "../Fondos/VideosHoy.jsx";
import { useFondosVideo } from "../Fondos/useFondosVideo.js";
import { useFondoTemplo } from "../Fondos/useFondoTemplo.js";
import { marcarParaHoy, ponerVideo, quitarVideo } from "../Fondos/accionesFondo.js";
import { videoAlAire } from "../Fondos/utilesFondo.js";
import { apagarImagen } from "../Predica/accionesPredica.js";

const OPCIONES = [
  ["servicio", "Crear servicio", CalendarDaysIcon],
  ["agregar", "Agregar video", LinkIcon],
  ["internet", "Buscar en internet", GlobeAltIcon],
  ["eliminar", "Eliminar videos", TrashIcon],
];

// Cómo se distingue un video entre los de YouTube y los de fondo
const claveDe = (video) => `${video.clase}-${video.id}`;

// Convierte segundos a m:ss
const enMinutos = (segundos) => {
  const total = Math.max(0, Math.floor(segundos || 0));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
};

export default function ControlVideo() {
  const { userData } = useAuth();
  const { visibleVideo, setVisibleVideo, setVisibleImagen, showNotif, confirmAction } = useAppContext();

  // Solo quien tiene el turno del cronograma (o un pastor) envía a la pantalla.
  // Guardar y borrar videos sí se puede siempre: es preparar, no proyectar.
  const { exigirTurno } = useTurno();
  const enGuia = useEnGuia();

  // Los enlaces de YouTube guardados; null mientras cargan
  const [videos, setVideos] = useState(null);
  const fondos = useFondosVideo(userData.groupId);
  const fondo = useFondoTemplo(userData.groupId);
  const listas = useListas(userData.groupId, "videos");
  const borrador = useBorrador(userData.groupId, "videos");
  const delServicio = useVideosDelServicio(userData.groupId);

  // Lo elegido en la barra izquierda: null | "servicio" | "agregar" | "internet" | "eliminar"
  const [opcion, setOpcion] = useState(null);
  // Qué muestra el centro sin nada elegido: "fotos" (la galería) | "servicios"
  const [ver, setVer] = useState("fotos");
  const [titulo, setTitulo] = useState("");
  const [enlace, setEnlace] = useState("");
  // Los enlaces pasados a la lista, y el avance mientras se guardan
  const [porAgregar, setPorAgregar] = useState([]);
  const [agregando, setAgregando] = useState(null);
  const [porGuardar, setPorGuardar] = useState([]);
  const [guardando, setGuardando] = useState(null);
  const [porEliminar, setPorEliminar] = useState([]);
  const [eliminando, setEliminando] = useState(null);

  const [enPantalla, setEnPantalla] = useState(null);
  const [reproduciendo, setReproduciendo] = useState(false);
  const [posicion, setPosicion] = useState(0);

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
        setVideos([]);
      }
    );

    return () => unsubscribe();
  }, [userData?.groupId]);

  // YouTube y fondos, juntos
  const galeria = [...(videos ?? []).map(elementoYouTube), ...fondos.map(elementoFondo)].map((video) => ({ ...video, clave: claveDe(video) }));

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

  // Mandar el video de YouTube a la pantalla y arrancarlo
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
    showNotif("success", video.titulo);
  };

  // Los de YouTube se manejan con los controles de esta sección; tocar el que está
  // en pantalla lo quita. También lo usan los de la columna derecha.
  const youTube = {
    estaAlAire: (video) => Boolean(visibleVideo) && enPantalla?.videoId === video.videoId,
    alProyectar: (video) => (youTube.estaAlAire(video) ? encenderVideo(false) : proyectar(video)),
  };

  const fondoAlAire = (video) => videoAlAire(fondo)?.url === video.url;
  const estaAlAire = (video) => (video.clase === "fondo" ? fondoAlAire(video) : youTube.estaAlAire(video));

  // Un video de fondo queda en bucle detrás del texto; tocarlo otra vez lo quita.
  const alternarFondo = async (video) => {
    if (!exigirTurno()) return;
    try {
      if (fondoAlAire(video)) {
        await quitarVideo(userData.groupId, fondo.oscuro);
        return;
      }
      // Imagen y Video se excluyen
      setVisibleImagen(false);
      await apagarImagen(userData.groupId);
      await ponerVideo(userData.groupId, { url: video.url, miniatura: video.miniatura, oscuro: fondo.oscuro });
    } catch (error) {
      console.error("Error al proyectar el video:", error);
      showNotif("error", "Error al proyectar el video");
    }
  };

  const tocarVideo = (video) =>
    video.clase === "fondo" ? alternarFondo(video) : youTube.alProyectar({ id: video.id, titulo: video.nombre, videoId: video.videoId });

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

  // Preparar, guardar y borrar no tocan la pantalla, así que no piden turno.
  const intentar = async (accion) => {
    try {
      await accion();
      return true;
    } catch (error) {
      console.error("Error al guardar:", error);
      showNotif("error", "No se pudo guardar el cambio");
      return false;
    }
  };

  const preparar = (elementos, editando = borrador.editando) =>
    intentar(() => guardarBorrador(userData.groupId, "videos", { elementos, editando }));

  const salir = () => {
    setOpcion(null);
    setVer("fotos");
  };

  const dejarDePreparar = () => {
    setOpcion(null);
    return intentar(() => guardarBorrador(userData.groupId, "videos", BORRADOR_VACIO));
  };

  const elegir = (nueva) => {
    // Si quedó un servicio a medio editar (se salió de la sección), se empieza uno nuevo.
    if (nueva === "servicio" && borrador.editando) preparar([], null);
    if (nueva === "agregar") {
      setTitulo("");
      setEnlace("");
      setPorAgregar([]);
    }
    if (nueva === "internet") setPorGuardar([]);
    if (nueva === "eliminar") setPorEliminar([]);
    setOpcion(nueva);
    setVer("fotos");
  };

  // Tocar un video mientras se elige lo pone o lo quita
  const marcar = (video) => {
    if (opcion === "eliminar") {
      setPorEliminar((previas) => (previas.includes(video.clave) ? previas.filter((c) => c !== video.clave) : [...previas, video.clave]));
      return;
    }
    const estaba = borrador.elementos.some((e) => claveDe(e) === video.clave);
    const elemento = Object.fromEntries(Object.entries(video).filter(([campo]) => campo !== "clave"));
    preparar(estaba ? borrador.elementos.filter((e) => claveDe(e) !== video.clave) : [...borrador.elementos, elemento]);
  };

  // Enlaces nuevos: pasan a la lista (sin repetir) y se guardan juntos
  const pasarALaLista = () => {
    const videoId = idDeYouTube(enlace);
    if (!videoId || !titulo.trim()) return false;
    if (porAgregar.some((v) => v.videoId === videoId)) {
      showNotif("warning", "Ese video ya está en la lista");
      return false;
    }
    if (videos?.some((v) => v.videoId === videoId)) {
      showNotif("warning", "Ya tienes ese video en tu galería");
      return false;
    }
    setPorAgregar((previos) => [...previos, { videoId, titulo: titulo.trim(), url: enlace.trim() }]);
    setTitulo("");
    setEnlace("");
    return true;
  };

  const guardarAgregados = async () => {
    const total = porAgregar.length;
    let van = 0;
    try {
      for (const video of porAgregar) {
        setAgregando({ van: van + 1, total });
        await addDoc(colIglesia(userData.groupId, VIDEOS), { ...video, createdAt: serverTimestamp() });
        van += 1;
        setPorAgregar((previos) => previos.filter((otro) => otro.videoId !== video.videoId));
      }
      showNotif("success", total > 1 ? "Videos guardados" : "Video guardado");
      salir();
    } catch (error) {
      console.error("Error al guardar el video:", error);
      showNotif("error", `Solo se guardaron ${van} de ${total}`);
    } finally {
      setAgregando(null);
    }
  };

  // Los de internet: el servidor descarga cada elegido, uno por uno
  const alternarPorGuardar = (video) =>
    setPorGuardar((previos) => (previos.some((otro) => otro.id === video.id) ? previos.filter((otro) => otro.id !== video.id) : [...previos, video]));

  const guardarDeInternet = async () => {
    const total = porGuardar.length;
    let van = 0;
    try {
      for (const { id, tema, pagina } of porGuardar) {
        setGuardando({ van: van + 1, total });
        await httpsCallable(functions, "guardarFondoPixabay")({ tema, pagina, id });
        van += 1;
        setPorGuardar((previos) => previos.filter((otro) => otro.id !== id));
      }
      showNotif("success", total > 1 ? "Videos guardados" : "Video guardado");
      salir();
    } catch (error) {
      console.error("Error al guardar de internet:", error);
      // El servidor dice por qué (por ejemplo, que ya no caben más); si no, cuántos entraron.
      showNotif("error", error?.code === "functions/resource-exhausted" ? error.message : `Solo se guardaron ${van} de ${total}`);
    } finally {
      setGuardando(null);
    }
  };

  // Eliminar varios, con una sola pregunta
  const elegidosParaEliminar = porEliminar.map((clave) => galeria.find((video) => video.clave === clave)).filter(Boolean);

  const dejarDeEliminar = () => {
    setPorEliminar([]);
    setOpcion(null);
  };

  const borrarVideo = async (video) => {
    if (video.clase === "youtube") {
      await deleteDoc(docIglesia(userData.groupId, VIDEOS, video.id));
      if (enPantalla?.id === video.id) {
        setEnPantalla(null);
        setReproduciendo(false);
      }
      return;
    }
    // Un video que se borra no puede seguir de fondo: la pantalla quedaría negra.
    if (fondo.url === video.url) await quitarVideo(userData.groupId, fondo.oscuro);
    const ficha = fondos.find((f) => f.id === video.id);
    // El archivo puede no existir ya; eso no debe impedir borrar la ficha.
    if (ficha?.storagePath) {
      try {
        await deleteObject(storageRef(storage, ficha.storagePath));
      } catch (error) {
        console.warn("No se pudo borrar el archivo:", error.message);
      }
    }
    await deleteDoc(docIglesia(userData.groupId, FONDOS, video.id));
  };

  const eliminarElegidos = async () => {
    const total = elegidosParaEliminar.length;
    const cuales = total === 1 ? "este video" : `estos ${total} videos`;
    if (!(await confirmAction(`¿Eliminar definitivamente ${cuales}?`))) return;
    // Quitar de la pantalla el que está de fondo sí pide turno.
    if (elegidosParaEliminar.some((v) => v.clase === "fondo" && v.url === fondo.url) && !exigirTurno()) return;

    const borrados = new Set();
    try {
      for (const video of elegidosParaEliminar) {
        setEliminando({ van: borrados.size + 1, total });
        await borrarVideo(video);
        borrados.add(video.clave);
      }
      showNotif("success", total === 1 ? "Video eliminado" : "Videos eliminados");
      dejarDeEliminar();
    } catch (error) {
      console.error("Error al eliminar:", error);
      showNotif("error", `Solo se eliminaron ${borrados.size} de ${total}`);
      setPorEliminar((previas) => previas.filter((clave) => !borrados.has(clave)));
    } finally {
      setEliminando(null);
      const preparados = borrador.elementos.filter((e) => !borrados.has(claveDe(e)));
      if (preparados.length !== borrador.elementos.length) preparar(preparados);
      const enServicio = delServicio.filter((v) => !borrados.has(`youtube-${v.id}`));
      if (enServicio.length !== delServicio.length) intentar(() => guardarVideosDelServicio(userData.groupId, enServicio));
    }
  };

  // Servicios guardados
  const crearServicio = async (nombre) => {
    const { editando, elementos } = borrador;
    const hecho = await intentar(() => guardarLista(userData.groupId, { id: editando?.id, medio: "videos", tipo: "servicio", nombre, elementos }));
    if (!hecho) return;
    showNotif("success", editando ? "Servicio actualizado" : "Servicio creado");
    dejarDePreparar();
    setVer("servicios");
  };

  // Los videos de una tarjeta que todavía existen
  const vigentes = (lista) => lista.elementos.filter((e) => videos === null || galeria.some((v) => v.clave === claveDe(e)));

  const claves = (grupo) => grupo.map((e) => e.id).sort().join();

  // Pasa los videos de un servicio guardado a la columna derecha, para proyectarlos
  const usarServicio = async (lista) => {
    const elementos = vigentes(lista);
    const ahora = [...delServicio, ...fondos.filter((f) => f.hoy)];
    if (ahora.length && claves(ahora) !== claves(elementos)) {
      if (!(await confirmAction(`¿Poner «${lista.nombre}» en el servicio? Reemplaza los videos que están ahora.`))) return;
    }
    const hecho = await intentar(async () => {
      await guardarVideosDelServicio(
        userData.groupId,
        elementos.filter((e) => e.clase === "youtube").map((e) => ({ id: e.id, titulo: e.nombre, videoId: e.videoId }))
      );
      const suyos = new Set(elementos.filter((e) => e.clase === "fondo").map((e) => e.id));
      await Promise.all(fondos.filter((f) => Boolean(f.hoy) !== suyos.has(f.id)).map((f) => marcarParaHoy(userData.groupId, f.id, suyos.has(f.id))));
    });
    if (hecho) showNotif("success", `«${lista.nombre}» está en el servicio`);
  };

  // El lápiz: abre un servicio guardado en la barra izquierda
  const editarServicio = async (lista) => {
    if (borrador.elementos.length && borrador.editando?.id !== lista.id) {
      if (!(await confirmAction(`¿Editar «${lista.nombre}»? Se pierde lo que estás preparando.`))) return;
    }
    preparar(vigentes(lista), { id: lista.id, nombre: lista.nombre });
    setOpcion("servicio");
    setVer("fotos");
  };

  const eliminarLista = async (lista) => {
    if (!(await confirmAction(`¿Eliminar «${lista.nombre}»? Los videos siguen guardados.`))) return;
    if ((await intentar(() => borrarLista(userData.groupId, lista.id))) && borrador.editando?.id === lista.id) dejarDePreparar();
  };

  // Lo propio de la opción elegida
  const detalle =
    opcion === "servicio" ? (
      <PanelServicio
        key={borrador.editando?.id ?? "nuevo"}
        ayuda="Toca los videos y aparecerán aquí."        elementos={borrador.elementos.map((e) => ({ clave: claveDe(e), nombre: e.nombre, miniatura: e.miniatura }))}
        alMover={(e, paso) => preparar(mover(borrador.elementos, borrador.elementos.findIndex((v) => claveDe(v) === e.clave), paso))}
        alQuitar={(e) => preparar(borrador.elementos.filter((v) => claveDe(v) !== e.clave))}
        editando={borrador.editando}
        alGuardar={crearServicio}
        alCancelar={dejarDePreparar}
      />
    ) : opcion === "agregar" ? (
      <PanelAgregar
        elegidos={porAgregar}
        progreso={agregando}
        alQuitar={(videoId) => setPorAgregar((previos) => previos.filter((v) => v.videoId !== videoId))}
        alGuardar={guardarAgregados}
        alCancelar={salir}
      />
    ) : opcion === "internet" ? (
      <PanelGuardar
        ayuda="Toca los videos que quieras guardar."
        elegidas={porGuardar}
        progreso={guardando}
        alQuitar={(id) => setPorGuardar((previos) => previos.filter((otro) => otro.id !== id))}
        alGuardar={guardarDeInternet}
        alCancelar={salir}
      />
    ) : opcion === "eliminar" ? (
      <PanelEliminar
        titulo="Eliminar videos"
        ayuda="Toca los videos que quieras eliminar."
        elegidas={elegidosParaEliminar.map((v) => ({ id: v.clave, name: v.nombre, url: v.miniatura }))}
        progreso={eliminando}
        alQuitar={(clave) => setPorEliminar((previas) => previas.filter((otra) => otra !== clave))}
        alEliminar={eliminarElegidos}
        alCancelar={dejarDeEliminar}
      />
    ) : null;

  const marcadas = opcion === "servicio" ? borrador.elementos.map(claveDe) : opcion === "eliminar" ? porEliminar : null;

  // Pausar y mover el video de YouTube: en el computador, en la columna derecha
  const controlesReproduccion = enPantalla && (
    <div className="flex items-center gap-2">
      <button type="button" onClick={alternarReproduccion} className="flex items-center gap-1 rounded-xl bg-app-main px-4 py-2 font-bold text-app-cabina">
        {reproduciendo ? (
          <>
            <PauseIcon className="h-5 w-5" /> Pausar
          </>
        ) : (
          <>
            <PlayIcon className="h-5 w-5" /> Reproducir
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
      <span className="w-12 text-right text-xs text-app-muted">{enMinutos(posicion)}</span>
    </div>
  );

  const controlesVideo = (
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
  );

  const opciones = (
    <PanelOpciones opcion={opcion} alElegir={elegir} botones={OPCIONES}>
      {enGuia ? detalle : null}
    </PanelOpciones>
  );

  const accesos = marcadas === null ? <Accesos ver={ver} alVer={setVer} solo={["servicios"]} /> : null;

  // Ocupa al menos todo el alto, para que el crédito de Pixabay quede al pie
  const centro = (
    <div className={`flex flex-1 flex-col gap-3 p-3 sm:p-4 ${enGuia ? "min-h-pantalla" : ""}`}>
      {!enGuia && (
        <>
          <h1 className="hidden text-lg font-bold text-app-main lg:block">Video</h1>
          {opciones}
        </>
      )}

      {opcion === "agregar" ? (
        <>
          <AgregarVideo
            enlace={enlace}
            titulo={titulo}
            alCambiarEnlace={setEnlace}
            alCambiarTitulo={setTitulo}
            alPasar={pasarALaLista}
            ocupado={Boolean(agregando)}
          />
          {!enGuia && detalle}
        </>
      ) : opcion === "internet" ? (
        <BuscadorVideos
          elegidos={porGuardar}
          guardados={fondos.length}
          yaGuardado={(id) => fondos.some((f) => f.id === `pixabay-${id}`)}
          alAlternar={alternarPorGuardar}
        />
      ) : ver === "servicios" && marcadas === null ? (
        <TarjetasListas
          titulo="Mis servicios"
          primeros={accesos}
          vacio="Aún no tienes servicios. Toca «Crear servicio»."
          listas={listas}
          alTocar={usarServicio}
          alEditar={editarServicio}
          alEliminar={eliminarLista}
        />
      ) : videos === null ? (
        <Buscando texto="Cargando videos…" />
      ) : (
        <GaleriaVideos
          videos={galeria}
          primeros={accesos}
          marcadas={marcadas}
          paraEliminar={opcion === "eliminar"}
          estaAlAire={estaAlAire}
          alProyectar={tocarVideo}
          alMarcar={marcar}
        />
      )}
    </div>
  );

  // En el celular, lo que se arma va en la bandeja de abajo (agregar, bajo el formulario)
  const enBandeja = opcion === "agregar" ? null : detalle;
  const hayServicio = delServicio.length > 0 || fondos.some((f) => f.hoy);

  return (
    <div data-cabina data-sin-espacio-nieve className="flex min-h-pantalla flex-col bg-app-cabina text-app-texto">
      {enGuia ? (
        <DosColumnas fija nombre="Opciones" lista={opciones}>
          {centro}
        </DosColumnas>
      ) : (
        <>
          <div className="sticky top-0 z-10">
            <FranjaTurno />
          </div>
          <section aria-label="En el templo" className="flex flex-col gap-2 border-b border-app-cabina-borde bg-app-cabina-lado p-3">
            <div className="mx-auto flex w-full max-w-sm flex-col gap-2">
              <MiniPantalla />
              <BotonesTemplo />
              <SelectorFondo />
              {controlesVideo}
            </div>
          </section>
          <div className="flex flex-1 flex-col">{centro}</div>
          {(enBandeja || hayServicio) && (
            <BandejaHoy titulo={enBandeja ? "Ver lo que llevas" : "Servicio"}>{enBandeja ?? <VideosHoy youTube={youTube} />}</BandejaHoy>
          )}
        </>
      )}

      {enGuia && <BarraDeVista youTube={youTube}>{controlesVideo}</BarraDeVista>}
    </div>
  );
}
