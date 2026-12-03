import { ArrowUpTrayIcon, CalendarDaysIcon, GlobeAltIcon, RectangleStackIcon, TrashIcon } from "@heroicons/react/24/solid";
import { tecla } from "./estilosCabina.js";

const BOTONES = [
  ["carrusel", "Crear carrusel", RectangleStackIcon],
  ["servicio", "Crear servicio", CalendarDaysIcon],
  ["subir", "Subir imágenes", ArrowUpTrayIcon],
  ["internet", "Buscar en internet", GlobeAltIcon],
  ["eliminar", "Eliminar imágenes", TrashIcon],
];

// La barra izquierda de Imágenes y de Video. Sin opción elegida, sus botones
// (`botones`: [id, nombre, icono]); al escoger una, desaparecen y queda su
// contenido (`children`, cada uno con su «Cancelar»).
export default function PanelOpciones({ opcion, alElegir, botones = BOTONES, children }) {
  if (opcion) return children;

  return (
    <div role="group" aria-label="Qué quieres hacer" className="flex flex-col gap-2">
      {botones.map(([id, nombre, Icono]) => (
        <button key={id} type="button" onClick={() => alElegir(id)} className={tecla(false)}>
          <Icono className="h-5 w-5 shrink-0" aria-hidden="true" />
          {nombre}
        </button>
      ))}
    </div>
  );
}
