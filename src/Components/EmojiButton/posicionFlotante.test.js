import { describe, expect, it } from "vitest";
import { posicionFlotante } from "./posicionFlotante.js";

const PANEL = { ancho: 350, alto: 430 };
const VENTANA = { ancho: 1200, alto: 800 };
const boton = (left, top) => ({ left, top, right: left + 40, bottom: top + 40 });

describe("posicionFlotante", () => {
  it("abre debajo, centrada con el botón", () => {
    expect(posicionFlotante(boton(580, 100), PANEL, VENTANA)).toEqual({ left: 425, top: 148 });
  });

  it("sin sitio debajo, abre encima", () => {
    expect(posicionFlotante(boton(580, 700), PANEL, VENTANA)).toEqual({ left: 425, top: 262 });
  });

  it("no se sale por los lados", () => {
    expect(posicionFlotante(boton(1150, 100), PANEL, VENTANA).left).toBe(842);
    expect(posicionFlotante(boton(5, 100), PANEL, VENTANA).left).toBe(8);
  });

  it("sin sitio ni arriba ni debajo, abre a un lado sin tapar el botón", () => {
    expect(posicionFlotante(boton(900, 380), PANEL, VENTANA)).toEqual({ left: 542, top: 185 });
    expect(posicionFlotante(boton(100, 380), PANEL, VENTANA).left).toBe(148);
  });

  it("en una pantalla pequeña queda dentro de ella", () => {
    expect(posicionFlotante(boton(150, 200), PANEL, { ancho: 320, alto: 400 })).toEqual({ left: 8, top: 8 });
  });
});
