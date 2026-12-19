import * as librosRVR from "../LibrosBiblia/LibrosBiblia.js";

// Citas bíblicas escritas a mano («Juan 3:16»). Antes vivía en el Orden del culto
// (retirado el 19 de diciembre de 2026); hoy solo la usa Prédica.



// «S. Juan» → «juan», «1 Corintios» → «1corintios», sin tildes ni mayúsculas.
function normalizarLibro(nombre) {
  return nombre
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/^(s\.|san)\s+/, "")
    .replace(/[^a-z0-9]/g, "");
}

// Un índice por catálogo, armado la primera vez que se usa.
const indices = new WeakMap();
function indiceDe(libros) {
  if (!indices.has(libros)) {
    const todos = [...libros.librosAntiguo, ...libros.librosNuevo];
    indices.set(libros, todos.map((libro) => ({ libro, clave: normalizarLibro(libro.nombre) })));
  }
  return indices.get(libros);
}

// Entre varios libros que empiezan igual, el que es el comienzo de todos los
// demás: «est» → Ester y no «Ester (dc)», «dan» → Daniel. Si no hay uno así,
// la cita es ambigua («jo»: Job, Joel, Jonás, Josué…).
function elegirEntre(empiezan) {
  if (empiezan.length === 1) return empiezan[0];
  const corto = empiezan.reduce((a, b) => (b.clave.length < a.clave.length ? b : a), empiezan[0]);
  return corto && empiezan.every((l) => l.clave.startsWith(corto.clave)) ? corto : null;
}

// Entiende «Juan 3:16», «juan 3 16», «San Juan 3.16», «1 Cor 13:4», «sal 23:1».
// El nombre puede ser el comienzo del libro si no hay dos que empiecen igual.
// Devuelve { sigla, libro, capitulo, versiculo, cita } o null si no existe.
// `libros`: el catálogo contra el que se valida ({ librosAntiguo, librosNuevo });
// sin él, la RVR1960. TEMPORAL DHH: Prédica le pasa el de la Biblia elegida
// para reconocer los deuterocanónicos («Tobit 4:7»). Al quitar la DHH se puede
// dejar el parámetro: sin él todo sigue igual.
export function parsearCita(texto, libros = librosRVR) {
  const partes = String(texto || "").match(/^\s*(.+?)\s+(\d+)\s*[:.,\s]\s*(\d+)\s*$/);
  if (!partes) return null;

  const clave = normalizarLibro(partes[1]);
  if (!clave) return null;
  const indice = indiceDe(libros);
  const exacto = indice.find((l) => l.clave === clave);
  const elegido = exacto || elegirEntre(indice.filter((l) => l.clave.startsWith(clave)));
  if (!elegido) return null;

  const { libro } = elegido;
  const capitulo = Number(partes[2]);
  const versiculo = Number(partes[3]);
  if (capitulo < 1 || capitulo > libro.capitulos) return null;
  if (versiculo < 1 || versiculo > (libro[`capitulo${capitulo}`] || 0)) return null;

  const nombre = libro.nombre.replace(/^S\.\s+/, "");
  return {
    sigla: libro.sigla,
    libro: nombre,
    capitulo,
    versiculo,
    cita: `${nombre} ${capitulo}:${versiculo}`,
  };
}
