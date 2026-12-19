import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, screen, within } from "@testing-library/react";
import { set } from "firebase/database";

vi.mock("../Firebase/Firebase", () => ({ database: {}, db: {}, auth: {}, storage: {}, functions: {} }));
// Cada ruta guarda su oyente, para «recibir» lo que hay en el templo.
const oyentes = vi.hoisted(() => ({}));
vi.mock("firebase/database", () => ({
  ref: vi.fn((_db, ruta) => ruta),
  set: vi.fn(),
  update: vi.fn(),
  onValue: vi.fn((ruta, alRecibir) => {
    oyentes[ruta] = alRecibir;
    return () => {};
  }),
}));
vi.mock("firebase/firestore", () => ({ collection: vi.fn(), doc: vi.fn(() => "documento"), setDoc: vi.fn(), deleteDoc: vi.fn() }));
// Los videos de hoy leen Firestore; tienen sus propias pruebas (Fondos/Fondos.test.jsx).
vi.mock("../Fondos/VideosHoy.jsx", () => ({ default: () => null }));

import ControlTicker from "./ControlTicker.jsx";
import { AccionesGuiaContext } from "../PantallaGuia/AccionesGuia.js";
import { componerAnuncio, conUrgencia } from "./anuncio.js";
import { borradorDe, cambiarParte, plantillaDe } from "../TextoProyectable/plantillas.js";
import { CATEGORIAS } from "./plantillas.js";
import { montar } from "../Navegacion/pruebas.utils.jsx";
import { ESTILOS_POR_DEFECTO } from "../Estilos/EstilosProyeccion.js";

// Con `ranura` es el computador: la sección tiene la columna derecha.
const abrir = ({ auth = {}, tickerItems = [], app = {}, ranura = null } = {}) =>
  montar(<AccionesGuiaContext.Provider value={ranura}><ControlTicker /></AccionesGuiaContext.Provider>, {
    auth: { userData: { name: "Ana", role: "Pastor", groupId: "g1" }, ...auth },
    app: { estilos: ESTILOS_POR_DEFECTO, tickerItems, ritmoTicker: "auto", setRitmoTicker: vi.fn(), ...app },
  });

const pulsar = (nombre) => fireEvent.click(screen.getByRole("button", { name: nombre }));
const enviadosA = (nodo) => set.mock.calls.filter(([ruta]) => ruta === `${nodo}/g1`).map(([, datos]) => datos);

beforeEach(() => vi.clearAllMocks());
afterEach(() => vi.restoreAllMocks());

