import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { Simbolo, SimboloAnimado, LogoHorizontal } from "./Logo.jsx";
import { TemaContext } from "../Tema/TemaContext.js";
// Vite incrusta los SVG pequeños como data:, así que se compara con el import.
import simboloSvg from "../../assets/voxdei-simbolo.svg";
import animadoSvg from "../../assets/voxdei-simbolo-animado.svg";
import horizontalOscuro from "../../assets/voxdei-logo-animado-fondo-oscuro.svg";
import horizontalClaro from "../../assets/voxdei-logo-animado-fondo-claro.svg";

const fuente = () => screen.getByRole("img").getAttribute("src");
const conTema = (tema, ui) => <TemaContext.Provider value={{ tema }}>{ui}</TemaContext.Provider>;

afterEach(cleanup);

describe("logos de VOXDEI", () => {
  it("el símbolo quieto se queda para la marca de agua y las pantallas de error", () => {
    render(<Simbolo />);
    expect(fuente()).toBe(simboloSvg);
  });

  it("el símbolo animado y el logo horizontal son los del README", () => {
    render(<SimboloAnimado />);
    expect(fuente()).toBe(animadoSvg);
  });

  it("el logo horizontal cambia de versión con el tema, y sin proveedor es el oscuro", () => {
    render(<LogoHorizontal />);
    expect(fuente()).toBe(horizontalOscuro);
    cleanup();
    render(conTema("claro", <LogoHorizontal />));
    expect(fuente()).toBe(horizontalClaro);
    cleanup();
    render(conTema("oscuro", <LogoHorizontal />));
    expect(fuente()).toBe(horizontalOscuro);
  });

  it("conserva el alt por defecto y el que se le pase", () => {
    render(<Simbolo />);
    expect(screen.getByAltText("VOXDEI")).toBeTruthy();
    cleanup();
    render(<Simbolo alt="" />);
    expect(document.querySelector("img").getAttribute("alt")).toBe("");
  });
});
