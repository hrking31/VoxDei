import { PhotoIcon } from "@heroicons/react/24/solid";

// El botón «Imagen» de las barras de iconos: azul con la imagen encendida. Cada
// vista le da las clases y el tamaño de sus botones vecinos. En el menú del ojo
// la misma opción la pinta ModalVisibilidad.
export default function BotonImagen({ visible, onClick, className, tamano = "w-8 h-8" }) {
  return (
    <button type="button" onClick={onClick} aria-label="Imagen" aria-pressed={Boolean(visible)} title="Imagen" className={className}>
      <PhotoIcon className={`${tamano} ${visible ? "text-app-azul" : "text-app-muted"}`} />
    </button>
  );
}
