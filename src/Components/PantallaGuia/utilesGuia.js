// Lógica pura de la guía de la pantalla del templo (sin React ni Firebase).
// Replica las decisiones de ControlDisplay para saber qué ocupa el centro.

import { ventanaPrincipal } from "../PantallaTemplo/presencia.js";
import { tipoDePantalla } from "../ControlDisplay/tamanosPantalla.js";

// Secciones que proyectan y por eso llevan la guía a la derecha (computador).
// Prédica no está: su púlpito ya trae la suya. Tampoco el editor de canciones;
// la lista (desde el 30-11-2026) y la canción abierta sí. Se compara en
// minúsculas porque React Router no distingue mayúsculas.
const PREFIJOS_CON_GUIA = [
  "/viewculto",
  "/viewversiculo",
  "/viewmessage",
  "/viewticker",
  "/viewimagenes",
  "/viewvideo",
  "/viewcancion/",
  "/viewcanciones",
];

export function rutaConGuia(pathname) {
  const ruta = String(pathname || "").toLowerCase();
  return PREFIJOS_CON_GUIA.some((prefijo) => ruta === prefijo || ruta.startsWith(prefijo.endsWith("/") ? prefijo : `${prefijo}/`));
}

// La miniatura de YouTube (i.ytimg.com ya está permitida en la CSP).
export const miniaturaDeVideo = (videoId) => `https://i.ytimg.com/vi/${encodeURIComponent(videoId)}/hqdefault.jpg`;

// «single» trae una imagen; «carousel», varias (igual que ControlDisplay).
export function imagenesDeNodo(datos) {
  if (!datos) return [];
  if (datos.type === "carousel" && Array.isArray(datos.images)) return datos.images;
  return datos.image ? [datos.image] : [];
}

// La imagen que se ve ahora en el templo (la del carrusel que toca), o null.
const imagenAlAire = (espejo, visibles, indiceImagen) => {
  const imagenes = espejo.imagenes || [];
  return visibles.imagen && imagenes.length ? imagenes[indiceImagen % imagenes.length] : null;
};

// La imagen que va DETRÁS del texto (modo «fondo»), o null. Con la espera o el
// video de YouTube, que ocupan la pantalla, no hay capas de fondo.
export function imagenDeFondo(espejo, visibles, indiceImagen = 0) {
  if (visibles.espera || (visibles.video && espejo.video?.videoId) || espejo.imagenEsPieza) return null;
  return imagenAlAire(espejo, visibles, indiceImagen);
}

// La imagen que una prédica puso detrás de la pantalla que se ve ({ url, oscuro } o null).
// Va con su texto: sin texto, con la espera, el video de YouTube o una imagen que es pieza
// (que ocupan la pantalla), no se ve.
export function fondoDePieza(espejo, visibles) {
  const imagenPieza = visibles.imagen && (espejo.imagenes || []).length > 0 && espejo.imagenEsPieza;
  if (!visibles.texto || visibles.espera || (visibles.video && espejo.video?.videoId) || imagenPieza) return null;
  if (espejo.display === "mensajePredica" && espejo.mensajePredica) return espejo.fondoMensajePredica || null;
  if (espejo.display === "versiculo" && espejo.versiculo) return espejo.fondoVersiculo || null;
  return null;
}

// Lo que ocupa el centro del templo, en la forma que entiende PantallaPrevia
// (o null si no hay nada). Mismo orden de prioridad que ControlDisplay:
// espera > video de YouTube > imagen que es pieza (la de una prédica: tapa el
// texto) > texto (mensaje, prédica o versículo). Una imagen de fondo va detrás del
// texto (ver imagenDeFondo) y solo ocupa el centro si no hay texto.
export function piezaDelCentro(espejo, visibles, indiceImagen = 0) {
  if (visibles.espera) return { tipo: "mensaje", contenido: "Pantalla de espera" };

  if (visibles.video && espejo.video?.videoId) {
    return { tipo: "imagen", contenido: { url: miniaturaDeVideo(espejo.video.videoId), nombre: espejo.video.titulo || "Video", video: true } };
  }

  const imagen = imagenAlAire(espejo, visibles, indiceImagen);
  const laImagen = imagen ? { tipo: "imagen", contenido: { url: imagen, nombre: "Imagen" } } : null;
  if (laImagen && espejo.imagenEsPieza) return laImagen;

  return textoDelCentro(espejo, visibles) ?? laImagen;
}

function textoDelCentro(espejo, visibles) {
  if (!visibles.texto) return null;
  // `ajustar`: en el templo, un mensaje largo achica su letra (la prédica no).
  if (espejo.display === "mensaje") return espejo.mensaje ? { tipo: "mensaje", contenido: espejo.mensaje, ajustar: true } : null;
  if (espejo.display === "mensajePredica") {
    return espejo.mensajePredica ? { tipo: "mensaje", contenido: espejo.mensajePredica, alineacion: espejo.alineacion || undefined } : null;
  }
  if (espejo.display === "versiculo") {
    return espejo.versiculo
      ? { tipo: "versiculo", contenido: { cita: espejo.cita, texto: espejo.versiculo, titulo: espejo.tituloVersiculo || "", version: espejo.version || "RVR1960" } }
      : null;
  }
  return null;
}

// Los tamaños de letra de la pantalla real se miden en `vw` (ancho de la
// ventana). Dentro de la escena, la «ventana» es la escena misma, que es un
// contenedor: `cqw` hace ese papel y las letras miden lo mismo que en el templo.
export const aContenedor = (tamanos) =>
  Object.fromEntries(Object.entries(tamanos).map(([clave, valor]) => [clave, valor.replace(/vw/g, "cqw")]));

// Las medidas de la pantalla del templo para dibujar la escena: las que anota
// la ventana que proyecta (la mejor de todas, como en el estado de la
// pantalla). Sin ventana abierta, o con una anterior a este dato, se supone un
// proyector de 1920×1080.
export const MEDIDAS_POR_DEFECTO = { ancho: 1920, alto: 1080, tipo: "proyector" };

export function medidasDeTemplo(ventanas) {
  const principal = ventanaPrincipal(ventanas);
  const ancho = Number(principal?.ancho);
  const alto = Number(principal?.alto);
  if (!(ancho > 0) || !(alto > 0)) return MEDIDAS_POR_DEFECTO;
  return { ancho, alto, tipo: tipoDePantalla({ ancho, alto, dispositivo: principal.dispositivo }) };
}

// ¿Cabe el texto en la pantalla? Se mide sobre la escena a tamaño real:
//   limite: hasta dónde llega el espacio útil (sin el margen de seguridad de abajo)
//   fondo:  dónde termina de verdad lo que se dibujó
//   bloque: alto del texto; hueco: alto del espacio que le toca en el centro
// «no-cabe»: se sale y el proyector lo cortaría. «justo»: ocupa el 90 % o más de
// su espacio, casi sin aire. «bien»: el resto.
export const UMBRAL_JUSTO = 0.9;
export function evaluarCabida({ limite, fondo, bloque, hueco }) {
  if (!(limite > 0)) return "bien";
  if (fondo > limite + 1) return "no-cabe";
  if (hueco > 0 && bloque / hueco >= UMBRAL_JUSTO) return "justo";
  return "bien";
}

// ¿Se ve algo en el templo? El título no sale en la pantalla de espera.
export function seVeAlgo(centro, espejo, visibles) {
  return Boolean(centro) || Boolean(visibles.titulo && !visibles.espera && espejo.titulo) || Boolean(visibles.ticker && espejo.ticker);
}
