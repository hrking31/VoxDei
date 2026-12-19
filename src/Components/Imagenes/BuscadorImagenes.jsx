import { useRef, useState } from "react";
import { httpsCallable } from "firebase/functions";
import { functions } from "../Firebase/Firebase.js";
import { BotonesTemas, CreditoPixabay, VerMas } from "./BotonesTemas.jsx";
import Buscando from "./Buscando.jsx";

// Imágenes de Pixabay por temas (1-12-2026). Tocar una la pone o la quita de las
// `elegidas`, que se guardan juntas desde la barra izquierda (PanelGuardar).
// `yaGuardada(id)`: la iglesia ya la tiene.
export default function BuscadorImagenes({ elegidas, yaGuardada, alAlternar }) {
  // La búsqueda a la vista: { tema, imagenes, pagina, hayMas }
  const [busqueda, setBusqueda] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [fallo, setFallo] = useState(false);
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
        imagenes: [...(pagina === 1 ? [] : previa.imagenes), ...data.imagenes.map((imagen) => ({ ...imagen, tema, pagina }))],
      }));
    } catch (error) {
      console.error("Error al buscar imágenes:", error);
      if (esta === turnoBusqueda.current) setFallo(true);
    } finally {
      if (esta === turnoBusqueda.current) setCargando(false);
    }
  };

  return (
    <div className="flex flex-1 flex-col gap-3 p-2">
      <BotonesTemas activo={busqueda?.tema} alElegir={buscar}>
        <p className="m-0 self-end text-sm leading-none text-app-muted">
          {busqueda ? "Toca las fotos que quieras guardar." : "Toca un tema para ver imágenes."}
        </p>
      </BotonesTemas>

      {busqueda && (
        <ul className="m-0 grid list-none grid-cols-2 gap-2 p-0 sm:grid-cols-3 lg:grid-cols-4">
          {busqueda.imagenes.map((imagen) => {
            const guardada = yaGuardada(imagen.id);
            const elegida = elegidas.some((otra) => otra.id === imagen.id);

            return (
              <li key={imagen.id}>
                <button
                  type="button"
                  disabled={guardada}
                  onClick={() => alAlternar(imagen)}
                  aria-label={`Elegir imagen de ${imagen.autor}`}
                  aria-pressed={elegida}
                  className={`relative block w-full cursor-pointer overflow-hidden rounded-xl border-2 disabled:cursor-default ${
                    elegida || guardada ? "border-app-acento" : "border-app-cabina-borde hover:border-app-acento"
                  }`}
                >
                  <img src={imagen.miniatura} alt={`Foto de ${imagen.autor}`} loading="lazy" className="h-40 w-full object-cover" />
                  {(elegida || guardada) && (
                    <span className="absolute inset-x-0 bottom-0 bg-app-acento py-1 text-xs font-bold text-app-cabina">
                      {guardada ? "Ya la tienes" : "✓ Elegida"}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {cargando && <Buscando texto="Buscando imágenes…" desplazar={Boolean(busqueda?.imagenes.length)} />}
      {fallo && (
        <p role="alert" className="text-sm text-app-error">
          El buscador no está disponible. Revisa tu conexión e inténtalo de nuevo.
        </p>
      )}
      {!cargando && busqueda?.hayMas && <VerMas texto="Ver más imágenes" onClick={() => buscar(busqueda.tema, busqueda.pagina + 1)} />}

      <CreditoPixabay />
    </div>
  );
}
