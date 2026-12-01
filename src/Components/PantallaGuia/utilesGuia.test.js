import { describe, expect, it } from "vitest";
import { TAMANOS_PANTALLA } from "../ControlDisplay/tamanosPantalla.js";
import { MEDIDAS_POR_DEFECTO, aContenedor, evaluarCabida, fondoDePieza, imagenDeFondo, imagenesDeNodo, medidasDeTemplo, miniaturaDeVideo, piezaDelCentro, rutaConGuia, seVeAlgo } from "./utilesGuia.js";

const sinNada = { display: "", mensaje: "", mensajePredica: "", alineacion: null, versiculo: "", cita: "", titulo: "", ticker: "", imagenes: [], video: null };
const todoApagado = { titulo: false, texto: false, ticker: false, imagen: false, video: false, espera: false };

describe("rutaConGuia", () => {
  it("las secciones que proyectan la llevan, sin importar mayúsculas", () => {
    for (const ruta of ["/ViewVersiculo", "/ViewMessage", "/viewTicker", "/ViewImagenes", "/ViewVideo", "/ViewCulto", "/ViewCancion/abc", "/ViewCanciones"]) {
      expect(rutaConGuia(ruta), ruta).toBe(true);
    }
  });
  it("Prédica, el editor de canciones y las demás no", () => {
    for (const ruta of ["/ViewPredica", "/ViewCancionEditar", "/ViewCancionEditar/abc", "/ViewInicio", "/ViewCronograma", "/ViewUsers", "/ViewStylos", "/ViewAyuda", "/VOXDEI", "", undefined]) {
      expect(rutaConGuia(ruta), String(ruta)).toBe(false);
    }
  });
});

