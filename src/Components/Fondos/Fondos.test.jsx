import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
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
vi.mock("firebase/firestore", () => ({
  collection: vi.fn((_db, ...ruta) => ruta.join("/")),
  doc: vi.fn((_db, ...ruta) => ruta.join("/")),
  updateDoc: vi.fn(),
  onSnapshot: vi.fn((ruta, alRecibir) => {
    oyentes[ruta] = alRecibir;
    return () => {};
  }),
}));

import { updateDoc } from "firebase/firestore";
import FondoPantalla, { CapaOscura } from "./FondoPantalla.jsx";
import SelectorFondo from "./SelectorFondo.jsx";
import VideosHoy from "./VideosHoy.jsx";
import { cambiarOscuro, marcarParaHoy, mostrarVideo, ocultarVideo, ponerVideo, quitarVideo } from "./accionesFondo.js";
import { fondoValido, limitarOscuro, videoAlAire } from "./utilesFondo.js";
import { OSCURO_INICIAL, OSCURO_MAXIMO } from "./limitesFondos.js";
import { montar } from "../Navegacion/pruebas.utils.jsx";

const VIDEO = { tipo: "video", url: "https://x.test/v.mp4", miniatura: "https://x.test/v.jpg", oscuro: 40, oculto: false };
const alAire = (fondo) => act(() => oyentes["displayFondo/g1"]({ val: () => fondo }));

beforeEach(() => vi.clearAllMocks());

describe("fondoValido", () => {
  it("lee un video con dirección segura", () => {
    expect(fondoValido(VIDEO)).toEqual(VIDEO);
  });

  it("sin nodo o con datos que no sirven: ningún video y el oscurecido de arranque", () => {
    const ninguno = { tipo: "ninguno", url: "", miniatura: "", oscuro: OSCURO_INICIAL, oculto: false };
    expect(fondoValido(null)).toEqual(ninguno);
    expect(fondoValido({ tipo: "ninguno", url: "" })).toEqual(ninguno);
    expect(fondoValido({ tipo: "video", url: "http://x.test/v.mp4" })).toEqual(ninguno);
    expect(fondoValido({ tipo: "video", url: 5 })).toEqual(ninguno);
  });

  it("el oscurecido vale aunque no haya video", () => {
    expect(fondoValido({ tipo: "ninguno", oscuro: 25 }).oscuro).toBe(25);
  });

  it("el oscurecido se queda entre 0 y el máximo", () => {
    expect(limitarOscuro(500)).toBe(OSCURO_MAXIMO);
    expect(limitarOscuro(-3)).toBe(0);
    expect(limitarOscuro("x")).toBe(0);
    expect(fondoValido({ ...VIDEO, oscuro: 999 }).oscuro).toBe(OSCURO_MAXIMO);
  });

  it("«oculto» solo cuenta con un video", () => {
    expect(fondoValido({ ...VIDEO, oculto: true }).oculto).toBe(true);
    expect(fondoValido({ tipo: "ninguno", oculto: true }).oculto).toBe(false);
  });

  it("un video escondido no se ve", () => {
    expect(videoAlAire(fondoValido(VIDEO))).toEqual(VIDEO);
    expect(videoAlAire(fondoValido({ ...VIDEO, oculto: true }))).toBeNull();
    expect(videoAlAire(fondoValido(null))).toBeNull();
  });
});

describe("FondoPantalla", () => {
  it("sin video no pinta nada", () => {
    const { container } = render(<FondoPantalla fondo={fondoValido(null)} />);
    expect(container.firstChild).toBeNull();
  });

  it("el video suena en bucle, sin sonido", () => {
    const { container } = render(<FondoPantalla fondo={VIDEO} />);
    const video = container.querySelector("video");
    expect(video.getAttribute("src")).toBe(VIDEO.url);
    expect(video.loop).toBe(true);
    expect(video.muted).toBe(true);
  });

  it("quieto, el video se dibuja como su cuadro de portada", () => {
    const { container } = render(<FondoPantalla fondo={VIDEO} quieto />);
    expect(container.querySelector("video")).toBeNull();
    expect(container.querySelector("img").getAttribute("src")).toBe(VIDEO.miniatura);
  });

  it("la capa oscura usa el porcentaje y no se pinta en 0", () => {
    const { container } = render(<CapaOscura valor={40} />);
    expect(container.querySelector("[data-oscuro]").style.opacity).toBe("0.4");
    const vacia = render(<CapaOscura valor={0} />);
    expect(vacia.container.firstChild).toBeNull();
  });
});

