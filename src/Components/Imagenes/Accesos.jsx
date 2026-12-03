import { ArrowLeftIcon, CalendarDaysIcon, RectangleStackIcon } from "@heroicons/react/24/solid";

const ACCESOS = [
  ["carruseles", "Carrusel", RectangleStackIcon],
  ["servicios", "Servicios", CalendarDaysIcon],
];

const VOLVER = ["fotos", "Volver a galería", ArrowLeftIcon];

// Los dos primeros cuadros de la rejilla de imágenes, del tamaño de una foto. En
// la galería, «Carrusel» y «Servicios» muestran lo creado. Dentro de uno de ellos,
// «Volver a galería» va siempre de primero (el usuario se orienta por el sitio) y
// de segundo queda el otro. `solo`: los que usa la sección (Video no tiene
// carruseles).
export default function Accesos({ ver, alVer, solo = ["carruseles", "servicios"] }) {
  const suyos = ACCESOS.filter(([id]) => solo.includes(id));
  const cuadros = ver === "fotos" ? suyos : [VOLVER, ...suyos.filter(([id]) => id !== ver)];

  return cuadros.map(([id, nombre, Icono]) => {
    const volver = id === "fotos";
    return (
      <li key={id} className="flex min-w-0 flex-col">
        <button
          type="button"
          onClick={() => alVer(id)}
          className={`flex aspect-video w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 text-center text-sm font-bold ${
            volver ? "border-app-main bg-app-main text-app-cabina" : "border-app-main/50 bg-app-cabina-panel text-app-main hover:border-app-main"
          }`}
        >
          <Icono className="h-8 w-8" aria-hidden="true" />
          {nombre}
        </button>
      </li>
    );
  });
}
