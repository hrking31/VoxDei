import { describe, expect, it } from "vitest";
import { sentidoDeTecla } from "./teclasAvance.js";

describe("sentidoDeTecla", () => {
  it("avanza con las flechas, el espacio y el control de presentaciones", () => {
    for (const key of ["ArrowRight", "ArrowDown", "PageDown", " "]) expect(sentidoDeTecla({ key })).toBe(1);
    for (const key of ["ArrowLeft", "ArrowUp", "PageUp"]) expect(sentidoDeTecla({ key })).toBe(-1);
  });

  it("ignora otras teclas y los atajos del navegador", () => {
    expect(sentidoDeTecla({ key: "a" })).toBe(0);
    for (const modificador of ["altKey", "ctrlKey", "metaKey"]) expect(sentidoDeTecla({ key: "ArrowLeft", [modificador]: true })).toBe(0);
  });
});