describe("acciones del fondo", () => {
  it("ponerVideo escribe en el nodo de la iglesia, con el oscurecido limitado", () => {
    ponerVideo("g1", { url: VIDEO.url, miniatura: VIDEO.miniatura, oscuro: 300 });
    expect(set.mock.calls[0][0]).toBe("displayFondo/g1");
    expect(set.mock.calls[0][1]).toMatchObject({ tipo: "video", url: VIDEO.url, oscuro: OSCURO_MAXIMO, oculto: false });
  });

  it("quitarVideo lo deja en «ninguno» sin perder el oscurecido", () => {
    quitarVideo("g1", 55);
    expect(set.mock.calls[0][1]).toMatchObject({ tipo: "ninguno", url: "", oscuro: 55 });
  });

  it("ocultar y mostrar solo tocan «oculto»", () => {
    ocultarVideo("g1");
    mostrarVideo("g1");
    expect(update.mock.calls[0]).toEqual(["displayFondo/g1", expect.objectContaining({ oculto: true })]);
    expect(update.mock.calls[1]).toEqual(["displayFondo/g1", expect.objectContaining({ oculto: false })]);
    expect(set).not.toHaveBeenCalled();
  });

  it("cambiarOscuro solo toca el oscurecido", () => {
    cambiarOscuro("g1", 70);
    expect(update.mock.calls[0][1]).toMatchObject({ oscuro: 70 });
  });

  it("marcarParaHoy anota «hoy» en la ficha del video", () => {
    marcarParaHoy("g1", "pixabay-1", true);
    expect(updateDoc).toHaveBeenCalledWith("iglesias/g1/fondos/pixabay-1", { hoy: true });
  });
});

