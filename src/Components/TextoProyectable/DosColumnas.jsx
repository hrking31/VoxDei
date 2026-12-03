// La disposición de Mensajes y Ticker: los favoritos (`lista`) en una barra a la
// izquierda, del mismo tamaño que el bosquejo de Prédica, y lo de escribir en el
// resto. Se decide por el ancho que de verdad queda para la sección (no el de la
// ventana, que comparte con la barra y la columna derecha): mediano, la barra se
// angosta; angosto, como en el celular, los favoritos van debajo, de a uno.
//
// `fija` (computador, sin encabezado encima): las dos columnas miden la ventana;
// la barra se desplaza por dentro y lo de escribir solo si no hubiera cómo caber.
export default function DosColumnas({ lista, fija = false, nombre = "Favoritos", children }) {
  return (
    <div className="@container">
      <div className="flex flex-col @2xl:flex-row @2xl:items-start">
        <div data-escritura className={`min-w-0 @2xl:flex-1 ${fija ? "scrollbar-custom @2xl:h-pantalla @2xl:overflow-y-auto" : ""}`}>
          {children}
        </div>
        <aside
          aria-label={nombre}
          className={`mx-auto w-full max-w-md p-2 @2xl:order-first @2xl:mx-0 @2xl:w-60 @2xl:shrink-0 @2xl:border-r @2xl:border-app-cabina-borde @2xl:bg-app-cabina-lado @3xl:w-80 @3xl:p-4 ${
            fija ? "scrollbar-custom @2xl:sticky @2xl:top-0 @2xl:h-pantalla @2xl:overflow-y-auto" : "@2xl:min-h-pantalla @2xl:self-stretch"
          }`}
        >
          {lista}
        </aside>
      </div>
    </div>
  );
}
