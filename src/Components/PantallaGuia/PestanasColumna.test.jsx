import { describe, expect, it, vi } from "vitest";
import { fireEvent, screen } from "@testing-library/react";
import { montar } from "../Navegacion/pruebas.utils.jsx";
import PestanasColumna from "./PestanasColumna.jsx";
import { useEncenderTexto } from "../Hooks/useEncenderTexto.js";
import { onValue, set, update } from "firebase/database";

vi.mock("../Firebase/Firebase", () => ({ database: {}, db: {}, auth: {}, storage: {}, functions: {} }));
vi.mock("firebase/firestore", () => ({ collection: vi.fn(), doc: vi.fn(), setDoc: vi.fn(), deleteDoc: vi.fn(), query: vi.fn(), where: vi.fn(), serverTimestamp: vi.fn(), onSnapshot: vi.fn(() => () => {}) }));
vi.mock("firebase/storage", () => ({ ref: vi.fn(), deleteObject: vi.fn() }));
vi.mock("firebase/database", () => ({ ref: vi.fn((_db, ruta) => ruta), set: vi.fn(), update: vi.fn(), onValue: vi.fn(() => () => {}) }));

describe("useEncenderTexto", () => {
  function Prueba() {
    const encender = useEncenderTexto();
    return <button onClick={encender}>enviar</button>;
  }
  const probar = (visibleTexto) => {
    set.mockClear();
    const setVisibleTexto = vi.fn();
    const montado = montar(<Prueba />, { auth: { userData: { role: "Pastor", groupId: "g1" } }, app: { visibleTexto, setVisibleTexto } });
    screen.getByRole("button", { name: "enviar" }).click();
    montado.unmount();
    return setVisibleTexto;
  };

  it("enciende «Texto» si estaba apagado y, si no, no escribe nada", () => {
    expect(probar(false)).toHaveBeenCalledWith(true);
    expect(set.mock.calls[0][0]).toBe("displayVisibleTexto/g1");
    expect(probar(true)).not.toHaveBeenCalled();
    expect(set).not.toHaveBeenCalled();
  });
});

describe("el control de YouTube en «Videos»", () => {
  const abrir = (video, rol = "Pastor", app = {}) => {
    update.mockClear();
    onValue.mockImplementation((ruta, alRecibir) => {
      if (ruta === "displayVideo/g1") alRecibir({ val: () => video });
      return () => {};
    });
    return montar(<PestanasColumna inicial="videos" />, { auth: { userData: { name: "Ana", role: rol, groupId: "g1" } }, app: { imagenesHoy: [], visibleVideo: true, ...app } });
  };
  const YOUTUBE = { tipo: "youtube", videoId: "abc123xyz00", titulo: "Alabanza", estado: "pausado", posicion: 65 };
  const control = () => screen.queryByRole("group", { name: "Control del video de YouTube" });

  it("sale con un video de YouTube, solo en «Videos», y lo reproduce", () => {
    abrir(YOUTUBE);
    expect(control()).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Reproducir" }));
    expect(update).toHaveBeenCalledWith("displayVideo/g1", expect.objectContaining({ estado: "reproduciendo", posicion: 65 }));
    fireEvent.click(screen.getByRole("button", { name: "Imágenes" }));
    expect(control()).toBeNull();
  });

  it("no sale con un video de fondo ni sin video", () => {
    const { unmount } = abrir({ tipo: "fondo", url: "https://x/v.mp4" });
    expect(control()).toBeNull();
    unmount();
    abrir(null);
    expect(control()).toBeNull();
  });

  it("con YouTube seleccionado «Videos» no lleva «Oscurecer»; «Imágenes», con una al aire, sí", () => {
    abrir(YOUTUBE, "Pastor", { visibleImagen: true, visibleVideo: false });
    const barra = () => screen.queryByRole("region", { name: "Oscurecer el fondo" });
    expect(control()).toBeTruthy();
    expect(barra()).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Imágenes" }));
    expect(barra()).toBeTruthy();
  });

  it("con un video de fondo al aire sí sale «Oscurecer»", () => {
    abrir({ tipo: "fondo", url: "https://x/v.mp4" });
    expect(screen.getByRole("region", { name: "Oscurecer el fondo" })).toBeTruthy();
  });

  it("el operador con una prédica en pantalla no escribe", () => {
    abrir(YOUTUBE, "Operador", { predicaAlAire: true });
    fireEvent.click(screen.getByRole("button", { name: "Reproducir" }));
    expect(update).not.toHaveBeenCalled();
  });
});
