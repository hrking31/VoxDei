import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, screen } from "@testing-library/react";

vi.mock("../Firebase/Firebase", () => ({ database: {}, db: {}, auth: {}, storage: {}, functions: {} }));
vi.mock("firebase/database", () => ({ ref: vi.fn((_db, ruta) => ruta), set: vi.fn(), update: vi.fn(), onValue: vi.fn(() => () => {}) }));
vi.mock("firebase/firestore", () => ({
  collection: vi.fn(() => "coleccion"),
  doc: vi.fn(() => "documento"),
  addDoc: vi.fn(),
  deleteDoc: vi.fn(),
  serverTimestamp: vi.fn(),
  // Los enlaces de YouTube guardados: una colección con un video.
  onSnapshot: vi.fn((_origen, alRecibir) => {
    // `data` es para lo que lee un solo documento (el repertorio): vacío.
    alRecibir({ data: () => undefined, docs: [{ id: "v1", data: () => ({ titulo: "Alabanza del domingo", videoId: "abc123xyz00", url: "https://youtu.be/abc123xyz00" }) }] });
    return () => {};
  }),
}));
// El buscador de Pixabay tiene sus propias pruebas (Imagenes/BuscadorVideos.test.jsx).
vi.mock("../Imagenes/BuscadorVideos.jsx", () => ({ default: () => <div data-buscador-videos>Buscador de videos de fondo</div> }));

import ControlVideo from "./ControlVideo.jsx";
import { montar } from "../Navegacion/pruebas.utils.jsx";
import { ESTILOS_POR_DEFECTO } from "../Estilos/EstilosProyeccion.js";

afterEach(cleanup);

const abrir = () =>
  montar(<ControlVideo />, {
    auth: { userData: { name: "Ana", role: "Pastor", groupId: "g1" } },
    app: { isDesktop: false, estilos: ESTILOS_POR_DEFECTO, visibleVideo: false, setVisibleVideo: vi.fn(), visibleImagen: false, setVisibleImagen: vi.fn() },
  });
const grupo = () => screen.getByRole("group", { name: "Origen de los videos" });
const buscador = () => document.querySelector("[data-buscador-videos]");
// La parte de YouTube se esconde con `hidden` (no se desmonta: conserva lo escrito).
const parteYouTube = () => screen.getByText("Agregar un video").closest("[hidden], div:not([hidden])").parentElement.parentElement;

describe("Video: de YouTube o de fondo", () => {
  it("ofrece las dos opciones y arranca en los enlaces de YouTube", () => {
    abrir();
    const nombres = [...grupo().querySelectorAll("button")].map((b) => b.textContent);
    expect(nombres).toEqual(["Videos de YouTube", "Videos de fondo"]);
    expect(screen.getByRole("button", { name: "Videos de YouTube" }).getAttribute("aria-pressed")).toBe("true");
    expect(buscador()).toBeNull();
    expect(screen.getByText("Alabanza del domingo")).toBeTruthy();
  });

  it("«Videos de fondo» trae el buscador y guardados de Pixabay, y esconde los enlaces de YouTube", () => {
    abrir();
    fireEvent.click(screen.getByRole("button", { name: "Videos de fondo" }));
    expect(buscador()).not.toBeNull();
    expect(screen.getByRole("button", { name: "Videos de fondo" }).getAttribute("aria-pressed")).toBe("true");
    expect(parteYouTube().hidden).toBe(true);
  });

  it("volver a YouTube muestra sus enlaces sin perder lo que se estaba escribiendo", () => {
    abrir();
    const campo = screen.getByPlaceholderText("Nombre para reconocerlo");
    fireEvent.change(campo, { target: { value: "Mi video" } });
    fireEvent.click(screen.getByRole("button", { name: "Videos de fondo" }));
    fireEvent.click(screen.getByRole("button", { name: "Videos de YouTube" }));
    expect(buscador()).toBeNull();
    expect(parteYouTube().hidden).toBe(false);
    expect(screen.getByPlaceholderText("Nombre para reconocerlo").value).toBe("Mi video");
  });
});
