import { beforeEach, describe, expect, it, vi } from "vitest";
import { act } from "@testing-library/react";

// Un RTDB falso: cada ruta guarda su oyente para poder «enviarle» datos.
const rtdb = vi.hoisted(() => ({ oyentes: {} }));
vi.mock("../Firebase/Firebase", () => ({ database: {}, auth: { currentUser: null } }));
vi.mock("firebase/database", () => ({
  ref: (_db, ruta) => ruta,
  onValue: (ruta, alRecibir) => {
    rtdb.oyentes[ruta] = alRecibir;
    return () => {
      delete rtdb.oyentes[ruta];
    };
  },
}));
vi.mock("../PantallaTemplo/usePresenciaPantalla.js", () => ({ usePresenciaPantalla: () => {} }));

import ControlDisplay from "./ControlDisplay.jsx";
import { montar } from "../Navegacion/pruebas.utils.jsx";
import { ESTILOS_POR_DEFECTO } from "../Estilos/EstilosProyeccion.js";

const URL_FOTO = "https://x.test/foto.jpg";
const enviar = (nodo, datos) => act(() => rtdb.oyentes[`${nodo}/g1`]({ val: () => datos }));
const abrir = (app = {}) =>
  montar(<ControlDisplay />, {
    auth: { userData: { name: "Ana", role: "Pastor", groupId: "g1" } },
    app: { estilos: ESTILOS_POR_DEFECTO, ...app },
  });
const completa = () => document.querySelector("[data-imagen-completa]");

beforeEach(() => {
  rtdb.oyentes = {};
  // jsdom no trae matchMedia; useScreenType lo usa para saber si es táctil.
  window.matchMedia = vi.fn(() => ({ matches: false }));
});

describe("ControlDisplay: el fondo que una prédica puso a su pantalla", () => {
  const FONDO_PIEZA = { fondoUrl: "https://x.test/f.jpg", fondoOscuro: 50 };
  const fondoPieza = () => document.querySelector("[data-imagen-completa] [data-imagen-entera]");

  it("va detrás del mensaje de la prédica, oscurecido, sin que lo controlen los botones", () => {
    const { container } = abrir({ visibleTexto: true, visibleImagen: false });
    enviar("displayMessage", { text: "Punto uno", display: "mensajePredica", ...FONDO_PIEZA });
    expect(fondoPieza().getAttribute("src")).toBe(FONDO_PIEZA.fondoUrl);
    expect(document.querySelector("[data-oscuro]").style.opacity).toBe("0.5");
    expect(container.textContent).toContain("Punto uno");
  });

  it("también detrás de un versículo de la prédica", () => {
    abrir({ visibleTexto: true });
    enviar("displayVersiculo", { text: "Porque…", cita: "Juan 3:16", display: "versiculo", ...FONDO_PIEZA });
    expect(fondoPieza().getAttribute("src")).toBe(FONDO_PIEZA.fondoUrl);
  });

  it("se va con su pantalla: un mensaje normal o sin fondo no lo lleva", () => {
    abrir({ visibleTexto: true });
    enviar("displayMessage", { text: "Punto uno", display: "mensajePredica", ...FONDO_PIEZA });
    expect(fondoPieza()).not.toBeNull();
    enviar("displayMessage", { text: "Otro", display: "mensajePredica", fondoUrl: "", fondoOscuro: 0 });
    expect(fondoPieza()).toBeNull();
    enviar("displayMessage", { text: "Normal", display: "mensaje" });
    expect(fondoPieza()).toBeNull();
  });

  it("sin texto encendido, no se ve", () => {
    abrir({ visibleTexto: false });
    enviar("displayMessage", { text: "Punto uno", display: "mensajePredica", ...FONDO_PIEZA });
    expect(fondoPieza()).toBeNull();
  });
});

