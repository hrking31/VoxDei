import { ChevronDownIcon } from "@heroicons/react/24/solid";
import { TEMAS_IMAGENES } from "./temasImagenes.js";
import { tecla } from "./estilosCabina.js";

// Los temas del buscador de Pixabay (fotos y videos), a un toque cada uno.
// `children`: lo que va al lado del último tema (una indicación corta).
export function BotonesTemas({ activo, alElegir, children }) {
  return (
    <div role="group" aria-label="Temas" className="flex flex-wrap gap-2">
      {TEMAS_IMAGENES.map((tema) => (
        <button
          key={tema.id}
          type="button"
          aria-pressed={activo === tema.id}
          onClick={() => alElegir(tema.id)}
          className={`flex cursor-pointer items-center gap-2 rounded border px-3 py-2 text-sm font-bold ${
            activo === tema.id ? "border-app-acento bg-app-acento/20 text-app-texto" : "border-app-border text-app-muted hover:border-app-acento hover:text-app-acento"
          }`}
        >
          <span aria-hidden="true">{tema.icono}</span>
          {tema.nombre}
        </button>
      ))}
      {children}
    </div>
  );
}

export function VerMas({ texto, onClick }) {
  return (
    <button type="button" onClick={onClick} className={`${tecla(false)} self-center border-app-acento px-6 text-app-acento`}>
      {texto}
      <ChevronDownIcon className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}

// Pixabay pide mostrar de dónde vienen sus imágenes y videos. Va siempre al pie
// (el contenedor debe ser una columna flexible que ocupe el alto).
export function CreditoPixabay({ de = "Imágenes" }) {
  return (
    <p className="m-0 mt-auto flex items-center gap-3 pt-4 text-xs text-app-muted">
      <span aria-hidden="true" className="h-px flex-1 bg-app-cabina-borde" />
      <span>
        {de} de{" "}
        <a href="https://pixabay.com" target="_blank" rel="noreferrer" className="font-bold text-app-acento hover:underline">
          Pixabay
        </a>
      </span>
      <span aria-hidden="true" className="h-px flex-1 bg-app-cabina-borde" />
    </p>
  );
}
