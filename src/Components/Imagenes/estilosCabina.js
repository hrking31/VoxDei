// Las teclas de «Cabina en vivo» que usa la sección Imágenes.
const BASE =
  "flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 text-sm font-bold transition disabled:cursor-default disabled:opacity-50";

export const tecla = (elegida) =>
  `${BASE} shadow-cabina-canto ${
    elegida
      ? "border-app-acento bg-app-acento text-app-cabina"
      : "border-app-cabina-borde bg-app-cabina-tecla text-app-texto hover:border-app-acento"
  }`;

export const TECLA_PROYECTAR = `${BASE} border-app-acento bg-app-acento text-app-cabina shadow-cabina-dorado`;

export const SEGUNDOS_PASE = [3, 5, 10];

// La rejilla de las fotos y de las tarjetas de lo creado
export const REJILLA = "m-0 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3 xl:grid-cols-4";
