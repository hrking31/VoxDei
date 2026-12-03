import { createRequire } from "node:module";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen } from "@testing-library/react";

const llamadas = vi.hoisted(() => []);
vi.mock("../Firebase/Firebase.js", () => ({ functions: {} }));
vi.mock("../Firebase/Firebase", () => ({ db: {}, database: {}, functions: {} }));
vi.mock("firebase/functions", () => ({
  httpsCallable: (_f, nombre) => async (datos) => {
    llamadas.push([nombre, datos]);
    return { data: { hayMas: datos.pagina === 1, imagenes: [{ id: datos.pagina, miniatura: "https://x.test/m.jpg", autor: `Autor ${datos.pagina}` }] } };
  },
}));

import BuscadorImagenes from "./BuscadorImagenes.jsx";
import { TEMAS_IMAGENES } from "./temasImagenes.js";
import { montar } from "../Navegacion/pruebas.utils.jsx";

const servidor = createRequire(import.meta.url)("../../../functions/pixabay.js");

const abrir = ({ elegidas = [], yaGuardada = () => false, alAlternar = vi.fn() } = {}) => {
  montar(<BuscadorImagenes elegidas={elegidas} yaGuardada={yaGuardada} alAlternar={alAlternar} />);
  return { alAlternar };
};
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
  it("un toque en un tema trae sus imágenes, y «Ver más imágenes» las suma", async () => {
    abrir();
    pulsar("Cielo");
    expect(await screen.findByRole("img", { name: "Foto de Autor 1" })).toBeTruthy();
    pulsar("Ver más imágenes");
    expect(await screen.findByRole("img", { name: "Foto de Autor 2" })).toBeTruthy();
    expect(llamadas.map(([, datos]) => datos)).toEqual([{ tema: "cielo", pagina: 1 }, { tema: "cielo", pagina: 2 }]);
  });

  it("tocar una foto la elige, sin guardarla todavía", async () => {
    const { alAlternar } = abrir();
    pulsar("Cruz");
    await screen.findByRole("img", { name: "Foto de Autor 1" });
    pulsar("Elegir imagen de Autor 1");
    expect(alAlternar).toHaveBeenCalledWith(expect.objectContaining({ id: 1, tema: "cruz", pagina: 1 }));
    expect(llamadas.map(([nombre]) => nombre)).toEqual(["buscarImagenes"]);
  });

  it("una que la iglesia ya tiene no se puede elegir", async () => {
    abrir({ yaGuardada: () => true });
    pulsar("Cruz");
    await screen.findByRole("img", { name: "Foto de Autor 1" });
    const boton = screen.getByRole("button", { name: "Elegir imagen de Autor 1" });
    expect(boton.disabled).toBe(true);
    expect(boton.textContent).toBe("Ya la tienes");
  });
});
