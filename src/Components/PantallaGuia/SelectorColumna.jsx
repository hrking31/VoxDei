// En la columna derecha (computador): qué se ve debajo, una cosa a la vez, con el
// mismo estilo que «Antiguo | Nuevo | Recientes». `vistas`: [clave, nombre].
export default function SelectorColumna({ vistas, vista, alElegir }) {
  return (
    <div role="group" aria-label="Qué muestra la columna" className="flex shrink-0 rounded-lg border border-app-border p-0.5">
      {vistas.map(([clave, nombre]) => (
        <button
          key={clave}
          type="button"
          aria-pressed={vista === clave}
          onClick={() => alElegir(clave)}
          className={`flex-1 cursor-pointer rounded-md px-2 py-1 text-sm font-semibold transition ${
            vista === clave ? "bg-app-acento text-app-sobre-color" : "text-app-muted hover:text-app-acento"
          }`}
        >
          {nombre}
        </button>
      ))}
    </div>
  );
}
