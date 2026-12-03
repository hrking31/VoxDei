// En la columna derecha de Biblia (computador): qué se ve debajo, una cosa a la
// vez, con el mismo estilo que «Antiguo | Nuevo | Recientes».
const VISTAS = [
  ["versiculos", "Versículos"],
  ["imagenes", "Imágenes"],
  ["videos", "Videos"],
];

export default function SelectorColumna({ vista, alElegir }) {
  return (
    <div role="group" aria-label="Qué muestra la columna" className="flex shrink-0 rounded-lg border border-app-border p-0.5">
      {VISTAS.map(([clave, nombre]) => (
        <button
          key={clave}
          type="button"
          aria-pressed={vista === clave}
          onClick={() => alElegir(clave)}
          className={`flex-1 cursor-pointer rounded-md px-2 py-1 text-sm font-semibold transition ${
            vista === clave ? "bg-app-main text-app-dark" : "text-app-muted hover:text-app-main"
          }`}
        >
          {nombre}
        </button>
      ))}
    </div>
  );
}
