import { describe, expect, it } from "vitest";
import { RECORTE_MAXIMO, ajusteDe } from "./ajusteImagen.js";

// Una pantalla de proyector 16:9.
const PANTALLA = [1920, 1080];

describe("ajusteDe: ¿llena la pantalla o se deja entera?", () => {
  it("una foto horizontal parecida a la pantalla la llena", () => {
    expect(ajusteDe(1920, 1080, ...PANTALLA)).toBe("llena"); // 16:9, justa
    expect(ajusteDe(1280, 853, ...PANTALLA)).toBe("llena"); // 3:2, las de Pixabay
    expect(ajusteDe(1280, 960, ...PANTALLA)).toBe("llena"); // 4:3, pierde 25 %
  });

  it("una vertical de celular o una cuadrada se dejan enteras", () => {
    expect(ajusteDe(1080, 1920, ...PANTALLA)).toBe("entera");
    expect(ajusteDe(1000, 1000, ...PANTALLA)).toBe("entera");
    expect(ajusteDe(1000, 1500, ...PANTALLA)).toBe("entera");
  });

  it("una panorámica muy larga también (recortaría los lados)", () => {
    expect(ajusteDe(3000, 800, ...PANTALLA)).toBe("entera");
  });

  it("depende también de la pantalla: en una vertical, la foto vertical la llena", () => {
    expect(ajusteDe(1080, 1920, 1080, 1920)).toBe("llena");
    expect(ajusteDe(1920, 1080, 1080, 1920)).toBe("entera");
  });

  it("sin saber alguna medida, se deja entera", () => {
    expect(ajusteDe(0, 0, ...PANTALLA)).toBe("entera");
    expect(ajusteDe(1920, 1080, 0, 0)).toBe("entera");
    expect(ajusteDe(undefined, 1080, ...PANTALLA)).toBe("entera");
  });

  it("el límite es de 30 % de recorte", () => {
    expect(RECORTE_MAXIMO).toBe(0.3);
    // 16:9 (1,778) frente a una imagen 1,25:1 pierde 29,7 %: la llena; con 1,2:1 pierde 32,5 %: se deja entera.
    expect(ajusteDe(1250, 1000, ...PANTALLA)).toBe("llena");
    expect(ajusteDe(1200, 1000, ...PANTALLA)).toBe("entera");
  });
});
