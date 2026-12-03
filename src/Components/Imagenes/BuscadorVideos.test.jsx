import { createRequire } from "node:module";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, screen, waitFor } from "@testing-library/react";

const llamadas = vi.hoisted(() => []);
const oyentes = vi.hoisted(() => ({}));
vi.mock("../Firebase/Firebase.js", () => ({ functions: {}, storage: {} }));
vi.mock("../Firebase/Firebase", () => ({ db: {}, database: {}, functions: {}, storage: {} }));
vi.mock("firebase/functions", () => ({
  httpsCallable: (_f, nombre) => async (datos) => {
    llamadas.push([nombre, datos]);
    if (nombre === "buscarVideos") {
      return { data: { hayMas: datos.pagina === 1, videos: [{ id: datos.pagina, miniatura: "https://x.test/m.jpg", autor: `Autor ${datos.pagina}`, duracion: 75 }] } };
    }
    return { data: { id: "pixabay-1" } };
  },
}));
vi.mock("firebase/firestore", () => ({
  collection: vi.fn((_db, ...ruta) => ruta.join("/")),
  doc: vi.fn((_db, ...ruta) => ruta.join("/")),
  deleteDoc: vi.fn(),
  setDoc: vi.fn(),
  serverTimestamp: () => "ahora",
  onSnapshot: vi.fn((ruta, alRecibir) => {
    oyentes[ruta] = alRecibir;
    return () => {};
  }),
}));
vi.mock("firebase/storage", () => ({ ref: vi.fn((_s, ruta) => ruta), deleteObject: vi.fn() }));
vi.mock("firebase/database", () => ({
  ref: vi.fn((_db, ruta) => ruta),
  set: vi.fn(),
  onValue: vi.fn((ruta, alRecibir) => {
    oyentes[ruta] = alRecibir;
    return () => {};
  }),
}));

import { deleteDoc, setDoc } from "firebase/firestore";
import { deleteObject } from "firebase/storage";
import { set } from "firebase/database";
import BuscadorVideos from "./BuscadorVideos.jsx";
import { MAXIMO_FONDOS } from "../Fondos/limitesFondos.js";
import { montar } from "../Navegacion/pruebas.utils.jsx";

const servidor = createRequire(import.meta.url)("../../../functions/pixabay.js");

const ficha = (n) => ({ id: `pixabay-${n}`, data: () => ({ url: `https://x.test/${n}.mp4`, miniatura: `https://x.test/${n}.jpg`, storagePath: `fondos/g1/pixabay-${n}.mp4`, createdAt: { seconds: n } }) });
const abrir = (guardados = []) => {
  const dibujo = montar(<BuscadorVideos />, { auth: { userData: { name: "Ana", role: "Pastor", groupId: "g1" } } });
  act(() => oyentes["iglesias/g1/fondos"]({ docs: guardados.map(ficha) }));
  return dibujo;
};
const pulsar = (nombre) => fireEvent.click(screen.getByRole("button", { name: nombre }));

beforeEach(() => {
  vi.clearAllMocks();
  llamadas.length = 0;
});

describe("el servidor de videos", () => {
  it("el límite de videos es el mismo en la app y en el servidor", () => {
    expect(servidor.MAXIMO_FONDOS).toBe(MAXIMO_FONDOS);
  });

  it("pide los mismos temas, aptos para todo público y en español", () => {
    const direccion = new URL(servidor.direccionVideos({ tema: "cruz", pagina: 2 }, "clave"));
    expect(direccion.pathname).toBe("/api/videos/");
    expect(Object.fromEntries(direccion.searchParams)).toMatchObject({ q: "cruz", category: "religion", safesearch: "true", lang: "es", page: "2" });
  });

  it("guarda la mejor calidad que cabe en 15 MB", () => {
    const MB = 1024 * 1024;
    const videos = {
      medium: { url: "m", size: 20 * MB, thumbnail: "tm" },
      small: { url: "s", size: 9 * MB, thumbnail: "ts" },
      tiny: { url: "t", size: 3 * MB, thumbnail: "tt" },
    };
    expect(servidor.archivoDeVideo(videos)).toMatchObject({ url: "s", size: 9 * MB });
    expect(servidor.archivoDeVideo({ ...videos, small: { url: "s", size: 99 * MB } })).toMatchObject({ url: "t" });
    expect(servidor.archivoDeVideo({ tiny: { url: "t", size: 99 * MB } })).toBeNull();
    expect(servidor.archivoDeVideo({ medium: { url: "", size: MB } })).toBeNull();
  });

  it("de la respuesta deja solo los videos que se pueden guardar y mostrar", () => {
    const MB = 1024 * 1024;
    const respuesta = {
      totalHits: 100,
      hits: [
        { id: 1, user: "Ana", pageURL: "p", duration: 12, videos: { medium: { url: "u1", size: 5 * MB, thumbnail: "https://x.test/1.jpg" } } },
        { id: 2, user: "Luis", videos: { medium: { url: "u2", size: 50 * MB, thumbnail: "t" } } },
        { id: 3, user: "Eva", videos: { medium: { url: "u3", size: 5 * MB } } },
      ],
    };
    const { videos, hayMas } = servidor.resumirVideos(respuesta, 1);
    expect(videos).toEqual([{ id: 1, miniatura: "https://x.test/1.jpg", autor: "Ana", origen: "p", duracion: 12, url: "u1", size: 5 * MB }]);
    expect(hayMas).toBe(true);
  });
});

