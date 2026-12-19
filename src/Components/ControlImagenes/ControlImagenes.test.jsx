import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, screen, waitFor, within } from "@testing-library/react";

const oyentes = vi.hoisted(() => ({}));
vi.mock("../Firebase/Firebase.js", () => ({ database: {}, db: {}, storage: {}, functions: {} }));
vi.mock("../Firebase/Firebase", () => ({ database: {}, db: {}, storage: {}, functions: {} }));
vi.mock("firebase/database", () => ({ ref: vi.fn((_db, ruta) => ruta), set: vi.fn(), update: vi.fn(), onValue: vi.fn(() => () => {}) }));
vi.mock("firebase/storage", () => ({ ref: vi.fn((_s, ruta) => ruta), deleteObject: vi.fn(), uploadBytes: vi.fn(), getDownloadURL: vi.fn() }));
vi.mock("firebase/functions", () => ({ httpsCallable: vi.fn() }));
vi.mock("firebase/firestore", () => ({
  collection: vi.fn((_db, ...ruta) => ruta.join("/")),
  query: vi.fn((ruta) => ruta),
  where: vi.fn(),
  doc: vi.fn((_db, ...ruta) => ruta.join("/")),
  addDoc: vi.fn(),
  setDoc: vi.fn(),
  deleteDoc: vi.fn(),
  serverTimestamp: () => "ahora",
  onSnapshot: vi.fn((ruta, alRecibir) => {
    oyentes[ruta] = alRecibir;
    return () => {};
  }),
}));

import { set } from "firebase/database";
import { addDoc, deleteDoc, setDoc } from "firebase/firestore";
import { httpsCallable } from "firebase/functions";
import ControlImagenes from "./ControlImagenes.jsx";
import { montar } from "../Navegacion/pruebas.utils.jsx";
import { ESTILOS_POR_DEFECTO } from "../Estilos/EstilosProyeccion.js";

const foto = (n) => ({ id: `f${n}`, data: () => ({ url: `https://x.test/${n}.jpg`, name: `foto${n}.jpg`, createdAt: { seconds: 10 - n } }) });

const abrir = ({ role = "Pastor", borrador, listas = [], app = {} } = {}) => {
  const dibujo = montar(<ControlImagenes />, {
    auth: { userData: { name: "Ana", role, groupId: "g1" } },
    app: { isDesktop: false, estilos: ESTILOS_POR_DEFECTO, imagenesHoy: [], setVisibleImagen: vi.fn(), visibleImagen: false, ...app },
  });
  act(() => {
    oyentes.imagenes({ forEach: (hacer) => [foto(1), foto(2)].forEach(hacer) });
    oyentes["iglesias/g1/listas"]({ docs: listas });
    if (borrador) oyentes["iglesias/g1/repertorio/actual"]({ data: () => ({ borradorImagenes: borrador }) });
  });
  return dibujo;
};
const pulsar = (nombre) => fireEvent.click(screen.getByRole("button", { name: nombre }));
const cajon = () => fireEvent.click(screen.getByRole("button", { name: "Ver lo que llevas" }));

beforeEach(() => vi.clearAllMocks());
afterEach(() => vi.unstubAllGlobals());

