import { readFileSync } from "node:fs";
import { resolve } from "node:path";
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

describe("zona siempre oscura (vistas previas del templo)", () => {
  const leer = (ruta) => readFileSync(resolve(process.cwd(), "src", ruta), "utf8");
  const css = leer("index.css");
  const variables = (texto) => Object.fromEntries([...texto.matchAll(/^\s*(--(?:color|shadow)-[a-z0-9-]+):\s*([^;]+);/gm)].map((m) => [m[1], m[2].trim()]));
  const bloque = (inicio) => css.slice(css.indexOf(inicio), css.indexOf("\n}\n", css.indexOf(inicio)));

  it("repite el valor oscuro de cada color que cambia el tema claro", () => {
    const oscuros = variables(css.slice(0, css.indexOf(":root {\n  --color-app-acento")));
    const claro = variables(bloque(':root[data-tema="claro"] {'));
    const fija = variables(bloque("[data-pantalla-oscura] {"));
    for (const nombre of Object.keys(claro)) {
      if (nombre === "--color-app-acento") continue;
      expect(fija[nombre], nombre).toBe(oscuros[nombre]);
    }
  });

  it("las escenas y las pantallas de prueba la llevan", () => {
    for (const ruta of ["Components/PantallaGuia/EscenaGuia.jsx", "Components/Predica/PantallaPrevia.jsx", "Components/ControlMessage/PantallaMensaje.jsx"]) {
      expect(leer(ruta), ruta).toContain("data-pantalla-oscura");
    }
  });
});
