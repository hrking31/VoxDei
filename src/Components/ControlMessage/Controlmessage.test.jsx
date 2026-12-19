import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, screen, within } from "@testing-library/react";
import { set } from "firebase/database";
import { setDoc } from "firebase/firestore";

vi.mock("../Firebase/Firebase", () => ({ database: {}, db: {}, auth: {}, storage: {}, functions: {} }));
vi.mock("firebase/database", () => ({ ref: vi.fn((_db, ruta) => ruta), set: vi.fn(), update: vi.fn(), onValue: vi.fn(() => () => {}) }));
vi.mock("firebase/firestore", () => ({ collection: vi.fn(), doc: vi.fn(() => "documento"), setDoc: vi.fn(), deleteDoc: vi.fn() }));

import ControlMessage from "./Controlmessage.jsx";
import { CATEGORIAS } from "./plantillas.js";
import { alFinal, borradorDe, cambiarParte, componer } from "../TextoProyectable/plantillas.js";
import { montar } from "../Navegacion/pruebas.utils.jsx";
import { ESTILOS_POR_DEFECTO } from "../Estilos/EstilosProyeccion.js";

const abrir = ({ app = {}, auth = {} } = {}) =>
  montar(<ControlMessage />, {
    auth: { userData: { name: "Ana", role: "Pastor", groupId: "g1" }, ...auth },
    app: { estilos: ESTILOS_POR_DEFECTO, messageItems: [], ...app },
  });

// Abre un tema de la lista de favoritos.
const abrirTema = (nombre) => fireEvent.click(within(screen.getByRole("complementary", { name: "Favoritos" })).getByRole("button", { name: new RegExp(`^${nombre}`) }));
const escribir = (texto) => fireEvent.change(screen.getByRole("textbox", { name: "Mensaje" }), { target: { value: texto } });
const pulsar = (nombre) => fireEvent.click(screen.getByRole("button", { name: nombre }));
const enviados = () => set.mock.calls.filter(([ruta]) => ruta === "displayMessage/g1").map(([, datos]) => datos.text);

// jsdom no mide. Con esto, en la pantalla caben `limite` letras al tamaño
// elegido (más, cuanto más pequeña la letra: 64 px en un proyector).
function medirDeMentira(limite) {
  vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(1000);
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockImplementation(function () {
    const letra = parseFloat(this.style.fontSize) || 64;
    return (this.textContent.length * letra * 1000) / (limite * 64);
  });
}

beforeEach(() => vi.clearAllMocks());
afterEach(() => vi.restoreAllMocks());

describe("plantillas de Mensajes", () => {
  const plantilla = { texto: "Oremos por {motivo}.", campos: {} };

  it("llenan los espacios y marcan con una raya los que faltan", () => {
    expect(componer(borradorDe(plantilla))).toBe("Oremos por ______.");
    expect(componer(cambiarParte(borradorDe(plantilla), 1, "la ciudad"))).toBe("Oremos por la ciudad.");
  });

  it("se corrigen en un borrador, sin tocar la plantilla", () => {
    const borrador = alFinal(cambiarParte(borradorDe(plantilla), 0, "Clamemos por "), " 🙏");
    expect(componer(borrador)).toBe("Clamemos por ______. 🙏");
    expect(plantilla.texto).toBe("Oremos por {motivo}.");
    expect(componer(borradorDe(plantilla))).toBe("Oremos por ______.");
  });
});

