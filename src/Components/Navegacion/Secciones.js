import {
  BookOpenIcon,
  ChatBubbleLeftRightIcon,
  HomeIcon,
  MicrophoneIcon,
  MusicalNoteIcon,
  PaintBrushIcon,
  PhotoIcon,
  QuestionMarkCircleIcon,
  QueueListIcon,
  TagIcon,
  UserGroupIcon,
  VideoCameraIcon,
} from "@heroicons/react/24/solid";
import { ROL_OPERADOR, esPastor, tieneRol } from "../Roles/Roles.js";

// Lista única de las secciones del panel. La usa la barra lateral, fija en el
// computador y desplegable con el botón de menú en el celular: una sección
// nueva se agrega aquí y aparece en los dos sitios, con el mismo filtro de roles.
//
// `tambien`: prefijos de otras rutas que pertenecen a la sección y deben dejar
// su ícono encendido. Dentro de una canción la dirección es /ViewCancion/…, no
// /ViewCanciones.

// Orden pedido por el usuario (9 de noviembre de 2026): primero se organiza
// el culto, luego se proyecta y al final se administra la iglesia.
export const GRUPOS = [
  { id: "organizar", nombre: "Organizar" },
  { id: "proyectar", nombre: "Proyectar" },
  { id: "administrar", nombre: "Administrar" },
];

// La entrada (Proyectar / Administrar). Está fuera del panel: se llega con el
// logo de la barra lateral, también en el celular.
export const MENU_INICIAL = {
  ruta: "/ViewSelector",
  nombre: "Menú inicial",
  Icono: HomeIcon,
};

// Cómo preparar la pantalla del servicio. No es una sección de trabajo: va
// abajo en la barra lateral.
export const AYUDA = {
  ruta: "/ViewAyuda",
  nombre: "Ayuda",
  Icono: QuestionMarkCircleIcon,
};

// En el orden en que se muestran, grupo por grupo.
export const SECCIONES = [
  {
    ruta: "/ViewCulto",
    nombre: "Orden del culto",
    Icono: QueueListIcon,
    grupo: "organizar",
  },
  { ruta: "/ViewVersiculo", nombre: "Biblia", Icono: BookOpenIcon, grupo: "proyectar" },
  {
    ruta: "/ViewCanciones",
    nombre: "Canciones",
    Icono: MusicalNoteIcon,
    grupo: "proyectar",
    tambien: ["/ViewCancion/", "/ViewCancionEditar"],
  },
  { ruta: "/ViewMessage", nombre: "Mensajes", Icono: ChatBubbleLeftRightIcon, grupo: "proyectar" },
  { ruta: "/ViewTicker", nombre: "Ticker", Icono: TagIcon, grupo: "proyectar" },
  { ruta: "/ViewImagenes", nombre: "Imágenes", Icono: PhotoIcon, grupo: "proyectar" },
  { ruta: "/ViewVideo", nombre: "Video", Icono: VideoCameraIcon, grupo: "proyectar" },
  {
    ruta: "/ViewPredica",
    nombre: "Prédica",
    Icono: MicrophoneIcon,
    grupo: "proyectar",
    soloPastores: true,
  },
  { ruta: "/ViewUsers", nombre: "Usuarios", Icono: UserGroupIcon, grupo: "administrar" },
  { ruta: "/ViewStylos", nombre: "Estilos y colores", Icono: PaintBrushIcon, grupo: "administrar" },
];

// Prédica es solo de pastor y pastora: se oculta en vez de dejar que el
// operador entre y choque con la pantalla de acceso denegado.
//
// Con `soloTicker` (el operador mientras el pastor tiene una prédica en
// pantalla) el menú queda solo con Ticker.
export function seccionesPara(userData, soloTicker = false) {
  const visibles = SECCIONES.filter((s) => !s.soloPastores || esPastor(userData));
  return soloTicker ? visibles.filter((s) => s.ruta === RUTA_TICKER) : visibles;
}

export const RUTA_TICKER = "/ViewTicker";

// ¿El operador está limitado a Ticker? Sí mientras el pastor tiene una pieza de
// prédica en pantalla (nodo predicaAlAire).
export function limitadoPorPredica(userData, predicaAlAire) {
  return Boolean(predicaAlAire) && tieneRol(userData, [ROL_OPERADOR]);
}

// Mientras el operador está limitado a Ticker, solo estas direcciones se abren:
// Ticker y la Ayuda. Cualquier otra lo devuelve a Ticker.
export function rutaDelOperadorLimitado(pathname) {
  const actual = pathname.toLowerCase();
  return actual === RUTA_TICKER.toLowerCase() || actual === AYUDA.ruta.toLowerCase();
}

// A qué entrada del panel pertenece una dirección (sección o Ayuda).
// La usan el título de la pestaña y la barra de arriba del celular.
export function seccionDeRuta(pathname) {
  return [...SECCIONES, AYUDA].find((s) => estaActiva(s, pathname));
}

// Las rutas de React Router no distinguen mayúsculas (App registra
// /viewTicker y se navega a /ViewTicker), así que aquí tampoco.
export function estaActiva(seccion, pathname) {
  const actual = pathname.toLowerCase();
  if (actual === seccion.ruta.toLowerCase()) return true;
  return (seccion.tambien || []).some((prefijo) =>
    actual.startsWith(prefijo.toLowerCase())
  );
}
