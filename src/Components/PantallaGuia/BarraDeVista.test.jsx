import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen, within } from "@testing-library/react";
import { Route, Routes } from "react-router-dom";
import { set } from "firebase/database";

vi.mock("../Firebase/Firebase", () => ({ database: {}, db: {}, auth: {}, storage: {}, functions: {} }));
vi.mock("firebase/database", () => ({ ref: vi.fn((_db, ruta) => ruta), set: vi.fn(), update: vi.fn(), onValue: vi.fn(() => () => {}) }));
vi.mock("firebase/storage", () => ({ ref: vi.fn(), deleteObject: vi.fn(), uploadBytes: vi.fn(), getDownloadURL: vi.fn() }));
vi.mock("firebase/firestore", () => ({
  collection: vi.fn(() => "coleccion"),
  query: vi.fn(() => "consulta"),
  where: vi.fn(),
  doc: vi.fn(() => "documento"),
  addDoc: vi.fn(),
  setDoc: vi.fn(),
  deleteDoc: vi.fn(),
  serverTimestamp: vi.fn(),
  // Un documento llega como canción; lo demás, como una colección vacía.
  onSnapshot: vi.fn((origen, alRecibir) => {
    if (origen === "documento") {
      alRecibir({ exists: () => true, id: "c1", data: () => ({ titulo: "Santo", diapositivas: ["Santo, santo"] }) });
    } else alRecibir({ docs: [], forEach: () => {} });
    return () => {};
  }),
}));

import BotonesTemplo from "./BotonesTemplo.jsx";
import { AccionesGuiaContext } from "./AccionesGuia.js";
import ControlMessage from "../ControlMessage/Controlmessage.jsx";
import ControlTicker from "../ControlTicker/ControlTicker.jsx";
import ControlImagenes from "../ControlImagenes/ControlImagenes.jsx";
import ControlVideo from "../ControlVideo/ControlVideo.jsx";
import ControlCanciones from "../ControlCanciones/ControlCanciones.jsx";
import ControlCancionProyectar from "../ControlCancionProyectar/ControlCancionProyectar.jsx";
import { montar } from "../Navegacion/pruebas.utils.jsx";
import { ESTILOS_POR_DEFECTO } from "../Estilos/EstilosProyeccion.js";

const VISTAS = [
  { nombre: "Mensajes", ui: <ControlMessage /> },
  { nombre: "Ticker", ui: <ControlTicker /> },
  { nombre: "Imágenes", ui: <ControlImagenes /> },
  { nombre: "Video", ui: <ControlVideo /> },
  { nombre: "Lista de canciones", ui: <ControlCanciones /> },
  {
    nombre: "Canción abierta",
    ui: (
      <Routes>
        <Route path="/ViewCancion/:id" element={<ControlCancionProyectar />} />
        <Route path="/ViewCanciones" element={null} />
      </Routes>
    ),
    ruta: "/ViewCancion/c1",
  },
];

const ranuras = [];
afterEach(() => ranuras.splice(0).forEach((r) => r.remove()));
beforeEach(() => set.mockClear());

const appBase = () => ({
  messageItems: [],
  tickerItems: [],
  ritmoTicker: "auto",
  setRitmoTicker: vi.fn(),
  estilos: ESTILOS_POR_DEFECTO,
  visibleTitulo: false,
  visibleTexto: true,
  visibleTicker: false,
  visibleImagen: false,
  visibleVideo: false,
  setVisibleTitulo: vi.fn(),
  setVisibleTexto: vi.fn(),
  setVisibleTicker: vi.fn(),
  setVisibleImagen: vi.fn(),
  setVisibleVideo: vi.fn(),
});

// Como en el computador: con la ranura de la columna derecha montada.
function abrir({ ui, ruta }, { app = {}, isDesktop = true } = {}) {
  const ranura = document.createElement("div");
  document.body.appendChild(ranura);
  ranuras.push(ranura);
  const montado = montar(<AccionesGuiaContext.Provider value={ranura}>{ui}</AccionesGuiaContext.Provider>, {
    ruta,
    auth: { userData: { name: "Ana", role: "Pastor", groupId: "g1" } },
    app: { ...appBase(), isDesktop, ...app },
  });
  return { ...montado, ranura };
}

const escrito = () => set.mock.calls.map(([ruta, datos]) => [ruta, Object.values(datos)[0]]);

describe.each(VISTAS)("columna derecha en $nombre", (vista) => {
  it("en el computador lleva los cinco botones y no queda la barra de arriba", () => {
    const { ranura, container } = abrir(vista);
    const grupo = within(ranura).getByRole("group", { name: "Qué se ve en el templo" });
    expect([...grupo.querySelectorAll("button")].map((b) => b.textContent)).toEqual(["Título", "Texto", "Imagen", "Video", "Ticker", "Ocultar"]);
    expect(container.querySelector("h1")).toBeNull();
    expect(container.querySelector(".sticky.border-b")).toBeNull();
    expect(within(container).queryByRole("button", { name: "Mostrar u ocultar partes de la pantalla" })).toBeNull();
  });

  it("Imagen escribe su interruptor", () => {
    const { ranura, app } = abrir(vista);
    set.mockClear();
    fireEvent.click(ranura.querySelector('[data-visible="imagen"]'));
    expect(app.setVisibleImagen).toHaveBeenCalledWith(true);
    // Imagen y Video se excluyen
    expect(escrito()).toEqual([
      ["displayVisibleImagen/g1", true],
      ["displayVisibleVideo/g1", false],
    ]);
  });

  it("en el celular no usa la columna", () => {
    const { ranura } = abrir(vista, { isDesktop: false });
    expect(ranura.childElementCount).toBe(0);
  });
});

