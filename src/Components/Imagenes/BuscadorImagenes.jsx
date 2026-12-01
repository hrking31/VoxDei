import { useRef, useState } from "react";
import { httpsCallable } from "firebase/functions";
import { functions } from "../Firebase/Firebase.js";
import { useAppContext } from "../Context/AppContext";
import { useAuth } from "../Context/AuthContext";
import { guardarImagenesHoy } from "./guardarImagenesHoy.js";
import { BotonesTemas, CreditoPixabay } from "./BotonesTemas.jsx";

const BOTON = "cursor-pointer rounded px-2 py-1 text-xs font-bold disabled:cursor-default disabled:opacity-60";

// Imágenes de Pixabay por temas (1-12-2026). Guardar una la descarga a las
// imágenes de la iglesia (función del servidor).
export default function BuscadorImagenes() {
  const { userData } = useAuth();
  const { showNotif, imagenesHoy = [] } = useAppContext();
  // La búsqueda a la vista: { tema, imagenes, pagina, hayMas }
  const [busqueda, setBusqueda] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [fallo, setFallo] = useState(false);
  // Por cada imagen: "guardando" o la ficha ya guardada { id, url, name }
  const [guardadas, setGuardadas] = useState({});
  // Solo cuenta la respuesta del último tema tocado.
  const turnoBusqueda = useRef(0);

  const buscar = async (tema, pagina = 1) => {
    const esta = ++turnoBusqueda.current;
    setCargando(true);
    setFallo(false);
    if (pagina === 1) setBusqueda({ tema, imagenes: [], pagina, hayMas: false });
    try {
      const { data } = await httpsCallable(functions, "buscarImagenes")({ tema, pagina });
      if (esta !== turnoBusqueda.current) return;
      setBusqueda((previa) => ({
        tema,
        pagina,
        hayMas: data.hayMas,
        imagenes: [...(pagina === 1 ? [] : previa.imagenes), ...data.imagenes.map((imagen) => ({ ...imagen, pagina }))],
      }));
    } catch (error) {
      console.error("Error al buscar imágenes:", error);
      if (esta === turnoBusqueda.current) setFallo(true);
    } finally {
      if (esta === turnoBusqueda.current) setCargando(false);
    }
  };

  const guardar = async (imagen, paraHoy) => {
    const { tema } = busqueda;
    try {
      let ficha = guardadas[imagen.id];
      if (!ficha) {
        setGuardadas((previas) => ({ ...previas, [imagen.id]: "guardando" }));
        const { data } = await httpsCallable(functions, "guardarImagenPixabay")({ tema, pagina: imagen.pagina, id: imagen.id });
        ficha = data;
        setGuardadas((previas) => ({ ...previas, [imagen.id]: ficha }));
      }
      if (paraHoy && !imagenesHoy.some((otra) => otra.id === ficha.id)) {
        await guardarImagenesHoy(userData.groupId, [...imagenesHoy, ficha]);
      }
      showNotif("success", paraHoy ? "Imagen lista para hoy" : "Imagen guardada");
    } catch (error) {
      console.error("Error al guardar la imagen:", error);
      setGuardadas((previas) => (previas[imagen.id] === "guardando" ? { ...previas, [imagen.id]: undefined } : previas));
      showNotif("error", "No se pudo guardar la imagen");
    }
  };

  return (
    <div className="space-y-3 p-2">
      <BotonesTemas activo={busqueda?.tema} alElegir={buscar} />

      {!busqueda && <p className="text-sm text-app-muted">Toca un tema para ver imágenes.</p>}

      {busqueda && (
        <ul className="m-0 grid list-none grid-cols-2 gap-2 p-0 sm:grid-cols-3 lg:grid-cols-4">
          {busqueda.imagenes.map((imagen) => {
            const estado = guardadas[imagen.id];
            const guardando = estado === "guardando";
            const esDeHoy = Boolean(estado?.id) && imagenesHoy.some((otra) => otra.id === estado.id);
            const nombre = `imagen de ${imagen.autor}`;

            return (
              <li key={imagen.id} className="flex flex-col gap-1 rounded-lg border border-app-border p-1">
                <img src={imagen.miniatura} alt={`Foto de ${imagen.autor}`} loading="lazy" className="h-40 w-full rounded object-cover" />
                <div className="flex gap-1">
                  <button
                    type="button"
                    disabled={guardando || Boolean(estado?.id)}
                    onClick={() => guardar(imagen, false)}
                    aria-label={`Guardar ${nombre}`}
                    className={`${BOTON} flex-1 border border-app-border text-app-muted`}
                  >
                    {guardando ? "Guardando…" : estado?.id ? "✓ Guardada" : "Guardar"}
                  </button>
                  <button
                    type="button"
                    disabled={guardando || esDeHoy}
                    onClick={() => guardar(imagen, true)}
                    aria-label={`Para hoy: ${nombre}`}
                    className={`${BOTON} flex-1 ${esDeHoy ? "bg-app-agua text-app-cabina" : "border border-app-agua text-app-agua"}`}
                  >
                    {esDeHoy ? "✓ Para hoy" : "+ Para hoy"}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {cargando && <p role="status" className="text-sm text-app-muted">Buscando imágenes…</p>}
      {fallo && (
        <p role="alert" className="text-sm text-app-error">
          El buscador no está disponible. Revisa tu conexión e inténtalo de nuevo.
        </p>
      )}
      {!cargando && busqueda?.hayMas && (
        <button type="button" onClick={() => buscar(busqueda.tema, busqueda.pagina + 1)} className={`${BOTON} border border-app-border text-app-muted`}>
          Ver más
        </button>
      )}

      <CreditoPixabay />
    </div>
  );
}
