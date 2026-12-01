import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";
import TextoAjustado from "./TextoAjustado.jsx";

// jsdom no mide: el hueco mide 300 px y el bloque, 10 veces su letra.
beforeEach(() => {
  vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(300);
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockImplementation(function () {
    return parseFloat(this.style.fontSize) * 10;
  });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const bloque = (props) =>
  render(
    <div>
      <TextoAjustado {...props}>Hola</TextoAjustado>
    </div>
  ).container.firstElementChild.firstElementChild;

describe("TextoAjustado", () => {
  it("achica la letra hasta que quepa", () => {
    const letra = parseFloat(bloque({ activo: true, style: { fontSize: "60px" } }).style.fontSize);
    expect(letra).toBeLessThanOrEqual(30);
    expect(letra).toBeGreaterThan(29);
  });
  it("si ya cabe, deja la elegida", () => {
    expect(bloque({ activo: true, style: { fontSize: "20px" } }).style.fontSize).toBe("20px");
  });
  it("apagado no toca nada", () => {
    expect(bloque({ activo: false, style: { fontSize: "60px" } }).style.fontSize).toBe("60px");
  });
});
