import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, screen } from "@testing-library/react";
import { set } from "firebase/database";
import { setDoc } from "firebase/firestore";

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
  collection: vi.fn(),
  doc: vi.fn((_db, ...ruta) => ruta.join("/")),
  setDoc: vi.fn(),
  serverTimestamp: () => "ahora",
}));

import ImagenesHoy from "./ImagenesHoy.jsx";
import { fichaDeHoy, guardarImagenesHoy } from "./guardarImagenesHoy.js";
import { montar } from "../Navegacion/pruebas.utils.jsx";

const FOTOS = [
  { id: "a", url: "https://x.test/a.jpg", name: "Ofrenda" },
  { id: "b", url: "https://x.test/b.jpg", name: "" },
];

const abrir = ({ role = "Pastor", app = {} } = {}) =>
  montar(<ImagenesHoy />, {
    auth: { userData: { name: "Ana", role, groupId: "g1" } },
    app: { imagenesHoy: FOTOS, visibleImagen: false, setVisibleImagen: vi.fn(), ...app },
  });

beforeEach(() => vi.clearAllMocks());

describe("Imágenes de hoy", () => {
  it("sin imágenes elegidas no ocupa sitio", () => {
    abrir({ app: { imagenesHoy: [] } });
    expect(screen.queryByRole("region", { name: "Imágenes de hoy" })).toBeNull();
  });

  it("un toque proyecta la imagen y la enciende", () => {
    const { app } = abrir();
    fireEvent.click(screen.getByRole("button", { name: "Proyectar Ofrenda" }));
    expect(app.setVisibleImagen).toHaveBeenCalledWith(true);
    expect(set.mock.calls[0][0]).toBe("displayImage/g1");
    expect(set.mock.calls[0][1]).toMatchObject({ type: "single", image: FOTOS[0].url });
  });

  it("sin turno no envía nada", () => {
    const { app } = abrir({ role: "Operador" });
    fireEvent.click(screen.getByRole("button", { name: "Proyectar imagen 2" }));
    expect(app.setVisibleImagen).not.toHaveBeenCalled();
    expect(set).not.toHaveBeenCalled();
  });

  it("marca la que está en el templo", () => {
    abrir({ app: { visibleImagen: true } });
    act(() => oyentes["displayImage/g1"]({ val: () => ({ image: FOTOS[0].url, images: [FOTOS[0].url] }) }));
    expect(screen.getByRole("button", { name: "Proyectar Ofrenda" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("button", { name: "Proyectar imagen 2" }).getAttribute("aria-pressed")).toBe("false");
  });

  it("la lista se guarda junto a las canciones de hoy, sin pisarlas", () => {
    guardarImagenesHoy("g1", [fichaDeHoy({ id: "c", url: "u", groupId: "g1" })]);
    expect(setDoc).toHaveBeenCalledWith(
      "iglesias/g1/repertorio/actual",
      { imagenes: [{ id: "c", url: "u", name: "" }], updatedAt: "ahora" },
      { merge: true }
    );
  });
});