describe("ControlDisplay: capas de fondo (video e imagen) y texto encima", () => {
  const VIDEO = { tipo: "fondo", url: "https://x.test/v.mp4", miniatura: "https://x.test/v.jpg", oscuro: 40 };
  const video = () => document.querySelector("[data-fondo]");
  const oscura = () => document.querySelector("[data-oscuro]");

  it("el video va detrás del texto y el texto se ve encima, oscurecido", () => {
    const { container } = abrir({ visibleTexto: true, visibleVideo: true });
    enviar("displayMessage", { text: "Bienvenidos", display: "mensaje" });
    enviar("displayVideo", VIDEO);
    expect(video().querySelector("video").getAttribute("src")).toBe(VIDEO.url);
    expect(container.textContent).toContain("Bienvenidos");
    expect(oscura().style.opacity).toBe("0.4");
    // Las capas van antes del contenido: quedan debajo.
    expect(video().compareDocumentPosition(container.querySelector(".absolute.inset-0.flex"))).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it("sin texto, el video se ve a todo brillo", () => {
    abrir({ visibleTexto: false, visibleVideo: true });
    enviar("displayMessage", { text: "Bienvenidos", display: "mensaje" });
    enviar("displayVideo", VIDEO);
    expect(video()).not.toBeNull();
    expect(oscura()).toBeNull();
  });

  it("«ninguno» o un video de YouTube en su lugar lo quitan", () => {
    abrir({ visibleTexto: true, visibleVideo: true });
    enviar("displayVideo", VIDEO);
    expect(video()).not.toBeNull();
    enviar("displayVideo", { tipo: "youtube", videoId: "abc123xyz00" });
    expect(video()).toBeNull();
    enviar("displayVideo", VIDEO);
    enviar("displayVideo", { tipo: "ninguno", url: "" });
    expect(video()).toBeNull();
  });

  it("con el video escondido no se ve", () => {
    abrir({ visibleTexto: true, visibleVideo: false });
    enviar("displayVideo", VIDEO);
    expect(video()).toBeNull();
  });

  it("la pantalla de espera lo tapa", () => {
    abrir({ visibleEspera: true, visibleVideo: true });
    enviar("displayVideo", VIDEO);
    expect(video()).toBeNull();
  });

  it("una imagen de fondo va detrás del texto, que se ve encima, oscurecido", () => {
    const { container } = abrir({ visibleImagen: true, visibleTexto: true });
    enviar("displayMessage", { text: "Bienvenidos", display: "mensaje" });
    enviar("displayImage", { type: "single", image: URL_FOTO, modo: "fondo" });
    enviar("displayVideo", { tipo: "ninguno", url: "", oscuro: 30 });
    expect(completa().querySelector("[data-imagen-entera]").getAttribute("src")).toBe(URL_FOTO);
    expect(container.textContent).toContain("Bienvenidos");
    expect(oscura().style.opacity).toBe("0.3");
  });

  it("sin «modo» (imágenes de antes) cuenta como fondo", () => {
    const { container } = abrir({ visibleImagen: true, visibleTexto: true });
    enviar("displayMessage", { text: "Bienvenidos", display: "mensaje" });
    enviar("displayImage", { type: "single", image: URL_FOTO });
    expect(container.textContent).toContain("Bienvenidos");
  });

  it("una imagen que es pieza (la de una prédica) tapa el texto y no se oscurece", () => {
    const { container } = abrir({ visibleImagen: true, visibleTexto: true });
    enviar("displayMessage", { text: "Bienvenidos", display: "mensaje" });
    enviar("displayImage", { type: "single", image: URL_FOTO, modo: "pieza" });
    expect(completa()).not.toBeNull();
    expect(container.textContent).not.toContain("Bienvenidos");
    expect(oscura()).toBeNull();
  });

  it("con la imagen apagada se ve el texto", () => {
    const { container } = abrir({ visibleImagen: false, visibleTexto: true });
    enviar("displayMessage", { text: "Bienvenidos", display: "mensaje" });
    enviar("displayImage", { type: "single", image: URL_FOTO, modo: "fondo" });
    expect(completa()).toBeNull();
    expect(container.textContent).toContain("Bienvenidos");
  });

  it("la imagen a pantalla completa va fuera del margen de seguridad", () => {
    const { container } = abrir({ visibleImagen: true, visibleTexto: false });
    enviar("displayImage", { type: "single", image: URL_FOTO, modo: "fondo" });
    expect(completa().parentElement).toBe(container.firstElementChild);
  });
});
