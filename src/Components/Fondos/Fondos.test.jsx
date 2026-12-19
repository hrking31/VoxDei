import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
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
  // Varias piezas leen el repertorio: a todas les llega.
  onSnapshot: vi.fn((ruta, alRecibir) => {
    const anterior = ruta.endsWith("repertorio/actual") ? oyentes[ruta] : null;
    oyentes[ruta] = anterior
      ? (foto) => {
          anterior(foto);
          alRecibir(foto);
        }
      : alRecibir;
    return () => {};
  }),
}));

import { updateDoc } from "firebase/firestore";
import FondoPantalla, { CapaOscura } from "./FondoPantalla.jsx";
import SelectorFondo from "./SelectorFondo.jsx";
import VideosHoy from "./VideosHoy.jsx";
import { cambiarOscuro, marcarParaHoy, mostrarVideo, ocultarVideo, ordenarYouTube, ponerFondo, ponerYouTube, quitarVideo } from "./accionesFondo.js";
import { esElVideo, fondoAlAire, limitarOscuro, posicionActual, videoValido } from "./utilesFondo.js";
import { OSCURO_INICIAL, OSCURO_MAXIMO } from "./limitesFondos.js";
import { montar } from "../Navegacion/pruebas.utils.jsx";

const VIDEO = { tipo: "fondo", url: "https://x.test/v.mp4", miniatura: "https://x.test/v.jpg", oscuro: 40 };
const DE_YOUTUBE = { tipo: "youtube", videoId: "abc123xyz00", titulo: "Alabanza", estado: "reproduciendo", posicion: 10, marcaTiempo: 1000 };
const alAire = (fondo) => act(() => oyentes["displayVideo/g1"]({ val: () => fondo }));

beforeEach(() => vi.clearAllMocks());

describe("videoValido", () => {
  const NINGUNO = { tipo: "ninguno", url: "", miniatura: "", videoId: "", titulo: "", estado: "", posicion: 0, marcaTiempo: 0, oscuro: OSCURO_INICIAL };

  it("lee un fondo con dirección segura y un video de YouTube", () => {
    expect(videoValido(VIDEO)).toMatchObject(VIDEO);
    expect(videoValido(DE_YOUTUBE)).toMatchObject(DE_YOUTUBE);
  });

  it("sin «tipo» no es ningún video, aunque traiga videoId", () => {
    expect(videoValido({ videoId: "abc123xyz00" }).tipo).toBe("ninguno");
  });

  it("sin nodo o con datos que no sirven: ningún video y el oscurecido de arranque", () => {
    expect(videoValido(null)).toEqual(NINGUNO);
    expect(videoValido({ tipo: "ninguno", videoId: "abc" })).toEqual(NINGUNO);
    expect(videoValido({ tipo: "fondo", url: "http://x.test/v.mp4" })).toEqual(NINGUNO);
    expect(videoValido({ tipo: "fondo", url: 5 })).toEqual(NINGUNO);
  });

  it("el oscurecido vale aunque no haya video, entre 0 y el máximo", () => {
    expect(videoValido({ tipo: "ninguno", oscuro: 25 }).oscuro).toBe(25);
    expect(limitarOscuro(500)).toBe(OSCURO_MAXIMO);
    expect(limitarOscuro(-3)).toBe(0);
    expect(limitarOscuro("x")).toBe(0);
  });

  it("un fondo escondido no se ve, y YouTube nunca va de fondo", () => {
    expect(fondoAlAire(videoValido(VIDEO), true)).not.toBeNull();
    expect(fondoAlAire(videoValido(VIDEO), false)).toBeNull();
    expect(fondoAlAire(videoValido(DE_YOUTUBE), true)).toBeNull();
  });

  it("reconoce cuál de la galería es el que está puesto", () => {
    expect(esElVideo(videoValido(VIDEO), { clase: "fondo", url: VIDEO.url })).toBe(true);
    expect(esElVideo(videoValido(DE_YOUTUBE), { clase: "fondo", url: VIDEO.url })).toBe(false);
    expect(esElVideo(videoValido(DE_YOUTUBE), { clase: "youtube", videoId: "abc123xyz00" })).toBe(true);
    expect(esElVideo(videoValido(VIDEO), { clase: "youtube", videoId: "abc123xyz00" })).toBe(false);
  });

  it("la posición cuenta lo que ha pasado desde la orden, solo si se reproduce", () => {
    expect(posicionActual(videoValido(DE_YOUTUBE), 6000)).toBe(15);
    expect(posicionActual(videoValido({ ...DE_YOUTUBE, estado: "pausado" }), 6000)).toBe(10);
  });
});

