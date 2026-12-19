import { useEffect, useRef } from "react";
import { SimboloAnimado } from "../Logo/Logo.jsx";
import { REJILLA } from "./estilosCabina.js";

const ESPACIOS = Array.from({ length: 24 }, (_, i) => i);

// La espera de los buscadores de Pixabay: una pantalla llena de sitios donde van a
// salir las fotos o los videos, con una luz que pasa de uno a otro, y en el centro
// el símbolo encendiéndose como un proyector. Con `desplazar` (al pedir «Ver
// más») la vista baja sola hasta ella. Con «reducir movimiento» queda quieto.
export default function Buscando({ texto, desplazar = false }) {
  const aqui = useRef(null);

  useEffect(() => {
    if (desplazar) aqui.current?.scrollIntoView?.({ behavior: "smooth", block: "start" });
  }, [desplazar]);

  return (
    <div ref={aqui} role="status" className="relative h-pantalla shrink-0 overflow-hidden">
      <ul aria-hidden="true" className={REJILLA}>
        {ESPACIOS.map((i) => (
          <li
            key={i}
            // La demora de cada sitio hace que la luz corra en diagonal
            style={{ animationDelay: `${((i % 4) + Math.floor(i / 4)) * 0.15}s` }}
            className="aspect-video rounded-xl border border-app-cabina-borde bg-linear-to-br from-app-cabina-panel via-app-acento/20 to-app-cabina-panel motion-safe:animate-brillo-carga"
          />
        ))}
      </ul>

      <div className="absolute inset-0 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 rounded-3xl bg-app-velo px-10 py-8">
          <SimboloAnimado alt="" className="h-32 w-32 motion-safe:animate-enciende" />
<p className="m-0 text-lg font-bold text-app-acento">{texto}</p>
        </div>
      </div>
    </div>
  );
}
