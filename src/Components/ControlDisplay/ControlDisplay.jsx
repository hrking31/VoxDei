import { useEffect, useState, useRef, useCallback } from "react";
import { onValue, ref } from "firebase/database";
import { database, auth } from "../Firebase/Firebase";
import { useAppContext } from "../Context/AppContext";
import TickerAnimacion from "../TickerAnimacion/TickerAnimacion";
import { TAMANOS_PANTALLA } from "./tamanosPantalla.js";
import { useAuth } from "../../Components/Context/AuthContext";
import useScreenType from "../../Components/Hooks/useScreenType.js";
import {
  fondoDe,
  sombraDe,
  escalar,
  estiloMarcaAgua,
} from "../Estilos/EstilosProyeccion";
import { cargarApiYouTube, TOLERANCIA_SEGUNDOS } from "../Video/YouTube";
import { ArrowsPointingOutIcon } from "@heroicons/react/24/outline";
import { Simbolo } from "../Logo/Logo.jsx";
import { avisoBiblia } from "../LibrosBiblia/avisosBiblia.js";
import PantallaEspera from "../PantallaEspera/PantallaEspera.jsx";
import { alineacionValida, bloqueDeMensaje } from "./alineacionMensaje.js";
import ResumenPuntos from "./ResumenPuntos.jsx";
import ImagenCompleta from "./ImagenCompleta.jsx";
import FondoPantalla, { CapaOscura } from "../Fondos/FondoPantalla.jsx";
import { fondoDeNodo, fondoValido, videoAlAire } from "../Fondos/utilesFondo.js";
import TextoAjustado from "./TextoAjustado.jsx";
import { usePresenciaPantalla } from "../PantallaTemplo/usePresenciaPantalla.js";

