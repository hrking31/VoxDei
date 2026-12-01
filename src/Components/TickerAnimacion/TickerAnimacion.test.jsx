import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";
import TickerAnimacion from "./TickerAnimacion.jsx";
import { EM_POR_SEGUNDO, estadoDeVuelta, ritmoValido, segundosPorVuelta, velocidadTicker } from "./ritmoTicker.js";
import { ESTILOS_POR_DEFECTO } from "../Estilos/EstilosProyeccion.js";

describe("velocidadTicker", () => {
  it("sigue el tamaño de la letra", () => {
    expect(velocidadTicker({ letra: 36, ancho: 1920, ritmo: "auto" })).toBeCloseTo(36 * EM_POR_SEGUNDO);
    expect(velocidadTicker({ letra: 72, ancho: 1920, ritmo: "auto" })).toBeCloseTo(72 * EM_POR_SEGUNDO * 1);
  });
  it("en una pantalla angosta va más despacio, para que dé tiempo de leer", () => {
    expect(velocidadTicker({ letra: 40, ancho: 480, ritmo: "auto" })).toBe(80);
  });
  it("más lento y más rápido", () => {
    const auto = velocidadTicker({ letra: 30, ancho: 1920, ritmo: "auto" });
    expect(velocidadTicker({ letra: 30, ancho: 1920, ritmo: "lento" })).toBeCloseTo(auto * 0.75);
    expect(velocidadTicker({ letra: 30, ancho: 1920, ritmo: "rapido" })).toBeCloseTo(auto * 1.3);
  });
  it("el número guardado antes cuenta como automática", () => {
    expect(ritmoValido(1.4)).toBe("auto");
    expect(ritmoValido(undefined)).toBe("auto");
    expect(ritmoValido("lento")).toBe("lento");
  });
  it("vuelta corta, algo larga o muy larga", () => {
    expect(estadoDeVuelta(18).clave).toBe("bien");
    expect(estadoDeVuelta(30).clave).toBe("achicado");
    expect(estadoDeVuelta(45).clave).toBe("largo");
  });
  it("una vuelta es la pantalla más el texto", () => {
    expect(segundosPorVuelta({ ancho: 1920, anchoTexto: 880, velocidad: 140 })).toBe(20);
    expect(segundosPorVuelta({ ancho: 1920, anchoTexto: 880, velocidad: 0 })).toBe(0);
  });
});

describe("TickerAnimacion", () => {
  let cuadros;
  let cancelados;
  beforeEach(() => {
    cuadros = [];
    cancelados = [];
    vi.stubGlobal("requestAnimationFrame", (paso) => cuadros.push(paso));
    vi.stubGlobal("cancelAnimationFrame", (id) => cancelados.push(id));
    // jsdom no mide: una franja de 1000 px.
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(1000);
    // Tampoco resuelve el `calc` de la letra: 20 px.
    vi.spyOn(window, "getComputedStyle").mockReturnValue({ fontSize: "20px" });
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  const props = { style: { tickerText: "20px", tickerHeight: "40px" }, estilos: ESTILOS_POR_DEFECTO };
  const texto = (c) => c.querySelector("[data-ticker] > div");
  const avanzar = (ms) => cuadros[cuadros.length - 1](ms);

  it("avanza según el tiempo pasado, no según los cuadros", () => {
    const { container } = render(<TickerAnimacion message="Hola" ritmo="auto" {...props} />);
    expect(texto(container).style.transform).toBe("translateX(1000px)");
    avanzar(1000);
    avanzar(1050);
    // 20 px de letra × 3,8 = 76 px/s durante 50 ms.
    expect(parseFloat(texto(container).style.transform.slice(11))).toBeCloseTo(996.2);
  });

  it("al cambiar el texto detiene la animación anterior y vuelve a empezar", () => {
    const { container, rerender } = render(<TickerAnimacion message="Hola" ritmo="auto" {...props} />);
    avanzar(0);
    avanzar(100);
    rerender(<TickerAnimacion message="Otro" ritmo="auto" {...props} />);
    expect(cancelados).toHaveLength(1);
    expect(texto(container).style.transform).toBe("translateX(1000px)");
  });

  it("en la vista previa sigue desde donde iba", () => {
    const { container, rerender } = render(<TickerAnimacion message="Hola" ritmo="auto" reiniciarAlCambiar={false} {...props} />);
    avanzar(0);
    avanzar(100);
    const antes = texto(container).style.transform;
    rerender(<TickerAnimacion message="Hola a todos" ritmo="auto" reiniciarAlCambiar={false} {...props} />);
    expect(texto(container).style.transform).toBe(antes);
  });

  it("avisa el ancho del texto y el tamaño de su letra", () => {
    const alMedir = vi.fn();
    render(<TickerAnimacion message="Hola" ritmo="auto" alMedirTexto={alMedir} {...props} />);
    expect(alMedir).toHaveBeenCalledWith(1000, 20);
  });

  it("la vista previa corre al ritmo que se le indique", () => {
    const { container } = render(<TickerAnimacion message="Hola" ritmo="auto" emPorSegundo={5} {...props} />);
    avanzar(0);
    avanzar(100);
    // 20 px de letra × 5 = 100 px/s durante 100 ms.
    expect(texto(container).style.transform).toBe("translateX(990px)");
  });
});
