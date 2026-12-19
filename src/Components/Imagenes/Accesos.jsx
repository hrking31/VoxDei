import { ArrowLeftIcon, CalendarDaysIcon, RectangleStackIcon, StarIcon } from "@heroicons/react/24/solid";

const ACCESOS = [
  ["favoritas", "Favoritas", StarIcon],
  ["carruseles", "Carrusel", RectangleStackIcon],
  ["servicios", "Servicios", CalendarDaysIcon],
];

// Los primeros cuadros de las rejillas de Imágenes, Video y Canciones, del tamaño de una foto. En
// la galería, «Carrusel» y «Servicios» muestran lo creado. Dentro de uno de ellos,
// «Volver a galería» (`volver`: cómo se llama) va siempre de primero (el usuario se orienta por el sitio) y
// de segundo queda el otro. `solo`: los que usa la sección (Video no tiene
// carruseles; Canciones usa «Favoritas»).
export default function Accesos({ ver, alVer, solo = ["carruseles", "servicios"], volver: nombreDeVolver = "Volver a galería" }) {
  const suyos = ACCESOS.filter(([id]) => solo.includes(id));
  const cuadros = ver === "fotos" ? suyos : [["fotos", nombreDeVolver, ArrowLeftIcon], ...suyos.filter(([id]) => id !== ver)];

  return cuadros.map(([id, nombre, Icono]) => {
    const volver = id === "fotos";
    return (
      <li key={id} className="flex min-w-0 flex-col">
        <button
          type="button"
          onClick={() => alVer(id)}
          className={`flex aspect-video w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 text-center text-sm font-bold ${
            volver ? "border-app-acento bg-app-acento text-app-cabina" : "border-app-acento/50 bg-app-cabina-panel text-app-acento hover:border-app-acento"
          }`}
        >
          <Icono className="h-8 w-8" aria-hidden="true" />
          {nombre}
        </button>
      </li>
    );
  });
}
