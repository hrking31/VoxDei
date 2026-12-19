import { useEffect, useRef, useState } from "react";
import { database } from "../Firebase/Firebase";
import { ref, set, update } from "firebase/database";
import { setDoc, deleteDoc } from "firebase/firestore";
import { docIglesia, TICKERS } from "../Firebase/RutasIglesia";
import { TagIcon } from "@heroicons/react/24/solid";
import { useAppContext } from "../Context/AppContext";
import { useAuth } from "../../Components/Context/AuthContext";
import ModalVisibilidad from "../ModalVisibilidad/ModalVisibilidad.jsx";
import BarraDeVista from "../PantallaGuia/BarraDeVista.jsx";
import { useEnGuia } from "../PantallaGuia/AccionesGuia.js";
import { useEspejoTemplo, useMedidasTemplo } from "../PantallaGuia/useEspejoTemplo.js";
import { useVisibleImagen } from "../Hooks/useVisibleImagen.js";
import FavoritosTexto from "../Favoritos/FavoritosTexto.jsx";
import { TEMA_GENERAL, siguienteNumero, temaValido, temasDe } from "../Favoritos/temas.js";
import { useTurno } from "../Hooks/useTurno.js";
import { TAMANOS_PANTALLA, aPx } from "../ControlDisplay/tamanosPantalla.js";
import { RITMOS, VUELTA_LARGA, estadoDeVuelta, segundosPorVuelta, velocidadTicker } from "../TickerAnimacion/ritmoTicker.js";
import Centro from "../TextoProyectable/Centro.jsx";
import MarcoCabina from "../TextoProyectable/MarcoCabina.jsx";
import Consola from "../TextoProyectable/Consola.jsx";
import SelectorModo from "../TextoProyectable/SelectorModo.jsx";
import AccionesTexto from "../TextoProyectable/AccionesTexto.jsx";
import BarraProgreso from "../TextoProyectable/BarraProgreso.jsx";
import DosColumnas from "../TextoProyectable/DosColumnas.jsx";
import FilaEmojis from "../TextoProyectable/FilaEmojis.jsx";
import VistaTicker from "./VistaTicker.jsx";
import SugerenciasAnuncio from "./SugerenciasAnuncio.jsx";
import FraseTicker from "./FraseTicker.jsx";
import { URGENTE, componerAnuncio, conUrgencia, sinPuntos } from "./anuncio.js";
import { CATEGORIAS, GENERAL } from "./plantillas.js";
import SelectorPlantillas from "../TextoProyectable/SelectorPlantillas.jsx";
import { useCabe } from "../TextoProyectable/useCabe.js";
import { HUECO, alFinal, borradorDe, cambiarParte, componer, categoriaDe, plantillaDe, tieneHuecos } from "../TextoProyectable/plantillas.js";

// Los temas de los favoritos: los de las plantillas, y «General».
const TEMAS = temasDe(CATEGORIAS);
// Lo que debe sobrar bajo la consola para ver todas las plantillas a la vez, en
// columnas; con menos, se ven por categorías.
const SITIO_COLUMNAS = { ancho: 1000, alto: 440 };

