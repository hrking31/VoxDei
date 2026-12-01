// El anuncio de la plantilla «Qué · Cuándo · Dónde», y la marca de urgente.

// Cada campo tiene su color (`data-color`, ver index.css) para distinguirlo.
export const CAMPOS_ANUNCIO = [
  {
    clave: "Qué",
    color: "rosa",
    sugerencias: ["Reunión de jóvenes", "Ayuno congregacional", "Escuela dominical", "Culto dominical", "Vigilia de oración", "Ensayo de alabanza"],
  },
  {
    clave: "Cuándo",
    color: "naranja",
    sugerencias: ["Hoy", "Mañana", "Este viernes 7:00 p. m.", "Este sábado 4:00 p. m.", "Domingo 10:00 a. m.", "El próximo domingo"],
  },
  {
    clave: "Dónde",
    color: "azul",
    sugerencias: ["En el templo", "Salón infantil", "En la entrada", "En el salón social", "En el parqueadero", "En línea"],
  },
];

// Los puntos que separan los datos ayudan al llenar la plantilla, pero no se
// proyectan: en su lugar queda un espacio.
export const sinPuntos = (anuncio) => anuncio.replace(/\s*·\s*/g, " ");

// Arma el borrador general: sin «Qué» no hay anuncio; los demás espacios son
// opcionales y, vacíos, se van con el separador que llevan delante.
export function componerAnuncio(borrador) {
  if (!borrador.find((p) => p.clave === CAMPOS_ANUNCIO[0].clave)?.valor.trim()) return "";
  let anuncio = "";
  let pendiente = "";
  for (const parte of borrador) {
    if (!parte.clave) pendiente += parte.texto;
    else {
      if (parte.valor.trim()) anuncio += pendiente + parte.valor.trim();
      pendiente = "";
    }
  }
  return anuncio + pendiente;
}

export const URGENTE = "📢 ";

// El anuncio con o sin la marca de urgente delante (sin anuncio, nada).
export function conUrgencia(anuncio, urgente) {
  const limpio = anuncio.startsWith(URGENTE) ? anuncio.slice(URGENTE.length) : anuncio;
  return urgente && limpio ? URGENTE + limpio : limpio;
}
