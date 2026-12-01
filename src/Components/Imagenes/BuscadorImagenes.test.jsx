import { createRequire } from "node:module";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";

const llamadas = vi.hoisted(() => []);
vi.mock("../Firebase/Firebase.js", () => ({ functions: {} }));
vi.mock("../Firebase/Firebase", () => ({ db: {}, database: {}, functions: {} }));
vi.mock("firebase/functions", () => ({
  httpsCallable: (_f, nombre) => async (datos) => {
    llamadas.push([nombre, datos]);
    if (nombre === "buscarImagenes") return { data: { hayMas: datos.pagina === 1, imagenes: [{ id: datos.pagina, miniatura: "https://x.test/m.jpg", autor: `Autor ${datos.pagina}` }] } };
    return { data: { id: "pixabay-g1-1", url: "https://x.test/g.jpg", name: "pixabay-1.jpg" } };
  },
}));
vi.mock("firebase/firestore", () => ({ doc: vi.fn(() => "repertorio"), collection: vi.fn(), setDoc: vi.fn(), serverTimestamp: () => "ahora" }));

import { setDoc } from "firebase/firestore";
import BuscadorImagenes from "./BuscadorImagenes.jsx";
import { TEMAS_IMAGENES } from "./temasImagenes.js";
import { montar } from "../Navegacion/pruebas.utils.jsx";

const servidor = createRequire(import.meta.url)("../../../functions/pixabay.js");

const abrir = () => montar(<BuscadorImagenes />, { auth: { userData: { name: "Ana", role: "Pastor", groupId: "g1" } }, app: { imagenesHoy: [] } });
const pulsar = (nombre) => fireEvent.click(screen.getByRole("button", { name: nombre }));

beforeEach(() => {
  vi.clearAllMocks();
  llamadas.length = 0;
});

describe("temas del buscador", () => {
  it("la app y el servidor tienen los mismos", () => {
    expect(TEMAS_IMAGENES.map((t) => t.id).sort()).toEqual(Object.keys(servidor.TEMAS).sort());
  });

  it("el servidor solo acepta sus temas y pocas páginas", () => {
    expect(servidor.pedidoValido({ tema: "cielo" })).toEqual({ tema: "cielo", pagina: 1 });
    expect(servidor.pedidoValido({ tema: "autos" })).toBeNull();
    expect(servidor.pedidoValido({ tema: "constructor" })).toBeNull();
    expect(servidor.pedidoValido({ tema: "cielo", pagina: 99 })).toBeNull();
  });

  it("pide fotos horizontales, aptas para todo público y en español", () => {
    const direccion = new URL(servidor.direccionBusqueda({ tema: "cruz", pagina: 2 }, "clave"));
    expect(Object.fromEntries(direccion.searchParams)).toMatchObject({ q: "cruz", category: "religion", safesearch: "true", orientation: "horizontal", lang: "es", page: "2" });
  });

  it("la respuesta se guarda 24 horas", () => {
    const dia = 24 * 60 * 60 * 1000;
    expect(servidor.vigente(1000, 1000 + dia - 1)).toBe(true);
    expect(servidor.vigente(1000, 1000 + dia)).toBe(false);
    expect(servidor.vigente(undefined, 1000)).toBe(false);
  });
});

describe("Buscador de imágenes", () => {
  it("un toque en un tema trae sus imágenes, y «Ver más» las suma", async () => {
    abrir();
    pulsar("Cielo");
    expect(await screen.findByRole("img", { name: "Foto de Autor 1" })).toBeTruthy();
    pulsar("Ver más");
    expect(await screen.findByRole("img", { name: "Foto de Autor 2" })).toBeTruthy();
    expect(screen.getAllByRole("img")).toHaveLength(2);
    expect(llamadas.map(([, datos]) => datos)).toEqual([{ tema: "cielo", pagina: 1 }, { tema: "cielo", pagina: 2 }]);
  });

  it("«Para hoy» la guarda en la iglesia y la suma a la lista", async () => {
    abrir();
    pulsar("Cruz");
    await screen.findByRole("img", { name: "Foto de Autor 1" });
    pulsar("Para hoy: imagen de Autor 1");
    await waitFor(() => expect(setDoc).toHaveBeenCalled());
    expect(llamadas.at(-1)).toEqual(["guardarImagenPixabay", { tema: "cruz", pagina: 1, id: 1 }]);
    expect(setDoc.mock.calls[0][1].imagenes).toEqual([{ id: "pixabay-g1-1", url: "https://x.test/g.jpg", name: "pixabay-1.jpg" }]);
    expect(screen.getByRole("button", { name: "Guardar imagen de Autor 1" }).textContent).toBe("✓ Guardada");
  });
});