export default function DisplayView() {
  const [visible, setVisible] = useState(true);
  const screenType = useScreenType();
  const [display, setDisplay] = useState("");
  const [ticker, setTicker] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [tituloPredica, setTituloPredica] = useState("");
  const [mensajePredica, setMensajePredica] = useState("");
  // El resumen de puntos vistos de Prédica trae su alineación (12-11-2026);
  // los demás mensajes no, y siguen la de Estilos y colores.
  const [alineacionPredica, setAlineacionPredica] = useState(null);
  const [versiculo, setVersiculo] = useState("");
  const [tituloVersiculo, setTituloVersiculo] = useState("");
  const [cita, setCita] = useState("");
  const [versionVersiculo, setVersionVersiculo] = useState("RVR1960");
  // Imágenes: una lista (con una sola entrada si es imagen suelta) y la
  // posición que se está mostrando.
  const [imagenes, setImagenes] = useState([]);
  const [intervaloImagen, setIntervaloImagen] = useState(5000);
  // Video de fondo (el elegido, si se ve, y cuánto se oscurece el fondo con texto encima).
  const [fondo, setFondo] = useState(() => fondoValido(null));
  // «pieza»: la imagen ocupa la pantalla y tapa el texto (las de una prédica). Si no,
  // es una capa de fondo y el texto, si está encendido, va encima.
  const [imagenEsPieza, setImagenEsPieza] = useState(false);
  // La imagen que una prédica puso detrás de su pantalla (viaja con el mensaje o el versículo):
  // no la controlan los botones Imagen y Video.
  const [fondoMensajePredica, setFondoMensajePredica] = useState(null);
  const [fondoVersiculo, setFondoVersiculo] = useState(null);
  const [indiceImagen, setIndiceImagen] = useState(0);
  // Video de YouTube: la orden que llega del panel y el reproductor
  const [video, setVideo] = useState(null);
  const [apiVideoLista, setApiVideoLista] = useState(false);
  // El navegador no deja sonar un video hasta que alguien toca la pantalla.
  // El botón de pantalla completa cuenta como ese toque.
  const [audioPermitido, setAudioPermitido] = useState(false);
  const contenedorVideo = useRef(null);
  const reproductor = useRef(null);
  const {
    visibleTitulo,
    visibleTexto,
    visibleTicker,
    visibleImagen,
    visibleVideo,
    visibleEspera,
    ritmoTicker,
    estilos,
  } = useAppContext();
  const { userData } = useAuth();
  const groupId = userData.groupId;

  // Avisa a los demás equipos que esta pantalla está abierta y en qué modo
  // (oculta, ventana, maximizada o pantalla completa). Lo detecta el hook solo.
  usePresenciaPantalla(groupId, userData.name);

  // Reconexión de las suscripciones en vivo.
  //
  // Realtime Database se reconecta sola tras un corte de red, pero si cancela
  // una suscripción (permiso denegado mientras la sesión cambia, por ejemplo)
  // no la reanuda: la pantalla del templo se quedaba con lo último que vio.
  // Al cancelarse cualquiera, se programa UN reintento que las rehace todas;
  // la ref evita que seis cancelaciones a la vez disparen seis reintentos.
  const [reintento, setReintento] = useState(0);
  const reintentoPendiente = useRef(null);

  const alCortarse = useCallback((error) => {
    console.error("Proyección: se cortó una suscripción", error);
    if (reintentoPendiente.current) return;

    reintentoPendiente.current = setTimeout(() => {
      reintentoPendiente.current = null;
      setReintento((n) => n + 1);
    }, 5000);
  }, []);

  useEffect(() => () => clearTimeout(reintentoPendiente.current), []);

  // Tamaños base según el tipo de pantalla (tabla compartida con la guía del
  // templo): los ajustes de Estilos y colores los multiplican (ver `escalar`).
  const style = TAMANOS_PANTALLA[screenType];

  // Fullscreen Activation
  const activarFullscreen = () => {
    const el = document.documentElement;

    if (el.requestFullscreen) el.requestFullscreen();
    else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen(); // Safari
    else if (el.msRequestFullscreen) el.msRequestFullscreen(); // Edge viejo

    setVisible(false); // Ocultar el botón

    // Este toque es lo que habilita el sonido de los videos: sin él, el
    // navegador los deja mudos.
    setAudioPermitido(true);
    reproductor.current?.unMute?.();
  };

  // Detectar cambio de fullscreen
  useEffect(() => {
    const detectarCambio = () => {
      if (!document.fullscreenElement) {
        // Si el usuario sale de fullscreen → vuelve a mostrar botón
        setVisible(true);
      } else {
        setVisible(false);
      }
    };

    document.addEventListener("fullscreenchange", detectarCambio);
    document.addEventListener("webkitfullscreenchange", detectarCambio);

    return () => {
      document.removeEventListener("fullscreenchange", detectarCambio);
      document.removeEventListener("webkitfullscreenchange", detectarCambio);
    };
  }, []);

  // Display Ticker
  useEffect(() => {
    const tickerRef = ref(database, `displayTicker/${groupId}`);
    const unsubscribe = onValue(
      tickerRef,
      (snapshot) => {
        const data = snapshot.val();
        if (data && typeof data.text === "string") {
          setTicker(data.text);
        }
      },
      alCortarse
    );
    return () => unsubscribe();
  }, [groupId, reintento, alCortarse]);

  //Display Message
  useEffect(() => {
    const messageRef = ref(database, `displayMessage/${groupId}`);
    const unsubscribe = onValue(
      messageRef,
      (snapshot) => {
        const data = snapshot.val();
        if (
          data &&
          typeof data.text === "string" &&
          typeof data.display === "string"
        ) {
          if (data.display === "mensaje") {
            setMensaje(data.text);
            setDisplay(data.display);
          } else {
            setMensajePredica(data.text);
            setFondoMensajePredica(fondoDeNodo(data));
            setAlineacionPredica(alineacionValida(data.alineacion));
            setDisplay(data.display);
          }
        }
      },
      alCortarse
    );
    return () => unsubscribe();
  }, [groupId, reintento, alCortarse]);

  // Display Titulo
  useEffect(() => {
    if (!auth.currentUser) return;

    const tituloRef = ref(database, `displayTitulo/${groupId}`);
    const unsubscribe = onValue(
      tituloRef,
      (snapshot) => {
        const data = snapshot.val();
        if (
          data &&
          typeof data.text === "string" &&
          typeof data.display === "string"
        ) {
          setTituloPredica(data.text);
          setDisplay(data.display);
        }
      },
      alCortarse
    );
    return () => unsubscribe();
  }, [groupId, reintento, alCortarse]);

  // Display Versiculo
  useEffect(() => {
    const versiculoRef = ref(database, `displayVersiculo/${groupId}`);
    const unsubscribe = onValue(
      versiculoRef,
      (snapshot) => {
        const data = snapshot.val();
        if (
          data &&
          (data.titulo === undefined || typeof data.titulo === "string") &&
          typeof data.text === "string" &&
          typeof data.cita === "string" &&
          typeof data.display === "string"
        ) {
          setTituloVersiculo(data.titulo);
          setVersiculo(data.text);
          setCita(data.cita);
          // Sin versión (envíos de antes): la RVR1960, la de siempre.
          setVersionVersiculo(typeof data.version === "string" ? data.version : "RVR1960");
          setFondoVersiculo(fondoDeNodo(data));
          setDisplay(data.display);
        }
      },
      alCortarse
    );
    return () => unsubscribe();
  }, [groupId, reintento, alCortarse]);

  // Display Imagen
  useEffect(() => {
    const imagenRef = ref(database, `displayImage/${groupId}`);
    const unsubscribe = onValue(
      imagenRef,
      (snapshot) => {
        const data = snapshot.val();
        if (!data) return;

        // "single" trae una imagen; "carousel" trae varias.
        const lista =
          data.type === "carousel" && Array.isArray(data.images)
            ? data.images
            : data.image
              ? [data.image]
              : [];

        setImagenes(lista);
        setImagenEsPieza(data.modo === "pieza");
        setIndiceImagen(0);
        if (data.interval) setIntervaloImagen(data.interval);
      },
      alCortarse
    );
    return () => unsubscribe();
  }, [groupId, reintento, alCortarse]);

  // Display Fondo
  useEffect(() => {
    const fondoRef = ref(database, `displayFondo/${groupId}`);
    const unsubscribe = onValue(fondoRef, (snapshot) => setFondo(fondoValido(snapshot.val())), alCortarse);
    return () => unsubscribe();
  }, [groupId, reintento, alCortarse]);

  // Display Video
  useEffect(() => {
    const videoRef = ref(database, `displayVideo/${groupId}`);
    const unsubscribe = onValue(
      videoRef,
      (snapshot) => {
        const data = snapshot.val();
        if (data?.videoId) setVideo(data);
      },
      alCortarse
    );
    return () => unsubscribe();
  }, [groupId, reintento, alCortarse]);

  // El reproductor de YouTube se carga solo cuando hace falta
  useEffect(() => {
    if (!video?.videoId || !visibleVideo || apiVideoLista) return;

    cargarApiYouTube()
      .then(() => setApiVideoLista(true))
      .catch((error) => console.error("Reproductor de YouTube:", error));
  }, [video?.videoId, visibleVideo, apiVideoLista]);

  // Lleva el reproductor al punto que indica el panel.
  //
  // Se suma el tiempo que tardó en llegar la orden: si el mensaje se demoró
  // dos segundos, el video arranca dos segundos más adelante y no queda
  // rezagado respecto de lo que el operador está viendo.
  const aplicarOrden = useCallback(
    (yt, orden) => {
      if (!yt?.getPlayerState || !orden?.videoId) return;

      const retraso =
        orden.estado === "reproduciendo"
          ? (Date.now() - (orden.marcaTiempo || Date.now())) / 1000
          : 0;
      const objetivo = Math.max(0, (orden.posicion || 0) + retraso);

      const actual = yt.getVideoData?.()?.video_id;

      if (actual !== orden.videoId) {
        yt.loadVideoById({
          videoId: orden.videoId,
          startSeconds: objetivo,
        });
      } else if (Math.abs((yt.getCurrentTime?.() || 0) - objetivo) >
        TOLERANCIA_SEGUNDOS) {
        yt.seekTo(objetivo, true);
      }

      if (orden.estado === "reproduciendo") yt.playVideo?.();
      else yt.pauseVideo?.();
    },
    []
  );

  // Crear el reproductor la primera vez y obedecer las órdenes siguientes
  useEffect(() => {
    if (!apiVideoLista || !visibleVideo || !video?.videoId) return;

    if (reproductor.current) {
      aplicarOrden(reproductor.current, video);
      return;
    }

    if (!contenedorVideo.current) return;

    reproductor.current = new window.YT.Player(contenedorVideo.current, {
      videoId: video.videoId,
      playerVars: {
        controls: 0, // los controles están en el panel, no en la pantalla
        rel: 0, // sin videos sugeridos al terminar
        modestbranding: 1,
        playsinline: 1,
        disablekb: 1,
      },
      events: {
        onReady: (evento) => {
          // Arranca mudo por obligación del navegador; se activa el sonido en
          // cuanto alguien haya tocado la pantalla.
          if (audioPermitido) evento.target.unMute();
          else evento.target.mute();

          aplicarOrden(evento.target, video);
        },
      },
    });
  }, [apiVideoLista, visibleVideo, video, audioPermitido, aplicarOrden]);

  // Pasar las imágenes del carrusel
  useEffect(() => {
    if (!visibleImagen || imagenes.length <= 1) return;

    const temporizador = setInterval(() => {
      setIndiceImagen((actual) => (actual + 1) % imagenes.length);
    }, intervaloImagen);

    return () => clearInterval(temporizador);
  }, [visibleImagen, imagenes, intervaloImagen]);

  const imagenActual = imagenes[indiceImagen];
  // La pantalla de espera manda sobre todo lo del centro (video, imagen,
  // texto) y sobre el título; el ticker sigue a su aire.
  const enEspera = Boolean(visibleEspera);
  const hayVideo = Boolean(visibleVideo && video?.videoId) && !enEspera;
  const hayImagen = Boolean(visibleImagen && imagenActual) && !enEspera && !hayVideo;
  // Capas de fondo: el video de «Videos de hoy» y la imagen (Imagen y Video se
  // excluyen, así que casi nunca hay las dos). Con texto encima se oscurecen.
  const videoFondo = !enEspera && !hayVideo ? videoAlAire(fondo) : null;
  // Solo una imagen que es pieza (la de una prédica) tapa el texto; la de fondo, no.
  const imagenTapaTexto = hayImagen && imagenEsPieza;
  const hayTexto = Boolean(visibleTexto) && !enEspera && !hayVideo && !imagenTapaTexto;
  const hayFondo = Boolean(videoFondo) || (hayImagen && !imagenEsPieza);
  // El fondo de la pantalla de prédica que se ve ahora: solo con su texto (se va con él).
  const fondoPieza = hayTexto ? (display === "mensajePredica" ? fondoMensajePredica : display === "versiculo" ? fondoVersiculo : null) : null;

  // Apariencia configurada desde el panel de estilos
  const sombra = sombraDe(estilos);
  const transicion = estilos.transicion.fundido
    ? `opacity ${estilos.transicion.duracion}ms ease-in-out`
    : "none";

  // Fundido de entrada al cambiar de contenido. Se dispara porque cada bloque
  // lleva una `key` con su texto: al cambiar, React lo vuelve a montar.
  const animacion = estilos.transicion.fundido
    ? `aparecer ${estilos.transicion.duracion}ms ease-in-out`
    : "none";

  const estiloTexto = {
    color: estilos.texto.color,
    fontSize: escalar(style.text, estilos.texto.tamano),
    fontWeight: estilos.texto.negrita ? 700 : 400,
    lineHeight: `${estilos.texto.interlineado}%`,
    textAlign: estilos.texto.alineacion,
    textShadow: sombra,
  };
  // El resumen de puntos vistos de Prédica, con su alineación propia.
  const bloque = bloqueDeMensaje(estiloTexto, display === "mensajePredica" ? alineacionPredica : null);
  // «Achicar la letra si el texto es muy largo» (Estilos y colores): para los
  // mensajes, las láminas de canciones incluidas. Prédica tiene su semáforo.
  const ajustarMensaje = display === "mensaje" && estilos.legibilidad.ajusteAutomatico;

  return (
    <div
      className="relative h-screen w-screen overflow-hidden"
      style={fondoDe(estilos)}
    >
      {/* BOTÓN DE PANTALLA COMPLETA */}
      {visible && (
        <button
          onClick={activarFullscreen}
          className="fixed inset-0 flex items-center justify-center z-50 bg-black/40"
        >
          <div className="flex flex-col items-center gap-4">
            <ArrowsPointingOutIcon className="w-24 h-24 text-white animate-pulse" />
          </div>
        </button>
      )}

      {/* CAPAS DE FONDO (1-12-2026): el video y la imagen, a pantalla completa y
          fuera del margen de seguridad, detrás del texto (cada botón es una capa:
          Texto, Título y Ticker van encima). No van con la espera ni con el video
          de YouTube, que ocupan la pantalla. Antes del contenedor, para que el
          título quede encima. */}
      {/* El fondo que la prédica puso a esta pantalla: el más de atrás, con su propia sombra. */}
      {fondoPieza && (
        <>
          <ImagenCompleta src={fondoPieza.url} />
          <CapaOscura valor={fondoPieza.oscuro} />
        </>
      )}
      <FondoPantalla fondo={videoFondo} />
      {hayImagen && (
        <ImagenCompleta
          key={imagenActual}
          src={imagenActual}
          style={{ animation: `aparecer ${estilos.transicion.duracion}ms` }}
        />
      )}
      {/* Con texto encima, el fondo se oscurece para que la letra se lea. */}
      {hayFondo && hayTexto && <CapaOscura valor={fondo.oscuro} />}

      {/* CONTENEDOR PRINCIPAL
          El relleno es el margen de seguridad: muchos proyectores recortan los
          bordes de la imagen. */}
      <div
        className="absolute inset-0 flex flex-col"
        style={{ padding: `${estilos.legibilidad.margen}%` }}
      >
        {/* PANTALLA DE ESPERA: logo, iglesia y cuenta regresiva */}
        {enEspera && (
          <div className="flex-1 overflow-hidden">
            <PantallaEspera tamanos={style} />
          </div>
        )}

        {/* TÍTULO ( si está visible) */}
        {visibleTitulo && !enEspera && (
          <div className="pb-1 px-6">
            <h1
              style={{
                color: estilos.titulo.color,
                fontSize: escalar(style.text, estilos.titulo.tamano),
                fontWeight: estilos.titulo.negrita ? 700 : 400,
                textTransform: estilos.titulo.mayusculas ? "uppercase" : "none",
                textAlign: estilos.titulo.alineacion,
                textShadow: sombra,
              }}
            >
              {tituloPredica}
            </h1>
          </div>
        )}

        {/* VIDEO: manda sobre lo demás mientras esté encendido */}
        <div
          className={`flex-1 items-center justify-center overflow-hidden ${
            hayVideo ? "flex" : "hidden"
          }`}
        >
          {/* El contenedor no se desmonta al apagar el video: si desapareciera
              del DOM habría que reconstruir el reproductor cada vez. */}
          <div className="w-full h-full max-w-full max-h-full">
            <div ref={contenedorVideo} className="w-full h-full" />
          </div>
        </div>

        {/* MENSAJE / PREDICA / VERSÍCULO */}
        {hayTexto && (
          <div
            className={`flex-1 flex items-center justify-center px-8 ${ajustarMensaje ? "min-h-0" : ""}`}
            style={{ transition: transicion }}
          >
            {display === "mensajePredica" && alineacionPredica ? (
              // El resumen de puntos vistos: en lista, con sangría francesa.
              <ResumenPuntos
                key={mensajePredica}
                texto={mensajePredica}
                className={`wrap-break-words ${bloque.clase}`}
                style={{ ...bloque.estilo, animation: animacion }}
              />
            ) : display === "mensajePredica" || display === "mensaje" ? (
              <TextoAjustado
                key={display === "mensaje" ? mensaje : mensajePredica}
                activo={ajustarMensaje}
                className={`whitespace-pre-wrap wrap-break-words ${bloque.clase}`}
                style={{ ...bloque.estilo, animation: animacion }}
              >
                {display === "mensaje" ? mensaje : mensajePredica}
              </TextoAjustado>
            ) : display === "versiculo" ? (
              <div
                key={versiculo}
                className="flex flex-col items-center justify-center w-full relative"
                style={{ animation: animacion }}
              >
                <h2
                  className="font-bold mb-6"
                  style={{
                    color: estilos.versiculo.colorTitulo,
                    fontSize: style.verseTitle,
                    textShadow: sombra,
                  }}
                >
                  {tituloVersiculo}
                </h2>

                <div
                  className="w-full whitespace-pre-wrap wrap-break-words"
                  style={estiloTexto}
                >
                  {versiculo}
                </div>

                {estilos.versiculo.mostrarCita && (
                  <div
                    className="mt-4 self-end"
                    style={{
                      color: estilos.versiculo.colorCita,
                      fontSize: escalar(
                        style.verseCite,
                        estilos.versiculo.tamanoCita
                      ),
                      textShadow: sombra,
                    }}
                  >
                    {cita}
                  </div>
                )}
              </div>
            ) : null}
          </div>
        )}

        {/* AVISO DE LA BIBLIA (11-11-2026, pedido del usuario): con cada
            versículo, abajo y muy pequeño, el nombre de la Biblia y sus
            derechos. Encima del ticker si está encendido. */}
        {hayTexto && display === "versiculo" && (
          <p data-aviso-biblia className="m-0 shrink-0 px-8 pb-2 text-center text-xs leading-snug text-app-texto/50">
            {avisoBiblia(versionVersiculo)}
          </p>
        )}

        {/* ESPACIO PARA EL TICKER */}
        {visibleTicker && (
          <div
            style={{
              height: escalar(style.tickerHeight, estilos.ticker.altura),
            }}
          />
        )}
      </div>

      {/* MARCA DE AGUA: el símbolo tenue en una esquina, encima del ticker.
          En la pantalla de espera sobra: el logo ya está en grande. */}
      {estilos.marcaAgua.visible && !enEspera && (
        <Simbolo
          alt=""
          navidad={false}
          className="h-auto"
          style={estiloMarcaAgua(
            estilos,
            visibleTicker
              ? escalar(style.tickerHeight, estilos.ticker.altura)
              : null
          )}
        />
      )}

      {/* TICKER */}
      {visibleTicker && (
        <TickerAnimacion
          message={ticker}
          ritmo={ritmoTicker}
          style={style}
          estilos={estilos}
        />
      )}
    </div>
  );
}
