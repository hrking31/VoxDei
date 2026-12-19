import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, screen } from "@testing-library/react";
import { set, update } from "firebase/database";

vi.mock("../Firebase/Firebase", () => ({ database: {}, db: {} }));
const oyentes = vi.hoisted(() => ({}));
vi.mock("firebase/database", () => ({
  ref: vi.fn((_db, ruta) => ruta),
  set: vi.fn(),
  update: vi.fn(),
  onValue: vi.fn((ruta, alRecibir) => {
    oyentes[ruta] = alRecibir;
    return () => {};
  }),
}));
vi.mock("firebase/firestore", () => ({}));

import BotonesTemplo from "../PantallaGuia/BotonesTemplo.jsx";
import { apagarImagen, encenderImagen, proyectarPieza } from "../Predica/accionesPredica.js";
import { montar } from "../Navegacion/pruebas.utils.jsx";

const VIDEO = { tipo: "fondo", url: "https://x.test/v.mp4", miniatura: "https://x.test/v.jpg", oscuro: 40 };
const abrir = ({ role = "Pastor", app = {} } = {}) =>
  montar(<BotonesTemplo />, {
    auth: { userData: { name: "Ana", role, groupId: "g1" } },
    app: {
      visibleTexto: true,
      visibleImagen: false,
      setVisibleTitulo: vi.fn(),
      setVisibleTexto: vi.fn(),
      setVisibleImagen: vi.fn(),
      setVisibleTicker: vi.fn(),
      visibleVideo: false,
      setVisibleVideo: vi.fn(),
      ...app,
    },
  });
const alAire = (fondo) => act(() => oyentes["displayVideo/g1"]({ val: () => fondo }));
const visible = (valor) => ["displayVisibleVideo/g1", expect.objectContaining({ visibleVideo: valor })];
const boton = () => document.querySelector('[data-visible="video"]');

beforeEach(() => vi.clearAllMocks());

describe("el botón Video", () => {
  it("va en la segunda fila, después de Imagen", () => {
    abrir();
    const nombres = [...screen.getByRole("group", { name: "Qué se ve en el templo" }).querySelectorAll("button")].map((b) => b.textContent);
    expect(nombres).toEqual(["Título", "Texto", "Imagen", "Video", "Ticker", "Ocultar"]);
  });

  it("sin un video elegido avisa y no escribe nada", () => {
    const { app } = abrir();
    fireEvent.click(boton());
    expect(app.showNotif).toHaveBeenCalledWith("info", "Toca un video del servicio para proyectarlo");
    expect(set).not.toHaveBeenCalled();
    expect(update).not.toHaveBeenCalled();
  });

  it("encendido va marcado, y al tocarlo esconde el video sin olvidar cuál era", () => {
    const { app } = abrir({ app: { visibleVideo: true } });
    alAire(VIDEO);
    expect(boton().getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(boton());
    expect(app.setVisibleVideo).toHaveBeenCalledWith(false);
    expect(set.mock.calls).toEqual([visible(false)]);
    expect(update).not.toHaveBeenCalled();
  });

  it("también se enciende con uno de YouTube", () => {
    abrir({ app: { visibleVideo: true } });
    alAire({ tipo: "youtube", videoId: "abc123xyz00" });
    expect(boton().getAttribute("aria-pressed")).toBe("true");
  });

  it("escondido, al tocarlo vuelve a verse y apaga la imagen: Imagen y Video se excluyen", () => {
    const { app } = abrir({ app: { visibleImagen: true } });
    alAire(VIDEO);
    expect(boton().getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(boton());
    expect(app.setVisibleImagen).toHaveBeenCalledWith(false);
    expect(set.mock.calls[0]).toEqual(["displayVisibleImagen/g1", expect.objectContaining({ visibleImagen: false })]);
    expect(set.mock.calls[1]).toEqual(visible(true));
  });

  it("Ocultar lo apaga y Mostrar lo devuelve", () => {
    const antesDeOcultar = { current: null };
    const primera = abrir({ app: { antesDeOcultar, visibleTexto: false, visibleVideo: true } });
    alAire(VIDEO);
    fireEvent.click(screen.getByRole("button", { name: "Ocultar" }));
    expect(set.mock.calls).toContainEqual(visible(false));
    expect(antesDeOcultar.current.video).toBe(true);
    primera.unmount();

    set.mockClear();
    abrir({ app: { antesDeOcultar, visibleTexto: false } });
    alAire(VIDEO);
    fireEvent.click(screen.getByRole("button", { name: "Mostrar" }));
    expect(set.mock.calls.at(-1)).toEqual(visible(true));
  });

  it("el operador con una prédica en pantalla no escribe nada", () => {
    abrir({ role: "Operador", app: { predicaAlAire: true } });
    alAire(VIDEO);
    fireEvent.click(boton());
    expect(set).not.toHaveBeenCalled();
    expect(update).not.toHaveBeenCalled();
  });
});

describe("Imagen y Video se excluyen", () => {
  it("encender la imagen esconde el video", () => {
    encenderImagen("g1");
    expect(set.mock.calls[0]).toEqual(["displayVisibleImagen/g1", expect.objectContaining({ visibleImagen: true })]);
    expect(set.mock.calls[1]).toEqual(visible(false));
  });

  it("proyectar una imagen también lo esconde", async () => {
    await proyectarPieza("g1", { tipo: "imagen", contenido: { url: "https://x.test/i.jpg" } });
    expect(set.mock.calls).toContainEqual(visible(false));
  });

  it("apagar la imagen no toca el video", () => {
    apagarImagen("g1");
    expect(set.mock.calls.map(([ruta]) => ruta)).toEqual(["displayVisibleImagen/g1"]);
  });
});

describe("la imagen: pieza o capa de fondo", () => {
  it("la de una prédica es una pieza: tapa el texto", async () => {
    await proyectarPieza("g1", { tipo: "imagen", contenido: { url: "https://x.test/i.jpg" } });
    expect(set.mock.calls[0][0]).toBe("displayImage/g1");
    expect(set.mock.calls[0][1]).toMatchObject({ modo: "pieza" });
  });

  it("la de Imágenes de hoy es una capa de fondo: el texto va encima", async () => {
    await proyectarPieza("g1", { tipo: "imagen", contenido: { url: "https://x.test/i.jpg" } }, { comoFondo: true });
    expect(set.mock.calls[0][1]).toMatchObject({ modo: "fondo" });
  });
});
