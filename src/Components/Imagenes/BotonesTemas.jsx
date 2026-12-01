import { TEMAS_IMAGENES } from "./temasImagenes.js";

// Los temas del buscador de Pixabay (fotos y videos), a un toque cada uno.
export function BotonesTemas({ activo, alElegir }) {
  return (
    <div role="group" aria-label="Temas" className="flex flex-wrap gap-2">
      {TEMAS_IMAGENES.map((tema) => (
        <button
          key={tema.id}
          type="button"
          aria-pressed={activo === tema.id}
          onClick={() => alElegir(tema.id)}
          className={`flex cursor-pointer items-center gap-2 rounded border px-3 py-2 text-sm font-bold ${
            activo === tema.id ? "border-app-agua bg-app-agua/20 text-app-texto" : "border-app-border text-app-muted hover:border-app-agua hover:text-app-agua"
          }`}
        >
          <span aria-hidden="true">{tema.icono}</span>
          {tema.nombre}
        </button>
      ))}
    </div>
  );
}

// Pixabay pide mostrar de dónde vienen sus imágenes y videos.
export function CreditoPixabay({ de = "Imágenes" }) {
  return (
    <p className="text-xs text-app-muted">
      {de} de{" "}
      <a href="https://pixabay.com" target="_blank" rel="noreferrer" className="underline hover:text-app-agua">
        Pixabay
      </a>
    </p>
  );
}
