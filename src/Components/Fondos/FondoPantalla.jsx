// El video de fondo, detrás de lo que se proyecta: en bucle y sin sonido. Es una
// capa absoluta: quien la use debe ser `relative` y ponerla ANTES del contenido.
// `quieto` (mini pantalla del panel) dibuja el cuadro de portada en vez de
// reproducirlo. El oscurecido va aparte (CapaOscura): también cubre la imagen.
export default function FondoPantalla({ fondo, quieto = false }) {
  if (!fondo || fondo.tipo !== "fondo") return null;

  return (
    <div data-fondo="video" aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden bg-app-negro">
      {quieto ? (
        fondo.miniatura ? <img key={fondo.miniatura} src={fondo.miniatura} alt="" className="h-full w-full object-cover" /> : null
      ) : (
        <video
          key={fondo.url}
          src={fondo.url}
          poster={fondo.miniatura || undefined}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          className="h-full w-full object-cover"
        />
      )}
    </div>
  );
}

// La sombra sobre el fondo (video o imagen) para que la letra se lea. `valor`
// va de 0 a 80 (por ciento).
export function CapaOscura({ valor }) {
  if (!(valor > 0)) return null;
  return <div data-oscuro aria-hidden="true" className="pointer-events-none absolute inset-0 bg-app-negro" style={{ opacity: valor / 100 }} />;
}
