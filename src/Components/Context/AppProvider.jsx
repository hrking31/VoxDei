import { useRef, useState } from "react";
import { ESTILOS_POR_DEFECTO } from "../Estilos/EstilosProyeccion";
import { AppContext } from "./AppContext";
import { VERSION_POR_DEFECTO } from "../Biblia/versionesBiblia";
import { esBaja, esEscritorio, formatoDe } from "../Hooks/formatoPantalla";

export function AppProvider({ children }) {
  // Estados globales iniciales
  const [isDesktop, setIsDesktop] = useState(() => esEscritorio(window.innerWidth));
  // celular | tableta | escritorio, y si el escritorio es bajo (Hooks/formatoPantalla.js).
  const [formatoPantalla, setFormatoPantalla] = useState(() => formatoDe(window.innerWidth));
  const [pantallaBaja, setPantallaBaja] = useState(() => esBaja(window.innerWidth, window.innerHeight));
  const [tickerItems, setTickerItems] = useState([]);
  const [messageItems, setMessageItems] = useState([]);
  // Imágenes de hoy: [{ id, url, name }] (Imagenes/guardarImagenesHoy.js).
  const [imagenesHoy, setImagenesHoy] = useState([]);
  // Ritmo del ticker: "lento" | "auto" | "rapido" (TickerAnimacion/ritmoTicker.js).
  const [ritmoTicker, setRitmoTicker] = useState("auto");
  const [visibleTitulo, setVisibleTitulo] = useState("");
  const [visibleTexto, setVisibleTexto] = useState("");
  const [visibleTicker, setVisibleTicker] = useState("");
  const [visibleImagen, setVisibleImagen] = useState(false);
  const [visibleVideo, setVisibleVideo] = useState(false);
  // Lo que estaba encendido antes de «Ocultar», para que «Mostrar» lo devuelva
  // aunque se haya cambiado de sección. No se dibuja: es una ref.
  const antesDeOcultar = useRef(null);
  // ¿Hay una pieza de prédica en pantalla? Nodo predicaAlAire de RTDB: mientras
  // lo hay, el operador solo puede usar Ticker (ver Hooks/useTurno.js).
  const [predicaAlAire, setPredicaAlAire] = useState(false);
  // Pantalla del templo: "apagada" | "oculta" | "ventana" | "maximizada" |
  // "encendida" (ver PantallaTemplo/presencia.js); null
  // mientras no se sabe. La llena InicializarEstados con la presencia.
  const [pantallaTemplo, setPantallaTemplo] = useState(null);
  // Aviso de un cambio de la pantalla del templo que se está mostrando:
  // { id, antes, ahora } o null. Lo pinta AvisoPantalla.
  const [avisoPantalla, setAvisoPantalla] = useState(null);
  // Datos de la iglesia: { nombre, sigla, logo } (iglesias/{g}/perfil/datos)
  const [iglesia, setIglesia] = useState(null);
  // Biblia elegida por la iglesia: "RVR1960" | "DHHS94" (TEMPORAL DHH). La
  // llena InicializarEstados desde iglesias/{g}/configuracion/biblia. Solo la
  // usa la sección Biblia; Prédica y Orden del culto leen siempre la RVR1960.
  const [versionBiblia, setVersionBiblia] = useState(VERSION_POR_DEFECTO);
  // Apariencia de la pantalla de proyección
  const [estilos, setEstilos] = useState(ESTILOS_POR_DEFECTO);
  const [notif, setNotif] = useState({
    open: false,
    type: "info",
    message: "",
  });

  // Respuesta de la pregunta que está en pantalla, si la hay. Hay un solo
  // recuadro de avisos: si llega otro aviso u otra pregunta mientras una espera
  // respuesta, la tapa, y su promesa quedaba sin resolver para siempre (la
  // acción ni se hacía ni se cancelaba). Ahora la pregunta tapada cuenta como
  // «No», que es lo seguro: nada se borra sin un «Sí» explícito.
  const preguntaPendiente = useRef(null);

  const responderPendiente = (respuesta) => {
    preguntaPendiente.current?.(respuesta);
    preguntaPendiente.current = null;
  };

  // `duracion` en milisegundos (4 s de fábrica).
  const showNotif = (type, message, duracion = 4000) => {
    responderPendiente(false);
    setNotif({ open: true, type, message, duracion });
  };

  const confirmAction = (message) => {
    responderPendiente(false);
    return new Promise((resolve) => {
      preguntaPendiente.current = resolve;
      setNotif({
        open: true,
        type: "confirm",
        message,
        onConfirm: () => responderPendiente(true),
        onCancel: () => responderPendiente(false),
      });
    });
  };

  return (
    <AppContext.Provider
      value={{
        isDesktop,
        setIsDesktop,
        formatoPantalla,
        setFormatoPantalla,
        pantallaBaja,
        setPantallaBaja,
        tickerItems,
        setTickerItems,
        ritmoTicker,
        setRitmoTicker,
        messageItems,
        setMessageItems,
        imagenesHoy,
        setImagenesHoy,
        visibleTitulo,
        setVisibleTitulo,
        visibleTexto,
        setVisibleTexto,
        visibleTicker,
        setVisibleTicker,
        visibleImagen,
        setVisibleImagen,
        visibleVideo,
        setVisibleVideo,
        antesDeOcultar,
        predicaAlAire,
        setPredicaAlAire,
        pantallaTemplo,
        setPantallaTemplo,
        avisoPantalla,
        setAvisoPantalla,
        iglesia,
        setIglesia,
        versionBiblia,
        setVersionBiblia,
        estilos,
        setEstilos,
        notif,
        setNotif,
        showNotif,
        confirmAction,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
