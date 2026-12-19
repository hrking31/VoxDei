import { useState, useEffect, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ref, set, update } from "firebase/database";
import { doc, onSnapshot } from "firebase/firestore";
import { MusicalNoteIcon } from "@heroicons/react/24/solid";
import { database, db } from "../Firebase/Firebase";
import { CANCIONES } from "../Firebase/RutasIglesia";
import { useAppContext } from "../Context/AppContext";
import { useAuth } from "../../Components/Context/AuthContext";
import ModalVisibilidad from "../ModalVisibilidad/ModalVisibilidad.jsx";
import ControlCanciones from "../ControlCanciones/ControlCanciones.jsx";
import LaminasCancion from "../Canciones/LaminasCancion.jsx";
import { marcarProyectada } from "../Canciones/proyectadas.js";
import { aplicarFondo } from "../Canciones/fondosCancion.js";
import { useFondosCanciones } from "../Servicio/listas.js";
import { useEncenderTexto } from "../Hooks/useEncenderTexto.js";
import { useEnGuia } from "../PantallaGuia/AccionesGuia.js";
import { useVisibleImagen } from "../Hooks/useVisibleImagen.js";
import FranjaTurno from "../Cronograma/FranjaTurno.jsx";
import { useTurno } from "../Hooks/useTurno.js";