describe("Imágenes", () => {
  it("ofrece las cinco opciones y tocar una foto la proyecta", async () => {
    abrir();
    const grupo = screen.getByRole("group", { name: "Qué quieres hacer" });
    expect(within(grupo).getAllByRole("button").map((b) => b.textContent)).toEqual([
      "Crear carrusel",
      "Crear servicio",
      "Subir imágenes",
      "Buscar en internet",
      "Eliminar imágenes",
    ]);
    pulsar("Proyectar foto1.jpg");
    await waitFor(() => expect(set).toHaveBeenCalledWith("displayImage/g1", expect.objectContaining({ images: ["https://x.test/1.jpg"] })));
  });

  it("el operador con una prédica en pantalla no proyecta", () => {
    abrir({ role: "Operador", app: { predicaAlAire: true } });
    pulsar("Proyectar foto1.jpg");
    expect(set).not.toHaveBeenCalled();
  });

  it("un carrusel pide dos fotos, numeradas, y se crea sin proyectar", async () => {
    abrir();
    pulsar("Crear carrusel");
    pulsar("Elegir: foto2.jpg");
    cajon();
    const crear = () => screen.getAllByRole("button", { name: "Crear carrusel" }).at(-1);
    expect(crear().disabled).toBe(true);
    pulsar("Elegir: foto1.jpg");
    fireEvent.click(crear());
    await waitFor(() => expect(addDoc).toHaveBeenCalled());
    expect(addDoc.mock.calls[0][1]).toMatchObject({ tipo: "carrusel", medio: "imagenes", segundos: 5 });
    expect(addDoc.mock.calls[0][1].elementos.map((e) => e.id)).toEqual(["f2", "f1"]);
    expect(set).not.toHaveBeenCalled();
  });

  it("tocar una foto al crear un servicio la anota en lo que se prepara", () => {
    abrir();
    pulsar("Crear servicio");
    pulsar("Elegir: foto1.jpg");
    expect(setDoc.mock.calls[0][1].borradorImagenes.elementos.map((e) => e.id)).toEqual(["f1"]);
  });

  it("tocar la tarjeta de un servicio lo pone en el servicio", async () => {
    const servicio = { id: "s1", data: () => ({ tipo: "servicio", medio: "imagenes", nombre: "Domingo", elementos: [{ id: "f1", url: "https://x.test/1.jpg", name: "foto1.jpg" }] }) };
    abrir({ listas: [servicio] });
    pulsar("Servicios");
    expect(screen.getByRole("button", { name: "Volver a galería" })).toBeTruthy();
    pulsar("Usar servicio: Domingo");
    await waitFor(() => expect(setDoc).toHaveBeenCalled());
    expect(setDoc.mock.calls[0][1].imagenes.map((e) => e.id)).toEqual(["f1"]);
  });

  it("eliminar varias pregunta una sola vez y las borra", async () => {
    const { app } = abrir();
    pulsar("Eliminar imágenes");
    pulsar("Elegir: foto1.jpg");
    pulsar("Elegir: foto2.jpg");
    cajon();
    pulsar("Eliminar");
    await waitFor(() => expect(deleteDoc).toHaveBeenCalledTimes(2));
    expect(app.confirmAction).toHaveBeenCalledTimes(1);
  });

  it("al subir, nada se sube hasta tocar «Subir»", async () => {
    const { uploadBytes } = await import("firebase/storage");
    vi.stubGlobal("URL", Object.assign(URL, { createObjectURL: () => "blob:x", revokeObjectURL: () => {} }));
    abrir();
    pulsar("Subir imágenes");
    const entrada = screen.getByLabelText("Elegir de mi galería");
    fireEvent.change(entrada, { target: { files: [new File(["a"], "nueva.jpg", { type: "image/jpeg" })] } });
    expect(screen.getByRole("img", { name: "nueva.jpg" })).toBeTruthy();
    expect(uploadBytes).not.toHaveBeenCalled();
  });

  it("las fotos de internet elegidas se guardan juntas desde la barra", async () => {
    const pedidos = [];
    vi.mocked(httpsCallable).mockImplementation((_f, nombre) => async (datos) => {
      pedidos.push([nombre, datos]);
      return { data: { hayMas: false, imagenes: [{ id: 7, miniatura: "https://x.test/m.jpg", autor: "Eva" }] } };
    });
    abrir();
    pulsar("Buscar en internet");
    pulsar("Cielo");
    fireEvent.click(await screen.findByRole("button", { name: "Elegir imagen de Eva" }));
    cajon();
    pulsar("Guardar");
    await waitFor(() => expect(pedidos.at(-1)).toEqual(["guardarImagenPixabay", { tema: "cielo", pagina: 1, id: 7 }]));
  });

  it("el lápiz abre un servicio para corregirlo", () => {
    const servicio = { id: "s1", data: () => ({ tipo: "servicio", medio: "imagenes", nombre: "Domingo", elementos: [{ id: "f2", url: "https://x.test/2.jpg", name: "foto2.jpg" }] }) };
    abrir({ listas: [servicio] });
    pulsar("Servicios");
    pulsar("Editar Domingo");
    expect(setDoc.mock.calls[0][1].borradorImagenes).toMatchObject({ editando: { id: "s1", nombre: "Domingo" } });
  });
});
