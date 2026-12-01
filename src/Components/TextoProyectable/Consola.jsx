// La consola de la cabina: la franja con los controles de Mensajes y Ticker,
// repartidos a todo lo ancho (uno solo queda en el centro).
export default function Consola({ children }) {
  return (
    <div data-controles className="consola-cabina flex flex-wrap items-center justify-around gap-x-6 gap-y-4 rounded-lg border border-app-cabina-borde px-4 py-4">
      {children}
    </div>
  );
}
