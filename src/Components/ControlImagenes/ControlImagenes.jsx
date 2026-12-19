import { useRef, useState } from "react";
import { ref as dbRef, set as dbSet } from "firebase/database";
import { ref as storageRef, deleteObject } from "firebase/storage";
import { doc, deleteDoc } from "firebase/firestore";
import { httpsCallable } from "firebase/functions";
import { database, storage, db, functions } from "../../Components/Firebase/Firebase.js";
import { useAuth } from "../../Components/Context/AuthContext";
import { useAppContext } from "../../Components/Context/AppContext";
import { subirImagen, useImagenesIglesia } from "../Imagenes/imagenesIglesia.js";
import { fichaDeHoy, guardarImagenesHoy } from "../Imagenes/guardarImagenesHoy.js";
import BuscadorImagenes from "../Imagenes/BuscadorImagenes.jsx";
import MisImagenes from "../Imagenes/MisImagenes.jsx";
import SubirImagenes from "../Imagenes/SubirImagenes.jsx";
import BandejaHoy from "../Imagenes/BandejaHoy.jsx";
import PanelCarrusel from "../Imagenes/PanelCarrusel.jsx";
import PanelOpciones from "../Imagenes/PanelOpciones.jsx";
import PanelGuardar from "../Imagenes/PanelGuardar.jsx";
import PanelEliminar from "../Imagenes/PanelEliminar.jsx";
import PanelSubir from "../Imagenes/PanelSubir.jsx";
import Accesos from "../Imagenes/Accesos.jsx";
import Buscando from "../Imagenes/Buscando.jsx";import ImagenesHoy from "../Imagenes/ImagenesHoy.jsx";
import PanelServicio from "../Servicio/PanelServicio.jsx";
import TarjetasListas from "../Servicio/TarjetasListas.jsx";
import { BORRADOR_VACIO, borrarLista, guardarBorrador, guardarLista, mover, useBorrador, useListas } from "../Servicio/listas.js";
import DosColumnas from "../TextoProyectable/DosColumnas.jsx";
import { ocultarVideo } from "../Fondos/accionesFondo.js";
import SelectorFondo from "../Fondos/SelectorFondo.jsx";
import FranjaTurno from "../Cronograma/FranjaTurno.jsx";
import { useTurno } from "../Hooks/useTurno.js";
import { useVisibleImagen } from "../Hooks/useVisibleImagen.js";
import BotonImagen from "../ModalVisibilidad/BotonImagen.jsx";
import BarraDeVista from "../PantallaGuia/BarraDeVista.jsx";
import MiniPantalla from "../PantallaGuia/MiniPantalla.jsx";
import { useEspejoTemplo } from "../PantallaGuia/useEspejoTemplo.js";
import { useEnGuia } from "../PantallaGuia/AccionesGuia.js";

