// El marco de la cabina alrededor de la pantalla (Mensajes) o de la franja
// (Ticker), con su luz de aviso: se enciende en rojo cuando lo que se ve aquí es
// lo que está en el templo (`enElAire`).
//
// Con `proporcion` (ancho / alto de la pantalla) el marco se mide para que
// quepa: con `ajustarAlto` (computador) toma el alto que sobra en la columna, y
// si no, todo el ancho sin pasar del alto de la ventana.
//
// Sin `conAviso` no lleva la franja de arriba (el borde rojo se mantiene).
export default function MarcoCabina({ enElAire, proporcion, ajustarAlto = false, conAviso = true, children }) {
  const marco = (
    <div
      data-marco-cabina
      data-en-el-aire={enElAire || undefined}
      data-sin-aviso={conAviso ? undefined : true}
      className={`mx-auto w-full shrink-0 rounded-lg border bg-app-negro px-2 pb-2 transition-shadow focus-within:border-app-agua ${
        enElAire ? "border-app-rojo-neon shadow-cabina-vivo" : "border-app-cabina-borde"
      } ${proporcion ? "marco-cabina-ancho" : ""} ${conAviso ? "" : "pt-2"}`}
      style={proporcion ? { "--proporcion": proporcion } : undefined}
    >
      {conAviso && (
        <div className="flex h-7 items-center justify-between gap-2 px-1 text-xs font-bold">
          <span role="status" className={enElAire ? "text-app-rojo-neon" : "text-app-muted"}>
            ● {enElAire ? "En el templo" : "Listo para proyectar"}
          </span>
          <span aria-hidden="true" className="truncate text-app-muted">
            VOXDEI · Cabina
          </span>
        </div>
      )}
      {children}
    </div>
  );

  if (!ajustarAlto) return marco;
  // La zona toma el alto libre y el marco se mide contra ella (ver index.css).
  return <div className="flex items-center justify-center @2xl:zona-cabina @2xl:min-h-48 @2xl:flex-1">{marco}</div>;
}
