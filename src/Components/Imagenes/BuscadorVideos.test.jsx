import { createRequire } from "node:module";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen } from "@testing-library/react";

const llamadas = vi.hoisted(() => []);
vi.mock("../Firebase/Firebase.js", () => ({ functions: {} }));
vi.mock("firebase/functions", () => ({
  httpsCallable: (_f, nombre) => async (datos) => {
    llamadas.push([nombre, datos]);
    return { data: { hayMas: datos.pagina === 1, videos: [{ id: datos.pagina, miniatura: "https://x.test/m.jpg", autor: `Autor ${datos.pagina}`, duracion: 75 }] } };
  },
}));

import BuscadorVideos from "./BuscadorVideos.jsx";
import { MAXIMO_FONDOS } from "../Fondos/limitesFondos.js";
import { montar } from "../Navegacion/pruebas.utils.jsx";

const servidor = createRequire(import.meta.url)("../../../functions/pixabay.js");

const abrir = ({ elegidos = [], guardados = 0, yaGuardado = () => false, alAlternar = vi.fn() } = {}) => {
  montar(<BuscadorVideos elegidos={elegidos} guardados={guardados} yaGuardado={yaGuardado} alAlternar={alAlternar} />);
  return { alAlternar };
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
  const traer = async (opciones) => {
    const dibujo = abrir(opciones);
    pulsar("Cruz");
    await screen.findByRole("img", { name: "Video de Autor 1" });
    return dibujo;
  };
  const elegir = () => screen.getByRole("button", { name: "Elegir video de Autor 1" });

  it("un toque en un tema trae sus videos con su duración, y «Ver más videos» los suma", async () => {
    await traer();
    expect(screen.getByText("1:15")).toBeTruthy();
    pulsar("Ver más videos");
    expect(await screen.findByRole("img", { name: "Video de Autor 2" })).toBeTruthy();
    expect(llamadas.map(([nombre, datos]) => [nombre, datos])).toEqual([
      ["buscarVideos", { tema: "cruz", pagina: 1 }],
      ["buscarVideos", { tema: "cruz", pagina: 2 }],
    ]);
  });

  it("tocar uno lo elige, sin descargarlo todavía", async () => {
    const { alAlternar } = await traer();
    fireEvent.click(elegir());
    expect(alAlternar).toHaveBeenCalledWith(expect.objectContaining({ id: 1, tema: "cruz", pagina: 1 }));
    expect(llamadas.map(([nombre]) => nombre)).toEqual(["buscarVideos"]);
  });

  it("uno que la iglesia ya tiene no se puede elegir", async () => {
    await traer({ yaGuardado: () => true });
    expect(elegir().disabled).toBe(true);
    expect(elegir().textContent).toContain("Ya lo tienes");
  });

  it("con el límite lleno no deja elegir otro y lo dice", async () => {
    await traer({ guardados: MAXIMO_FONDOS - 1, elegidos: [{ id: 99 }] });
    expect(elegir().disabled).toBe(true);
    expect(screen.getByText(/No caben más/)).toBeTruthy();
  });
});
