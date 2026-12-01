import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render } from "@testing-library/react";
import ImagenCompleta from "./ImagenCompleta.jsx";
import EscenaGuia from "../PantallaGuia/EscenaGuia.jsx";
import { ESTILOS_POR_DEFECTO } from "../Estilos/EstilosProyeccion.js";
import { MEDIDAS_POR_DEFECTO } from "../PantallaGuia/utilesGuia.js";

afterEach(cleanup);

const URL_FOTO = "https://x.test/foto.jpg";
const completa = () => document.querySelector("[data-imagen-completa]");

describe("ImagenCompleta", () => {
  it("cubre toda la pantalla y muestra la imagen entera, sin recortar", () => {
    render(<ImagenCompleta src={URL_FOTO} alt="Anuncio" />);
    expect(completa().className).toContain("inset-0");
    const entera = completa().querySelector("[data-imagen-entera]");
    expect(entera.getAttribute("src")).toBe(URL_FOTO);
    expect(entera.getAttribute("alt")).toBe("Anuncio");
    expect(entera.className).toContain("object-contain");
    expect(entera.className).toContain("h-full w-full");
  });

  it("rellena lo que sobra con la misma imagen desenfocada, oculta a los lectores", () => {
    render(<ImagenCompleta src={URL_FOTO} />);
    const relleno = completa().querySelector("[data-imagen-relleno]");
    expect(relleno.getAttribute("src")).toBe(URL_FOTO);
    expect(relleno.getAttribute("aria-hidden")).toBe("true");
    expect(relleno.className).toContain("object-cover");
    expect(relleno.className).toContain("blur-2xl");
  });
});

// jsdom no carga imágenes ni mide cajas: se simulan las medidas y el aviso de «cargó».
function cargarCon({ imagen, pantalla }) {
  render(<ImagenCompleta src={URL_FOTO} />);
  const marco = completa();
  Object.defineProperty(marco, "clientWidth", { configurable: true, value: pantalla[0] });
  Object.defineProperty(marco, "clientHeight", { configurable: true, value: pantalla[1] });
  const foto = marco.querySelector("[data-imagen-entera]");
  Object.defineProperty(foto, "naturalWidth", { configurable: true, value: imagen[0] });
  Object.defineProperty(foto, "naturalHeight", { configurable: true, value: imagen[1] });
  fireEvent.load(foto);
  return foto;
}

describe("ImagenCompleta: llena la pantalla si la forma lo permite", () => {
  it("una foto horizontal parecida la llena: sin franjas ni imagen desenfocada de relleno", () => {
    const foto = cargarCon({ imagen: [1280, 853], pantalla: [1920, 1080] });
    expect(completa().getAttribute("data-ajuste")).toBe("llena");
    expect(foto.className).toContain("object-cover");
    expect(foto.className).not.toContain("object-contain");
    expect(completa().querySelector("[data-imagen-relleno]")).toBeNull();
  });

  it("una vertical de celular se ve entera, sobre su propia copia desenfocada", () => {
    const foto = cargarCon({ imagen: [1080, 1920], pantalla: [1920, 1080] });
    expect(completa().getAttribute("data-ajuste")).toBe("entera");
    expect(foto.className).toContain("object-contain");
    expect(completa().querySelector("[data-imagen-relleno]")).not.toBeNull();
  });
});

describe("EscenaGuia con imagen", () => {
  const escena = (contenido) => (
    <EscenaGuia
      centro={{ tipo: "imagen", contenido }}
      titulo="Título"
      ticker=""
      estilos={ESTILOS_POR_DEFECTO}
      medidas={MEDIDAS_POR_DEFECTO}
    />
  );

  it("la imagen va fuera del margen y debajo del título", () => {
    render(escena({ url: URL_FOTO }));
    const raiz = document.querySelector("[data-escena-guia]");
    expect(completa().parentElement).toBe(raiz);
    expect(raiz.firstElementChild).toBe(completa());
    expect(raiz.querySelectorAll("img")).toHaveLength(2);
  });

  it("la miniatura de un video sigue en el centro", () => {
    render(escena({ url: URL_FOTO, video: true }));
    expect(completa()).toBeNull();
    expect(document.querySelectorAll("img")).toHaveLength(1);
  });
});