export default function ControlImagenes() {
  const { userData } = useAuth();
  const { setVisibleImagen, showNotif, confirmAction, imagenesHoy = [] } = useAppContext();
  // Solo quien tiene el turno del cronograma (o un pastor) envía a la pantalla.
  // Subir, guardar y borrar imágenes sí se puede siempre.
  const { exigirTurno } = useTurno();
  const { visibleImagen, toggleVisibleImagen } = useVisibleImagen(exigirTurno);
  const enGuia = useEnGuia();
  const espejo = useEspejoTemplo(userData.groupId);
  const guardadas = useImagenesIglesia(userData.groupId);  const listas = useListas(userData.groupId, "imagenes");
  // Lo elegido en la barra izquierda: null | "carrusel" | "servicio" | "subir" | "internet"
  const [opcion, setOpcion] = useState(null);
  // Qué muestra el centro sin nada elegido: "fotos" | "carruseles" | "servicios"
  const [ver, setVer] = useState("fotos");
  // El carrusel que se está armando: { id?, ids[], nombre, segundos }
  const [carrusel, setCarrusel] = useState(null);
  // El servicio que se está preparando: { elementos, editando }
  const borrador = useBorrador(userData.groupId, "imagenes");
  // Las fotos del equipo elegidas para subir ({ id, archivo, url }) y el avance
  const [porSubir, setPorSubir] = useState([]);
  const [progreso, setProgreso] = useState(null);
  const numeroDeFoto = useRef(0);
  // Las fotos de internet elegidas, y el avance mientras se guardan
  const [porGuardar, setPorGuardar] = useState([]);
  const [guardando, setGuardando] = useState(null);
  // Los id de las fotos elegidas para eliminar, y el avance mientras se borran
  const [porEliminar, setPorEliminar] = useState([]);
  const [eliminando, setEliminando] = useState(null);

  const estaAlAire = (img) => Boolean(visibleImagen) && Boolean(espejo.imagenes?.includes(img.url));

  // Envía a la pantalla una lista de URLs (varias pasan solas) y enciende la imagen
  const proyectarUrls = async (urls, segundos = 5) => {
    if (!urls.length || !exigirTurno()) return false;
    try {
      await dbSet(dbRef(database, `displayImage/${userData.groupId}`), {
        type: urls.length > 1 ? "carousel" : "single",
        images: urls,
        image: urls[0],
        interval: segundos * 1000,
        // Una capa de fondo: con el texto encendido, el texto va encima.
        modo: "fondo",
        timestamp: Date.now(),
      });
      setVisibleImagen(true);
      await dbSet(dbRef(database, `displayVisibleImagen/${userData.groupId}`), {
        visibleImagen: true,
        timestamp: Date.now(),
      });
      // Imagen y Video se excluyen: el último que se enciende manda.
      ocultarVideo(userData.groupId);
      return true;
    } catch (error) {
      console.error("Error al proyectar:", error);
      showNotif("error", "No se pudo proyectar la imagen");
      return false;
    }
  };

  // Las fotos del equipo se eligen primero (con su vista previa) y se suben juntas
  const elegirParaSubir = (archivos) => {
    const fotos = archivos.filter((archivo) => archivo.type.startsWith("image/"));
    if (!fotos.length) {
      showNotif("error", "No hay imágenes en lo que elegiste");
      return;
    }
    const nuevas = fotos.map((archivo) => ({ id: `foto-${++numeroDeFoto.current}`, archivo, url: URL.createObjectURL(archivo) }));
    setPorSubir((previas) => [...previas, ...nuevas]);
  };

  const quitarPorSubir = (id) => {
    const foto = porSubir.find((otra) => otra.id === id);
    if (foto) URL.revokeObjectURL(foto.url);
    setPorSubir((previas) => previas.filter((otra) => otra.id !== id));
  };

  const dejarDeSubir = () => {
    porSubir.forEach((foto) => URL.revokeObjectURL(foto.url));
    setPorSubir([]);
    setOpcion(null);
    setVer("fotos");
  };

  // Se comprimen y se suben una por una; las que ya subieron salen de la lista
  const subir = async () => {
    const total = porSubir.length;
    let van = 0;
    try {
      for (const foto of porSubir) {
        setProgreso({ van: van + 1, total });
        await subirImagen(userData.groupId, foto.archivo);
        van += 1;
        URL.revokeObjectURL(foto.url);
        setPorSubir((previas) => previas.filter((otra) => otra.id !== foto.id));
      }
      showNotif("success", total > 1 ? "Imágenes guardadas" : "Imagen guardada");
      setOpcion(null);
      setVer("fotos");
    } catch (error) {
      console.error("Error al subir:", error);
      showNotif("error", `Solo se guardaron ${van} de ${total}`);
    } finally {
      setProgreso(null);
    }
  };

  const alternarPorGuardar = (imagen) =>
    setPorGuardar((previas) => (previas.some((otra) => otra.id === imagen.id) ? previas.filter((otra) => otra.id !== imagen.id) : [...previas, imagen]));

  // La iglesia ya tiene esa foto de internet (así la nombra el servidor)
  const yaGuardada = (id) => Boolean(guardadas?.some((img) => img.storagePath?.endsWith(`/pixabay-${id}.jpg`)));

  const dejarDeBuscar = () => {
    setPorGuardar([]);
    setOpcion(null);
    setVer("fotos");
  };

  // El servidor descarga cada elegida a las imágenes de la iglesia, una por una
  const guardarDeInternet = async () => {
    const total = porGuardar.length;
    let van = 0;
    try {
      for (const { id, tema, pagina } of porGuardar) {
        setGuardando({ van: van + 1, total });
        await httpsCallable(functions, "guardarImagenPixabay")({ tema, pagina, id });
        van += 1;
        setPorGuardar((previas) => previas.filter((otra) => otra.id !== id));
      }
      showNotif("success", total > 1 ? "Imágenes guardadas" : "Imagen guardada");
      dejarDeBuscar();
    } catch (error) {
      console.error("Error al guardar de internet:", error);
      showNotif("error", `Solo se guardaron ${van} de ${total}`);
    } finally {
      setGuardando(null);
    }
  };

  // Preparar y usar un servicio no toca la pantalla, así que no pide turno.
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
    intentar(() => guardarBorrador(userData.groupId, "imagenes", { elementos, editando }));

  const dejarDePreparar = () => {
    setOpcion(null);
    return intentar(() => guardarBorrador(userData.groupId, "imagenes", BORRADOR_VACIO));
  };

  const dejarCarrusel = () => {
    setCarrusel(null);
    setOpcion(null);
  };

  const carruselNuevo = () => ({ ids: [], nombre: `Carrusel ${listas.filter((l) => l.tipo === "carrusel").length + 1}`, segundos: 5 });

  const elegir = (nueva) => {
    if (nueva === "carrusel") setCarrusel(carruselNuevo());
    // Si quedó un servicio a medio editar (se salió de la sección), se empieza uno nuevo.
    if (nueva === "servicio" && borrador.editando) preparar([], null);
    if (nueva === "eliminar") setPorEliminar([]);
    setOpcion(nueva);
    if (nueva) setVer("fotos");
  };

  // Tocar una foto mientras se elige (carrusel, servicio o eliminar) la pone o la quita
  const marcar = (img) => {
    if (opcion === "eliminar") {
      setPorEliminar((previas) => (previas.includes(img.id) ? previas.filter((id) => id !== img.id) : [...previas, img.id]));
      return;
    }
    if (opcion === "carrusel") {
      setCarrusel((previo) => ({
        ...previo,
        ids: previo.ids.includes(img.id) ? previo.ids.filter((id) => id !== img.id) : [...previo.ids, img.id],
      }));
      return;
    }
    const estaba = borrador.elementos.some((otra) => otra.id === img.id);
    preparar(estaba ? borrador.elementos.filter((otra) => otra.id !== img.id) : [...borrador.elementos, fichaDeHoy(img)]);
  };

  const marcadas =
    opcion === "carrusel"
      ? (carrusel?.ids ?? [])
      : opcion === "servicio"
        ? borrador.elementos.map((e) => e.id)
        : opcion === "eliminar"
          ? porEliminar
          : null;

  const guardarComoLista = async (lista, mensaje) => {
    const hecho = await intentar(() => guardarLista(userData.groupId, { medio: "imagenes", ...lista }));
    if (hecho) showNotif("success", mensaje);
    return hecho;
  };

  const crearServicio = async (nombre) => {
    const { editando, elementos } = borrador;
    const hecho = await guardarComoLista(
      { id: editando?.id, tipo: "servicio", nombre, elementos },
      editando ? "Servicio actualizado" : "Servicio creado"
    );
    if (!hecho) return;
    dejarDePreparar();
    setVer("servicios");
  };

  const crearCarrusel = async (elegidas) => {
    const hecho = await guardarComoLista(
      {
        id: carrusel.id,
        tipo: "carrusel",
        nombre: carrusel.nombre.trim() || "Carrusel",
        segundos: carrusel.segundos,
        elementos: elegidas.map(fichaDeHoy),
      },
      carrusel.id ? "Carrusel actualizado" : "Carrusel creado"
    );
    if (!hecho) return;
    dejarCarrusel();
    setVer("carruseles");
  };

  // Las fotos de una tarjeta que todavía existen
  const vigentes = (lista) => lista.elementos.filter((e) => !guardadas || guardadas.some((img) => img.id === e.id));

  const iguales = (a, b) => a.map((e) => e.id).join() === b.map((e) => e.id).join();

  // Pasa las fotos de un servicio guardado a la columna derecha, para proyectarlas
  const usarServicio = async (lista) => {
    const elementos = vigentes(lista);
    if (imagenesHoy.length && !iguales(imagenesHoy, elementos)) {
      if (!(await confirmAction(`¿Poner «${lista.nombre}» en el servicio? Reemplaza las imágenes que están ahora.`))) return;
    }
    if (await intentar(() => guardarImagenesHoy(userData.groupId, elementos))) showNotif("success", `«${lista.nombre}» está en el servicio`);
  };

  const tocarLista = (lista) => {
    if (lista.tipo !== "carrusel") return usarServicio(lista);
    const urls = vigentes(lista).map((e) => e.url);
    if (!urls.length) return showNotif("warning", "Las fotos de este carrusel ya se borraron");
    return proyectarUrls(urls, lista.segundos);
  };

  // El lápiz: abre lo guardado en la barra izquierda
  const editarLista = async (lista) => {
    if (lista.tipo === "carrusel") {
      setCarrusel({ id: lista.id, ids: lista.elementos.map((e) => e.id), nombre: lista.nombre, segundos: lista.segundos });
    } else {
      if (borrador.elementos.length && borrador.editando?.id !== lista.id) {
        if (!(await confirmAction(`¿Editar «${lista.nombre}»? Se pierde lo que estás preparando.`))) return;
      }
      preparar(vigentes(lista), { id: lista.id, nombre: lista.nombre });
    }
    setOpcion(lista.tipo);
    setVer("fotos");
  };

  const eliminarLista = async (lista) => {
    if (!(await confirmAction(`¿Eliminar «${lista.nombre}»? Las fotos siguen guardadas.`))) return;
    if (!(await intentar(() => borrarLista(userData.groupId, lista.id)))) return;
    if (carrusel?.id === lista.id) dejarCarrusel();
    if (borrador.editando?.id === lista.id) dejarDePreparar();
  };

  // Las elegidas para eliminar que todavía existen
  const elegidasParaEliminar = porEliminar.map((id) => guardadas?.find((img) => img.id === id)).filter(Boolean);

  const dejarDeEliminar = () => {
    setPorEliminar([]);
    setOpcion(null);
  };

  // Borra el archivo y su ficha
  const borrarImagen = async (img) => {
    // El archivo puede no existir ya; eso no debe impedir borrar la ficha,
    // porque si no la miniatura queda rota para siempre.
    if (img.storagePath) {
      try {
        await deleteObject(storageRef(storage, img.storagePath));
      } catch (error) {
        console.warn("No se pudo borrar el archivo:", error.message);
      }
    }
    await deleteDoc(doc(db, "imagenes", img.id));
  };

  // Elimina las elegidas, con una sola pregunta, y las saca del servicio
  const eliminarElegidas = async () => {
    const total = elegidasParaEliminar.length;
    const cuales = total === 1 ? "esta imagen" : `estas ${total} imágenes`;
    if (!(await confirmAction(`¿Eliminar definitivamente ${cuales}?`))) return;

    const borradas = new Set();
    try {
      for (const img of elegidasParaEliminar) {
        setEliminando({ van: borradas.size + 1, total });
        await borrarImagen(img);
        borradas.add(img.id);
      }
      showNotif("success", total === 1 ? "Imagen eliminada" : "Imágenes eliminadas");
      dejarDeEliminar();
    } catch (error) {
      console.error("Error eliminando:", error);
      showNotif("error", `Solo se eliminaron ${borradas.size} de ${total}`);
      setPorEliminar((previas) => previas.filter((id) => !borradas.has(id)));
    } finally {
      setEliminando(null);
      const quedan = (lista) => lista.filter((img) => !borradas.has(img.id));
      if (quedan(borrador.elementos).length !== borrador.elementos.length) preparar(quedan(borrador.elementos));
      if (quedan(imagenesHoy).length !== imagenesHoy.length) intentar(() => guardarImagenesHoy(userData.groupId, quedan(imagenesHoy)));
    }
  };

  // Lo propio de la opción elegida
  const detalle =
    opcion === "carrusel" && carrusel ? (
      <PanelCarrusel carrusel={carrusel} imagenes={guardadas ?? []} alCambiar={setCarrusel} alGuardar={crearCarrusel} alCancelar={dejarCarrusel} />
    ) : opcion === "servicio" ? (
      <PanelServicio
        key={borrador.editando?.id ?? "nuevo"}
        ayuda="Toca las fotos y aparecerán aquí."        elementos={borrador.elementos.map((img) => ({ clave: img.id, nombre: img.name || "imagen", etiqueta: "", miniatura: img.url }))}
        alMover={(e, paso) => preparar(mover(borrador.elementos, borrador.elementos.findIndex((img) => img.id === e.clave), paso))}
        alQuitar={(e) => preparar(borrador.elementos.filter((img) => img.id !== e.clave))}
        editando={borrador.editando}
        alGuardar={crearServicio}
        alCancelar={dejarDePreparar}
      />
    ) : opcion === "internet" ? (
      <PanelGuardar
        elegidas={porGuardar}
        progreso={guardando}
        alQuitar={(id) => setPorGuardar((previas) => previas.filter((otra) => otra.id !== id))}
        alGuardar={guardarDeInternet}
        alCancelar={dejarDeBuscar}
      />
    ) : opcion === "eliminar" ? (
      <PanelEliminar
        elegidas={elegidasParaEliminar.map((img) => ({ ...img, etiqueta: "" }))}
        progreso={eliminando}
        alQuitar={(id) => setPorEliminar((previas) => previas.filter((otro) => otro !== id))}
        alEliminar={eliminarElegidas}
        alCancelar={dejarDeEliminar}
      />
    ) : opcion === "subir" ? (
      <PanelSubir elegidas={porSubir} progreso={progreso} alQuitar={quitarPorSubir} alSubir={subir} alCancelar={dejarDeSubir} />
    ) : null;

  const armando = marcadas !== null;

  // En el computador, el detalle va en la barra izquierda; en el celular, en la
  // bandeja de abajo.
  const opciones = (
    <PanelOpciones opcion={opcion} alElegir={elegir}>
      {enGuia ? detalle : null}
    </PanelOpciones>
  );

  const accesos = armando ? null : <Accesos ver={ver} alVer={setVer} />;

  // Ocupa al menos todo el alto, para que el crédito de Pixabay quede al pie
  const centro = (
    <div className={`flex flex-1 flex-col gap-3 p-3 sm:p-4 ${enGuia ? "min-h-pantalla" : ""}`}>
      {!enGuia && (
        <>
          <h1 className="hidden text-lg font-bold text-app-main lg:block">Imágenes</h1>
          {opciones}
        </>
      )}

      {opcion === "subir" ? (
        <SubirImagenes elegidas={porSubir} alElegir={elegirParaSubir} ocupado={Boolean(progreso)} enComputador={enGuia} />
      ) : opcion === "internet" ? (
        <BuscadorImagenes elegidas={porGuardar} yaGuardada={yaGuardada} alAlternar={alternarPorGuardar} />
      ) : ver !== "fotos" && !armando ? (
        <TarjetasListas
          titulo={ver === "carruseles" ? "Mis carruseles" : "Mis servicios"}
          primeros={accesos}
          vacio={ver === "carruseles" ? "Aún no tienes carruseles. Toca «Crear carrusel»." : "Aún no tienes servicios. Toca «Crear servicio»."}
          listas={listas.filter((l) => l.tipo === (ver === "carruseles" ? "carrusel" : "servicio"))}
          alTocar={tocarLista}
          alEditar={editarLista}
          alEliminar={eliminarLista}
        />
      ) : guardadas === null ? (
        <Buscando texto="Cargando imágenes…" />
      ) : (
        <MisImagenes
          imagenes={guardadas}
          primeros={accesos}
          marcadas={marcadas}
          paraEliminar={opcion === "eliminar"}
          estaAlAire={estaAlAire}
          alProyectar={(img) => proyectarUrls([img.url])}
          alMarcar={marcar}
        />
      )}
    </div>
  );

  return (
    <div data-cabina className="flex min-h-pantalla flex-col bg-app-cabina text-app-texto">
      {enGuia ? (
        <DosColumnas fija nombre="Opciones" lista={opciones}>
          {centro}
        </DosColumnas>
      ) : (
        <>
          <div className="sticky top-0 z-10">
            <FranjaTurno />
          </div>
          <section aria-label="En el templo" className="flex flex-col gap-2 border-b border-app-cabina-borde bg-app-cabina-lado p-3">
            <div className="mx-auto w-full max-w-sm">
              <MiniPantalla />
            </div>
            <div className="mx-auto flex w-full max-w-sm items-center gap-3">
              <BotonImagen visible={visibleImagen} onClick={toggleVisibleImagen} tamano="w-7 h-7" />
              <div className="min-w-0 flex-1">
                <SelectorFondo />
              </div>
            </div>
          </section>
          <div className="flex flex-1 flex-col">{centro}</div>
          {(detalle || imagenesHoy.length > 0) && (
            <BandejaHoy titulo={detalle ? "Ver lo que llevas" : `Servicio · ${imagenesHoy.length}`}>
              {detalle ?? <ImagenesHoy />}
            </BandejaHoy>
          )}
        </>
      )}

      {enGuia && <BarraDeVista pestanas={{ inicial: "imagenes" }} />}
    </div>
  );
}
