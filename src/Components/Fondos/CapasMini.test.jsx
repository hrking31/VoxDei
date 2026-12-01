import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import EscenaGuia from "../PantallaGuia/EscenaGuia.jsx";
import { ESTILOS_POR_DEFECTO } from "../Estilos/EstilosProyeccion.js";
import { MEDIDAS_POR_DEFECTO } from "../PantallaGuia/utilesGuia.js";

const VIDEO = { tipo: "video", url: "https://x.test/v.mp4", miniatura: "https://x.test/v.jpg", oscuro: 40, oculto: false };
const TEXTO = { tipo: "mensaje", contenido: "Bienvenidos" };
const dibujar = (props) => render(<EscenaGuia estilos={ESTILOS_POR_DEFECTO} medidas={MEDIDAS_POR_DEFECTO} {...props} />).container;

// La mini pantalla del panel copia las capas del templo: el fondo detrás, el texto encima.
describe("la mini pantalla con capas de fondo", () => {
  it("el video se dibuja como su portada (no se reproduce) detrás del texto, oscurecido", () => {
    const c = dibujar({ centro: TEXTO, fondo: VIDEO, oscuro: 40 });
    expect(c.querySelector("video")).toBeNull();
    expect(c.querySelector("[data-fondo] img").getAttribute("src")).toBe(VIDEO.miniatura);
    expect(c.querySelector("[data-oscuro]").style.opacity).toBe("0.4");
    expect(c.textContent).toContain("Bienvenidos");
  });

  it("una imagen de fondo también va detrás del texto, oscurecida", () => {
    const c = dibujar({ centro: TEXTO, imagenFondo: "https://x.test/i.jpg", oscuro: 25 });
    expect(c.querySelector("[data-imagen-entera]").getAttribute("src")).toBe("https://x.test/i.jpg");
    expect(c.querySelector("[data-oscuro]").style.opacity).toBe("0.25");
  });

  it("sin texto encima no se oscurece", () => {
    const c = dibujar({ centro: null, fondo: VIDEO, oscuro: 40 });
    expect(c.querySelector("[data-fondo]")).not.toBeNull();
    expect(c.querySelector("[data-oscuro]")).toBeNull();
  });

  it("sin capas no hay nada de eso", () => {
    const c = dibujar({ centro: TEXTO, fondo: null, imagenFondo: null, oscuro: 40 });
    expect(c.querySelector("[data-fondo]")).toBeNull();
    expect(c.querySelector("[data-oscuro]")).toBeNull();
  });
});
