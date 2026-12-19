import { useState } from "react";

// Una miniatura que, mientras baja, deja su sitio brillando en dorado (como los
// buscadores) y aparece cuando está lista. Llena a su contenedor. Si falla,
// también deja de brillar. Con «reducir movimiento» el sitio queda quieto.
export default function FotoConCarga({ src }) {
  const [cargada, setCargada] = useState(false);

  return (
    <span className="relative block h-full w-full">
      {!cargada && (
        <span
          data-cargando
          aria-hidden="true"
          className="absolute inset-0 bg-linear-to-br from-app-cabina-panel via-app-acento/20 to-app-cabina-panel motion-safe:animate-brillo-carga"
        />
      )}
      <img
        src={src}
        alt=""
        loading="lazy"
        onLoad={() => setCargada(true)}
        onError={() => setCargada(true)}
        className={`h-full w-full object-cover transition-opacity duration-500 ${cargada ? "opacity-100" : "opacity-0"}`}
      />
    </span>
  );
}
