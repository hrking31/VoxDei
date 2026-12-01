import { useAuth } from "../Context/AuthContext";
import { useAppContext } from "../Context/AppContext";
import { apagarImagen, encenderImagen } from "../Predica/accionesPredica.js";

// El botón «Imagen» de las vistas que proyectan (30-11-2026, pedido del usuario):
// muestra o quita del templo la última imagen proyectada, sin tocar nada más.
// Recibe la guardia del turno de la vista que lo usa.
export function useVisibleImagen(exigirTurno) {
  const { userData } = useAuth();
  const { visibleImagen, setVisibleImagen } = useAppContext();

  const toggleVisibleImagen = () => {
    if (!exigirTurno()) return;
    const nuevoEstado = !visibleImagen;
    setVisibleImagen(nuevoEstado);
    if (nuevoEstado) encenderImagen(userData.groupId);
    else apagarImagen(userData.groupId);
  };

  return { visibleImagen, toggleVisibleImagen };
}
