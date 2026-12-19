import { apagarImagen, proyectarPieza } from "../Predica/accionesPredica.js";
import { ponerFondo } from "../Fondos/accionesFondo.js";

// El fondo de cada canción del servicio: { clase: "imagen" | "video", url, miniatura }.
// Se escoge al preparar el servicio (va en su elemento, `fondo`) y, al ponerlo,
// queda en `repertorio/actual.fondosCanciones` = [{ id, ...fondo }]. Es una lista y
// no un mapa porque con `merge` las claves viejas de un mapa no se borrarían.

// Los elementos del servicio con el fondo de la canción `id` cambiado (o quitado)
export const conFondo = (elementos, id, fondo) =>
  elementos.map((elemento) => {
    if (elemento.id !== id) return elemento;
    // Sin fondo no queda el campo: Firestore no admite `undefined`
    const { fondo: _anterior, ...sinFondo } = elemento;
    return fondo ? { ...sinFondo, fondo } : sinFondo;
  });

export const fondosDeElementos = (elementos) => elementos.filter((e) => e.fondo).map((e) => ({ id: e.id, ...e.fondo }));

// Pone el fondo en el templo, detrás de la letra. Imagen y Video se excluyen.
// Quien la llame debe haber pasado antes por exigirTurno().
export function aplicarFondo(groupId, { clase, url, miniatura }) {
  if (clase === "video") return Promise.all([ponerFondo(groupId, { url, miniatura }), apagarImagen(groupId)]);
  return proyectarPieza(groupId, { tipo: "imagen", contenido: { url } }, { comoFondo: true });
}
