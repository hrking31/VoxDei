import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { Simbolo, LogoHorizontal, LogoVertical } from "./Logo.jsx";
// Vite incrusta los SVG pequeños como data:, así que se compara con el import.
import simboloSvg from "../../assets/voxdei-simbolo.svg";
import horizontalSvg from "../../assets/voxdei-logo-horizontal-fondo-oscuro.svg";
import verticalSvg from "../../assets/voxdei-logo-vertical-fondo-oscuro.svg";

const fuente = () => screen.getByRole("img").getAttribute("src");

afterEach(cleanup);

describe("logos de VOXDEI", () => {
  it("son los de siempre", () => {
    render(<Simbolo />);
    expect(fuente()).toBe(simboloSvg);
    cleanup();
    render(<LogoHorizontal />);
    expect(fuente()).toBe(horizontalSvg);
    cleanup();
    render(<LogoVertical />);
    expect(fuente()).toBe(verticalSvg);
  });

  it("conserva el alt por defecto y el que se le pase", () => {
    render(<Simbolo />);
    expect(screen.getByAltText("VOXDEI")).toBeTruthy();
    cleanup();
    render(<Simbolo alt="" />);
    expect(document.querySelector("img").getAttribute("alt")).toBe("");
  });
});
