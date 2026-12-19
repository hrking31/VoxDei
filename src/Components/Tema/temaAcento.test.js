import { describe, expect, it } from "vitest";
import {
  ACENTOS,
  ACENTO_FABRICA,
  ASPECTO_FABRICA,
  aplicarAspecto,
  esAcentoValido,
  guardarAspecto,
  leerAspecto,
  rutaConTema,
} from "./temaAcento.js";

const almacenFalso = () => {
  const datos = {};
  return { getItem: (k) => datos[k] ?? null, setItem: (k, v) => (datos[k] = v), datos };
};

describe("aspecto de fábrica", () => {
  it("es oscuro con el dorado del logo", () => {
    expect(ASPECTO_FABRICA).toEqual({ tema: "oscuro", acento: "#f2be55" });
    expect(ACENTOS[0].color).toBe(ACENTO_FABRICA);
  });

  it("sin usuario o sin nada guardado, lo de fábrica", () => {
    expect(leerAspecto(null, almacenFalso())).toEqual(ASPECTO_FABRICA);
    expect(leerAspecto("u1", almacenFalso())).toEqual(ASPECTO_FABRICA);
  });
});

describe("guardar y leer por usuario", () => {
  it("cada usuario conserva lo suyo y una cuenta nueva empieza en oscuro y dorado", () => {
    const a = almacenFalso();
    guardarAspecto("u1", { tema: "claro", acento: "#60a5fa" }, a);
    expect(leerAspecto("u1", a)).toEqual({ tema: "claro", acento: "#60a5fa" });
    expect(leerAspecto("u2", a)).toEqual(ASPECTO_FABRICA);
  });

  it("lo guardado que no se entiende vuelve a lo de fábrica, por partes", () => {
    const a = almacenFalso();
    a.setItem("voxdei-aspecto-u1", JSON.stringify({ tema: "verde", acento: "rojo" }));
    expect(leerAspecto("u1", a)).toEqual(ASPECTO_FABRICA);
    a.setItem("voxdei-aspecto-u1", JSON.stringify({ tema: "claro", acento: "no" }));
    expect(leerAspecto("u1", a)).toEqual({ tema: "claro", acento: ACENTO_FABRICA });
    a.setItem("voxdei-aspecto-u1", "{roto");
    expect(leerAspecto("u1", a)).toEqual(ASPECTO_FABRICA);
  });

  it("sin almacenamiento no falla", () => {
    const roto = { getItem: () => { throw new Error("no"); }, setItem: () => { throw new Error("no"); } };
    expect(leerAspecto("u1", roto)).toEqual(ASPECTO_FABRICA);
    expect(() => guardarAspecto("u1", ASPECTO_FABRICA, roto)).not.toThrow();
  });
});

describe("esAcentoValido", () => {
  it("solo colores de seis cifras", () => {
    expect(esAcentoValido("#F2BE55")).toBe(true);
    for (const malo of ["#fff", "f2be55", "#gggggg", "", null, undefined]) expect(esAcentoValido(malo)).toBe(false);
  });
});

describe("aplicarAspecto", () => {
  it("el claro y otro acento se ponen en <html>; lo de fábrica lo deja limpio", () => {
    const raiz = document.createElement("html");
    aplicarAspecto(raiz, { tema: "claro", acento: "#60a5fa" });
    expect(raiz.dataset.tema).toBe("claro");
    expect(raiz.style.getPropertyValue("--acento-elegido")).toBe("#60a5fa");
    aplicarAspecto(raiz, ASPECTO_FABRICA);
    expect(raiz.dataset.tema).toBeUndefined();
    expect(raiz.style.getPropertyValue("--acento-elegido")).toBe("");
    aplicarAspecto(raiz, { tema: "claro", acento: "#60a5fa" });
    aplicarAspecto(raiz, null);
    expect(raiz.dataset.tema).toBeUndefined();
  });
});

describe("rutaConTema", () => {
  it("la ventana del proyector nunca cambia de tema", () => {
    expect(rutaConTema("/VOXDEI")).toBe(false);
    expect(rutaConTema("/voxdei")).toBe(false);
    expect(rutaConTema("/ViewVersiculo")).toBe(true);
    expect(rutaConTema("/ViewLogin")).toBe(true);
  });
});
