import { useEffect, useState, useRef } from "react";
import { ref, set, update } from "firebase/database";
import { database } from "../Firebase/Firebase";
import { setDoc, deleteDoc } from "firebase/firestore";
import { docIglesia, MESSAGES } from "../Firebase/RutasIglesia";
import {
  ChatBubbleLeftRightIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "@heroicons/react/24/solid";
import { useAppContext } from "../Context/AppContext";
import { useAuth } from "../../Components/Context/AuthContext";
import ModalVisibilidad from "../ModalVisibilidad/ModalVisibilidad.jsx";
import BarraDeVista from "../PantallaGuia/BarraDeVista.jsx";
import { useEnGuia } from "../PantallaGuia/AccionesGuia.js";
import { useEspejoTemplo, useMedidasTemplo } from "../PantallaGuia/useEspejoTemplo.js";
import { useVisibleImagen } from "../Hooks/useVisibleImagen.js";
import FavoritosTexto from "../Favoritos/FavoritosTexto.jsx";
import { TEMA_GENERAL, siguienteNumero, temaValido, temasDe } from "../Favoritos/temas.js";
import FranjaTurno from "../Cronograma/FranjaTurno.jsx";
import { useTurno } from "../Hooks/useTurno.js";
import { FACTOR_PARTE, dividirTexto, estadoDeTexto } from "../ControlDisplay/ajusteTexto.js";
import AccionesTexto from "../TextoProyectable/AccionesTexto.jsx";
import BarraProgreso from "../TextoProyectable/BarraProgreso.jsx";
import DosColumnas from "../TextoProyectable/DosColumnas.jsx";
import Centro from "../TextoProyectable/Centro.jsx";
import MarcoCabina from "../TextoProyectable/MarcoCabina.jsx";
import Consola from "../TextoProyectable/Consola.jsx";
import FilaEmojis from "../TextoProyectable/FilaEmojis.jsx";
import PantallaMensaje from "./PantallaMensaje.jsx";
import FraseConHuecos from "../TextoProyectable/FraseConHuecos.jsx";
import SelectorPlantillas from "../TextoProyectable/SelectorPlantillas.jsx";
import { HUECO, alFinal, borradorDe, cambiarParte, componer, categoriaDe, plantillaDe, tieneHuecos } from "../TextoProyectable/plantillas.js";
import { CATEGORIAS } from "./plantillas.js";

// Los temas de los favoritos: los de las plantillas, y «General».
const TEMAS = temasDe(CATEGORIAS);

export default function ControlMenssage() {
  const { userData } = useAuth();
  // Solo quien tiene el turno del cronograma (o un pastor) envía a la pantalla.
  // Escribir y guardar favoritos sí se puede siempre.
  const { exigirTurno } = useTurno();
  const [message, setMessage] = useState("");
  // La plantilla que se está corrigiendo (ninguna al empezar) y su borrador
  const [elegida, setElegida] = useState(null);
  const [borrador, setBorrador] = useState([]);
  // El texto repartido en varias pantallas: { lista, indice } o null.
  const [partes, setPartes] = useState(null);
  // Cuál de las partes está en la pantalla del templo
  const [parteProyectada, setParteProyectada] = useState(null);
  // Lo medido en la réplica: cuánto achicar la letra y cuánto se llena
  const [{ factor, llenado }, setMedida] = useState({ factor: 1, llenado: 0 });
  // Cuál de los favoritos está en la pantalla del templo
  const [numProyectado, setNumProyectado] = useState(null);
  // Con qué tema se guardará: el de la plantilla usada o el del favorito que se
  // corrige; lo escrito a mano, «General»
  const [tema, setTema] = useState(TEMA_GENERAL);
  // Si se está corrigiendo un favorito, su número: al guardar se escribe encima
  // en vez de ocupar otro sitio
  const [numEditando, setNumEditando] = useState(null);
  const {
    messageItems,
    visibleTicker,
    setVisibleTicker,
    visibleTitulo,
    setVisibleTitulo,
    visibleTexto,
    setVisibleTexto,
    visibleImagen,
    visibleVideo,
    pantallaTemplo,
    estilos,
    showNotif,
    confirmAction,
  } = useAppContext();
  const { toggleVisibleImagen } = useVisibleImagen(exigirTurno);
  const enGuia = useEnGuia();
  const medidas = useMedidasTemplo(userData.groupId);
  const espejo = useEspejoTemplo(userData.groupId);
  const textareaRef = useRef(null);
  const reglaRef = useRef(null);

  // Una plantilla con un espacio sin llenar todavía no se proyecta ni se guarda
  const listo = message.trim() !== "" && !message.includes(HUECO);
  const enReplica = partes ? partes.lista[partes.indice] : message;

  // Escribe un texto en la pantalla. Devuelve si se envió.
  const enviar = (texto, timestamp) => {
    if (!texto.trim()) return false;
    if (!exigirTurno()) return false;

    set(ref(database, `displayMessage/${userData.groupId}`), {
      text: texto,
      display: "mensaje",
      timestamp: timestamp || Date.now(),
    });
    return true;
  };

  // Proyecta un favorito
  const proyectarFavorito = (item) => {
    if (!enviar(item.text, item.timestamp)) return;
    // Solo un favorito puede quedar marcado como el que está en pantalla
    setNumProyectado(item.num);
    setParteProyectada(null);
  };

  // Lleva a la pantalla una de las partes y la deja a la vista en la réplica
  const proyectarParte = (indice) => {
    if (!enviar(partes.lista[indice])) return;
    setPartes({ ...partes, indice });
    setParteProyectada(indice);
    setNumProyectado(null);
  };

  const proyectar = () => {
    if (partes) return proyectarParte(partes.indice);
    if (!enviar(message)) return;
    setNumProyectado(null);
    setParteProyectada(null);
  };

  // Con el ajuste apagado en Estilos y colores el templo no achica la letra:
  // cada parte tiene que caber al tamaño elegido.
  const ajusta = estilos.legibilidad.ajusteAutomatico;
  const factorDeParte = ajusta ? FACTOR_PARTE : 1;

  const dividir = () => {
    const lista = dividirTexto(message, (parte) => reglaRef.current.cabe(parte, factorDeParte));
    if (lista.length < 2) {
      showNotif("info", "No hay por dónde dividir este texto");
      return;
    }
    setPartes({ lista, indice: 0 });
    setParteProyectada(null);
  };

  const unir = () => {
    setPartes(null);
    setParteProyectada(null);
  };

  // Al borrarlo todo, lo siguiente que se escriba ya no es de ningún tema
  const escribir = (texto) => {
    setMessage(texto);
    if (!texto) setTema(TEMA_GENERAL);
  };

  // Lo corregido en la plantilla pasa al mensaje
  const corregir = (nuevo) => {
    unir();
    setBorrador(nuevo);
    setMessage(componer(nuevo));
  };

  // Las plantillas escriben en la pantalla de arriba, cada vez como vienen; la
  // que no tiene espacios por llenar queda como texto normal. Con ellas se deja
  // de corregir un favorito, para no escribir encima de él.
  const usarPlantilla = (id) => {
    const plantilla = plantillaDe(CATEGORIAS, id);
    setNumEditando(null);
    setTema(categoriaDe(CATEGORIAS, id));
    setElegida(tieneHuecos(plantilla) ? id : null);
    corregir(borradorDe(plantilla));
  };

  const añadirEmoji = (emoji) => {
    if (elegida) corregir(alFinal(borrador, emoji));
    else setMessage((prev) => prev + emoji);
  };

  // El cursor queda en la pantalla cuando aparezca el cuadro de texto normal
  const enfocar = useRef(false);
  useEffect(() => {
    if (elegida || !enfocar.current) return;
    enfocar.current = false;
    textareaRef.current?.focus();
  });

  const limpiar = () => {
    unir();
    setMessage("");
    setNumEditando(null);
    setElegida(null);
    setBorrador([]);
    setTema(TEMA_GENERAL);
  };

  // Visibilidad del titulo
  const toggleVisibleTitulo = () => {
    if (!exigirTurno()) return;
    const nuevoEstado = !visibleTitulo;
    setVisibleTitulo(nuevoEstado);

    update(ref(database, `displayVisibleTitulo/${userData.groupId}`), {
      visibleTitulo: nuevoEstado,
      timestamp: Date.now(),
    });
  };

  // Visibilidad del texto
  const toggleVisibleTexto = () => {
    if (!exigirTurno()) return;
    const nuevoEstado = !visibleTexto;
    setVisibleTexto(nuevoEstado);

    update(ref(database, `displayVisibleTexto/${userData.groupId}`), {
      visibleTexto: nuevoEstado,
      timestamp: Date.now(),
    });
  };

  // Visibilidad del ticker
  const toggleVisibleTicker = () => {
    if (!exigirTurno()) return;
    const nuevoEstado = !visibleTicker;
    setVisibleTicker(nuevoEstado);

    set(ref(database, `displayVisibleTicker/${userData.groupId}`), {
      visibleTicker: nuevoEstado,
      timestamp: Date.now(),
    });
  };

  // Visibilidad solo texto
  const setAllVisible = () => {
    if (!exigirTurno()) return;
    setVisibleTexto(true);
    setVisibleTitulo(false);
    setVisibleTicker(false);
    const timestamp = Date.now();

    update(ref(database, `displayVisibleTexto/${userData.groupId}`), {
      visibleTexto: true,
      timestamp,
    });

    update(ref(database, `displayVisibleTitulo/${userData.groupId}`), {
      visibleTitulo: false,
      timestamp,
    });

    set(ref(database, `displayVisibleTicker/${userData.groupId}`), {
      visibleTicker: false,
      timestamp,
    });
  };

  // Guarda el mensaje entero en favoritos: es el botón de la estrella
  const guardarFavorito = async () => {
    if (!listo) return;

    try {
      const num = numEditando || siguienteNumero(messageItems);
      const destino = temaValido(TEMAS, tema);

      await setDoc(docIglesia(userData.groupId, MESSAGES, `message${num}`), {
        text: message,
        timestamp: Date.now(),
        num,
        tema: destino,
      });

      showNotif(
        "success",
        numEditando ? `Mensaje ${num} corregido` : `Mensaje ${num} guardado en ${TEMAS.find((t) => t.id === destino).nombre}`
      );

      limpiar();
    } catch (error) {
      console.error("Error al agregar el mensaje:", error);
      showNotif("error", "Error al guardar el mensaje");
    }
  };

  // Lleva el texto del favorito a la réplica para corregirlo
  const editarFavorito = (item) => {
    limpiar();
    setMessage(item.text);
    setNumEditando(item.num);
    setTema(item.tema);
    enfocar.current = true;
    showNotif("info", `Editando el mensaje ${item.num}`);
  };

  const moverFavorito = async (item, nuevoTema) => {
    try {
      await setDoc(docIglesia(userData.groupId, MESSAGES, `message${item.num}`), { tema: nuevoTema }, { merge: true });
    } catch (error) {
      console.error("Error al cambiar el favorito de tema:", error);
      showNotif("error", "No se pudo cambiar de tema");
    }
  };

  const eliminarFavorito = async (item) => {
    const accepted = await confirmAction(
      `¿Eliminar el mensaje ${item.num} de favoritos?`
    );
    if (!accepted) return;

    try {
      await deleteDoc(
        docIglesia(userData.groupId, MESSAGES, `message${item.num}`)
      );

      if (numEditando === item.num) setNumEditando(null);
      if (numProyectado === item.num) setNumProyectado(null);

      showNotif("success", "Mensaje eliminado");
    } catch (error) {
      console.error("Error al eliminar el mensaje:", error);
      showNotif("error", "No se pudo eliminar el mensaje");
    }
  };

  // Sin ajuste la letra no se achica: lo que no cabe, se sale.
  const aviso = factor < 1 && !ajusta ? { clave: "largo", texto: "Se saldrá de la pantalla: divídelo" } : estadoDeTexto(factor);

  // La luz de la cabina: lo que se ve aquí es lo que está viendo la iglesia
  const enElAire =
    Boolean(enReplica) &&
    espejo.display === "mensaje" &&
    espejo.mensaje === enReplica &&
    Boolean(visibleTexto) &&
    !visibleImagen &&
    !visibleVideo &&
    pantallaTemplo !== "apagada";

  return (
    <div data-cabina data-sin-espacio-nieve className="min-h-pantalla bg-app-cabina">
      {/* En el celular y la tableta, el encabezado con el menú del ojo. En el
          computador la columna derecha ya lo trae y no hay encabezado. */}
      {!enGuia && (
        <div className="sticky top-0 border-b border-app-cabina-borde bg-app-cabina-lado z-10">
          <FranjaTurno />
          <div className="flex items-center gap-2 p-2">
            <h1 className="font-bold text-app-main hidden lg:flex items-center gap-1">
              <ChatBubbleLeftRightIcon className="w-5 h-5 shrink-0" />
              Mensajes
            </h1>
            {/* Qué se ve en el templo va en el menú del ojo */}
            <div className="ml-auto h-9 w-12">
              <ModalVisibilidad
                toggleVisibleTicker={toggleVisibleTicker}
                toggleVisibleTitulo={toggleVisibleTitulo}
                toggleVisibleTexto={toggleVisibleTexto}
                toggleVisibleImagen={toggleVisibleImagen}
                setAllVisible={setAllVisible}
                colorClass={"text-app-main"}
              />
            </div>
          </div>
        </div>
      )}

      <DosColumnas
        fija={enGuia}
        lista={
          <FavoritosTexto
            etiqueta="Mensaje"
            temas={TEMAS}
            items={messageItems}
            numProyectado={numProyectado}
            medidas={medidas}
            estilos={estilos}
            onProyectar={proyectarFavorito}
            onEditar={editarFavorito}
            onEliminar={eliminarFavorito}
            onMover={moverFavorito}
          />
        }
      >
        <Centro fijo={enGuia}>
          {numEditando && <p className="text-center text-xs text-app-muted">Corrigiendo el mensaje {numEditando}</p>}

          {/* En el computador el estado del templo ya está en la columna derecha. */}
          <MarcoCabina enElAire={enElAire} proporcion={medidas.ancho / medidas.alto} ajustarAlto={enGuia} conAviso={!enGuia}>
          <PantallaMensaje
            texto={enReplica}
            onChange={escribir}
            soloLectura={Boolean(partes)}
            medidas={medidas}
            estilos={estilos}
            titulo={visibleTitulo ? espejo.titulo : ""}
            conTicker={Boolean(visibleTicker)}
            textareaRef={textareaRef}
            reglaRef={reglaRef}
            alMedir={setMedida}
            frase={
              elegida && !partes ? (
                <FraseConHuecos borrador={borrador} onCambio={(i, texto) => corregir(cambiarParte(borrador, i, texto))} linea="border-b-4" />
              ) : null
            }
          />
          </MarcoCabina>

          {!partes && (
            <BarraProgreso
              llenado={llenado}
              tono={enReplica ? aviso.clave : null}
              texto={enReplica ? aviso.texto : "Listo para escribir"}
              dato={`${message.length} / 2000`}
            />
          )}

          <Consola>
            {!partes && <FilaEmojis onEmoji={añadirEmoji} />}
            {!partes && factor < factorDeParte && (
              <button type="button" onClick={dividir} className="cursor-pointer rounded-full border border-app-main px-3 py-1 text-xs font-bold text-app-main hover:bg-app-main/10">
                Dividir automáticamente
              </button>
            )}
            <AccionesTexto
              onLimpiar={limpiar}
              onProyectar={proyectar}
              textoProyectar={partes ? `Proyectar parte ${partes.indice + 1}` : "Proyectar"}
              onGuardar={guardarFavorito}
              tituloGuardar={numEditando ? `Guardar la corrección del mensaje ${numEditando}` : "Agregar a favoritos"}
              hayTexto={listo}
            />
          </Consola>

          {!partes && <SelectorPlantillas categorias={CATEGORIAS} elegida={elegida} onElegir={usarPlantilla} />}

          {partes && (
            <div role="group" aria-label="Partes del mensaje" className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  aria-label="Parte anterior"
                  disabled={partes.indice === 0}
                  onClick={() => proyectarParte(partes.indice - 1)}
                  className="cursor-pointer rounded-full border border-app-border p-1.5 text-app-muted hover:border-app-main hover:text-app-main disabled:cursor-default disabled:opacity-40"
                >
                  <ChevronLeftIcon className="h-5 w-5" />
                </button>
                <p className="m-0 text-sm font-bold text-app-texto">
                  Parte {partes.indice + 1} de {partes.lista.length}
                </p>
                <button type="button" onClick={unir} className="cursor-pointer text-xs font-bold text-app-muted underline hover:text-app-main">
                  Unir y editar
                </button>
                <button
                  type="button"
                  aria-label="Parte siguiente"
                  disabled={partes.indice === partes.lista.length - 1}
                  onClick={() => proyectarParte(partes.indice + 1)}
                  className="cursor-pointer rounded-full border border-app-border p-1.5 text-app-muted hover:border-app-main hover:text-app-main disabled:cursor-default disabled:opacity-40"
                >
                  <ChevronRightIcon className="h-5 w-5" />
                </button>
              </div>
              <div className="scrollbar-custom grid max-h-36 grid-cols-2 gap-2 overflow-y-auto sm:grid-cols-4">
                {partes.lista.map((parte, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-label={`Enviar la parte ${i + 1}`}
                    aria-current={i === partes.indice || undefined}
                    onClick={() => proyectarParte(i)}
                    className={`cursor-pointer rounded-lg border-2 p-2 text-left text-xs text-app-muted ${
                      parteProyectada === i ? "border-app-success bg-app-success/10" : i === partes.indice ? "border-app-main" : "border-app-border hover:border-app-main"
                    }`}
                  >
                    <b className="text-app-main">
                      {i + 1}
                      {parteProyectada === i && " · en pantalla"}
                    </b>
                    <span className="line-clamp-2">{parte}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </Centro>
      </DosColumnas>

      {enGuia && <BarraDeVista pestanas={{ inicial: "imagenes" }} />}
    </div>
  );
}