export default function ControlTicker() {
  const { userData } = useAuth();
  // Solo quien tiene el turno del cronograma (o un pastor) envía a la pantalla.
  // Escribir y guardar favoritos sí se puede siempre.
  const { exigirTurno } = useTurno();
  // Con una prédica en pantalla, el operador solo puede usar Ticker: sus envíos piden permiso
  // como ticker; el botón Imagen (más abajo) sigue con el permiso común.
  const exigirTicker = () => exigirTurno({ ticker: true });
  const [ticker, setTicker] = useState("");
  // La plantilla que se está corrigiendo en la franja (ninguna al empezar), su
  // borrador y la marca de urgente
  const [elegida, setElegida] = useState(null);
  const [borrador, setBorrador] = useState([]);
  const [urgente, setUrgente] = useState(false);
  // Ancho del anuncio en «letras» (veces su tamaño), medido en la vista previa:
  // con él se sabe cuánto medirá en el templo y cuánto dura una vuelta
  const [largoEnLetras, setLargoEnLetras] = useState(0);
  // Cuál de los favoritos está en la pantalla del templo
  const [numProyectado, setNumProyectado] = useState(null);
  // Con qué tema se guardará: el de la plantilla usada o el del favorito que se
  // corrige; lo escrito a mano, «General»
  const [tema, setTema] = useState(TEMA_GENERAL);
  // Si se está corrigiendo un favorito, su número: al guardar se escribe encima
  // en vez de ocupar otro sitio
  const [numEditando, setNumEditando] = useState(null);
  const {
    tickerItems,
    ritmoTicker,
    setRitmoTicker,
    visibleTicker,
    setVisibleTicker,
    visibleTitulo,
    setVisibleTitulo,
    visibleTexto,
    setVisibleTexto,
    pantallaTemplo,
    estilos,
    showNotif,
    confirmAction,
  } = useAppContext();
  const { toggleVisibleImagen } = useVisibleImagen(exigirTurno);
  const enGuia = useEnGuia();
  const medidas = useMedidasTemplo(userData.groupId);
  const espejo = useEspejoTemplo(userData.groupId);
  const campoRef = useRef(null);
  const zonaRef = useRef(null);
  const cabe = useCabe(zonaRef, SITIO_COLUMNAS.ancho, SITIO_COLUMNAS.alto);

  // Una plantilla con un espacio sin llenar todavía no se proyecta ni se guarda
  const listo = ticker.trim() !== "" && !ticker.includes(HUECO);
  // En texto normal, urgente es que el anuncio lleve la marca delante
  const marcado = elegida || !ticker ? urgente : ticker.startsWith(URGENTE);

  const tam = TAMANOS_PANTALLA[medidas.tipo] || TAMANOS_PANTALLA.proyector;
  const letra = (aPx(tam.tickerText, medidas.ancho) * estilos.ticker.tamano) / 100;
  const velocidad = velocidadTicker({ letra, ancho: medidas.ancho, ritmo: ritmoTicker });
  const vuelta =
    listo && largoEnLetras > 0 ? segundosPorVuelta({ ancho: medidas.ancho, anchoTexto: largoEnLetras * letra, velocidad }) : 0;
  const estado = estadoDeVuelta(vuelta);

  // Escribe un anuncio en la pantalla. Devuelve si se envió.
  const enviar = (texto, timestamp) => {
    if (!texto.trim()) return false;
    if (!exigirTicker()) return false;

    set(ref(database, `displayTicker/${userData.groupId}`), {
      text: texto,
      timestamp: timestamp || Date.now(),
    });
    return true;
  };

  // Proyecta un favorito
  const proyectarFavorito = (item) => {
    // Solo un favorito puede quedar marcado como el que está en pantalla
    if (enviar(item.text, item.timestamp)) setNumProyectado(item.num);
  };

  const proyectar = () => {
    if (enviar(ticker)) setNumProyectado(null);
  };

  const limpiar = () => {
    setTicker("");
    setBorrador([]);
    setTema(TEMA_GENERAL);
    setUrgente(false);
    setElegida(null);
    setNumEditando(null);
  };

  // Al borrarlo todo, lo siguiente que se escriba ya no es de ningún tema
  const escribir = (texto) => {
    setTicker(texto);
    if (!texto) setTema(TEMA_GENERAL);
  };

  // El borrador de la plantilla `id` pasa a la franja; la que no tiene espacios
  // por llenar queda como texto normal. Con ellas se deja de corregir un
  // favorito, para no guardar encima de él.
  const aplicar = (id, nuevo, esUrgente = marcado) => {
    const anuncio = sinPuntos(id === GENERAL ? componerAnuncio(nuevo) : componer(nuevo));
    setElegida(tieneHuecos(plantillaDe(CATEGORIAS, id)) ? id : null);
    setTema(categoriaDe(CATEGORIAS, id));
    setBorrador(nuevo);
    setUrgente(esUrgente);
    setTicker(conUrgencia(anuncio, esUrgente));
    setNumEditando(null);
  };

  // La marca que pasa a lo siguiente que se elija: la puesta a mano, no la que
  // traía el aviso que se estaba corrigiendo
  const heredada = () => (elegida && plantillaDe(CATEGORIAS, elegida).urgente ? false : marcado);

  // Cada vez que se elige, la plantilla sale como viene
  const usarPlantilla = (id) => {
    const plantilla = plantillaDe(CATEGORIAS, id);
    aplicar(id, borradorDe(plantilla), plantilla.urgente || heredada());
  };

  const sugerir = (clave, valor) => {
    const base = elegida === GENERAL ? borrador : borradorDe(plantillaDe(CATEGORIAS, GENERAL));
    aplicar(
      GENERAL,
      base.map((parte) => (parte.clave === clave ? { ...parte, valor } : parte)),
      heredada()
    );
  };

  const marcarUrgente = (esUrgente) => {
    if (elegida) return aplicar(elegida, borrador, esUrgente);
    setUrgente(esUrgente);
    setTicker((previo) => conUrgencia(previo, esUrgente));
  };

  const añadirEmoji = (emoji) => {
    if (elegida) aplicar(elegida, alFinal(borrador, emoji));
    else setTicker((prev) => prev + emoji);
  };

  // El cursor queda en la franja cuando aparezca el cuadro de texto normal
  const enfocar = useRef(false);
  useEffect(() => {
    if (elegida || !enfocar.current) return;
    enfocar.current = false;
    campoRef.current?.focus();
  });

  // Visibilidad del titulo
  const toggleVisibleTitulo = () => {
    if (!exigirTicker()) return;
    const nuevoEstado = !visibleTitulo;
    setVisibleTitulo(nuevoEstado);

    update(ref(database, `displayVisibleTitulo/${userData.groupId}`), {
      visibleTitulo: nuevoEstado,
      timestamp: Date.now(),
    });
  };

  // Visibilidad del texto
  const toggleVisibleTexto = () => {
    if (!exigirTicker()) return;
    const nuevoEstado = !visibleTexto;
    setVisibleTexto(nuevoEstado);

    update(ref(database, `displayVisibleTexto/${userData.groupId}`), {
      visibleTexto: nuevoEstado,
      timestamp: Date.now(),
    });
  };

  // Visibilidad del ticker
  const toggleVisibleTicker = () => {
    if (!exigirTicker()) return;
    const nuevoEstado = !visibleTicker;
    setVisibleTicker(nuevoEstado);

    set(ref(database, `displayVisibleTicker/${userData.groupId}`), {
      visibleTicker: nuevoEstado,
      timestamp: Date.now(),
    });
  };

  // Visibilidad solo ticker
  const setAllVisible = () => {
    if (!exigirTicker()) return;
    setVisibleTicker(true);
    setVisibleTitulo(false);
    setVisibleTexto(false);
    const timestamp = Date.now();

    set(ref(database, `displayVisibleTicker/${userData.groupId}`), {
      visibleTicker: true,
      timestamp,
    });

    update(ref(database, `displayVisibleTitulo/${userData.groupId}`), {
      visibleTitulo: false,
      timestamp,
    });

    update(ref(database, `displayVisibleTexto/${userData.groupId}`), {
      visibleTexto: false,
      timestamp,
    });
  };

  // Cambia la velocidad del ticker en el templo
  const cambiarRitmo = (ritmo) => {
    if (!exigirTicker()) return;
    setRitmoTicker(ritmo);
    set(ref(database, `speedTicker/${userData.groupId}`), { ritmo });
  };

  // Guarda el ticker en favoritos: es el botón de la estrella
  const guardarFavorito = async () => {
    if (!listo) return;

    try {
      const num = numEditando || siguienteNumero(tickerItems);
      const destino = temaValido(TEMAS, tema);

      await setDoc(docIglesia(userData.groupId, TICKERS, `ticker${num}`), {
        text: ticker,
        timestamp: Date.now(),
        num,
        tema: destino,
      });

      showNotif(
        "success",
        numEditando ? `Ticker ${num} corregido` : `Ticker ${num} guardado en ${TEMAS.find((t) => t.id === destino).nombre}`
      );

      limpiar();
    } catch (error) {
      console.error("Error al agregar el ticker:", error);
      showNotif("error", "Error al guardar el ticker");
    }
  };

  // Lleva el texto del favorito al recuadro de escritura para corregirlo
  const editarFavorito = (item) => {
    limpiar();
    setTicker(item.text);
    setNumEditando(item.num);
    setTema(item.tema);
    enfocar.current = true;
    showNotif("info", `Editando el ticker ${item.num}`);
  };

  const moverFavorito = async (item, nuevoTema) => {
    try {
      await setDoc(docIglesia(userData.groupId, TICKERS, `ticker${item.num}`), { tema: nuevoTema }, { merge: true });
    } catch (error) {
      console.error("Error al cambiar el favorito de tema:", error);
      showNotif("error", "No se pudo cambiar de tema");
    }
  };

  const eliminarFavorito = async (item) => {
    const accepted = await confirmAction(
      `¿Eliminar el ticker ${item.num} de favoritos?`
    );
    if (!accepted) return;

    try {
      await deleteDoc(
        docIglesia(userData.groupId, TICKERS, `ticker${item.num}`)
      );

      if (numEditando === item.num) setNumEditando(null);
      if (numProyectado === item.num) setNumProyectado(null);

      showNotif("success", "Ticker eliminado");
    } catch (error) {
      console.error("Error al eliminar el ticker:", error);
      showNotif("error", "No se pudo eliminar el ticker");
    }
  };

  // La luz de la cabina: el anuncio de la franja es el que está en el templo
  const enElAire = listo && espejo.ticker === ticker && Boolean(visibleTicker) && pantallaTemplo !== "apagada";

  return (
    <div data-cabina className="min-h-dvh bg-app-cabina">
      {/* En el celular y la tableta, el encabezado con el menú del ojo. En el
          computador la columna derecha ya lo trae y no hay encabezado. */}
      {!enGuia && (
        <div className="sticky top-0 border-b border-app-cabina-borde bg-app-cabina-lado z-10">
          <div className="flex items-center gap-2 p-2">
            <h1 className="font-bold text-app-acento hidden lg:flex items-center gap-1">
              <TagIcon className="w-5 h-5 shrink-0" />
              Ticker
            </h1>
            {/* Qué se ve en el templo va en el menú del ojo */}
            <div className="ml-auto h-9 w-12">
              <ModalVisibilidad
                toggleVisibleTicker={toggleVisibleTicker}
                toggleVisibleTitulo={toggleVisibleTitulo}
                toggleVisibleTexto={toggleVisibleTexto}
                toggleVisibleImagen={toggleVisibleImagen}
                setAllVisible={setAllVisible}
                colorClass={"text-app-success"}
              />
            </div>
          </div>
        </div>
      )}

      <DosColumnas
        fija={enGuia}
        lista={
          <FavoritosTexto
            etiqueta="Ticker"
            temas={TEMAS}
            items={tickerItems}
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
          {numEditando && <p className="text-center text-xs text-app-muted">Corrigiendo el ticker {numEditando}</p>}

          {/* En el computador el estado del templo ya está en la columna derecha. */}
          <MarcoCabina enElAire={enElAire} conAviso={!enGuia}>
          <VistaTicker
            texto={ticker}
            onChange={escribir}
            estilos={estilos}
            ritmo={ritmoTicker}
            emPorSegundo={velocidad / letra}
            alMedirTexto={(anchoTexto, letraVista) => setLargoEnLetras(anchoTexto / letraVista)}
            campoRef={campoRef}
            alta={enGuia}
            frase={
              elegida ? (
                <FraseTicker borrador={borrador} urgente={urgente} onCambio={(i, texto) => aplicar(elegida, cambiarParte(borrador, i, texto))} />
              ) : null
            }
          />
          </MarcoCabina>

          <BarraProgreso
            llenado={vuelta / VUELTA_LARGA}
            tono={vuelta ? estado.clave : null}
            texto={vuelta ? estado.texto : "Escribe para calcular la vuelta"}
            dato={vuelta ? `Una vuelta: ${vuelta} s` : null}
          />

          <Consola>
            <div className="flex w-full flex-wrap items-center justify-around gap-x-8 gap-y-3">
              <SelectorModo etiqueta="Velocidad del ticker" opciones={RITMOS} valor={ritmoTicker} onChange={cambiarRitmo} />
              <FilaEmojis onEmoji={añadirEmoji} />
            </div>
            <div data-acciones className="flex w-full flex-wrap items-center justify-center gap-x-6 gap-y-3">
              <label className="flex items-center gap-2 text-sm text-app-muted">
                <input type="checkbox" checked={marcado} onChange={(e) => marcarUrgente(e.target.checked)} className="accent-app-agua" />
                Marcar como urgente 📢
              </label>
              <AccionesTexto
                onLimpiar={limpiar}
                onProyectar={proyectar}
                onGuardar={guardarFavorito}
                tituloGuardar={numEditando ? `Guardar la corrección del ticker ${numEditando}` : "Agregar a favoritos"}
                hayTexto={listo}
              />
            </div>
          </Consola>

          {/* En el computador esta zona se queda con el alto que sobra: si es
              suficiente, se ven todas las plantillas. */}
          <div ref={zonaRef} data-zona-plantillas className={enGuia ? "@2xl:min-h-0 @2xl:flex-1" : undefined}>
            <SelectorPlantillas
              categorias={CATEGORIAS}
              elegida={elegida}
              onElegir={usarPlantilla}
              todas={enGuia && cabe}
              extra={{ [GENERAL]: <SugerenciasAnuncio onDato={sugerir} /> }}
            />
          </div>
        </Centro>
      </DosColumnas>

      {enGuia && <BarraDeVista />}
    </div>
  );
}