describe("VideosHoy", () => {
  const GUARDADOS = [
    { id: "pixabay-1", data: () => ({ url: "https://x.test/1.mp4", miniatura: "https://x.test/1.jpg", hoy: true, createdAt: { seconds: 1 } }) },
    { id: "pixabay-2", data: () => ({ url: "https://x.test/2.mp4", miniatura: "https://x.test/2.jpg", createdAt: { seconds: 2 } }) },
  ];
  const abrir = ({ role = "Pastor", docs = GUARDADOS } = {}) => {
    const dibujo = montar(<VideosHoy />, { auth: { userData: { name: "Ana", role, groupId: "g1" } }, app: { setVisibleImagen: vi.fn() } });
    act(() => oyentes["iglesias/g1/fondos"]({ docs }));
    return dibujo;
  };

  const repertorio = (datos) => act(() => oyentes["iglesias/g1/repertorio/actual"]({ data: () => datos }));

  it("sin videos del servicio no ocupa sitio", () => {
    abrir({ docs: [GUARDADOS[1]] });
    expect(screen.queryByRole("region", { name: "Videos del servicio" })).toBeNull();
  });

  it("muestra solo los fondos marcados", () => {
    abrir();
    expect(screen.getAllByRole("button", { name: /^Proyectar video/ })).toHaveLength(1);
    expect(screen.getByRole("button", { name: "Proyectar video 1" })).toBeTruthy();
  });

  it("también muestra los de YouTube, y un toque los proyecta", async () => {
    const dibujo = montar(<VideosHoy />, {
      auth: { userData: { name: "Ana", role: "Pastor", groupId: "g1" } },
      app: { setVisibleImagen: vi.fn(), setVisibleVideo: vi.fn() },
    });
    repertorio({ videos: [{ id: "v1", titulo: "Alabanza", videoId: "abc123xyz00" }] });
    fireEvent.click(screen.getByRole("button", { name: "Proyectar video: Alabanza" }));
    await waitFor(() => expect(set).toHaveBeenCalledTimes(2));
    expect(set.mock.calls[0]).toEqual(["displayVideo/g1", expect.objectContaining({ videoId: "abc123xyz00", estado: "reproduciendo" })]);
    expect(set.mock.calls[1][0]).toBe("displayVisibleVideo/g1");
    expect(dibujo.app.setVisibleVideo).toHaveBeenCalledWith(true);
  });

  it("un toque lo pone de fondo conservando el oscurecido, y apaga la imagen", async () => {
    const { app } = abrir();
    alAire({ tipo: "ninguno", oscuro: 65 });
    fireEvent.click(screen.getByRole("button", { name: "Proyectar video 1" }));
    expect(app.setVisibleImagen).toHaveBeenCalledWith(false);
    await waitFor(() => expect(set).toHaveBeenCalledTimes(2));
    expect(set.mock.calls[0]).toEqual(["displayVisibleImagen/g1", expect.objectContaining({ visibleImagen: false })]);
    expect(set.mock.calls[1][0]).toBe("displayFondo/g1");
    expect(set.mock.calls[1][1]).toMatchObject({ tipo: "video", url: "https://x.test/1.mp4", oscuro: 65, oculto: false });
  });

  it("el que está al aire va marcado y otro toque lo quita", () => {
    abrir();
    alAire({ tipo: "video", url: "https://x.test/1.mp4", miniatura: "https://x.test/1.jpg", oscuro: 30 });
    const boton = screen.getByRole("button", { name: "Proyectar video 1" });
    expect(boton.getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(boton);
    expect(set.mock.calls[0][1]).toMatchObject({ tipo: "ninguno", oscuro: 30 });
  });

  it("uno escondido con el botón Video no cuenta como al aire", () => {
    abrir();
    alAire({ tipo: "video", url: "https://x.test/1.mp4", miniatura: "https://x.test/1.jpg", oscuro: 0, oculto: true });
    expect(screen.getByRole("button", { name: "Proyectar video 1" }).getAttribute("aria-pressed")).toBe("false");
  });

  it("sin turno no envía nada", () => {
    abrir({ role: "Operador" });
    fireEvent.click(screen.getByRole("button", { name: "Proyectar video 1" }));
    expect(set).not.toHaveBeenCalled();
  });
});

describe("SelectorFondo (oscurecer el fondo)", () => {
  const abrir = ({ role = "Pastor", visibleImagen = false } = {}) =>
    montar(<SelectorFondo />, { auth: { userData: { name: "Ana", role, groupId: "g1" } }, app: { visibleImagen } });
  const seccion = () => screen.queryByRole("region", { name: "Oscurecer el fondo" });

  it("sin video ni imagen al aire no ocupa sitio", () => {
    abrir();
    expect(seccion()).toBeNull();
  });

  it("un video escondido tampoco cuenta", () => {
    abrir();
    alAire({ ...VIDEO, oculto: true });
    expect(seccion()).toBeNull();
  });

  it("aparece con un video al aire", () => {
    abrir();
    alAire(VIDEO);
    expect(seccion()).not.toBeNull();
  });

  it("aparece con una imagen al aire, aunque no haya video", () => {
    abrir({ visibleImagen: true });
    expect(seccion()).not.toBeNull();
  });

  it("la barra envía al soltar, sin tocar el video", () => {
    abrir();
    alAire(VIDEO);
    const barra = screen.getByRole("slider");
    fireEvent.change(barra, { target: { value: "60" } });
    expect(update).not.toHaveBeenCalled();
    fireEvent.pointerUp(barra);
    expect(update.mock.calls[0][0]).toBe("displayFondo/g1");
    expect(update.mock.calls[0][1]).toMatchObject({ oscuro: 60 });
    expect(set).not.toHaveBeenCalled();
  });

  it("sin turno no envía nada", () => {
    abrir({ role: "Operador" });
    alAire(VIDEO);
    fireEvent.pointerUp(screen.getByRole("slider"));
    expect(update).not.toHaveBeenCalled();
  });
});
