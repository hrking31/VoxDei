import { useEffect, useRef, useState } from "react";
import { addDoc, collection, doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { db } from "../Firebase/Firebase";
import { CANCIONES } from "../Firebase/RutasIglesia";
import { useAppContext } from "../Context/AppContext";
import { useAuth } from "../Context/AuthContext";
import { partirLetra } from "./UtilesCanciones";

const VACIA = { titulo: "", letra: "" };

// Escribir una canción del catálogo: lo comparten la pantalla del celular
// (`ControlCancionEditar`) y el centro de Canciones en el computador. No toca la
// proyección.
//   abierta: null (nada que escribir) | {} (nueva) | { id } (corregir una de la
//   propia iglesia). Debe ser el mismo objeto mientras no cambie de canción.
//   alTerminar(): ya se guardó · alNoSePuede(): no se pudo abrir para corregir
export function useEditorCancion(abierta, { alTerminar, alNoSePuede }) {
  const { userData } = useAuth();
  const { showNotif } = useAppContext();
  const [texto, setTexto] = useState(VACIA);
  const [original, setOriginal] = useState(VACIA);
  // Para cuál `abierta` ya está listo el texto
  const [lista, setLista] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const salida = useRef(alNoSePuede);

  useEffect(() => {
    salida.current = alNoSePuede;
  });

  // Al corregir, se trae la canción una sola vez: mientras se escribe no interesa
  // que el texto cambie por debajo.
  useEffect(() => {
    setTexto(VACIA);
    setOriginal(VACIA);
    setGuardando(false);
    if (!abierta?.id) return undefined;
    let vigente = true;

    const rendirse = (tipo, mensaje) => {
      showNotif(tipo, mensaje);
      salida.current();
    };

    const traer = async () => {
      try {
        const snapshot = await getDoc(doc(db, CANCIONES, abierta.id));
        if (!vigente) return;
        if (!snapshot.exists()) return rendirse("error", "Esa canción ya no está en el catálogo");

        const datos = snapshot.data();
        // El catálogo es común, pero cada iglesia solo corrige lo suyo.
        if (datos.creadoPor !== userData?.groupId) return rendirse("warning", "Esa canción es de otra iglesia");

        const traida = { titulo: datos.titulo || "", letra: (datos.diapositivas || []).join("\n\n") };
        setTexto(traida);
        setOriginal(traida);
        setLista(abierta);
      } catch (error) {
        console.error("Error al cargar la canción:", error);
        if (vigente) rendirse("error", "No se pudo cargar la canción");
      }
    };

    traer();
    return () => {
      vigente = false;
    };
  }, [abierta, userData?.groupId]);

  const guardar = async () => {
    const titulo = texto.titulo.trim();
    if (!titulo) {
      showNotif("warning", "Ponle un título a la canción");
      return;
    }
    const diapositivas = partirLetra(texto.letra);
    if (diapositivas.length === 0) {
      showNotif("warning", "Escribe o pega la letra de la canción");
      return;
    }

    setGuardando(true);
    try {
      const datos = { titulo, diapositivas, updatedAt: serverTimestamp() };
      if (abierta.id) {
        await setDoc(doc(db, CANCIONES, abierta.id), datos, { merge: true });
        showNotif("success", `"${titulo}" actualizada`);
      } else {
        // Queda registrado quién la subió: es lo que permite que cada iglesia
        // edite solo lo suyo dentro de un catálogo compartido.
        await addDoc(collection(db, CANCIONES), {
          ...datos,
          creadoPor: userData.groupId,
          iglesia: userData.churchName || "",
          createdAt: serverTimestamp(),
        });
        showNotif("success", `"${titulo}" guardada con ${diapositivas.length} láminas`);
      }
      alTerminar();
    } catch (error) {
      console.error("Error al guardar la canción:", error);
      showNotif("error", "No se pudo guardar la canción");
      setGuardando(false);
    }
  };

  return {
    titulo: texto.titulo,
    letra: texto.letra,
    setTitulo: (titulo) => setTexto((antes) => ({ ...antes, titulo })),
    setLetra: (letra) => setTexto((antes) => ({ ...antes, letra })),
    laminas: partirLetra(texto.letra).length,
    cambiado: texto.titulo !== original.titulo || texto.letra !== original.letra,
    cargando: Boolean(abierta?.id) && lista !== abierta,
    guardando,
    guardar,
  };
}
