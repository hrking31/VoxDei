import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";

// Subir y elegir imágenes tienen sus propias pruebas; aquí solo importa lo que devuelve.
vi.mock("./ElegirImagen.jsx", () => ({
  default: ({ onElegida }) => (
    <button type="button" onClick={() => onElegida({ url: "https://x.test/nueva.jpg", nombre: "Nueva" })}>
      Elegir imagen de prueba
    </button>
  ),
}));

import FondosPredica, { MarcaFondo } from "./FondosPredica.jsx";

// Sin `globals`, Testing Library no limpia solo entre pruebas.
afterEach(cleanup);

const FONDO = { id: "a", url: "https://x.test/a.jpg", nombre: "Cielo", oscuro: 40, piezas: ["p1"] };
const OTRO = { id: "b", url: "https://x.test/b.jpg", nombre: "Mar", oscuro: 20, piezas: ["p2"] };
const PIEZAS = [
  { id: "p1", tipo: "titulo", contenido: "La fe" },
  { id: "p2", tipo: "versiculo", contenido: { cita: "Juan 3:16", texto: "Porque…" } },
  { id: "p3", tipo: "mensaje", contenido: "Hola iglesia" },
  { id: "p4", tipo: "imagen", contenido: { url: "https://x.test/foto.jpg", nombre: "Foto" } },
];
const NUMEROS = { p1: "I." };

// `onCambiar` recibe una función sobre la prédica actual, como en ControlPredica.
function abrir(fondos = [FONDO]) {
  const predica = { piezas: PIEZAS, fondos };
  const onCambiar = vi.fn();
  render(<FondosPredica predica={predica} numeros={NUMEROS} onCambiar={onCambiar} showNotif={vi.fn()} />);
  fireEvent.click(screen.getByRole("button", { name: /^Fondos de la prédica/ }));
  // Lo que quedaría en la prédica al pulsar «Aplicar».
  const aplicado = () => {
    fireEvent.click(screen.getByRole("button", { name: "Aplicar" }));
    return onCambiar.mock.calls.at(-1)?.[0](predica).fondos;
  };
  return { onCambiar, aplicado };
}
const seccion = (nombre) => screen.getByRole("region", { name: `Fondo ${nombre}` });

