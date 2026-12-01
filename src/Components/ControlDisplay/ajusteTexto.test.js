import { describe, expect, it } from "vitest";
import { FACTOR_MINIMO, dividirTexto, estadoDeTexto, mayorFactor } from "./ajusteTexto.js";

// «Cabe» de mentira: hasta tantas letras.
const hasta = (n) => (texto) => texto.length <= n;

describe("mayorFactor", () => {
  it("si cabe tal cual, no toca la letra", () => {
    expect(mayorFactor(() => true)).toBe(1);
  });
  it("busca el mayor tamaño que cabe", () => {
    const factor = mayorFactor((f) => f <= 0.6);
    expect(factor).toBeGreaterThan(0.58);
    expect(factor).toBeLessThanOrEqual(0.6);
  });
  it("si no cabe de ninguna forma, se queda en el mínimo", () => {
    expect(mayorFactor(() => false)).toBe(FACTOR_MINIMO);
  });
});

describe("estadoDeTexto", () => {
  it("bien, achicado o muy largo", () => {
    expect(estadoDeTexto(1).clave).toBe("bien");
    expect(estadoDeTexto(0.9).clave).toBe("bien");
    expect(estadoDeTexto(0.75).clave).toBe("achicado");
    expect(estadoDeTexto(0.4).clave).toBe("largo");
  });
});

describe("dividirTexto", () => {
  it("sin texto no hay partes y lo que cabe va entero", () => {
    expect(dividirTexto("  ", hasta(10))).toEqual([]);
    expect(dividirTexto(" Hola ", hasta(10))).toEqual(["Hola"]);
  });

  it("corta por frases", () => {
    expect(dividirTexto("Dios es bueno. Él cuida de ti. Ven a casa.", hasta(20))).toEqual(["Dios es bueno.", "Él cuida de ti.", "Ven a casa."]);
  });

  it("respeta los renglones como sitio de corte", () => {
    expect(dividirTexto("Primer renglón\nSegundo renglón", hasta(20))).toEqual(["Primer renglón", "Segundo renglón"]);
  });

  it("una frase demasiado larga se corta en sus pausas", () => {
    expect(dividirTexto("Oremos por las familias, por los enfermos, por la ciudad", hasta(30))).toEqual([
      "Oremos por las familias,",
      "por los enfermos,",
      "por la ciudad",
    ]);
  });

  it("sin signos corta entre palabras, nunca dentro, y reparte parejo", () => {
    const texto = "uno dos tres cuatro cinco seis siete ocho nueve diez once doce";
    const partes = dividirTexto(texto, hasta(40));
    expect(partes).toHaveLength(2);
    expect(partes.join(" ")).toBe(texto);
    expect(Math.abs(partes[0].length - partes[1].length)).toBeLessThan(12);
  });

  it("una palabra que no cabe sola queda en su propia parte", () => {
    expect(dividirTexto("a supercalifragilístico b", hasta(5))).toEqual(["a", "supercalifragilístico", "b"]);
  });
});