describe("piezaDelCentro", () => {
  it("con el texto apagado no hay nada en el centro", () => {
    expect(piezaDelCentro({ ...sinNada, display: "mensaje", mensaje: "Hola" }, todoApagado)).toBeNull();
  });
  it("un mensaje, un versículo y el resumen de la prédica", () => {
    const v = { ...todoApagado, texto: true };
    expect(piezaDelCentro({ ...sinNada, display: "mensaje", mensaje: "Hola" }, v)).toEqual({ tipo: "mensaje", contenido: "Hola", ajustar: true });
    expect(piezaDelCentro({ ...sinNada, display: "versiculo", versiculo: "Amó Dios", cita: "Juan 3:16" }, v)).toEqual({
      tipo: "versiculo",
      contenido: { cita: "Juan 3:16", texto: "Amó Dios", titulo: "", version: "RVR1960" },
    });
    expect(piezaDelCentro({ ...sinNada, display: "mensajePredica", mensajePredica: "I. Fe", alineacion: "izquierda" }, v)).toEqual({
      tipo: "mensaje",
      contenido: "I. Fe",
      alineacion: "izquierda",
    });
  });
  it("sin contenido del tipo en pantalla, nada", () => {
    expect(piezaDelCentro({ ...sinNada, display: "versiculo" }, { ...todoApagado, texto: true })).toBeNull();
    expect(piezaDelCentro({ ...sinNada, display: "titulo", mensaje: "x" }, { ...todoApagado, texto: true })).toBeNull();
  });
  it("una imagen que es pieza (la de una prédica) manda sobre el texto y el carrusel avanza", () => {
    const espejo = { ...sinNada, display: "mensaje", mensaje: "Hola", imagenes: ["a.jpg", "b.jpg"], imagenEsPieza: true };
    const v = { ...todoApagado, texto: true, imagen: true };
    expect(piezaDelCentro(espejo, v, 0).contenido.url).toBe("a.jpg");
    expect(piezaDelCentro(espejo, v, 3).contenido.url).toBe("b.jpg");
  });
  it("el fondo de una pantalla de prédica va con su texto y se va con él", () => {
    const fondo = { url: "https://x.test/f.jpg", oscuro: 50 };
    const v = { ...todoApagado, texto: true };
    const predica = { ...sinNada, display: "mensajePredica", mensajePredica: "Punto", fondoMensajePredica: fondo };
    const versiculo = { ...sinNada, display: "versiculo", versiculo: "Porque…", fondoVersiculo: fondo };
    expect(fondoDePieza(predica, v)).toEqual(fondo);
    expect(fondoDePieza(versiculo, v)).toEqual(fondo);
    // Sin texto, con la espera, con el video de YouTube o con una imagen que es pieza, no se ve.
    expect(fondoDePieza(predica, { ...v, texto: false })).toBeNull();
    expect(fondoDePieza(predica, { ...v, espera: true })).toBeNull();
    expect(fondoDePieza({ ...predica, video: { videoId: "a" } }, { ...v, video: true })).toBeNull();
    expect(fondoDePieza({ ...predica, imagenes: ["a.jpg"], imagenEsPieza: true }, { ...v, imagen: true })).toBeNull();
    // Un mensaje normal no lleva fondo de prédica.
    expect(fondoDePieza({ ...sinNada, display: "mensaje", mensaje: "Hola", fondoMensajePredica: fondo }, v)).toBeNull();
  });
  it("una imagen de fondo va detrás: el centro es el texto", () => {
    const espejo = { ...sinNada, display: "mensaje", mensaje: "Hola", imagenes: ["a.jpg", "b.jpg"] };
    const v = { ...todoApagado, texto: true, imagen: true };
    expect(piezaDelCentro(espejo, v, 0)).toMatchObject({ tipo: "mensaje", contenido: "Hola" });
    expect(imagenDeFondo(espejo, v, 0)).toBe("a.jpg");
    expect(imagenDeFondo(espejo, v, 3)).toBe("b.jpg");
  });
  it("una imagen de fondo sin texto se ve sola", () => {
    const espejo = { ...sinNada, display: "mensaje", mensaje: "Hola", imagenes: ["a.jpg"] };
    const v = { ...todoApagado, texto: false, imagen: true };
    expect(piezaDelCentro(espejo, v, 0)).toMatchObject({ tipo: "imagen", contenido: { url: "a.jpg" } });
  });
  it("una imagen que es pieza no es capa de fondo, ni con la espera ni con el video de YouTube", () => {
    const base = { ...sinNada, imagenes: ["a.jpg"] };
    const v = { ...todoApagado, imagen: true };
    expect(imagenDeFondo({ ...base, imagenEsPieza: true }, v)).toBeNull();
    expect(imagenDeFondo(base, { ...v, espera: true })).toBeNull();
    expect(imagenDeFondo({ ...base, video: { videoId: "abc" } }, { ...v, video: true })).toBeNull();
    expect(imagenDeFondo(base, { ...v, imagen: false })).toBeNull();
  });
  it("el video manda sobre la imagen y se ve como su miniatura", () => {
    const espejo = { ...sinNada, imagenes: ["a.jpg"], video: { videoId: "abc123", titulo: "Mi video" } };
    const pieza = piezaDelCentro(espejo, { ...todoApagado, imagen: true, video: true });
    expect(pieza.contenido.url).toBe(miniaturaDeVideo("abc123"));
    expect(pieza.contenido.nombre).toBe("Mi video");
  });
  it("la espera manda sobre todo", () => {
    const espejo = { ...sinNada, display: "mensaje", mensaje: "Hola", video: { videoId: "x" } };
    expect(piezaDelCentro(espejo, { ...todoApagado, texto: true, video: true, espera: true }).contenido).toBe("Pantalla de espera");
  });
});