describe("Mensajes: escribir", () => {
  it("proyecta lo escrito y lo deja en la pantalla de escritura", () => {
    abrir();
    expect(screen.getByRole("button", { name: "Proyectar" }).disabled).toBe(true);
    escribir("Bienvenidos");
    expect(screen.getByText("Se lee bien")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Dividir automáticamente" })).toBeNull();
    pulsar("Proyectar");
    expect(enviados()).toEqual(["Bienvenidos"]);
    expect(screen.getByRole("textbox", { name: "Mensaje" }).value).toBe("Bienvenidos");
    pulsar("Limpiar");
    expect(screen.getByRole("textbox", { name: "Mensaje" }).value).toBe("");
  });

  it("el operador con una prédica en pantalla no envía", () => {
    abrir({ app: { predicaAlAire: true }, auth: { userData: { name: "Beto", role: "Operador", groupId: "g1" } } });
    escribir("Hola");
    pulsar("Proyectar");
    expect(set).not.toHaveBeenCalled();
  });

  it("un texto muy largo se divide solo y se pasa parte por parte", () => {
    medirDeMentira(40);
    abrir();
    const texto = "Oremos por las familias de la iglesia. Oremos por los enfermos del barrio. Oremos por toda la ciudad.";
    escribir(texto);
    expect(screen.getByText("Muy largo: conviene dividirlo")).toBeTruthy();
    pulsar("Dividir automáticamente");
    expect(screen.getByText("Parte 1 de 3")).toBeTruthy();
    // Las partes ocupan el sitio del teclado, para que siga cabiendo todo.
    expect(screen.queryByRole("region", { name: "Plantillas" })).toBeNull();
    expect(screen.getByRole("textbox", { name: "Mensaje" }).value).toBe("Oremos por las familias de la iglesia.");
    expect(enviados()).toEqual([]);

    pulsar("Proyectar parte 1");
    pulsar("Parte siguiente");
    expect(enviados()).toEqual(["Oremos por las familias de la iglesia.", "Oremos por los enfermos del barrio."]);
    expect(screen.getByText("Parte 2 de 3")).toBeTruthy();

    pulsar("Unir y editar");
    expect(screen.getByRole("textbox", { name: "Mensaje" }).value).toBe(texto);
  });

  it("la luz de la cabina empieza lista para proyectar", () => {
    abrir();
    expect(screen.getByText(/Listo para proyectar/)).toBeTruthy();
    expect(document.querySelector("[data-en-el-aire]")).toBeNull();
  });

  it("la estrella guarda el mensaje entero", async () => {
    abrir();
    escribir("Silencien sus celulares");
    await act(async () => pulsar("Agregar a favoritos"));
    expect(setDoc.mock.calls[0][1]).toMatchObject({ text: "Silencien sus celulares", num: 1 });
    expect(screen.getByRole("textbox", { name: "Mensaje" }).value).toBe("");
  });

  it("un favorito se proyecta y se puede corregir", () => {
    abrir({ app: { messageItems: [{ num: 2, text: "Guardado", timestamp: 5 }] } });
    abrirTema("General");
    pulsar("Proyectar mensaje 2");
    expect(enviados()).toEqual(["Guardado"]);
    expect(screen.getByText("Mensaje 2 · en pantalla")).toBeTruthy();
    pulsar("Editar mensaje 2");
    expect(screen.getByRole("textbox", { name: "Mensaje" }).value).toBe("Guardado");
  });

  it("cada favorito es una copia de la pantalla, en la lista junto a la escritura", () => {
    const { container } = abrir({ app: { messageItems: [{ num: 1, text: "Oremos", timestamp: 1 }] } });
    const lista = screen.getByRole("complementary", { name: "Favoritos" });
    expect(lista.querySelector("[data-miniatura]")).toBeNull();
    abrirTema("General");
    const copia = lista.querySelector("[data-miniatura] [data-escena-guia]");
    expect(copia.textContent).toBe("Oremos");
    expect(container.querySelector("[data-escritura]").nextElementSibling).toBe(lista);
  });

  const guardados = [
    { num: 1, text: "Oremos", timestamp: 1 },
    { num: 2, text: "Feliz día", timestamp: 2, tema: "celebraciones" },
  ];

  it("los favoritos van por temas y solo uno está abierto a la vez", () => {
    abrir({ app: { messageItems: guardados } });
    const tema = (nombre) => within(screen.getByRole("complementary", { name: "Favoritos" })).getByRole("button", { name: new RegExp(`^${nombre}`) });
    expect(tema("Celebraciones").textContent).toBe("Celebraciones1");
    abrirTema("General");
    expect(screen.getByRole("button", { name: "Editar mensaje 1" })).toBeTruthy();
    abrirTema("Celebraciones");
    expect(tema("General").getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("button", { name: "Editar mensaje 1" })).toBeNull();
    expect(screen.getByRole("button", { name: "Editar mensaje 2" })).toBeTruthy();
    abrirTema("Celebraciones");
    expect(screen.queryByRole("button", { name: "Editar mensaje 2" })).toBeNull();
    abrirTema("Fechas");
    expect(screen.getByText("Sin favoritos en este tema.")).toBeTruthy();
  });

  it("un favorito se cambia de tema", async () => {
    abrir({ app: { messageItems: guardados } });
    abrirTema("General");
    await act(async () => fireEvent.change(screen.getByRole("combobox", { name: "Tema de mensaje 1" }), { target: { value: "fechas" } }));
    expect(setDoc.mock.calls[0][1]).toEqual({ tema: "fechas" });
    expect(setDoc.mock.calls[0][2]).toEqual({ merge: true });
  });

  it("no hay límite: se guarda en el primer número libre, con el tema de la plantilla", async () => {
    const llenos = [1, 2, 3, 4, 5, 6, 7].map((num) => ({ num, text: `m${num}`, timestamp: num }));
    abrir({ app: { messageItems: llenos } });
    pulsar("Celebraciones");
    pulsar("Santa Cena");
    await act(async () => pulsar("Agregar a favoritos"));
    expect(setDoc.mock.calls[0][1]).toMatchObject({ num: 8, tema: "celebraciones", text: "Preparemos el corazón para la Santa Cena." });
  });

  it("lo escrito a mano se guarda en General", async () => {
    abrir();
    pulsar("Celebraciones");
    pulsar("Santa Cena");
    escribir("");
    escribir("Aviso propio");
    await act(async () => pulsar("Agregar a favoritos"));
    expect(setDoc.mock.calls[0][1]).toMatchObject({ tema: "general" });
  });

  it("los emojis de un toque se añaden a lo escrito", () => {
    abrir();
    escribir("Oremos ");
    pulsar("Añadir 🙏");
    expect(screen.getByRole("textbox", { name: "Mensaje" }).value).toBe("Oremos 🙏");
  });

  it("la barra de progreso crece con el texto", () => {
    medirDeMentira(40);
    abrir();
    const barra = () => Number(screen.getByRole("progressbar").getAttribute("aria-valuenow"));
    expect(barra()).toBe(0);
    escribir("Bienvenidos");
    const poco = barra();
    expect(poco).toBeGreaterThan(0);
    expect(poco).toBeLessThan(50);
    escribir("Bienvenidos a la casa del Señor, nos alegra tenerte aquí con nosotros hoy");
    expect(barra()).toBe(100);
  });
});

describe("Mensajes: plantillas, al lado de la escritura", () => {
  const caja = () => screen.getByRole("textbox", { name: "Mensaje" });
  const llenar = (valor) => fireEvent.change(screen.getByRole("textbox", { name: "nombre" }), { target: { value: valor } });

  it("bajo la consola está el teclado: las categorías y las teclas de la elegida", () => {
    abrir();
    const plantillas = screen.getByRole("region", { name: "Plantillas" });
    expect(document.querySelector("[data-controles]").nextElementSibling).toBe(plantillas);
    expect(within(plantillas).getByRole("group", { name: "Categorías" }).querySelectorAll("button")).toHaveLength(CATEGORIAS.length);
    expect(within(plantillas).getByRole("group", { name: "Culto" }).querySelectorAll("button")).toHaveLength(CATEGORIAS[0].plantillas.length);
    expect(within(plantillas).queryByRole("button", { name: "Cumpleaños" })).toBeNull();
    expect(screen.queryByRole("textbox", { name: "nombre" })).toBeNull();
  });

  it("cada categoría tiene su color", () => {
    abrir();
    const colores = CATEGORIAS.map((c) => c.color);
    expect(new Set(colores).size).toBe(CATEGORIAS.length);
    expect(screen.getByRole("button", { name: "Fechas" }).dataset.color).toBe("naranja");
  });

  const pantalla = () => document.querySelector("[data-pantalla-mensaje]");

  it("el espacio se llena en la misma pantalla y hasta entonces no se proyecta", () => {
    abrir();
    pulsar("Celebraciones");
    pulsar("Cumpleaños");
    expect(pantalla().contains(screen.getByRole("textbox", { name: "nombre" }))).toBe(true);
    expect(screen.queryByRole("textbox", { name: "Mensaje" })).toBeNull();
    expect(screen.getByRole("region", { name: "Plantillas" }).querySelector("input")).toBeNull();
    expect(screen.getByRole("textbox", { name: "nombre" }).className).toContain("border-dashed");
    expect(screen.getByRole("button", { name: "Proyectar" }).disabled).toBe(true);
    llenar("Rosa");
    pulsar("Proyectar");
    expect(enviados()).toEqual(["¡Feliz cumpleaños, Rosa! Dios te bendiga."]);
  });

  const parte = (n) => screen.getByRole("textbox", { name: `Frase, parte ${n}` });
  const corregirParte = (n, texto) => {
    parte(n).textContent = texto;
    fireEvent.input(parte(n));
  };
  const elegirCumple = () => {
    pulsar("Celebraciones");
    pulsar("Cumpleaños");
  };

  it("el resto de la frase se corrige ahí mismo, sin perder las líneas punteadas", () => {
    abrir();
    elegirCumple();
    llenar("Rosa");
    corregirParte(1, "¡Feliz cumple, ");
    corregirParte(3, "! Te amamos.");
    expect(screen.getByRole("textbox", { name: "nombre" }).value).toBe("Rosa");
    pulsar("Proyectar");
    expect(enviados()).toEqual(["¡Feliz cumple, Rosa! Te amamos."]);
  });

  it("al elegirla otra vez sale como venía", () => {
    abrir();
    elegirCumple();
    llenar("Rosa");
    corregirParte(1, "¡Feliz cumple, ");
    pulsar("Cumpleaños");
    expect(parte(1).textContent).toBe("¡Feliz cumpleaños, ");
    expect(screen.getByRole("textbox", { name: "nombre" }).value).toBe("");
  });

  it("la estrella guarda la versión corregida", async () => {
    abrir();
    elegirCumple();
    llenar("Rosa");
    corregirParte(3, "! Un abrazo.");
    await act(async () => pulsar("Agregar a favoritos"));
    expect(setDoc.mock.calls[0][1].text).toBe("¡Feliz cumpleaños, Rosa! Un abrazo.");
  });

  it("un emoji se añade al final sin salir de la plantilla, y Limpiar lo vacía todo", () => {
    abrir();
    elegirCumple();
    llenar("Rosa");
    pulsar("Añadir 🎉");
    expect(parte(3).textContent).toBe("! Dios te bendiga.🎉");
    pulsar("Proyectar");
    expect(enviados()).toEqual(["¡Feliz cumpleaños, Rosa! Dios te bendiga.🎉"]);
    pulsar("Limpiar");
    expect(caja().value).toBe("");
    expect(screen.queryByRole("textbox", { name: "nombre" })).toBeNull();
  });

  it("no hay avisos para una sola persona; al cambiar de categoría cambian las teclas", () => {
    expect(CATEGORIAS.map((c) => c.nombre)).toEqual(["Culto", "Ofrendas", "Oraciones", "Celebraciones", "Fechas"]);
    abrir();
    pulsar("Oraciones");
    expect(screen.queryByRole("button", { name: "A sus clases" })).toBeNull();
    pulsar("Salud");
    fireEvent.change(screen.getByRole("textbox", { name: "nombre" }), { target: { value: "Rosa" } });
    pulsar("Proyectar");
    expect(enviados()).toEqual(["Oremos por la salud de Rosa."]);
  });

  it("la que no tiene espacios queda como texto normal, lista para proyectar", () => {
    abrir();
    pulsar("A sus clases");
    expect(caja().value).toBe("Los niños pueden pasar a sus clases.");
    pulsar("Proyectar");
    expect(enviados()).toEqual(["Los niños pueden pasar a sus clases."]);
  });
});
