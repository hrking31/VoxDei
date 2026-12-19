import { beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { Route, Routes } from "react-router-dom";
import { set } from "firebase/database";

vi.mock("../Firebase/Firebase", () => ({ database: {}, db: {}, auth: {}, storage: {}, functions: {} }));
vi.mock("firebase/database", () => ({ ref: vi.fn((_db, ruta) => ruta), set: vi.fn(), update: vi.fn(), onValue: vi.fn(() => () => {}) }));
vi.mock("firebase/firestore", () => ({
  collection: vi.fn(() => "coleccion"),
  doc: vi.fn(() => "documento"),
  addDoc: vi.fn(),
  setDoc: vi.fn(),
  deleteDoc: vi.fn(),
  serverTimestamp: vi.fn(),
  // La canción llega como un documento; la lista de videos, como una colección vacía.
  onSnapshot: vi.fn((origen, alRecibir) => {
    if (origen === "documento") alRecibir({ exists: () => true, id: "c1", data: () => ({ titulo: "Santo", diapositivas: ["Santo, santo"] }) });
    else alRecibir({ docs: [] });
    return () => {};
  }),
}));

import BotonImagen from "./BotonImagen.jsx";
import ControlMessage from "../ControlMessage/Controlmessage.jsx";
import ControlTicker from "../ControlTicker/ControlTicker.jsx";
import ControlCancionProyectar from "../ControlCancionProyectar/ControlCancionProyectar.jsx";
import ControlVideo from "../ControlVideo/ControlVideo.jsx";
import { montar } from "../Navegacion/pruebas.utils.jsx";
import { ESTILOS_POR_DEFECTO } from "../Estilos/EstilosProyeccion.js";

// Vistas del celular: sin la columna derecha del computador (esa se prueba en
// PantallaGuia/BarraDeVista.test.jsx). Video muestra sus botones en el
// encabezado; las demás, en el menú del ojo.
const VISTAS = [
  { nombre: "Mensajes", ui: <ControlMessage />, conMenu: true },
  { nombre: "Ticker", ui: <ControlTicker />, conMenu: true },
  {
    nombre: "Canciones",
    ui: (
      <Routes>
        <Route path="/ViewCancion/:id" element={<ControlCancionProyectar />} />
      </Routes>
    ),
    ruta: "/ViewCancion/c1",
    conMenu: true,
  },
  { nombre: "Video", ui: <ControlVideo />, conMenu: false },
];

// Toca «Imagen», abriendo antes el menú del ojo si la vista lo usa.
const tocarImagen = ({ conMenu }) => {
  if (conMenu) {
    fireEvent.click(screen.getByRole("button", { name: "Mostrar u ocultar partes de la pantalla" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Imagen" }));
  } else fireEvent.click(screen.getByRole("button", { name: "Imagen" }));
};

const abrir = ({ ui, ruta }, app = {}, auth = {}) =>
  montar(ui, {
    ruta,
    auth: { userData: { name: "Ana", role: "Pastor", groupId: "g1" }, ...auth },
    app: {
      isDesktop: false,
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
      ...app,
    },
  });

const escritoEnImagen = () => set.mock.calls.filter(([ruta]) => ruta === "displayVisibleImagen/g1").map(([, datos]) => datos.visibleImagen);

beforeEach(() => set.mockClear());

describe("BotonImagen", () => {
  it("va gris con la imagen apagada y azul encendida", () => {
    montar(<BotonImagen visible={false} onClick={() => {}} />);
    expect(screen.getByRole("button", { name: "Imagen" }).querySelector("svg").getAttribute("class")).toContain("text-app-muted");
    cleanup();
    montar(<BotonImagen visible onClick={() => {}} tamano="w-7 h-7" />);
    const icono = screen.getByRole("button", { name: "Imagen" }).querySelector("svg").getAttribute("class");
    expect(icono).toContain("text-app-azul");
    expect(icono).toContain("w-7");
  });
});

describe.each(VISTAS)("el botón Imagen en $nombre", (vista) => {
  it("muestra la imagen con su interruptor y esconde el video", () => {
    const { app } = abrir(vista);
    set.mockClear();
    tocarImagen(vista);
    expect(app.setVisibleImagen).toHaveBeenCalledWith(true);
    expect(escritoEnImagen()).toEqual([true]);
    // Imagen y Video se excluyen
    expect(set.mock.calls.map(([ruta]) => ruta)).toEqual(["displayVisibleImagen/g1", "displayVisibleVideo/g1"]);
    expect(set.mock.calls[1][1].visibleVideo).toBe(false);
  });

  it("encendida, al tocarlo la quita", () => {
    const { app } = abrir(vista, { visibleImagen: true });
    set.mockClear();
    tocarImagen(vista);
    expect(app.setVisibleImagen).toHaveBeenCalledWith(false);
    expect(escritoEnImagen()).toEqual([false]);
  });

  it("el operador con una prédica en pantalla no cambia nada", () => {
    const { app } = abrir(vista, { predicaAlAire: true }, { userData: { name: "Beto", role: "Operador", groupId: "g1" } });
    set.mockClear();
    tocarImagen(vista);
    expect(app.setVisibleImagen).not.toHaveBeenCalled();
    expect(set).not.toHaveBeenCalled();
  });
});