describe("componerAnuncio", () => {
  it("une lo que haya y sin «qué» no hay anuncio", () => {
    const vacio = borradorDe(plantillaDe(CATEGORIAS, "general"));
    expect(componerAnuncio(cambiarParte(cambiarParte(vacio, 0, "Vigilia"), 4, "En el templo"))).toBe("Vigilia · En el templo");
    expect(componerAnuncio(cambiarParte(vacio, 2, "Hoy"))).toBe("");
  });
  it("la marca de urgente se pone y se quita una sola vez", () => {
    expect(conUrgencia("Vigilia", true)).toBe("📢 Vigilia");
    expect(conUrgencia("📢 Vigilia", true)).toBe("📢 Vigilia");
    expect(conUrgencia("📢 Vigilia", false)).toBe("Vigilia");
    expect(conUrgencia("", true)).toBe("");
  });
  it("ninguna plantilla repite identificador", () => {
    const ids = CATEGORIAS.flatMap((c) => c.plantillas.map((p) => p.id));
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("Ticker", () => {
  it("proyecta lo escrito, que se escribe en la franja de arriba, sin pantalla", () => {
    const { container } = abrir();
    fireEvent.change(screen.getByRole("textbox", { name: "Anuncio" }), { target: { value: "Ayuno el sábado" } });
    expect(container.querySelector("[data-vista-ticker] [data-ticker]").textContent).toBe("Ayuno el sábado");
    expect(container.querySelector("[data-escritura] [data-escena-guia]")).toBeNull();
    pulsar("Proyectar");
    expect(enviadosA("displayTicker").map((d) => d.text)).toEqual(["Ayuno el sábado"]);
  });

  it("la barra de progreso dice cuánto dura la vuelta", () => {
    // jsdom no mide: 1300 px con letra de 16, es decir 2990 px en el templo.
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(1300);
    abrir();
    const barra = () => screen.getByRole("progressbar").getAttribute("aria-valuenow");
    expect(barra()).toBe("0");
    fireEvent.change(screen.getByRole("textbox", { name: "Anuncio" }), { target: { value: "Ayuno" } });
    // (1920 + 2990) px a 139,84 px/s = 35 s de 40.
    expect(screen.getByText("Una vuelta: 35 s")).toBeTruthy();
    expect(screen.getByText("Vuelta algo larga")).toBeTruthy();
    expect(barra()).toBe("88");
  });

  it("los emojis de un toque se añaden al anuncio", () => {
    abrir();
    pulsar("Añadir 📢");
    expect(screen.getByRole("textbox", { name: "Anuncio" }).value).toBe("📢");
  });

  it("cada favorito es una copia de la pantalla con su franja, y se proyecta o corrige", () => {
    abrir({ tickerItems: [{ num: 3, text: "Reunión el viernes", timestamp: 9 }] });
    const lista = screen.getByRole("complementary", { name: "Favoritos" });
    fireEvent.click(within(lista).getByRole("button", { name: /^General/ }));
    expect(lista.querySelector("[data-miniatura] [data-escena-ticker]").textContent).toBe("Reunión el viernes");
    pulsar("Proyectar ticker 3");
    expect(enviadosA("displayTicker").map((d) => d.text)).toEqual(["Reunión el viernes"]);
    pulsar("Editar ticker 3");
    expect(screen.getByRole("textbox", { name: "Anuncio" }).value).toBe("Reunión el viernes");
  });

  const medirComo = (ancho, alto) => {
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(ancho);
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(alto);
  };
  const plantillas = () => screen.getByRole("region", { name: "Plantillas" });

  it("en el computador, con sitio, se ven todas las plantillas en una columna por categoría", () => {
    medirComo(1100, 540);
    abrir({ ranura: document.createElement("div") });
    expect(within(plantillas()).queryByRole("group", { name: "Categorías" })).toBeNull();
    for (const categoria of CATEGORIAS) {
      const columna = within(plantillas()).getByRole("group", { name: categoria.nombre });
      for (const p of categoria.plantillas) expect(columna.textContent).toContain(p.nombre);
    }
    // Un aviso se elige sin pasar por su categoría, y las sugerencias siguen ahí.
    fireEvent.click(within(plantillas()).getByRole("button", { name: "Mover vehículo" }));
    expect(hueco("placa")).toBeTruthy();
    expect(screen.getByRole("group", { name: "Sugerencias de Qué" })).toBeTruthy();
  });

  it("sin alto suficiente, las plantillas se ven por categorías", () => {
    medirComo(1100, 300);
    abrir({ ranura: document.createElement("div") });
    expect(within(plantillas()).getByRole("group", { name: "Categorías" })).toBeTruthy();
    expect(within(plantillas()).queryByRole("button", { name: "Mover vehículo" })).toBeNull();
  });

  it("Qué, Cuándo y Dónde van en bloques de colores distintos, y cada sugerencia llena el suyo", () => {
    abrir();
    const bloque = (clave) => screen.getByRole("group", { name: `Sugerencias de ${clave}` });
    expect(new Set(["Qué", "Cuándo", "Dónde"].map((clave) => bloque(clave).dataset.color)).size).toBe(3);
    pulsar("Culto dominical");
    pulsar("Mañana");
    pulsar("En línea");
    // Al llenar se ven los puntos; en la franja y en el templo, un espacio.
    expect(franja().querySelector("[data-frase]").textContent).toContain("·");
    pulsar("Proyectar");
    expect(enviadosA("displayTicker").map((d) => d.text)).toEqual(["Culto dominical Mañana En línea"]);
  });

  it("la velocidad se guarda como ritmo", () => {
    const { app } = abrir();
    pulsar("Más lento");
    expect(app.setRitmoTicker).toHaveBeenCalledWith("lento");
    expect(enviadosA("speedTicker")).toEqual([{ ritmo: "lento" }]);
  });

  it("el operador, aun con una prédica en pantalla, sí cambia la velocidad del ticker", () => {
    const { app } = abrir({ app: { predicaAlAire: true }, auth: { userData: { name: "Beto", role: "Operador", groupId: "g1" } } });
    pulsar("Más rápido");
    expect(app.setRitmoTicker).toHaveBeenCalled();
    expect(enviadosA("speedTicker")).toHaveLength(1);
  });

  const caja = () => screen.getByRole("textbox", { name: "Anuncio" });
  const franja = () => document.querySelector("[data-vista-ticker]");
  const hueco = (nombre) => screen.getByRole("textbox", { name: nombre });

  it("se escribe en la franja: quieta mientras tanto y corriendo al salir", () => {
    abrir();
    expect(franja().contains(caja())).toBe(true);
    expect(franja().dataset.corriendo).toBeUndefined();
    act(() => caja().focus());
    fireEvent.change(caja(), { target: { value: "Ayuno el sábado" } });
    expect(franja().dataset.corriendo).toBeUndefined();
    fireEvent.keyDown(caja(), { key: "Enter" });
    expect(franja().dataset.corriendo).toBe("true");
    // El clic no le quita el foco a nadie antes de tiempo.
    expect(fireEvent.mouseDown(screen.getByRole("button", { name: "Escribir en la franja" }))).toBe(false);
    pulsar("Escribir en la franja");
    expect(document.activeElement).toBe(caja());
    expect(franja().dataset.corriendo).toBeUndefined();
  });

  it("mientras se escribe, el anuncio y la plantilla se ven enteros, en varios renglones", () => {
    abrir();
    expect(caja().tagName).toBe("TEXTAREA");
    fireEvent.change(caja(), { target: { value: "Ayuno\nel sábado" } });
    expect(caja().value).toBe("Ayuno el sábado");
    pulsar("Reuniones");
    pulsar("Grupos en casas");
    const frase = franja().querySelector("[data-frase]");
    expect(frase.className).toContain("whitespace-pre-wrap");
    expect(frase.className).not.toContain("overflow-x-auto");
  });

  it("la plantilla se llena en la franja y solo envía lo que tenga", () => {
    abrir();
    expect(screen.queryByRole("textbox", { name: "Qué" })).toBeNull();
    pulsar("Qué · Cuándo · Dónde");
    expect(screen.queryByRole("textbox", { name: "Anuncio" })).toBeNull();
    expect(franja().contains(hueco("Qué"))).toBe(true);
    expect(hueco("Qué").className).toContain("border-dashed");
    expect(screen.getByRole("button", { name: "Proyectar" }).disabled).toBe(true);
    fireEvent.change(hueco("Qué"), { target: { value: "Vigilia" } });
    pulsar("Hoy");
    expect(hueco("Cuándo").value).toBe("Hoy");
    pulsar("Proyectar");
    expect(enviadosA("displayTicker").map((d) => d.text)).toEqual(["Vigilia Hoy"]);
    pulsar("Limpiar");
    expect(caja().value).toBe("");
  });

  it("el resto de la frase se corrige en la franja, y al elegirla otra vez sale como venía", () => {
    abrir();
    pulsar("Reuniones");
    pulsar("Jóvenes");
    const parte = () => screen.getByRole("textbox", { name: "Frase, parte 1" });
    parte().textContent = "Noche de jóvenes · ";
    fireEvent.input(parte());
    fireEvent.change(hueco("día"), { target: { value: "sábado" } });
    fireEvent.change(hueco("hora"), { target: { value: "6:00" } });
    pulsar("Proyectar");
    expect(enviadosA("displayTicker").map((d) => d.text)).toEqual(["Noche de jóvenes sábado 6:00"]);
    pulsar("Jóvenes");
    expect(parte().textContent).toBe("Reunión de jóvenes · ");
    expect(hueco("día").value).toBe("");
  });

  it("un emoji se añade al final sin salir de la plantilla; Enter pone a correr", () => {
    abrir();
    fireEvent.click(within(screen.getByRole("group", { name: "Sugerencias de Qué" })).getByRole("button", { name: "Escuela dominical" }));
    pulsar("Añadir 📢");
    expect(hueco("Qué").value).toBe("Escuela dominical");
    act(() => hueco("Qué").focus());
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Frase, parte 2" }), { key: "Enter" });
    pulsar("Proyectar");
    expect(enviadosA("displayTicker").map((d) => d.text)).toEqual(["Escuela dominical📢"]);
  });

  it("las plantillas de ocasión se llenan en la franja y no corren a medias", () => {
    abrir();
    pulsar("Reuniones");
    pulsar("Jóvenes");
    expect(franja().dataset.corriendo).toBeUndefined();
    expect(screen.getByRole("button", { name: "Proyectar" }).disabled).toBe(true);
    fireEvent.change(hueco("día"), { target: { value: "viernes" } });
    fireEvent.change(hueco("hora"), { target: { value: "7:00 p. m." } });
    expect(franja().dataset.corriendo).toBe("true");
    pulsar("Proyectar");
    expect(enviadosA("displayTicker").map((d) => d.text)).toEqual(["Reunión de jóvenes viernes 7:00 p. m."]);
  });

  it("urgente vale para cualquier plantilla y para lo escrito", () => {
    abrir();
    const urgente = () => screen.getByRole("checkbox", { name: /urgente/ });
    pulsar("Avisos");
    pulsar("Silenciar celular");
    fireEvent.click(urgente());
    expect(caja().value).toBe("📢 Por favor, silencia tu celular");
    fireEvent.click(urgente());
    expect(caja().value).toBe("Por favor, silencia tu celular");
    pulsar("Limpiar");
    fireEvent.click(urgente());
    pulsar("General");
    pulsar("Hoy");
    fireEvent.change(hueco("Qué"), { target: { value: "Ayuno" } });
    pulsar("Proyectar");
    expect(enviadosA("displayTicker").map((d) => d.text)).toEqual(["📢 Ayuno Hoy"]);
  });

  it("un aviso para una persona llega marcado como urgente, sin contagiar lo siguiente", () => {
    abrir();
    const urgente = () => screen.getByRole("checkbox", { name: /urgente/ });
    pulsar("Avisos");
    pulsar("Vehículo");
    expect(urgente().checked).toBe(true);
    fireEvent.change(hueco("placa"), { target: { value: "ABC123" } });
    pulsar("Proyectar");
    expect(enviadosA("displayTicker").map((d) => d.text)).toEqual(["📢 Vehículo de placa ABC123, favor acercarse a la entrada"]);
    fireEvent.click(urgente());
    expect(urgente().checked).toBe(false);
    pulsar("Luces encendidas");
    pulsar("Parqueadero");
    expect(urgente().checked).toBe(false);
  });

  it("en el computador la franja no repite el estado del templo, que está en la columna derecha", () => {
    abrir({ ranura: document.createElement("div") });
    expect(screen.queryByText("VOXDEI · Cabina")).toBeNull();
    expect(screen.queryByText(/● Listo para proyectar/)).toBeNull();
  });

  it("la luz se enciende cuando el anuncio de la franja está en el templo", () => {
    abrir({ app: { visibleTicker: true } });
    fireEvent.change(caja(), { target: { value: "Ayuno el sábado" } });
    expect(document.querySelector("[data-en-el-aire]")).toBeNull();
    act(() => oyentes["displayTicker/g1"]({ val: () => ({ text: "Ayuno el sábado" }) }));
    expect(screen.getByText(/● En el templo/)).toBeTruthy();
    expect(document.querySelector("[data-en-el-aire]")).not.toBeNull();
  });
});
