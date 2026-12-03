// El buscador de imágenes de Pixabay (1-12-2026): lo que se puede pedir y cómo
// se lee su respuesta. Sin Firebase, para poder probarlo.
//
// Solo se busca por estos temas, pensados para proyectar en una iglesia: la app
// nunca manda palabras libres. Los nombres que se ven están en
// src/Components/Imagenes/temasImagenes.js; una prueba compara ambas listas.
const TEMAS = {
  iglesia: { q: "iglesia", category: "religion" },
  biblia: { q: "biblia", category: "religion" },
  cruz: { q: "cruz", category: "religion" },
  oracion: { q: "oración", category: "religion" },
  alabanza: { q: "adoración", category: "religion" },
  bautismo: { q: "bautismo", category: "religion" },
  cielo: { q: "cielo", category: "nature" },
  montanas: { q: "montañas", category: "nature" },
  agua: { q: "mar", category: "nature" },
  amanecer: { q: "amanecer", category: "nature" },
  fondos: { q: "abstracto", category: "backgrounds" },
  navidad: { q: "navidad" },
};

const POR_PAGINA = 60;
const PAGINAS = 5;
// Pixabay pide guardar sus respuestas 24 horas; sus enlaces duran lo mismo.
const MS_GUARDADA = 24 * 60 * 60 * 1000;

// El tema y la página que pide la app, o `null` si no son válidos.
function pedidoValido(datos) {
  const { tema, pagina = 1 } = datos || {};
  if (typeof tema !== "string" || !Object.hasOwn(TEMAS, tema)) return null;
  if (!Number.isInteger(pagina) || pagina < 1 || pagina > PAGINAS) return null;
  return { tema, pagina };
}

// Fotos horizontales, grandes y aptas para todo público.
function direccionBusqueda({ tema, pagina }, clave) {
  const parametros = new URLSearchParams({
    key: clave,
    ...TEMAS[tema],
    lang: "es",
    image_type: "photo",
    orientation: "horizontal",
    safesearch: "true",
    min_width: "1280",
    per_page: String(POR_PAGINA),
    page: String(pagina),
  });
  return `https://pixabay.com/api/?${parametros}`;
}

// De la respuesta, solo lo que usa la app.
function resumir(respuesta, pagina) {
  const imagenes = (respuesta?.hits || []).map((h) => ({
    id: h.id,
    miniatura: h.webformatURL,
    grande: h.largeImageURL,
    autor: h.user || "",
    origen: h.pageURL || "",
  }));
  const hayMas = pagina < PAGINAS && pagina * POR_PAGINA < (respuesta?.totalHits || 0);
  return { imagenes, hayMas };
}

const vigente = (guardadaMs, ahoraMs) => Number.isFinite(guardadaMs) && ahoraMs - guardadaMs < MS_GUARDADA;

// ---- Videos de fondo (1-12-2026) ----
// Para esta versión gratis: hasta 10 videos guardados por iglesia, de hasta 15 MB
// cada uno. La app lo repite en src/Components/Fondos/limitesFondos.js (una
// prueba compara ambos) y storage.rules no deja subir otra cosa que imágenes.
const MAXIMO_FONDOS = 10;
const MAXIMO_VIDEO = 15 * 1024 * 1024;
const POR_PAGINA_VIDEO = 30;
// De la más nítida a la más liviana: se guarda la primera que cabe en el límite.
const CALIDADES = ["medium", "small", "tiny"];

// Los mismos temas, pero de videos.
function direccionVideos({ tema, pagina }, clave) {
  const parametros = new URLSearchParams({
    key: clave,
    ...TEMAS[tema],
    lang: "es",
    safesearch: "true",
    per_page: String(POR_PAGINA_VIDEO),
    page: String(pagina),
  });
  return `https://pixabay.com/api/videos/?${parametros}`;
}

// El archivo que se guardaría de un video: la mejor calidad que pesa menos que
// `maximo`. `null` si ninguna cabe.
function archivoDeVideo(videos, maximo = MAXIMO_VIDEO) {
  for (const calidad of CALIDADES) {
    const v = videos?.[calidad];
    if (v?.url && v.size > 0 && v.size <= maximo) {
      return { url: v.url, size: v.size, miniatura: v.thumbnail || "" };
    }
  }
  return null;
}

// De la respuesta, solo los videos que se pueden guardar y mostrar.
function resumirVideos(respuesta, pagina) {
  const videos = [];
  for (const h of respuesta?.hits || []) {
    const archivo = archivoDeVideo(h.videos);
    const miniatura = archivo?.miniatura || h.videos?.tiny?.thumbnail || h.videos?.medium?.thumbnail || "";
    if (!archivo || !miniatura) continue;
    videos.push({
      id: h.id,
      miniatura,
      autor: h.user || "",
      origen: h.pageURL || "",
      duracion: Number.isFinite(h.duration) ? h.duration : 0,
      url: archivo.url,
      size: archivo.size,
    });
  }
  const hayMas = pagina < PAGINAS && pagina * POR_PAGINA_VIDEO < (respuesta?.totalHits || 0);
  return { videos, hayMas };
}

module.exports = {
  TEMAS,
  MAXIMO_FONDOS,
  MAXIMO_VIDEO,
  direccionBusqueda,
  direccionVideos,
  archivoDeVideo,
  pedidoValido,
  resumir,
  resumirVideos,
  vigente,
};
