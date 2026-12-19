import { useEffect, useState } from "react";
import { addDoc, deleteDoc, onSnapshot, serverTimestamp, setDoc } from "firebase/firestore";
import { colIglesia, docIglesia, LISTAS, REPERTORIO, REPERTORIO_ACTUAL } from "../Firebase/RutasIglesia";

// Los servicios y carruseles guardados de un medio ("imagenes" o "videos"), el
// más nuevo primero.
export function useListas(groupId, medio) {
  const [listas, setListas] = useState([]);

  useEffect(() => {
    if (!groupId) return undefined;
    return onSnapshot(
      colIglesia(groupId, LISTAS),
      (foto) => {
        const todas = foto.docs.map((d) => ({ id: d.id, ...d.data() }));
        todas.sort((a, b) => (b.creado?.seconds ?? Infinity) - (a.creado?.seconds ?? Infinity));
        setListas(todas.filter((lista) => lista.medio === medio));
      },
      (error) => console.error("Error al leer los servicios guardados:", error)
    );
  }, [groupId, medio]);

  return listas;
}

// Con `id` corrige la que ya existe; sin él, crea una nueva.
export function guardarLista(groupId, { id, ...datos }) {
  if (id) return setDoc(docIglesia(groupId, LISTAS, id), datos, { merge: true });
  return addDoc(colIglesia(groupId, LISTAS), { ...datos, creado: serverTimestamp() });
}

export function borrarLista(groupId, id) {
  return deleteDoc(docIglesia(groupId, LISTAS, id));
}

// Un campo del repertorio de la iglesia (junto a las canciones y las imágenes
// del servicio, así que siempre se escribe con `merge`).
function useDelRepertorio(groupId, campo) {
  const [valor, setValor] = useState(undefined);

  useEffect(() => {
    if (!groupId) return undefined;
    return onSnapshot(
      docIglesia(groupId, REPERTORIO, REPERTORIO_ACTUAL),
      (foto) => setValor(foto.data()?.[campo]),
      (error) => console.error("Error al leer el servicio:", error)
    );
  }, [groupId, campo]);

  return valor;
}

const guardarEnRepertorio = (groupId, campo, valor) =>
  setDoc(docIglesia(groupId, REPERTORIO, REPERTORIO_ACTUAL), { [campo]: valor, updatedAt: serverTimestamp() }, { merge: true });

// Los videos de YouTube del servicio (columna derecha): { id, titulo, videoId }.
const NINGUNO = [];
export const useVideosDelServicio = (groupId) => useDelRepertorio(groupId, "videos") ?? NINGUNO;
export const guardarVideosDelServicio = (groupId, videos) => guardarEnRepertorio(groupId, "videos", videos);

// El orden en que se armó el servicio, mezclando YouTube y fondos (claves).
export const useOrdenDeVideos = (groupId) => useDelRepertorio(groupId, "ordenVideos") ?? NINGUNO;
export const guardarOrdenDeVideos = (groupId, claves) => guardarEnRepertorio(groupId, "ordenVideos", claves);

// El fondo de las canciones del servicio que lo tienen: [{ id, clase, url, miniatura }]
export const useFondosCanciones = (groupId) => useDelRepertorio(groupId, "fondosCanciones") ?? NINGUNO;

// Lo que se está preparando en la barra izquierda: { elementos, editando }, con
// `editando` = { id, nombre } cuando se corrige un servicio ya guardado. No toca
// lo que está en el servicio. `medio`: "imagenes", "videos" o "canciones".
const CAMPO_BORRADOR = { imagenes: "borradorImagenes", videos: "borradorVideos", canciones: "borradorCanciones" };
export const BORRADOR_VACIO = { elementos: [], editando: null };
export const useBorrador = (groupId, medio) => useDelRepertorio(groupId, CAMPO_BORRADOR[medio]) ?? BORRADOR_VACIO;
export const guardarBorrador = (groupId, medio, borrador) => guardarEnRepertorio(groupId, CAMPO_BORRADOR[medio], borrador);

// Copia de la lista con el elemento `i` corrido un lugar (`paso` -1 o 1).
export function mover(lista, i, paso) {
  const destino = i + paso;
  if (i < 0 || destino < 0 || destino >= lista.length) return lista;
  const copia = [...lista];
  [copia[i], copia[destino]] = [copia[destino], copia[i]];
  return copia;
}
