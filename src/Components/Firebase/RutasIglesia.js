// Rutas de Firestore por iglesia.
//
// Todo el contenido que pertenece a una iglesia cuelga de su groupId:
//
//   iglesias/{groupId}/predicas/{id}   (sin límite desde el 10-11-2026; ver Predica/)
//   iglesias/{groupId}/tickers/ticker{n}
//   iglesias/{groupId}/messages/message{n}
//
// Antes estas colecciones vivían en la raíz con IDs fijos, así que dos iglesias
// escribían sobre el mismo documento y se pisaban entre sí.
//
// La colección `biblia` NO va aquí a propósito: es contenido común a todas las
// iglesias y se consulta desde la raíz.

import { collection, doc } from "firebase/firestore";
import { db } from "./Firebase";

const COLECCION_IGLESIAS = "iglesias";

export const PREDICAS = "predicas";
export const TICKERS = "tickers";
export const MESSAGES = "messages";

// Enlaces de YouTube guardados por la iglesia. Solo se guarda el enlace y su
// título: el video nunca pasa por Firebase.
export const VIDEOS = "videos";

// Videos de fondo guardados desde Pixabay (1-12-2026): una ficha por video en
// iglesias/{groupId}/fondos/{id}; el archivo está en Storage (fondos/{groupId}/).
// No es VIDEOS, que guarda enlaces de YouTube. Solo los escribe el servidor.
export const FONDOS = "fondos";

// Ajustes de la iglesia: el documento `estilos`, con la apariencia de la
// pantalla de proyección, y `biblia` = { version }, la Biblia elegida en
// SelectorBiblia (TEMPORAL DHH, 10-11-2026), que vale para toda la iglesia.
export const CONFIGURACION = "configuracion";
export const ESTILOS = "estilos";
export const BIBLIA_ELEGIDA = "biblia";

// Lista de canciones que la iglesia va a usar ese día. Es lo único del módulo
// de canciones que es privado: el catálogo en sí es común (ver CANCIONES).
export const REPERTORIO = "repertorio";
export const REPERTORIO_ACTUAL = "actual";

// Servicios y carruseles armados en Imágenes y Video, para volver a usarlos:
// { tipo: "servicio" | "carrusel", medio: "imagenes" | "videos", nombre,
// elementos[], segundos?, creado }. Ver Servicio/.
export const LISTAS = "listas";

// Servicios del cronograma: quién proyecta y cuándo. La escriben solo pastor y
// pastora (firestore.rules); la lee toda la iglesia. Ver Cronograma/.
export const CRONOGRAMA = "cronograma";

// Cargos del servicio (Conductor, Proyección, Alabanza...) y la programación de cada
// fecha: quién sirve en qué cargo (25-11-2026). La programación vive en
// iglesias/{groupId}/programacion/{servicioId}_{AAAA-MM-DD}. Escriben pastor, pastora y líder.
export const CARGOS = "cargos";
export const PROGRAMACION = "programacion";

// Orden del culto: los pasos que se proyectan uno tras otro con «Siguiente».
// Un solo documento con el array `pasos`; lo escribe cualquiera de la iglesia
// (regla general de iglesias/{groupId}). Ver OrdenCulto/.
export const ORDEN_CULTO = "ordenCulto";
export const ORDEN_ACTUAL = "actual";

// Datos de la iglesia: { nombre, sigla, logo }. Los escriben solo pastor y
// pastora (firestore.rules); los lee toda la iglesia.
export const PERFIL = "perfil";
export const PERFIL_DATOS = "datos";

// Catálogo de canciones COMPARTIDO por todas las iglesias, igual que `biblia`.
// Vive en la raíz, no dentro de iglesias/{groupId}. Cualquier iglesia puede
// agregar canciones; cada una solo edita o borra las que subió (campo
// `creadoPor`).
export const CANCIONES = "canciones";

// Falla pronto y con un mensaje claro: sin groupId, Firestore construiría una
// ruta inválida y el error sería incomprensible.
function exigirGroupId(groupId) {
  if (!groupId) {
    throw new Error(
      "Falta el groupId de la iglesia: el usuario no pertenece a ninguna.",
    );
  }
  return groupId;
}

// Colección de una iglesia. Ej: colIglesia(groupId, TICKERS)
export function colIglesia(groupId, nombre) {
  return collection(db, COLECCION_IGLESIAS, exigirGroupId(groupId), nombre);
}

// Documento de una iglesia. Ej: docIglesia(groupId, TICKERS, "ticker1")
export function docIglesia(groupId, nombre, id) {
  return doc(db, COLECCION_IGLESIAS, exigirGroupId(groupId), nombre, id);
}
