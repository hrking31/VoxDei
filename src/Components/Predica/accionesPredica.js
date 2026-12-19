import { addDoc, deleteDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { ref, set, onDisconnect } from "firebase/database";
import { database } from "../Firebase/Firebase";
import { colIglesia, docIglesia, PREDICAS } from "../Firebase/RutasIglesia";
import { documentoDePredica, proximoDomingo } from "./utilesPredica.js";
import { ocultarVideo } from "../Fondos/accionesFondo.js";
import { limitarOscuro } from "../Fondos/utilesFondo.js";

// Firestore: una prédica por documento en iglesias/{groupId}/predicas/{id}.
// La regla general de iglesias/{groupId} ya las cubre y eliminarMiCuenta las
// borra con la iglesia (recursiveDelete). Cada documento cuenta: es lo que
// permitiría, a futuro, cobrar por cantidad de prédicas guardadas.

export async function crearPredica(groupId, datos = {}) {
  const documento = documentoDePredica({
    titulo: datos.titulo || "Nueva prédica",
    fecha: datos.fecha ?? proximoDomingo(),
    serie: datos.serie || "",
    base: datos.base || "",
    numeracion: datos.numeracion,
    numeracionNiveles: datos.numeracionNiveles,
    cortesPuntos: datos.cortesPuntos,
    fondos: datos.fondos,
    estado: "borrador",
    piezas: datos.piezas || [],
  });
  const nuevo = await addDoc(colIglesia(groupId, PREDICAS), {
    ...documento,
    creado: serverTimestamp(),
    actualizado: serverTimestamp(),
  });
  return nuevo.id;
}

// Guarda la prédica completa (sin merge: no quedan campos de más).
export function guardarPredica(groupId, predica) {
  return setDoc(docIglesia(groupId, PREDICAS, predica.id), {
    ...documentoDePredica(predica),
    creado: predica.creado ?? serverTimestamp(),
    actualizado: serverTimestamp(),
  });
}

export function borrarPredica(groupId, id) {
  return deleteDoc(docIglesia(groupId, PREDICAS, id));
}

// RTDB: lo mismo que escribía la Prédica de antes, canal por tipo de pieza.
// Las rutas van escritas enteras para que NodosProyeccion.test.js las vea.
//
// Imagen (11 de noviembre de 2026): por el canal de la sección Imágenes
// (`displayImage`, una sola) y la enciende. Como la imagen tapa el texto en el
// templo, proyectar otra pieza con `imagenEncendida` la apaga primero.
//
// `tituloArriba` (12-11-2026): el nombre de la prédica sube a la franja de
// título. Se escribe primero y con el mismo `display` del ítem que va
// después: en el templo los dos canales cambian `display` y, con valores
// distintos, el último pisaría al otro y el centro quedaría vacío.
// Los puntos ya no van por displayTitulo: el púlpito los manda como mensaje,
// con su número («I. La fe…»).
//
// Una imagen es por defecto una PIEZA (modo «pieza»): ocupa la pantalla y tapa el
// texto, y proyectar después un versículo o un mensaje la apaga (lo tapa). Con
// `comoFondo` (Imágenes de hoy) es una capa de fondo: el texto, si está
// encendido, va encima (modo «fondo»).
//
// `fondo` ({ url, oscuro } o nada): la imagen que la prédica puso detrás de esta pantalla
// (Preparar → Fondos). Viaja con el mensaje o el versículo, así que se ve y se va con ellos,
// sin depender de los botones Imagen y Video. Sin fondo, se escribe vacío para borrar el anterior.
export async function proyectarPieza(groupId, pieza, { imagenEncendida = false, tituloArriba = null, comoFondo = false, fondo = null } = {}) {
  const timestamp = Date.now();
  if (tituloArriba !== null) {
    const display = pieza.tipo === "versiculo" ? "versiculo" : "mensajePredica";
    await set(ref(database, `displayTitulo/${groupId}`), { text: tituloArriba, display, timestamp });
  }
  if (pieza.tipo === "imagen") {
    const url = pieza.contenido?.url;
    await set(ref(database, `displayImage/${groupId}`), { type: "single", images: [url], image: url, interval: 5000, modo: comoFondo ? "fondo" : "pieza", timestamp });
    // Imagen y Video se excluyen: el último que se enciende manda.
    await ocultarVideo(groupId);
    return set(ref(database, `displayVisibleImagen/${groupId}`), { visibleImagen: true, timestamp });
  }
  if (imagenEncendida) await apagarImagen(groupId);
  if (pieza.tipo === "versiculo") {
    return set(ref(database, `displayVersiculo/${groupId}`), {
      text: pieza.contenido.texto,
      cita: pieza.contenido.cita,
      display: "versiculo",
      // Para el aviso de derechos del templo. Las piezas de antes de que se
      // guardara la versión son RVR1960 (no había otra).
      version: pieza.contenido.version || "RVR1960",
      ...camposDeFondo(fondo),
      timestamp,
    });
  }
  return set(ref(database, `displayMessage/${groupId}`), {
    text: pieza.contenido,
    display: "mensajePredica",
    ...camposDeFondo(fondo),
    // El resumen de puntos vistos: alineado, no según Estilos y colores.
    ...(pieza.alineacion ? { alineacion: pieza.alineacion } : {}),
    timestamp,
  });
}

// Mientras haya una pieza de prédica en pantalla, el operador solo puede usar
// Ticker (ver Hooks/useTurno.js). El nodo lo pone el púlpito al proyectar y lo
// quita «Terminar y marcar como predicada»; si el pastor cierra la pestaña o
// pierde la conexión, `onDisconnect` lo quita solo y nadie queda bloqueado.
export async function ponerPredicaAlAire(groupId, uid) {
  const nodo = ref(database, `predicaAlAire/${groupId}`);
  await onDisconnect(nodo).remove();
  return set(nodo, { activa: true, por: uid || "", timestamp: Date.now() });
}

export async function quitarPredicaAlAire(groupId) {
  const nodo = ref(database, `predicaAlAire/${groupId}`);
  await onDisconnect(nodo).cancel();
  return set(nodo, null);
}

const camposDeFondo = (fondo) => ({ fondoUrl: fondo?.url || "", fondoOscuro: fondo ? limitarOscuro(fondo.oscuro) : 0 });

export function apagarImagen(groupId) {
  return set(ref(database, `displayVisibleImagen/${groupId}`), { visibleImagen: false, timestamp: Date.now() });
}

// El botón «Imagen» y «Mostrar»: encienden la última imagen proyectada.
// Imagen y Video se excluyen: el último que se enciende manda.
export function encenderImagen(groupId) {
  const encendida = set(ref(database, `displayVisibleImagen/${groupId}`), { visibleImagen: true, timestamp: Date.now() });
  return Promise.all([encendida, ocultarVideo(groupId)]);
}

// Interruptores de lo que se ve en el templo (título, texto, imagen, anuncio).
export function cambiarVisible(groupId, cual, valor) {
  if (cual === "imagen") return valor ? encenderImagen(groupId) : apagarImagen(groupId);
  const timestamp = Date.now();
  if (cual === "titulo") return set(ref(database, `displayVisibleTitulo/${groupId}`), { visibleTitulo: valor, timestamp });
  if (cual === "texto") return set(ref(database, `displayVisibleTexto/${groupId}`), { visibleTexto: valor, timestamp });
  return set(ref(database, `displayVisibleTicker/${groupId}`), { visibleTicker: valor, timestamp });
}