describe("lo propio de cada vista", () => {
  const vista = (nombre) => VISTAS.find((v) => v.nombre === nombre);

  it.each([
    ["Mensajes", ["Imágenes", "Videos"], "Imágenes"],
    ["Imágenes", ["Imágenes", "Videos"], "Imágenes"],
    ["Video", ["Imágenes", "Videos"], "Videos"],
    ["Lista de canciones", ["Canciones", "Imágenes", "Videos"], "Canciones"],
  ])("%s lleva su selector y abre en lo suyo", (nombre, nombres, abierta) => {
    const { ranura } = abrir(vista(nombre));
    const botones = [...within(ranura).getByRole("group", { name: "Qué muestra la columna" }).querySelectorAll("button")];
    expect(botones.map((b) => b.textContent)).toEqual(nombres);
    expect(botones.find((b) => b.getAttribute("aria-pressed") === "true").textContent).toBe(abierta);
  });

  it("Ticker no lleva selector", () => {
    const { ranura } = abrir(vista("Ticker"));
    expect(within(ranura).queryByRole("group", { name: "Qué muestra la columna" })).toBeNull();
  });

  it("Mensajes y Ticker conservan lo de escribir en el centro", () => {
    for (const nombre of ["Mensajes", "Ticker"]) {
      const { container, unmount } = abrir(vista(nombre));
      expect(within(container).getByRole("textbox", { name: nombre === "Ticker" ? "Anuncio" : "Mensaje" })).toBeTruthy();
      expect(within(container).getByRole("button", { name: "Proyectar" })).toBeTruthy();
      expect(within(container).getByRole("button", { name: "Limpiar" })).toBeTruthy();
      unmount();
    }
  });

  it("Imágenes conserva sus opciones en la barra izquierda, sin el icono suelto", () => {
    const { container } = abrir(vista("Imágenes"));
    const teclas = within(container).getByRole("group", { name: "Qué quieres hacer" });
    expect([...teclas.querySelectorAll("button")].map((b) => b.textContent)).toEqual(["Crear carrusel", "Crear servicio", "Subir imágenes", "Buscar en internet", "Eliminar imágenes"]);
    expect(within(container).queryByTitle("Mostrar la imagen en la pantalla")).toBeNull();
  });

  it("Video tiene un solo botón de video en la columna", () => {
    const { ranura } = abrir(vista("Video"), { app: { visibleVideo: true } });
    const nombres = within(ranura).getAllByRole("button").map((b) => b.textContent);
    expect(nombres.filter((nombre) => /video/i.test(nombre))).toEqual(["Video", "Videos"]);
  });

  it("la lista de canciones lleva «Agregar canción» en la barra izquierda", () => {
    const { container } = abrir(vista("Lista de canciones"));
    fireEvent.click(within(container).getByRole("button", { name: "Agregar canción" }));
    expect(screen.getByPlaceholderText("Título de la canción")).toBeTruthy();
  });

  it("la canción abierta lleva la barra de opciones a la izquierda y ningún «Ver lista»", () => {
    const { ranura, container } = abrir(vista("Canción abierta"));
    expect(within(ranura).queryByRole("button", { name: "Ver lista" })).toBeNull();
    expect(within(container).getByRole("group", { name: "Qué quieres hacer" })).toBeTruthy();
    expect(within(container).getByText("Santo, santo")).toBeTruthy();
  });
});

describe("Ocultar y Mostrar", () => {
  const montarBotones = (app) =>
    montar(<BotonesTemplo />, { auth: { userData: { name: "Ana", role: "Pastor", groupId: "g1" } }, app: { ...appBase(), ...app } });

  it("Mostrar devuelve lo que había, aunque los botones se hayan vuelto a crear al cambiar de sección", () => {
    const antesDeOcultar = { current: null };
    const primera = montarBotones({ antesDeOcultar, visibleTexto: false, visibleImagen: true, visibleTicker: true });
    fireEvent.click(screen.getByRole("button", { name: "Ocultar" }));
    primera.unmount();

    set.mockClear();
    montarBotones({ antesDeOcultar, visibleTexto: false });
    fireEvent.click(screen.getByRole("button", { name: "Mostrar" }));
    expect(escrito()).toEqual([
      ["displayVisibleImagen/g1", true],
      ["displayVisibleVideo/g1", false],
      ["displayVisibleTicker/g1", true],
    ]);
  });

  it("el operador con una prédica en pantalla no escribe nada", () => {
    montar(<BotonesTemplo />, { auth: { userData: { name: "Beto", role: "Operador", groupId: "g1" } }, app: { ...appBase(), predicaAlAire: true } });
    fireEvent.click(screen.getByRole("button", { name: "Ocultar" }));
    expect(set).not.toHaveBeenCalled();
  });
});