// Pantalla de proyección de una canción. Es la única de las tres pantallas de
// canciones que toca la del templo: el catálogo y el formulario no la tocan. En
// el computador (con columna derecha) las láminas van en el centro de Canciones,
// con su barra izquierda y la lista del servicio para cambiar rápido.
export default function ControlCancionProyectar() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { userData } = useAuth();
  const {
    setVisibleTitulo,
    visibleTexto,
    setVisibleTexto,
    visibleTicker,
    setVisibleTicker,
    showNotif,
  } = useAppContext();

  // Solo quien tiene el turno del cronograma (o un pastor) envía a la pantalla
  const { puedoProyectar, exigirTurno } = useTurno();
  const { toggleVisibleImagen } = useVisibleImagen(exigirTurno);
  const enGuia = useEnGuia();
  const encenderTexto = useEncenderTexto();
  const fondos = useFondosCanciones(userData?.groupId);

  const [leida, setCancion] = useState(null);
  // Al cambiar de canción, la anterior no vale mientras llega la nueva
  const cancion = leida?.id === id ? leida : null;
  // La lámina enviada, de cuál canción: { id, indice }
  const [enviada, setEnviada] = useState(null);
  const indiceActual = enviada?.id === id ? enviada.indice : null;

  // La canción se lee en vivo: si alguien la corrige mientras está abierta, las
  // láminas se actualizan sin tener que salir.
  useEffect(() => {
    if (!id) return;

    const unsubscribe = onSnapshot(
      doc(db, CANCIONES, id),
      (snapshot) => {
        if (!snapshot.exists()) {
          showNotif("error", "Esa canción ya no está en el catálogo");
          navigate("/ViewCanciones");
          return;
        }
        setCancion({ ...snapshot.data(), id });
      },
      (error) => {
        console.error("Error al cargar la canción:", error);
        showNotif("error", "No se pudo cargar la canción");
        navigate("/ViewCanciones");
      }
    );

    return () => unsubscribe();
  }, [id, navigate]);

  // Al entrar, la pantalla del templo queda lista: letra y ticker encendidos y
  // el título apagado, que aquí nunca se proyecta. Fuera de turno no se toca
  // nada; si el turno llega con la canción abierta, se prepara entonces.
  useEffect(() => {
    if (!userData?.groupId || !puedoProyectar) return;
    const timestamp = Date.now();

    setVisibleTitulo(false);
    update(ref(database, `displayVisibleTitulo/${userData.groupId}`), {
      visibleTitulo: false,
      timestamp,
    });

    setVisibleTexto(true);
    update(ref(database, `displayVisibleTexto/${userData.groupId}`), {
      visibleTexto: true,
      timestamp,
    });

    setVisibleTicker(true);
    set(ref(database, `displayVisibleTicker/${userData.groupId}`), {
      visibleTicker: true,
      timestamp,
    });
  }, [
    userData?.groupId,
    puedoProyectar,
    setVisibleTitulo,
    setVisibleTexto,
    setVisibleTicker,
  ]);

  // Envía una lámina a la pantalla. El título no viaja: `display` es un solo
  // interruptor, y escribir dos canales con valores distintos deja el centro
  // de la proyección en blanco.
  const proyectarDiapositiva = useCallback(
    (indice) => {
      if (!cancion?.diapositivas?.length) return;

      const total = cancion.diapositivas.length;
      if (indice < 0 || indice >= total) return;
      if (!exigirTurno()) return;

      // Su fondo entra con la primera lámina; después se puede cambiar a mano.
      // Sin fondo, se queda lo que esté en el templo.
      const fondo = indiceActual === null && fondos.find((f) => f.id === cancion.id);
      if (fondo) {
        aplicarFondo(userData.groupId, fondo).catch((error) => {
          console.error("Error al poner el fondo:", error);
          showNotif("error", "No se pudo poner el fondo");
        });
      }

      encenderTexto();
      set(ref(database, `displayMessage/${userData.groupId}`), {
        text: cancion.diapositivas[indice],
        display: "mensaje",
        timestamp: Date.now(),
      });

      setEnviada({ id: cancion.id, indice });
      // Basta anotarla con la primera lámina que se envía al abrirla
      if (indiceActual === null) marcarProyectada(userData.groupId, cancion.id);
    },
    // exigirTurno cambia en cada dibujo; lo que importa es si se puede
    // proyectar, que es de lo que depende su respuesta.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cancion, indiceActual, fondos, userData?.groupId, puedoProyectar, visibleTexto]
  );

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

  // Deja en pantalla la letra y el ticker, y apaga el título
  const setAllVisible = () => {
    if (!exigirTurno()) return;
    setVisibleTitulo(false);
    setVisibleTexto(true);
    setVisibleTicker(true);
    const timestamp = Date.now();

    update(ref(database, `displayVisibleTitulo/${userData.groupId}`), {
      visibleTitulo: false,
      timestamp,
    });

    update(ref(database, `displayVisibleTexto/${userData.groupId}`), {
      visibleTexto: true,
      timestamp,
    });

    set(ref(database, `displayVisibleTicker/${userData.groupId}`), {
      visibleTicker: true,
      timestamp,
    });
  };

  const cargandoCancion = (
    <div className="min-h-pantalla flex items-center justify-center">
      <p className="text-app-muted">Cargando la canción...</p>
    </div>
  );

  const contador = cancion && (indiceActual === null ? `${cancion.diapositivas.length} láminas` : `${indiceActual + 1} / ${cancion.diapositivas.length}`);

  const laminas = cancion && <LaminasCancion cancion={cancion} indiceActual={indiceActual} alProyectar={proyectarDiapositiva} />;

  if (enGuia) {
    const centro = cancion ? (
      <div className="flex h-pantalla flex-col overflow-hidden">
        <div className="flex shrink-0 items-center justify-between gap-2 px-4 pt-4">
          <h2 className="m-0 flex min-w-0 items-center gap-1 text-lg font-bold text-app-main">
            <MusicalNoteIcon className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="truncate">{cancion.titulo}</span>
          </h2>
          <span className="shrink-0 text-xs text-app-muted">{contador}</span>
        </div>
        <LaminasCancion cancion={cancion} indiceActual={indiceActual} alProyectar={proyectarDiapositiva} conBotones />
      </div>
    ) : (
      cargandoCancion
    );
    return <ControlCanciones proyeccion={{ id, centro }} />;
  }

  if (!cancion) return <div className="bg-linear-to-b from-app-dark/50 to-app-light/50">{cargandoCancion}</div>;

  return (
    <div className="min-h-pantalla bg-linear-to-b from-app-dark/50 to-app-light/50">
      {/* ENCABEZADO */}
      <div className="sticky top-0 border-b border-app-main bg-app-light z-10 px-2">
        <div className="-mx-2">
          <FranjaTurno />
        </div>
        <div className="flex items-center justify-between gap-2 py-1">
          <h1 className="font-bold text-app-main flex items-center gap-1 truncate">
            <MusicalNoteIcon className="w-5 h-5 shrink-0" />
            <span className="truncate">{cancion.titulo}</span>
          </h1>

          {/* Cuántas láminas tiene la canción, o en cuál va */}
          <span className="text-xs text-app-muted shrink-0">
            {contador}
          </span>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => navigate("/ViewCanciones")}
              className="w-20 h-8 text-xs sm:text-sm font-bold text-app-muted rounded inset-shadow-sm inset-shadow-app-muted hover:text-app-main"
            >
              Ver lista
            </button>

            <div className="w-20 h-8">
              <ModalVisibilidad
                toggleVisibleTicker={toggleVisibleTicker}
                toggleVisibleTexto={toggleVisibleTexto}
                toggleVisibleImagen={toggleVisibleImagen}
                setAllVisible={setAllVisible}
                colorClass={"text-app-success"}
              />
            </div>
          </div>
        </div>
      </div>

      {laminas}
    </div>
  );
}
