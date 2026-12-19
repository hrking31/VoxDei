import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import MiniaturaPantalla from "./MiniaturaPantalla.jsx";
import { ESTILOS_POR_DEFECTO } from "../Estilos/EstilosProyeccion.js";

const medidas = { ancho: 1920, alto: 1080, tipo: "proyector" };
afterEach(cleanup);

describe("MiniaturaPantalla", () => {
  it("de mensaje es la pantalla entera, con su proporción", () => {
    const { container } = render(<MiniaturaPantalla texto="Hola" medidas={medidas} estilos={ESTILOS_POR_DEFECTO} />);
    const caja = container.querySelector("[data-miniatura]");
    expect(caja.style.aspectRatio.replace(/\s/g, "")).toBe("1920/1080");
    expect(caja.querySelector("[data-escena-ticker]")).toBeNull();
  });

  it("de ticker es solo la barra, con los colores del ticker y el anuncio completo, sin la pantalla", () => {
    const estilos = { ...ESTILOS_POR_DEFECTO, ticker: { ...ESTILOS_POR_DEFECTO.ticker, colorFondo: "#112233", colorTexto: "#ffeedd" } };
    const { container } = render(<MiniaturaPantalla texto="Reunión el viernes" deTicker medidas={medidas} estilos={estilos} />);
    const barra = container.querySelector("[data-miniatura]");
    expect(barra.hasAttribute("data-escena-ticker")).toBe(true);
    expect(barra.textContent).toBe("Reunión el viernes");
    expect(barra.style.backgroundColor).toBe("rgb(17, 34, 51)");
    expect(barra.style.color).toBe("rgb(255, 238, 221)");
    expect(barra.style.aspectRatio).toBe("");
    expect(container.querySelector("[data-escena-guia]")).toBeNull();
  });
});
