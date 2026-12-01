// El centro de Mensajes y Ticker, con los márgenes de los lados y el ancho
// máximo de «Pruebas» en Prédica. Con `fijo` (computador) ocupa justo el alto de
// la ventana, para que todo se vea sin desplazarse.
export default function Centro({ fijo = false, children }) {
  return (
    <div className={`px-3 py-3 sm:px-8 ${fijo ? "@2xl:h-full" : ""}`}>
      <div className={`mx-auto flex w-full max-w-6xl flex-col gap-3 ${fijo ? "@2xl:h-full" : ""}`}>{children}</div>
    </div>
  );
}
