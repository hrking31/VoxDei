import { OSCURO_INICIAL } from "../Fondos/limitesFondos.js";
import { limitarOscuro } from "../Fondos/utilesFondo.js";

// Fondos de una prédica (1-12-2026, pedido del usuario): imágenes que van DETRÁS de
// las pantallas que se marquen. No son capas de los botones Imagen y Video: no las
// controlan, se ven con su pantalla y se van con ella.
//
// Cada fondo, dentro de la prédica (`predica.fondos`):
//   { id, url, nombre, oscuro (0-80), piezas: [ids de las pantallas donde va] }
// Una pantalla (pieza) tiene como mucho un fondo.

// Para no llenar el documento de la prédica ni la pantalla de opciones.
export const MAXIMO_FONDOS_PREDICA = 6;

const esHttps = (texto) => typeof texto === "string" && texto.startsWith("https://");

// Lo que vale de lo leído de Firestore (o de un cambio): el resto se descarta.
export function fondosValidos(fondos) {
  if (!Array.isArray(fondos)) return [];
  const vistos = new Set();
  const validos = [];
  for (const f of fondos) {
    if (!f || typeof f.id !== "string" || !f.id || vistos.has(f.id) || !esHttps(f.url)) continue;
    vistos.add(f.id);
    validos.push({
      id: f.id,
      url: f.url,
      nombre: typeof f.nombre === "string" ? f.nombre : "",
      oscuro: f.oscuro === undefined ? OSCURO_INICIAL : limitarOscuro(f.oscuro),
      piezas: Array.isArray(f.piezas) ? [...new Set(f.piezas.filter((id) => typeof id === "string"))] : [],
    });
  }
  return validos.slice(0, MAXIMO_FONDOS_PREDICA);
}

// Lo que se guarda: solo las pantallas que existen (si se borró una pieza, se va de sus fondos).
export function fondosParaGuardar(fondos, idsDePiezas) {
  const existen = new Set(idsDePiezas);
  return fondosValidos(fondos).map((f) => ({ ...f, piezas: f.piezas.filter((id) => existen.has(id)) }));
}

// El fondo que lleva una pantalla, o `null`.
export function fondoDePieza(fondos, piezaId) {
  const fondo = fondosValidos(fondos).find((f) => f.piezas.includes(piezaId));
  return fondo ? { url: fondo.url, oscuro: fondo.oscuro } : null;
}

export function agregarFondo(fondos, { url, nombre = "" }) {
  const actuales = fondosValidos(fondos);
  if (actuales.length >= MAXIMO_FONDOS_PREDICA || !esHttps(url)) return actuales;
  const id = `fondo-${Date.now().toString(36)}-${actuales.length}`;
  return [...actuales, { id, url, nombre, oscuro: OSCURO_INICIAL, piezas: [] }];
}

export const quitarFondo = (fondos, id) => fondosValidos(fondos).filter((f) => f.id !== id);

export const cambiarOscuroFondo = (fondos, id, oscuro) => fondosValidos(fondos).map((f) => (f.id === id ? { ...f, oscuro: limitarOscuro(oscuro) } : f));

// Marca o desmarca una pantalla en un fondo. Marcarla la saca de los demás: una pantalla,
// un solo fondo.
export function alternarPieza(fondos, fondoId, piezaId) {
  return fondosValidos(fondos).map((f) => {
    if (f.id !== fondoId) return { ...f, piezas: f.piezas.filter((id) => id !== piezaId) };
    return { ...f, piezas: f.piezas.includes(piezaId) ? f.piezas.filter((id) => id !== piezaId) : [...f.piezas, piezaId] };
  });
}

// «Todas» / «Ninguna»: lleva todas las pantallas dadas a este fondo (y las saca de los demás) o las suelta.
export function ponerPiezas(fondos, fondoId, idsDePiezas, todas) {
  const lista = new Set(idsDePiezas);
  return fondosValidos(fondos).map((f) => {
    if (f.id !== fondoId) return todas ? { ...f, piezas: f.piezas.filter((id) => !lista.has(id)) } : f;
    return { ...f, piezas: todas ? [...new Set([...f.piezas, ...idsDePiezas])] : f.piezas.filter((id) => !lista.has(id)) };
  });
}
