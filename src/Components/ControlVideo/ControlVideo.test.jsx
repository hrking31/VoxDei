import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, screen, waitFor, within } from "@testing-library/react";

const oyentes = vi.hoisted(() => ({}));
vi.mock("../Firebase/Firebase", () => ({ database: {}, db: {}, auth: {}, storage: {}, functions: {} }));
vi.mock("firebase/database", () => ({
  ref: vi.fn((_db, ruta) => ruta),
  set: vi.fn(),
  update: vi.fn(),
  // Varias piezas leen el mismo nodo: a todas les llega.
  onValue: vi.fn((ruta, alRecibir) => {
    const anterior = ruta.startsWith("displayVideo/") ? oyentes[ruta] : null;
    oyentes[ruta] = anterior
      ? (foto) => {
          anterior(foto);
          alRecibir(foto);
        }
      : alRecibir;
    return () => {};
  }),
}));
vi.mock("firebase/storage", () => ({ ref: vi.fn((_s, ruta) => ruta), deleteObject: vi.fn() }));
vi.mock("firebase/functions", () => ({ httpsCallable: vi.fn() }));
vi.mock("firebase/firestore", () => ({
  collection: vi.fn((_db, ...ruta) => ruta.join("/")),
  doc: vi.fn((_db, ...ruta) => ruta.join("/")),
  addDoc: vi.fn(),
  setDoc: vi.fn(),
  updateDoc: vi.fn(),
  deleteDoc: vi.fn(),
  serverTimestamp: () => "ahora",
  onSnapshot: vi.fn((ruta, alRecibir) => {
    oyentes[ruta] = alRecibir;
    return () => {};
  }),
}));
// El buscador de Pixabay tiene sus propias pruebas (Imagenes/BuscadorVideos.test.jsx).
vi.mock("../Imagenes/BuscadorVideos.jsx", () => ({ default: () => <div data-buscador-videos>Buscador de videos de fondo</div> }));

import { set, update } from "firebase/database";
import { deleteObject } from "firebase/storage";
import { addDoc, deleteDoc, setDoc } from "firebase/firestore";
import ControlVideo from "./ControlVideo.jsx";
import { montar } from "../Navegacion/pruebas.utils.jsx";
import { ESTILOS_POR_DEFECTO } from "../Estilos/EstilosProyeccion.js";

const YOUTUBE = { id: "v1", data: () => ({ titulo: "Alabanza del domingo", videoId: "abc123xyz00" }) };
const FONDO = { id: "pixabay-1", data: () => ({ url: "https://x.test/1.mp4", miniatura: "https://x.test/1.jpg", storagePath: "fondos/g1/pixabay-1.mp4", createdAt: { seconds: 1 } }) };

const abrir = ({ role = "Pastor", visibleVideo = false, app = {} } = {}) => {
  const dibujo = montar(<ControlVideo />, {
    auth: { userData: { name: "Ana", role, groupId: "g1" } },
    app: { isDesktop: false, estilos: ESTILOS_POR_DEFECTO, visibleVideo, setVisibleVideo: vi.fn(), visibleImagen: false, setVisibleImagen: vi.fn(), ...app },
  });
  act(() => {
    oyentes["iglesias/g1/videos"]({ docs: [YOUTUBE] });
    oyentes["iglesias/g1/fondos"]({ docs: [FONDO] });
    oyentes["iglesias/g1/listas"]({ docs: [] });
  });
  return dibujo;
};
const pulsar = (nombre) => fireEvent.click(screen.getByRole("button", { name: nombre }));

const enPantalla = (datos) => act(() => oyentes["displayVideo/g1"]({ val: () => datos }));

beforeEach(() => {
  vi.clearAllMocks();
  delete oyentes["displayVideo/g1"];
});

