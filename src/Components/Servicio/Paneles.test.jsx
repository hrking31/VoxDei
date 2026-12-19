import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

vi.mock("../Firebase/Firebase", () => ({ db: {} }));
vi.mock("firebase/firestore", () => ({}));

import PanelServicio from "./PanelServicio.jsx";
import PanelLista from "./PanelLista.jsx";
import MarcoLateral from "./MarcoLateral.jsx";
import TarjetasListas from "./TarjetasListas.jsx";
import Accesos from "../Imagenes/Accesos.jsx";
import FotoConCarga from "../Imagenes/FotoConCarga.jsx";
import Buscando from "../Imagenes/Buscando.jsx";
import { montar } from "../Navegacion/pruebas.utils.jsx";

afterEach(cleanup);

// Miércoles 2 de diciembre de 2026, 12:00
const AHORA = new Date(2026, 11, 2, 12, 0).getTime();
const SERVICIOS = [{ id: "a", nombre: "Culto", dias: [3], inicio: "19:00", fin: "21:00" }];
const boton = (nombre) => screen.getByRole("button", { name: nombre });

describe("PanelServicio", () => {
  const abrir = (props = {}) => {
    const alGuardar = vi.fn();
    vi.useFakeTimers({ now: AHORA, toFake: ["Date"] });
    montar(
      <PanelServicio elementos={[]} ayuda="Toca algo" alMover={vi.fn()} alQuitar={vi.fn()} alGuardar={alGuardar} alCancelar={vi.fn()} {...props} />,
      { app: { servicios: SERVICIOS, desfaseReloj: 0 } }
    );
    vi.useRealTimers();
    return { alGuardar };
  };

  it("sin nada elegido muestra sus botones, con «Crear servicio» apagado", () => {
    abrir();
    expect(boton("Crear servicio").disabled).toBe(true);
    expect(boton("Cancelar")).toBeTruthy();
    expect(screen.getByText("Toca algo")).toBeTruthy();
  });

  it("propone el próximo servicio del cronograma", () => {
    const { alGuardar } = abrir({ elementos: [{ clave: "1", nombre: "foto", miniatura: "u" }] });
    fireEvent.click(boton("Crear servicio"));
    expect(alGuardar.mock.calls[0][0]).toMatch(/^Culto · /);
  });

  it("deja escribir otro nombre", () => {
    const { alGuardar } = abrir({ elementos: [{ clave: "1", nombre: "foto", miniatura: "u" }] });
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "__otro" } });
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Boda" } });
    fireEvent.click(boton("Crear servicio"));
    expect(alGuardar).toHaveBeenCalledWith("Boda");
  });
});

describe("la barra izquierda", () => {
  it("la lista va numerada y, sin orden que cambiar, no lleva flechas", () => {
    const alQuitar = vi.fn();
    // Con `etiqueta` se lee ella en vez del nombre, y vacía no se lee nada
    const { unmount } = render(
      <PanelLista elementos={[{ clave: "x", nombre: "foto.jpg", etiqueta: "Pixabay", miniatura: "u" }, { clave: "y", nombre: "otra.jpg", etiqueta: "", miniatura: "u" }]} alQuitar={vi.fn()} />
    );
    expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual(["1Pixabay", "2"]);
    unmount();
    render(<PanelLista elementos={[{ clave: "a", nombre: "uno", miniatura: "u" }, { clave: "b", nombre: "dos", miniatura: "u" }]} alQuitar={alQuitar} />);
    expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual(["1uno", "2dos"]);
    expect(screen.queryByRole("button", { name: "Subir uno" })).toBeNull();
    fireEvent.click(boton("Quitar dos"));
    expect(alQuitar.mock.calls[0][0].clave).toBe("b");
  });

  it("título arriba y botones al pie", () => {
    render(
      <MarcoLateral titulo="Preparar" cuantos={0} pie={<button type="button">Guardar</button>}>
        lista
      </MarcoLateral>
    );
    expect(screen.getByRole("heading", { name: "Preparar" })).toBeTruthy();
    expect(boton("Guardar")).toBeTruthy();
  });
});

describe("cuadros y tarjetas", () => {
  const nombres = () => screen.getAllByRole("button").map((b) => b.textContent);

  it("en la galería salen los dos; dentro de uno, «Volver a galería» va de primero", () => {
    const { rerender } = render(<Accesos ver="fotos" alVer={vi.fn()} />);
    expect(nombres()).toEqual(["Carrusel", "Servicios"]);
    rerender(<Accesos ver="carruseles" alVer={vi.fn()} />);
    expect(nombres()).toEqual(["Volver a galería", "Servicios"]);
    rerender(<Accesos ver="servicios" alVer={vi.fn()} />);
    expect(nombres()).toEqual(["Volver a galería", "Carrusel"]);
  });

  it("Video solo tiene servicios", () => {
    const alVer = vi.fn();
    render(<Accesos ver="servicios" solo={["servicios"]} alVer={alVer} />);
    expect(nombres()).toEqual(["Volver a galería"]);
    fireEvent.click(boton("Volver a galería"));
    expect(alVer).toHaveBeenCalledWith("fotos");
  });

  it("una tarjeta se usa, se edita y se elimina", () => {
    const lista = { id: "l1", tipo: "carrusel", nombre: "Bautizos", segundos: 5, elementos: [{ id: "a", url: "u" }] };
    const usar = vi.fn();
    const editar = vi.fn();
    const eliminar = vi.fn();
    render(<TarjetasListas titulo="Mis carruseles" listas={[lista]} alTocar={usar} alEditar={editar} alEliminar={eliminar} />);
    fireEvent.click(boton("Proyectar carrusel: Bautizos"));
    fireEvent.click(boton("Editar Bautizos"));
    fireEvent.click(boton("Eliminar Bautizos"));
    for (const accion of [usar, editar, eliminar]) expect(accion).toHaveBeenCalledWith(lista);
  });

  it("sin tarjetas lo dice", () => {
    render(<TarjetasListas titulo="Mis servicios" listas={[]} vacio="Aún no tienes servicios." />);
    expect(screen.getByText("Aún no tienes servicios.")).toBeTruthy();
  });
});

describe("cargas", () => {
  it("una foto brilla hasta que baja", () => {
    const { container } = render(<FotoConCarga src="https://x.test/a.jpg" />);
    expect(container.querySelector("[data-cargando]")).not.toBeNull();
    fireEvent.load(container.querySelector("img"));
    expect(container.querySelector("[data-cargando]")).toBeNull();
  });

  it("si la foto falla, deja de brillar", () => {
    const { container } = render(<FotoConCarga src="https://x.test/a.jpg" />);
    fireEvent.error(container.querySelector("img"));
    expect(container.querySelector("[data-cargando]")).toBeNull();
  });

  it("la espera de los buscadores dice qué carga", () => {
    render(<Buscando texto="Buscando imágenes…" />);
    expect(screen.getByRole("status").textContent).toContain("Buscando imágenes…");
  });
});
