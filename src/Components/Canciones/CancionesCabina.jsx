import { ArrowLeftIcon } from "@heroicons/react/24/solid";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CalendarDaysIcon, MagnifyingGlassIcon, PencilSquareIcon, PlusIcon, TrashIcon } from "@heroicons/react/24/solid";
import { useAppContext } from "../Context/AppContext";
import { useAuth } from "../Context/AuthContext";
import DosColumnas from "../TextoProyectable/DosColumnas.jsx";
import BarraDeVista from "../PantallaGuia/BarraDeVista.jsx";
import SinNada from "../PantallaGuia/SinNada.jsx";
import PanelOpciones from "../Imagenes/PanelOpciones.jsx";
import PanelEliminar from "../Imagenes/PanelEliminar.jsx";
import { tecla } from "../Imagenes/estilosCabina.js";
import MarcoLateral from "../Servicio/MarcoLateral.jsx";
import Accesos from "../Imagenes/Accesos.jsx";
import Buscando from "../Imagenes/Buscando.jsx";
import PanelServicio from "../Servicio/PanelServicio.jsx";
import TarjetasListas from "../Servicio/TarjetasListas.jsx";
import { BORRADOR_VACIO, borrarLista, guardarBorrador, guardarLista, mover, useBorrador, useListas } from "../Servicio/listas.js";
import GaleriaCanciones from "./GaleriaCanciones.jsx";
import CancionesHoy from "./CancionesHoy.jsx";
import CamposCancion from "./CamposCancion.jsx";
import PanelEscribir from "./PanelEscribir.jsx";
import ElegirFondo from "./ElegirFondo.jsx";
import { conFondo, fondosDeElementos } from "./fondosCancion.js";
import { useEditorCancion } from "./useEditorCancion.js";
import { normalizar } from "./UtilesCanciones";

const OPCIONES = [
  ["servicio", "Crear servicio", CalendarDaysIcon],
  ["agregar", "Agregar canción", PlusIcon],
  ["editar", "Editar canción", PencilSquareIcon],
  ["eliminar", "Eliminar canciones", TrashIcon],
];

const elementoCancion = (cancion) => ({ clase: "cancion", id: cancion.id, nombre: cancion.titulo ?? "", miniatura: "" });