describe("Fondos de la prédica (Preparar)", () => {
  it("el botón dice cuántos fondos hay", () => {
    render(<FondosPredica predica={{ piezas: PIEZAS, fondos: [FONDO] }} numeros={NUMEROS} onCambiar={vi.fn()} showNotif={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Fondos de la prédica (1)" }).textContent).toBe("Fondos · 1");
  });

  it("lista las pantallas (sin las imágenes) con las del fondo marcadas", () => {
    abrir();
    const casillas = within(seccion("Cielo")).getAllByRole("checkbox");
    expect(casillas).toHaveLength(3);
    expect(within(seccion("Cielo")).getByText("I. La fe")).toBeTruthy();
    expect(within(seccion("Cielo")).getByText("Juan 3:16")).toBeTruthy();
    expect(casillas.map((c) => c.checked)).toEqual([true, false, false]);
    expect(within(seccion("Cielo")).getByText("1 pantalla marcada · 2 libres")).toBeTruthy();
  });

  it("nada cambia en la prédica hasta pulsar «Aplicar»", () => {
    const { onCambiar, aplicado } = abrir();
    fireEvent.click(screen.getByRole("checkbox", { name: "Hola iglesia" }));
    expect(onCambiar).not.toHaveBeenCalled();
    expect(aplicado().find((f) => f.id === "a").piezas).toEqual(["p1", "p3"]);
  });

  it("«Cancelar» y la X descartan los cambios", () => {
    const { onCambiar } = abrir();
    fireEvent.click(screen.getByRole("checkbox", { name: "Hola iglesia" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /^Fondos de la prédica/ }));
    fireEvent.click(screen.getByRole("button", { name: "Quitar fondo" }));
    fireEvent.click(screen.getByRole("button", { name: "Cerrar sin aplicar" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(onCambiar).not.toHaveBeenCalled();
  });

  it("«Aplicar» no se puede pulsar sin cambios, y con cambios cierra la ventana", () => {
    const { aplicado } = abrir();
    expect(screen.getByRole("button", { name: "Aplicar" }).disabled).toBe(true);
    expect(screen.getByText("Sin cambios")).toBeTruthy();
    fireEvent.click(screen.getByRole("checkbox", { name: "Hola iglesia" }));
    expect(screen.getByRole("button", { name: "Aplicar" }).disabled).toBe(false);
    expect(screen.getByText("Hay cambios sin aplicar")).toBeTruthy();
    aplicado();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("con cambios sin aplicar, Escape y tocar fuera no cierran; sin cambios, sí", () => {
    abrir();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: /^Fondos de la prédica/ }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Hola iglesia" }));
    fireEvent.keyDown(window, { key: "Escape" });
    fireEvent.click(screen.getByRole("dialog").parentElement);
    expect(screen.queryByRole("dialog")).not.toBeNull();
  });

  it("«Todas» y «Ninguna»", () => {
    const { aplicado } = abrir();
    fireEvent.click(screen.getByRole("button", { name: "Todas" }));
    fireEvent.click(screen.getByRole("button", { name: "Ninguna" }));
    fireEvent.click(screen.getByRole("button", { name: "Todas" }));
    expect(aplicado()[0].piezas.sort()).toEqual(["p1", "p2", "p3"]);
  });

  it("la barra oscurece solo ese fondo", () => {
    const { aplicado } = abrir();
    fireEvent.change(screen.getByRole("slider"), { target: { value: "70" } });
    expect(aplicado()[0].oscuro).toBe(70);
  });

  it("agrega un fondo con la imagen elegida, sin pantallas todavía", () => {
    const { aplicado } = abrir([]);
    fireEvent.click(screen.getByRole("button", { name: "Elegir imagen de prueba" }));
    const fondos = aplicado();
    expect(fondos).toHaveLength(1);
    expect(fondos[0]).toMatchObject({ url: "https://x.test/nueva.jpg", nombre: "Nueva", piezas: [] });
  });

  it("quita un fondo", () => {
    const { aplicado } = abrir();
    fireEvent.click(screen.getByRole("button", { name: "Quitar fondo" }));
    expect(aplicado()).toEqual([]);
  });

  it("una pantalla que ya tiene fondo NO sale en la lista de los demás", () => {
    abrir([FONDO, OTRO]);
    // El Cielo lleva p1; el Mar, p2: cada uno ve la suya y la que falta (p3), no la del otro.
    expect(within(seccion("Cielo")).getAllByRole("checkbox").map((c) => c.getAttribute("id") ?? c.parentElement.textContent)).toEqual(["I. La fe", "Hola iglesia"]);
    expect(within(seccion("Mar")).getAllByRole("checkbox").map((c) => c.parentElement.textContent)).toEqual(["Juan 3:16", "Hola iglesia"]);
  });

  it("al marcar una pantalla libre en un fondo, desaparece de la lista del otro", () => {
    abrir([FONDO, OTRO]);
    fireEvent.click(within(seccion("Mar")).getByRole("checkbox", { name: "Hola iglesia" }));
    expect(within(seccion("Cielo")).getAllByRole("checkbox").map((c) => c.parentElement.textContent)).toEqual(["I. La fe"]);
  });

  it("cuando todas tienen fondo, el otro lo dice en vez de mostrar una lista vacía", () => {
    abrir([{ ...FONDO, piezas: ["p1", "p2", "p3"] }, { ...OTRO, piezas: [] }]);
    expect(within(seccion("Mar")).queryAllByRole("checkbox")).toHaveLength(0);
    expect(within(seccion("Mar")).getByText("Todas las pantallas ya tienen fondo.")).toBeTruthy();
  });

  it("al llegar al máximo avisa y no deja agregar más", () => {
    const seis = Array.from({ length: 6 }, (_, i) => ({ ...FONDO, id: `f${i}`, nombre: `F${i}`, piezas: [] }));
    abrir(seis);
    expect(screen.queryByRole("button", { name: "Elegir imagen de prueba" })).toBeNull();
    expect(screen.getByText(/Ya tienes 6 fondos/)).toBeTruthy();
  });

  it("es una ventana grande", () => {
    abrir();
    const ventana = screen.getByRole("dialog");
    expect(ventana.className).toContain("max-w-5xl");
    expect(ventana.className).toContain("h-[90svh]");
  });
});

describe("la marca de agua de una pantalla con fondo", () => {
  it("dibuja la imagen del fondo, detrás del texto y sin estorbar los toques", () => {
    const { container } = render(<MarcaFondo fondo={FONDO} />);
    const marca = container.querySelector("[data-marca-fondo]");
    expect(marca.getAttribute("data-marca-fondo")).toBe("a");
    expect(marca.querySelector("img").getAttribute("src")).toBe(FONDO.url);
    expect(marca.className).toContain("pointer-events-none");
    expect(marca.className).toContain("-z-10");
    expect(marca.getAttribute("title")).toBe("Fondo: Cielo");
  });
});