describe("Video", () => {
  it("ofrece sus cuatro opciones y junta los de YouTube y los de fondo", () => {
    abrir();
    const grupo = screen.getByRole("group", { name: "Qué quieres hacer" });
    expect(within(grupo).getAllByRole("button").map((b) => b.textContent)).toEqual([
      "Crear servicio",
      "Agregar video",
      "Buscar en internet",
      "Eliminar videos",
    ]);
    expect(screen.getByRole("button", { name: "Proyectar Alabanza del domingo" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Proyectar video de fondo 1" })).toBeTruthy();
  });

  it("van en una sola cuadrícula, en el orden en que se guardaron y con su icono", () => {
    abrir();
    act(() => oyentes["iglesias/g1/videos"]({ docs: [{ id: "v1", data: () => ({ ...YOUTUBE.data(), createdAt: { seconds: 5 } }) }] }));
    const cuadros = screen.getAllByRole("button", { name: /^Proyectar / });
    expect(cuadros.map((b) => b.getAttribute("aria-label"))).toEqual(["Proyectar video de fondo 1", "Proyectar Alabanza del domingo"]);
    expect(cuadros.map((b) => b.querySelector("[data-distintivo]").dataset.distintivo)).toEqual(["fondo", "youtube"]);
    expect(screen.queryByRole("region", { name: "Fondos" })).toBeNull();
  });

  it("marca el de YouTube que está puesto aunque no se haya tocado aquí, con sus controles", () => {
    abrir({ visibleVideo: true });
    enPantalla({ tipo: "youtube", videoId: "abc123xyz00", titulo: "Alabanza del domingo", estado: "pausado", posicion: 65 });
    expect(screen.getByRole("button", { name: "Proyectar Alabanza del domingo" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("button", { name: "Proyectar video de fondo 1" }).getAttribute("aria-pressed")).toBe("false");
    expect(screen.getByTitle("Mover el video").value).toBe("65");
    expect(screen.getByRole("button", { name: "Reproducir" }).textContent).toBe("");
    pulsar("Reproducir");
    expect(update).toHaveBeenCalledWith("displayVideo/g1", expect.objectContaining({ estado: "reproduciendo", posicion: 65 }));
  });

  it("solo el de YouTube lleva nombre", () => {
    abrir();
    const etiquetas = document.querySelectorAll("[data-youtube]");
    expect(etiquetas).toHaveLength(1);
    expect(etiquetas[0].textContent).toBe("Alabanza del domingo");
  });

  it("tocar el de YouTube lo proyecta", () => {
    abrir();
    pulsar("Proyectar Alabanza del domingo");
    expect(update).toHaveBeenCalledWith("displayVideo/g1", expect.objectContaining({ tipo: "youtube", videoId: "abc123xyz00", estado: "reproduciendo" }));
  });

  it("el operador con una prédica en pantalla no envía nada", () => {
    abrir({ role: "Operador", app: { predicaAlAire: true } });
    pulsar("Proyectar Alabanza del domingo");
    expect(set).not.toHaveBeenCalled();
    expect(update).not.toHaveBeenCalled();
  });

  const escribir = (videoId, nombre) => {
    fireEvent.change(screen.getByPlaceholderText("Pega aquí el enlace de YouTube"), { target: { value: `https://youtu.be/${videoId}` } });
    fireEvent.change(screen.getByPlaceholderText("Nombre para reconocerlo"), { target: { value: nombre } });
  };

  it("pasar a la lista limpia el formulario, y «Guardar» los guarda juntos", async () => {
    abrir();
    pulsar("Agregar video");
    const guardar = () => screen.getByRole("button", { name: "Guardar" });
    expect(guardar().disabled).toBe(true);
    for (const [id, nombre] of [["nuevo000001", "Uno"], ["nuevo000002", "Dos"]]) {
      escribir(id, nombre);
      pulsar("Pasar a la lista");
      expect(screen.getByPlaceholderText("Pega aquí el enlace de YouTube").value).toBe("");
      expect(screen.getByPlaceholderText("Nombre para reconocerlo").value).toBe("");
    }
    expect(addDoc).not.toHaveBeenCalled();
    fireEvent.click(guardar());
    await waitFor(() => expect(addDoc).toHaveBeenCalledTimes(2));
    expect(addDoc.mock.calls.map(([, datos]) => datos.titulo)).toEqual(["Uno", "Dos"]);
  });

  it("uno que ya está en la galería no se repite", () => {
    const { app } = abrir();
    pulsar("Agregar video");
    escribir("abc123xyz00", "Repetido");
    pulsar("Pasar a la lista");
    expect(app.showNotif).toHaveBeenCalledWith("warning", "Ya tienes ese video en tu galería");
    expect(screen.getByRole("button", { name: "Guardar" }).disabled).toBe(true);
  });

  it("tocar videos al crear un servicio los anota, sin proyectar", () => {
    abrir();
    pulsar("Crear servicio");
    pulsar("Elegir: video de fondo 1");
    expect(setDoc.mock.calls[0][1].borradorVideos.elementos).toEqual([expect.objectContaining({ clase: "fondo", id: "pixabay-1" })]);
    expect(Object.keys(setDoc.mock.calls[0][1].borradorVideos.elementos[0])).not.toContain("clave");
    expect(set).not.toHaveBeenCalled();
  });

  it("eliminar varios pregunta una sola vez y los borra", async () => {
    const { app } = abrir();
    pulsar("Eliminar videos");
    pulsar("Elegir: Alabanza del domingo");
    pulsar("Elegir: video de fondo 1");
    pulsar("Ver lo que llevas");
    pulsar("Eliminar");
    await waitFor(() => expect(deleteDoc).toHaveBeenCalledTimes(2));
    expect(app.confirmAction).toHaveBeenCalledTimes(1);
  });

  it("eliminar el que está de fondo lo quita de la pantalla y borra su archivo", async () => {
    abrir();
    enPantalla({ tipo: "fondo", url: "https://x.test/1.mp4", miniatura: "https://x.test/1.jpg", oscuro: 40 });
    pulsar("Eliminar videos");
    pulsar("Elegir: video de fondo 1");
    pulsar("Ver lo que llevas");
    pulsar("Eliminar");
    await waitFor(() => expect(deleteDoc).toHaveBeenCalledWith("iglesias/g1/fondos/pixabay-1"));
    expect(deleteObject).toHaveBeenCalledWith("fondos/g1/pixabay-1.mp4");
    expect(update).toHaveBeenCalledWith("displayVideo/g1", expect.objectContaining({ tipo: "ninguno" }));
  });

  it("tocar la tarjeta de un servicio pone sus videos en el servicio", async () => {
    abrir();
    const elementos = [{ clase: "youtube", id: "v1", nombre: "Alabanza del domingo", videoId: "abc123xyz00", miniatura: "m" }];
    act(() => oyentes["iglesias/g1/listas"]({ docs: [{ id: "s1", data: () => ({ tipo: "servicio", medio: "videos", nombre: "Domingo", elementos }) }] }));
    pulsar("Servicios");
    pulsar("Usar servicio: Domingo");
    await waitFor(() => expect(setDoc).toHaveBeenCalled());
    expect(setDoc.mock.calls[0][1].videos).toEqual([{ id: "v1", titulo: "Alabanza del domingo", videoId: "abc123xyz00" }]);
    await waitFor(() => expect(setDoc.mock.calls.at(-1)[1].ordenVideos).toEqual(["youtube-v1"]));
  });

  it("«Buscar en internet» pone el buscador en el centro", () => {
    abrir();
    pulsar("Buscar en internet");
    expect(document.querySelector("[data-buscador-videos]")).not.toBeNull();
  });
});
