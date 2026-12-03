// Las que guarda el servidor desde el buscador de internet llevan «pixabay-» en
// su identificador; las demás se subieron desde un computador o un celular.
export const origenDeImagen = (imagen) => (String(imagen.id).startsWith("pixabay-") ? "internet" : "equipo");
