import { ComputerDesktopIcon, FilmIcon, GlobeAltIcon, PlayIcon } from "@heroicons/react/24/solid";

// El icono que dice de qué clase es cada cuadro, igual en las galerías y en la
// columna derecha: YouTube o video de fondo; imagen de internet o subida.
const TIPOS = {
  youtube: ["YouTube", PlayIcon, "bg-app-error text-app-texto"],
  fondo: ["Video de fondo", FilmIcon, "bg-app-azul text-app-texto"],
  internet: ["Imagen de internet", GlobeAltIcon, "bg-app-agua text-app-cabina"],
  equipo: ["Imagen subida", ComputerDesktopIcon, "bg-app-acento text-app-cabina"],
};

export default function Distintivo({ tipo, chico = false, className = "" }) {
  const [nombre, Icono, colores] = TIPOS[tipo];
  return (
    <span data-distintivo={tipo} title={nombre} className={`flex shrink-0 items-center justify-center rounded ${chico ? "h-4 w-5" : "h-5 w-7"} ${colores} ${className}`}>
      <Icono className="h-3 w-3" aria-hidden="true" />
    </span>
  );
}