// Canciones en el computador, con la forma de Imágenes y Video (3-12-2026, pedido
// del usuario): opciones a la izquierda, las canciones como cuadros en el centro y
// las del servicio en la columna derecha. El celular conserva su vista. Los datos
// y lo que escribe en el repertorio los trae `ControlCanciones`. Con `proyeccion`
// ({ id, centro }, la canción abierta) el centro son sus láminas mientras no se
// elija nada.
export default function CancionesCabina({ canciones, cargando, repertorio, fondos, proyectadas,favoritas, esMia, alternarFavorita, guardarRepertorio, borrarCancion, olvidar, proyeccion }) {
  const navigate = useNavigate();
  const { userData } = useAuth();
  const { showNotif, confirmAction } = useAppContext();
  const listas = useListas(userData.groupId, "canciones");
  const borrador = useBorrador(userData.groupId, "canciones");

  // Lo elegido en la barra izquierda: null | "servicio" | "agregar" | "editar" | "eliminar"
  const [opcion, setOpcion] = useState(null);
  // Qué muestra el centro sin nada elegido: "fotos" (todas) | "favoritas" | "servicios"
  const [ver, setVer] = useState("fotos");
  const [busqueda, setBusqueda] = useState("");
  const [porEliminar, setPorEliminar] = useState([]);
  const [eliminando, setEliminando] = useState(null);
  // La canción que se escribe en el centro: null | {} (nueva) | { id }
  const [abierta, setAbierta] = useState(null);
  // La canción del servicio en preparación a la que se le escoge fondo (su id)
  const [fondoDe, setFondoDe] = useState(null);
  const conFondoAbierto = borrador.elementos.find((e) => e.id === fondoDe);

  const cerrarEscritura = () => {
    setAbierta(null);
    setOpcion(null);
    setVer("fotos");
  };
  const editor = useEditorCancion(abierta, { alTerminar: cerrarEscritura, alNoSePuede: cerrarEscritura });

  const cancelarEscritura = async () => {
    if (editor.cambiado && !(await confirmAction("¿Salir sin guardar? Se pierde lo que escribiste."))) return;
    cerrarEscritura();
  };

  const ordenadas = [...canciones].sort((a, b) => normalizar(a.titulo).localeCompare(normalizar(b.titulo)));
  const porId = (ids) => ids.map((id) => canciones.find((c) => c.id === id)).filter(Boolean);
  const abrir = (cancion) => navigate(`/ViewCancion/${cancion.id}`);

  // Preparar y guardar no tocan la pantalla, así que no piden turno.
  const intentar = async (accion) => {
    try {
      await accion();
      return true;
    } catch (error) {
      console.error("Error al guardar:", error);
      showNotif("error", "No se pudo guardar el cambio");
      return false;
    }
  };

  const preparar = (elementos, editando = borrador.editando) =>
    intentar(() => guardarBorrador(userData.groupId, "canciones", { elementos, editando }));

  const dejarDePreparar = () => {
    setOpcion(null);
    return intentar(() => guardarBorrador(userData.groupId, "canciones", BORRADOR_VACIO));
  };

  const dejarDeEliminar = () => {
    setPorEliminar([]);
    setOpcion(null);
  };

  const elegir = (nueva) => {
    if (nueva === "agregar") setAbierta({});
    // Si quedó un servicio a medio editar, se empieza uno nuevo.
    if (nueva === "servicio" && borrador.editando) preparar([], null);
    if (nueva === "eliminar") setPorEliminar([]);
    setOpcion(nueva);
    setVer("fotos");
  };

  const marcar = (cancion) => {
    if (opcion === "eliminar") {
      setPorEliminar((previas) => (previas.includes(cancion.id) ? previas.filter((id) => id !== cancion.id) : [...previas, cancion.id]));
      return;
    }
    const estaba = borrador.elementos.some((e) => e.id === cancion.id);
    preparar(estaba ? borrador.elementos.filter((e) => e.id !== cancion.id) : [...borrador.elementos, elementoCancion(cancion)]);
  };

  const crearServicio = async (nombre) => {
    const { editando, elementos } = borrador;
    const hecho = await intentar(() => guardarLista(userData.groupId, { id: editando?.id, medio: "canciones", tipo: "servicio", nombre, elementos }));
    if (!hecho) return;
    showNotif("success", editando ? "Servicio actualizado" : "Servicio creado");
    dejarDePreparar();
    setVer("servicios");
  };

  // Las canciones de una tarjeta que todavía existen (sin catálogo aún, todas)
  const vigentes = (lista) => lista.elementos.filter((e) => !canciones.length || canciones.some((c) => c.id === e.id));

  const usarServicio = async (lista) => {
    const ids = vigentes(lista).map((e) => e.id);
    if (repertorio.length && repertorio.join() !== ids.join()) {
      if (!(await confirmAction(`¿Poner «${lista.nombre}» en el servicio? Reemplaza las canciones que están ahora.`))) return;
    }
    await guardarRepertorio(ids, { reiniciar: true, fondos: fondosDeElementos(vigentes(lista)) });
    showNotif("success", `«${lista.nombre}» está en el servicio`);
  };

  const editarServicio = async (lista) => {
    if (borrador.elementos.length && borrador.editando?.id !== lista.id) {
      if (!(await confirmAction(`¿Editar «${lista.nombre}»? Se pierde lo que estás preparando.`))) return;
    }
    preparar(vigentes(lista), { id: lista.id, nombre: lista.nombre });
    setOpcion("servicio");
    setVer("fotos");
  };

  const eliminarLista = async (lista) => {
    if (!(await confirmAction(`¿Eliminar «${lista.nombre}»? Las canciones siguen guardadas.`))) return;
    if ((await intentar(() => borrarLista(userData.groupId, lista.id))) && borrador.editando?.id === lista.id) dejarDePreparar();
  };

  const quitar = (cancion) => guardarRepertorio(repertorio.filter((id) => id !== cancion.id));

  const vaciar = async () => {
    if (await confirmAction("¿Quitar las canciones del servicio? Siguen guardadas.")) guardarRepertorio([]);
  };

  // Eliminar varias del catálogo, con una sola pregunta. Solo las propias.
  const elegidas = porId(porEliminar);

  const eliminarElegidas = async () => {
    const total = elegidas.length;
    const cuales = total === 1 ? `«${elegidas[0].titulo}»` : `estas ${total} canciones`;
    if (!(await confirmAction(`¿Eliminar ${cuales} del catálogo? La dejarás de ver tú y las demás iglesias.`))) return;

    const borradas = [];
    try {
      for (const cancion of elegidas) {
        setEliminando({ van: borradas.length + 1, total });
        await borrarCancion(cancion);
        borradas.push(cancion.id);
      }
      showNotif("success", total === 1 ? "Canción eliminada" : "Canciones eliminadas");
      dejarDeEliminar();
    } catch (error) {
      console.error("Error al eliminar:", error);
      showNotif("error", `Solo se eliminaron ${borradas.length} de ${total}`);
      setPorEliminar((previas) => previas.filter((id) => !borradas.includes(id)));
    } finally {
      setEliminando(null);
      // Las borradas salen también del servicio y de las favoritas
      if (borradas.length) olvidar(borradas);
      const preparadas = borrador.elementos.filter((e) => !borradas.includes(e.id));
      if (preparadas.length !== borrador.elementos.length) preparar(preparadas);
    }
  };

  const detalle = abierta ? (
    <PanelEscribir editor={editor} alCancelar={cancelarEscritura} />
  ) : opcion === "editar" ? (
    <MarcoLateral
      titulo="Editar canción"
      cuantos={0}
      pie={
        <button type="button" onClick={cerrarEscritura} className={tecla(false)}>
          Cancelar
        </button>
      }
    >
      <p className="m-0 text-sm text-app-muted">Toca la canción que quieras corregir. Solo salen las de tu iglesia.</p>
    </MarcoLateral>
  ) :
    opcion === "servicio" ? (
      <PanelServicio
        key={borrador.editando?.id ?? "nuevo"}
        ayuda="Toca las canciones y aparecerán aquí."
        elementos={borrador.elementos.map((e) => ({ clave: e.id, nombre: e.nombre, miniatura: e.fondo?.miniatura ?? "" }))}
        alFondo={(e) => setFondoDe(e.clave)}
        alMover={(e, paso) => preparar(mover(borrador.elementos, borrador.elementos.findIndex((c) => c.id === e.clave), paso))}
        alQuitar={(e) => preparar(borrador.elementos.filter((c) => c.id !== e.clave))}
        editando={borrador.editando}
        alGuardar={crearServicio}
        alCancelar={dejarDePreparar}
      />
    ) : opcion === "eliminar" ? (
      <PanelEliminar
        titulo="Eliminar canciones"
        ayuda="Toca las canciones que quieras eliminar. Solo salen las de tu iglesia."
        elegidas={elegidas.map((c) => ({ id: c.id, name: c.titulo, url: "" }))}
        progreso={eliminando}
        alQuitar={(id) => setPorEliminar((previas) => previas.filter((otra) => otra !== id))}
        alEliminar={eliminarElegidas}
        alCancelar={dejarDeEliminar}
      />
    ) : null;

  const marcadas = opcion === "servicio" ? borrador.elementos.map((e) => e.id) : opcion === "eliminar" ? porEliminar : null;
  const accesos = marcadas === null && opcion !== "editar" ? <Accesos volver="Volver al cancionero" ver={ver} alVer={setVer} solo={["favoritas", "servicios"]} /> : null;

  // Corregir y eliminar: solo las propias
  const soloMias = opcion === "eliminar" || opcion === "editar";
  const base = soloMias ? ordenadas.filter(esMia) : ver === "favoritas" ? porId(favoritas) : ordenadas;
  const texto = normalizar(busqueda.trim());
  const visibles = texto ? base.filter((c) => normalizar(c.titulo).includes(texto)) : base;
  const vacio = texto
    ? "Ninguna canción coincide con la búsqueda."
    : soloMias
      ? "Tu iglesia aún no ha subido canciones."
      : ver === "favoritas"
        ? "Toca la estrella de una canción para tenerla aquí."
        : "Aún no hay canciones. Toca «Agregar canción».";

  const centro = abierta ? (
    <div className="flex h-pantalla flex-col overflow-hidden">
      {editor.cargando ? <p className="m-auto text-app-muted">Cargando la canción...</p> : <CamposCancion editor={editor} enCabina />}
    </div>
  ) : proyeccion && !opcion && ver === "fotos" ? (
    proyeccion.centro
  ) : (
    <div className="flex min-h-pantalla flex-1 flex-col gap-3 p-4">
      {ver === "servicios" && marcadas === null && opcion !== "editar" ? (
        <TarjetasListas
          titulo="Mis servicios"
          primeros={accesos}
          vacio="Aún no tienes servicios. Toca «Crear servicio»."
          listas={listas}
          alTocar={usarServicio}
          alEditar={editarServicio}
          alEliminar={eliminarLista}
        />
      ) : (
        <>
          <label className="flex h-11 shrink-0 items-center gap-2 rounded-xl border-2 border-app-cabina-borde bg-app-cabina-tecla px-3 focus-within:border-app-acento">
            <MagnifyingGlassIcon className="h-5 w-5 shrink-0 text-app-acento" aria-hidden="true" />
            <span className="sr-only">Buscar canción</span>
            <input
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar canción..."
              className="min-w-0 flex-1 bg-transparent text-app-texto outline-none placeholder:text-app-muted"
            />
          </label>
          {cargando ? (
            <Buscando texto="Cargando canciones…" />
          ) : (
            <GaleriaCanciones
              canciones={visibles}
              primeros={accesos}
              vacio={vacio}
              marcadas={marcadas}
              paraEliminar={opcion === "eliminar"}
              paraEditar={opcion === "editar"}
              favoritas={favoritas}
              alAbrir={opcion === "editar" ? (cancion) => setAbierta({ id: cancion.id }) : abrir}
              alMarcar={marcar}
              alFavorita={alternarFavorita}
            />
          )}
        </>
      )}
    </div>
  );

  return (
    <div data-cabina className="flex min-h-pantalla flex-col bg-app-cabina text-app-texto">
      <DosColumnas
        fija
        nombre="Opciones"
        lista={
          <PanelOpciones opcion={opcion} alElegir={elegir} botones={OPCIONES}>
            {detalle}
          </PanelOpciones>
        }
      >
        {centro}
      </DosColumnas>
      {opcion === "servicio" && conFondoAbierto && (
        <ElegirFondo
          nombre={conFondoAbierto.nombre}
          actual={conFondoAbierto.fondo}
          alElegir={(fondo) => {
            preparar(conFondo(borrador.elementos, fondoDe, fondo));
            setFondoDe(null);
          }}
          alCerrar={() => setFondoDe(null)}
        />
      )}
      <BarraDeVista
        pestanas={{
          propia: {
            clave: "canciones",
            nombre: "Canciones",
            contenido: repertorio.length ? (
              <CancionesHoy canciones={porId(repertorio)} fondos={fondos} actual={proyeccion?.id} proyectadas={proyectadas} alAbrir={abrir} alQuitar={quitar} alVaciar={vaciar} />
            ) : (
              <SinNada texto="No hay canciones en el servicio." />
            ),
          },
        }}
        alPie={
          // Cierra la canción sin tocar lo que esté en el templo
          proyeccion && (
            <button
              type="button"
              onClick={() => navigate("/ViewCanciones")}
              className="flex h-10 w-full cursor-pointer items-center justify-center gap-1 rounded-xl border border-app-border text-xs font-semibold text-app-muted transition hover:border-app-acento hover:text-app-acento"
            >
              <ArrowLeftIcon className="h-4 w-4" aria-hidden="true" />
              Volver al cancionero
            </button>
          )
        }
      />
    </div>
  );
}