describe("FondoPantalla", () => {
  it("sin video no pinta nada", () => {
    const { container } = render(<FondoPantalla fondo={videoValido(null)} />);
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

describe("acciones del video", () => {
  const visible = (valor) => ["displayVisibleVideo/g1", expect.objectContaining({ visibleVideo: valor })];

  it("un fondo reemplaza al de YouTube en el mismo nodo, sin tocar el oscurecido", () => {
    ponerFondo("g1", { url: VIDEO.url, miniatura: VIDEO.miniatura });
    expect(update.mock.calls[0]).toEqual(["displayVideo/g1", expect.objectContaining({ tipo: "fondo", url: VIDEO.url, videoId: "" })]);
    expect(update.mock.calls[0][1]).not.toHaveProperty("oscuro");
    expect(set.mock.calls).toEqual([visible(true)]);
  });

  it("y uno de YouTube reemplaza al fondo", () => {
    ponerYouTube("g1", { videoId: "abc123xyz00", titulo: "Alabanza" });
    expect(update.mock.calls[0]).toEqual(["displayVideo/g1", expect.objectContaining({ tipo: "youtube", videoId: "abc123xyz00", url: "", estado: "reproduciendo", posicion: 0 })]);
  });

  it("ordenar a YouTube cambia estado y posición", () => {
    ordenarYouTube("g1", { estado: "pausado", posicion: 30 });
    expect(update.mock.calls[0][1]).toMatchObject({ estado: "pausado", posicion: 30 });
    expect(set).not.toHaveBeenCalled();
  });

  it("quitarVideo lo deja en «ninguno» y escondido", () => {
    quitarVideo("g1");
    expect(update.mock.calls[0][1]).toMatchObject({ tipo: "ninguno", url: "", videoId: "" });
    expect(set.mock.calls).toEqual([visible(false)]);
  });

  it("ocultar y mostrar solo tocan el interruptor", () => {
    ocultarVideo("g1");
    mostrarVideo("g1");
    expect(set.mock.calls).toEqual([visible(false), visible(true)]);
    expect(update).not.toHaveBeenCalled();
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
  const abrir = ({ role = "Pastor", docs = GUARDADOS, visibleVideo = false, predicaAlAire = false } = {}) => {
    const dibujo = montar(<VideosHoy />, { auth: { userData: { name: "Ana", role, groupId: "g1" } }, app: { setVisibleImagen: vi.fn(), setVisibleVideo: vi.fn(), visibleVideo, predicaAlAire } });
    act(() => oyentes["iglesias/g1/fondos"]({ docs }));
    return dibujo;
  };

  beforeEach(() => delete oyentes["iglesias/g1/repertorio/actual"]);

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

  it("los junta en el orden del servicio, con su icono, y un toque proyecta el de YouTube", () => {
    const { app } = abrir();
    repertorio({ videos: [{ id: "v1", titulo: "Alabanza", videoId: "abc123xyz00" }], ordenVideos: ["fondo-pixabay-1", "youtube-v1"] });
    const cuadros = screen.getAllByRole("button", { name: /^Proyectar video/ });
    expect(cuadros.map((b) => b.querySelector("[data-distintivo]").dataset.distintivo)).toEqual(["fondo", "youtube"]);
    fireEvent.click(screen.getByRole("button", { name: "Proyectar video: Alabanza" }));
    expect(update.mock.calls[0]).toEqual(["displayVideo/g1", expect.objectContaining({ tipo: "youtube", videoId: "abc123xyz00" })]);
    expect(app.setVisibleVideo).toHaveBeenCalledWith(true);
  });

  it("un toque lo pone de fondo y apaga la imagen", () => {
    const { app } = abrir();
    fireEvent.click(screen.getByRole("button", { name: "Proyectar video 1" }));
    expect(app.setVisibleImagen).toHaveBeenCalledWith(false);
    expect(set.mock.calls[0]).toEqual(["displayVisibleImagen/g1", expect.objectContaining({ visibleImagen: false })]);
    expect(update.mock.calls[0]).toEqual(["displayVideo/g1", expect.objectContaining({ tipo: "fondo", url: "https://x.test/1.mp4" })]);
  });

  const PUESTO = { tipo: "fondo", url: "https://x.test/1.mp4", miniatura: "https://x.test/1.jpg", oscuro: 30 };

  it("el que está al aire va marcado y otro toque lo esconde", () => {
    abrir({ visibleVideo: true });
    alAire(PUESTO);
    const boton = screen.getByRole("button", { name: "Proyectar video 1" });
    expect(boton.getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(boton);
    expect(set.mock.calls).toEqual([["displayVisibleVideo/g1", expect.objectContaining({ visibleVideo: false })]]);
  });

  it("con YouTube en su lugar, el fondo ya no va marcado", () => {
    abrir({ visibleVideo: true });
    repertorio({ videos: [{ id: "v1", titulo: "Alabanza", videoId: "abc123xyz00" }] });
    alAire(DE_YOUTUBE);
    const marcado = (nombre) => screen.getByRole("button", { name: nombre }).getAttribute("aria-pressed");
    expect(marcado("Proyectar video: Alabanza")).toBe("true");
    expect(marcado("Proyectar video 1")).toBe("false");
  });

  it("uno escondido no cuenta como al aire", () => {
    abrir();
    alAire(PUESTO);
    expect(screen.getByRole("button", { name: "Proyectar video 1" }).getAttribute("aria-pressed")).toBe("false");
  });

  it("el operador con una prédica en pantalla no envía nada", () => {
    abrir({ role: "Operador", predicaAlAire: true });
    fireEvent.click(screen.getByRole("button", { name: "Proyectar video 1" }));
    expect(set).not.toHaveBeenCalled();
    expect(update).not.toHaveBeenCalled();
  });
});

describe("SelectorFondo (oscurecer el fondo)", () => {
  const abrir = ({ role = "Pastor", visibleImagen = false, visibleVideo = true, predicaAlAire = false } = {}) =>
    montar(<SelectorFondo />, { auth: { userData: { name: "Ana", role, groupId: "g1" } }, app: { visibleImagen, visibleVideo, predicaAlAire } });
  const seccion = () => screen.queryByRole("region", { name: "Oscurecer el fondo" });

  it("sin video ni imagen al aire no ocupa sitio", () => {
    abrir();
    expect(seccion()).toBeNull();
  });

  it("un video escondido tampoco cuenta", () => {
    abrir({ visibleVideo: false });
    alAire(VIDEO);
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
    expect(update.mock.calls[0][0]).toBe("displayVideo/g1");
    expect(update.mock.calls[0][1]).toMatchObject({ oscuro: 60 });
    expect(set).not.toHaveBeenCalled();
  });

  it("el operador con una prédica en pantalla no envía nada", () => {
    abrir({ role: "Operador", predicaAlAire: true });
    alAire(VIDEO);
    fireEvent.pointerUp(screen.getByRole("slider"));
    expect(update).not.toHaveBeenCalled();
  });
});