describe("Buscador de videos", () => {
  it("un toque en un tema trae sus videos con su duración, y «Ver más» los suma", async () => {
    abrir();
    pulsar("Cielo");
    expect(await screen.findByRole("img", { name: "Video de Autor 1" })).toBeTruthy();
    expect(screen.getByText("1:15")).toBeTruthy();
    pulsar("Ver más videos");
    expect(await screen.findByRole("img", { name: "Video de Autor 2" })).toBeTruthy();
    expect(llamadas.map(([nombre, datos]) => [nombre, datos])).toEqual([
      ["buscarVideos", { tema: "cielo", pagina: 1 }],
      ["buscarVideos", { tema: "cielo", pagina: 2 }],
    ]);
  });

  it("«Guardar» pide al servidor que lo descargue", async () => {
    abrir();
    pulsar("Cruz");
    await screen.findByRole("img", { name: "Video de Autor 1" });
    pulsar("Guardar video de Autor 1");
    await waitFor(() => expect(llamadas.at(-1)).toEqual(["guardarFondoPixabay", { tema: "cruz", pagina: 1, id: 1 }]));
  });

  it("uno ya guardado no se guarda dos veces", async () => {
    abrir([1]);
    pulsar("Cruz");
    await screen.findByRole("img", { name: "Video de Autor 1" });
    const boton = screen.getByRole("button", { name: "Guardar video de Autor 1" });
    expect(boton.textContent).toBe("✓ Guardado");
    expect(boton.disabled).toBe(true);
  });

  it("con el límite lleno no deja guardar otro y lo dice", async () => {
    abrir([11, 12, 13, 14, 15]);
    expect(screen.getByText(`5 de ${MAXIMO_FONDOS}`)).toBeTruthy();
    expect(screen.getByText(/Borra uno para guardar otro/)).toBeTruthy();
    pulsar("Cruz");
    await screen.findByRole("img", { name: "Video de Autor 1" });
    expect(screen.getByRole("button", { name: "Guardar video de Autor 1" }).disabled).toBe(true);
  });

  it("la estrella lo pone en lo que se prepara, y otro toque lo saca", () => {
    abrir([1]);
    pulsar("Usar en servicio");
    const [ruta, datos] = setDoc.mock.calls[0];
    expect(ruta).toBe("iglesias/g1/repertorio/actual");
    expect(datos.borradorVideos.elementos).toEqual([expect.objectContaining({ clase: "fondo", id: "pixabay-1" })]);

    act(() => oyentes["iglesias/g1/repertorio/actual"]({ data: () => ({ borradorVideos: datos.borradorVideos }) }));
    pulsar("Quitar de lo que preparas");
    expect(setDoc.mock.calls[1][1].borradorVideos.elementos).toEqual([]);
  });

  it("borrar un video borra su archivo y su ficha", async () => {
    abrir([1]);
    pulsar("Borrar video de fondo");
    await waitFor(() => expect(deleteDoc).toHaveBeenCalledWith("iglesias/g1/fondos/pixabay-1"));
    expect(deleteObject).toHaveBeenCalledWith("fondos/g1/pixabay-1.mp4");
  });

  it("si el video borrado estaba de fondo, lo quita de la pantalla", async () => {
    abrir([1]);
    act(() => oyentes["displayFondo/g1"]({ val: () => ({ tipo: "video", url: "https://x.test/1.mp4", miniatura: "https://x.test/1.jpg", oscuro: 40 }) }));
    pulsar("Borrar video de fondo");
    await waitFor(() => expect(deleteDoc).toHaveBeenCalled());
    expect(set.mock.calls[0][0]).toBe("displayFondo/g1");
    expect(set.mock.calls[0][1]).toMatchObject({ tipo: "ninguno" });
  });
});