describe("seVeAlgo", () => {
  it("el título y el ticker cuentan solo si están encendidos y con texto", () => {
    expect(seVeAlgo(null, sinNada, todoApagado)).toBe(false);
    expect(seVeAlgo(null, { ...sinNada, titulo: "T" }, { ...todoApagado, titulo: true })).toBe(true);
    expect(seVeAlgo(null, { ...sinNada, titulo: "T" }, todoApagado)).toBe(false);
    expect(seVeAlgo(null, { ...sinNada, ticker: "K" }, { ...todoApagado, ticker: true })).toBe(true);
    expect(seVeAlgo(null, { ...sinNada, ticker: "" }, { ...todoApagado, ticker: true })).toBe(false);
  });
  it("en la espera el título no sale", () => {
    expect(seVeAlgo(null, { ...sinNada, titulo: "T" }, { ...todoApagado, titulo: true, espera: true })).toBe(false);
  });
});

describe("imagenesDeNodo", () => {
  it("una imagen suelta, un carrusel o nada", () => {
    expect(imagenesDeNodo({ type: "single", image: "a.jpg" })).toEqual(["a.jpg"]);
    expect(imagenesDeNodo({ type: "carousel", images: ["a", "b"] })).toEqual(["a", "b"]);
    expect(imagenesDeNodo(null)).toEqual([]);
    expect(imagenesDeNodo({ type: "single" })).toEqual([]);
  });
});

describe("aContenedor", () => {
  it("cambia vw por cqw sin tocar lo demás", () => {
    const t = aContenedor(TAMANOS_PANTALLA.proyector);
    expect(t.text).toBe("clamp(2.5rem,4cqw,4rem)");
    expect(t.verseTitle).toBe("clamp(1.8rem,3cqw,2.3rem)");
    expect(aContenedor(TAMANOS_PANTALLA.movil).verseTitle).toBe("1rem");
  });
});

describe("medidasDeTemplo", () => {
  it("sin ventana, o sin el dato, supone un proyector de 1920×1080", () => {
    expect(medidasDeTemplo(null)).toEqual(MEDIDAS_POR_DEFECTO);
    expect(medidasDeTemplo({ a: { modo: "encendida" } })).toEqual(MEDIDAS_POR_DEFECTO);
    expect(medidasDeTemplo({ a: { modo: "encendida", ancho: 0, alto: 0 } })).toEqual(MEDIDAS_POR_DEFECTO);
  });
  it("usa las medidas y el tipo de la mejor ventana", () => {
    const ventanas = {
      a: { modo: "ventana", dispositivo: "computador", ancho: 800, alto: 600 },
      b: { modo: "encendida", dispositivo: "computador", ancho: 3840, alto: 2160 },
    };
    expect(medidasDeTemplo(ventanas)).toEqual({ ancho: 3840, alto: 2160, tipo: "proyector" });
  });
  it("un portátil pequeño es «desktop» y un celular «movil»", () => {
    expect(medidasDeTemplo({ a: { modo: "encendida", dispositivo: "computador", ancho: 1280, alto: 720 } }).tipo).toBe("desktop");
    expect(medidasDeTemplo({ a: { modo: "encendida", dispositivo: "celular", ancho: 390, alto: 844 } }).tipo).toBe("movil");
  });
});

describe("evaluarCabida", () => {
  it("se sale: no cabe", () => {
    expect(evaluarCabida({ limite: 900, fondo: 1100, bloque: 1000, hueco: 1000 })).toBe("no-cabe");
  });
  it("un píxel de más por redondeo no cuenta", () => {
    expect(evaluarCabida({ limite: 900, fondo: 901, bloque: 100, hueco: 800 })).toBe("bien");
  });
  it("ocupa el 90 % o más de su espacio: va justo", () => {
    expect(evaluarCabida({ limite: 900, fondo: 900, bloque: 720, hueco: 800 })).toBe("justo");
    expect(evaluarCabida({ limite: 900, fondo: 900, bloque: 719, hueco: 800 })).toBe("bien");
  });
  it("sin medidas (aún no se dibuja) todo está bien", () => {
    expect(evaluarCabida({ limite: 0, fondo: 0, bloque: 0, hueco: 0 })).toBe("bien");
  });
});
