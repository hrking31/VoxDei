import { useEffect, useRef } from "react";

// La forma de las barras izquierdas donde se arma algo: el título fijo arriba, la
// lista en medio (lo único que se desplaza) y los botones (`pie`) fijos abajo. Al
// agregar a la lista (`cuantos` sube), baja sola hasta lo último. En pantallas
// muy bajas la lista conserva un mínimo y se desplaza toda la barra.
export default function MarcoLateral({ titulo, claseTitulo = "text-app-acento", cuantos, pie, children }) {
  const lista = useRef(null);
  const antes = useRef(cuantos);

  useEffect(() => {
    if (cuantos > antes.current && lista.current) lista.current.scrollTop = lista.current.scrollHeight;
    antes.current = cuantos;
  }, [cuantos]);

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <h2 className={`m-0 shrink-0 text-sm font-bold ${claseTitulo}`}>{titulo}</h2>
      <div ref={lista} className="scrollbar-custom min-h-32 flex-1 overflow-y-auto">
        {children}
      </div>
      <div className="flex shrink-0 flex-col gap-2 border-t border-app-cabina-borde pt-3">{pie}</div>
    </div>
  );
}
