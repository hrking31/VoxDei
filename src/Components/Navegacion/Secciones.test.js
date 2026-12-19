import { describe, expect, it } from "vitest";
import { AYUDA, GRUPOS, SECCIONES, estaActiva, limitadoPorPredica, rutaDelOperadorLimitado, seccionDeRuta, seccionesPara } from "./Secciones.js";

const seccion = (nombre) => SECCIONES.find((s) => s.nombre === nombre);

describe("seccionesPara", () => {
  it("al pastor y a la pastora les muestra todas, con Prédica", () => {
    for (const role of ["Pastor", "Pastora"]) {
      const nombres = seccionesPara({ role }).map((s) => s.nombre);
      expect(nombres).toContain("Prédica");
      expect(nombres).toHaveLength(SECCIONES.length);
    }
  });

  it("al operador le oculta Prédica y nada más", () => {
    const nombres = seccionesPara({ role: "Operador" }).map((s) => s.nombre);
    expect(nombres).not.toContain("Prédica");
    expect(nombres).toHaveLength(SECCIONES.length - 1);
  });

  it("sin ficha no concede Prédica", () => {
    expect(seccionesPara(undefined).map((s) => s.nombre)).not.toContain("Prédica");
  });

  it("limitado a Ticker (el operador con una prédica en pantalla) solo deja Ticker", () => {
    expect(seccionesPara({ role: "Operador" }, true).map((s) => s.nombre)).toEqual(["Ticker"]);
  });
});

describe("limitadoPorPredica", () => {
  it("solo limita al operador, y solo mientras hay una prédica en pantalla", () => {
    expect(limitadoPorPredica({ role: "Operador" }, true)).toBe(true);
    expect(limitadoPorPredica({ role: "Operador" }, false)).toBe(false);
    expect(limitadoPorPredica({ role: "Pastor" }, true)).toBe(false);
    expect(limitadoPorPredica({ role: "Pastora" }, true)).toBe(false);
    expect(limitadoPorPredica(null, true)).toBe(false);
  });
});

describe("rutaDelOperadorLimitado", () => {
  it("solo Ticker y la Ayuda, sin distinguir mayúsculas", () => {
    expect(rutaDelOperadorLimitado("/ViewTicker")).toBe(true);
    expect(rutaDelOperadorLimitado("/viewticker")).toBe(true);
    expect(rutaDelOperadorLimitado("/ViewAyuda")).toBe(true);
    for (const ruta of ["/ViewVersiculo", "/ViewMessage", "/ViewImagenes", "/ViewCanciones", "/ViewUsers", "/ViewCulto"]) {
      expect(rutaDelOperadorLimitado(ruta), ruta).toBe(false);
    }
  });
});

describe("estaActiva", () => {
  it("enciende la sección de la ruta exacta", () => {
    expect(estaActiva(seccion("Biblia"), "/ViewVersiculo")).toBe(true);
    expect(estaActiva(seccion("Biblia"), "/ViewCanciones")).toBe(false);
  });

  it("no distingue mayúsculas, igual que el enrutador", () => {
    expect(estaActiva(seccion("Ticker"), "/viewTicker")).toBe(true);
  });

  it("dentro de una canción sigue encendida Canciones", () => {
    expect(estaActiva(seccion("Canciones"), "/ViewCancion/abc123")).toBe(true);
    expect(estaActiva(seccion("Canciones"), "/ViewCancionEditar")).toBe(true);
    expect(estaActiva(seccion("Canciones"), "/ViewCancionEditar/abc123")).toBe(true);
  });

});

describe("seccionDeRuta", () => {
  it("reconoce secciones y Ayuda", () => {
    expect(seccionDeRuta("/ViewCancion/abc")).toBe(seccion("Canciones"));
    expect(seccionDeRuta("/ViewAyuda")).toBe(AYUDA);
  });

  it("fuera del panel no devuelve nada", () => {
    expect(seccionDeRuta("/VOXDEI")).toBeUndefined();
  });

  it("Ayuda no es una sección de trabajo: no sale en la cuadrícula ni en los grupos", () => {
    expect(SECCIONES).not.toContain(AYUDA);
  });
});

describe("la lista", () => {
  it("cada sección pertenece a un grupo que existe", () => {
    const ids = GRUPOS.map((g) => g.id);
    for (const s of SECCIONES) expect(ids).toContain(s.grupo);
  });

  it("no repite rutas", () => {
    const rutas = SECCIONES.map((s) => s.ruta.toLowerCase());
    expect(new Set(rutas).size).toBe(rutas.length);
  });
});
