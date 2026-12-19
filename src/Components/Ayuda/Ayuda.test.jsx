import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen, within } from "@testing-library/react";
import Ayuda from "./Ayuda.jsx";
import { montar } from "../Navegacion/pruebas.utils.jsx";

describe("Ayuda", () => {
  afterEach(() => vi.restoreAllMocks());

  it("explica los tres pasos para preparar la pantalla, en orden", () => {
    montar(<Ayuda />);
    const seccion = screen.getByRole("heading", { name: /Así se prepara/ }).closest("section");
    const pasos = within(seccion).getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
    expect(pasos).toEqual([
      "Conecta el dispositivo al proyector",
      "Abre la pantalla del templo",
      "Administra desde este dispositivo o desde otro",
    ]);
  });

  it("trae qué revisar antes de empezar y qué hacer si algo falla", () => {
    montar(<Ayuda />);
    expect(screen.getByRole("heading", { name: "Antes de empezar" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Si algo no funciona" })).toBeTruthy();
  });

  it("no ofrece abrir la pantalla del templo: se abre con «Proyectar» en la entrada", () => {
    montar(<Ayuda />);
    expect(screen.queryByRole("button", { name: /Abrir pantalla/ })).toBeNull();
    expect(screen.getAllByText("Proyectar").length).toBeGreaterThan(0);
  });

  it("explica quién puede proyectar y qué pasa con el operador mientras hay una prédica", () => {
    montar(<Ayuda />);
    const seccion = screen.getByRole("heading", { name: "¿Quién puede proyectar?" }).closest("section");
    expect(seccion.textContent).toContain("solo puede usar Ticker");
    expect(seccion.textContent).toContain("Terminar y marcar como predicada");
  });

  it("los consejos llevan a su sección", () => {
    montar(<Ayuda />, { ruta: "/ViewAyuda" });
    fireEvent.click(screen.getByRole("button", { name: "Ir al Orden del culto" }));
    expect(screen.getByTestId("ruta").textContent).toBe("/ViewCulto");
  });
});
