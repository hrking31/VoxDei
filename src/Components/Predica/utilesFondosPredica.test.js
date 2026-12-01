import { describe, expect, it } from "vitest";
import {
  MAXIMO_FONDOS_PREDICA,
  agregarFondo,
  alternarPieza,
  cambiarOscuroFondo,
  fondoDePieza,
  fondosParaGuardar,
  fondosValidos,
  ponerPiezas,
  quitarFondo,
} from "./utilesFondosPredica.js";
import { documentoDePredica, normalizarPredica } from "./utilesPredica.js";

const A = { id: "a", url: "https://x.test/a.jpg", nombre: "Cielo", oscuro: 40, piezas: ["p1"] };
const B = { id: "b", url: "https://x.test/b.jpg", nombre: "Mar", oscuro: 20, piezas: ["p2"] };

describe("fondosValidos", () => {
  it("deja pasar los buenos y descarta lo que no sirve", () => {
    expect(fondosValidos([A, { id: "x", url: "http://inseguro" }, null, { url: "https://x.test/c.jpg" }, { ...A }])).toEqual([A]);
    expect(fondosValidos(undefined)).toEqual([]);
  });

  it("un fondo sin oscurecido arranca en 40 % y el oscurecido se limita", () => {
    expect(fondosValidos([{ id: "z", url: "https://x.test/z.jpg" }])[0].oscuro).toBe(40);
    expect(fondosValidos([{ ...A, oscuro: 999 }])[0].oscuro).toBe(80);
  });

  it("no pasa del máximo por prédica", () => {
    const muchos = Array.from({ length: MAXIMO_FONDOS_PREDICA + 3 }, (_, i) => ({ ...A, id: `f${i}`, piezas: [] }));
    expect(fondosValidos(muchos)).toHaveLength(MAXIMO_FONDOS_PREDICA);
  });
});

describe("pantallas de un fondo", () => {
  it("una pantalla lleva su fondo, o ninguno", () => {
    expect(fondoDePieza([A, B], "p1")).toEqual({ url: A.url, oscuro: 40 });
    expect(fondoDePieza([A, B], "p2")).toEqual({ url: B.url, oscuro: 20 });
    expect(fondoDePieza([A, B], "p9")).toBeNull();
    expect(fondoDePieza(undefined, "p1")).toBeNull();
  });

  it("marcar una pantalla la saca de los demás fondos: una pantalla, un fondo", () => {
    const despues = alternarPieza([A, B], "b", "p1");
    expect(despues.find((f) => f.id === "a").piezas).toEqual([]);
    expect(despues.find((f) => f.id === "b").piezas).toEqual(["p2", "p1"]);
  });

  it("volver a marcarla la suelta", () => {
    expect(alternarPieza([A], "a", "p1")[0].piezas).toEqual([]);
  });

  it("«Todas» y «Ninguna» solo mueven las pantallas dadas", () => {
    const todas = ponerPiezas([A, B], "a", ["p1", "p2", "p3"], true);
    expect(todas.find((f) => f.id === "a").piezas.sort()).toEqual(["p1", "p2", "p3"]);
    expect(todas.find((f) => f.id === "b").piezas).toEqual([]);
    const ninguna = ponerPiezas(todas, "a", ["p1", "p2", "p3"], false);
    expect(ninguna.find((f) => f.id === "a").piezas).toEqual([]);
  });
});

describe("agregar, quitar y oscurecer", () => {
  it("agrega un fondo nuevo sin pantallas, y solo con dirección segura", () => {
    const con = agregarFondo([A], { url: "https://x.test/n.jpg", nombre: "Nuevo" });
    expect(con).toHaveLength(2);
    expect(con[1]).toMatchObject({ url: "https://x.test/n.jpg", nombre: "Nuevo", oscuro: 40, piezas: [] });
    expect(agregarFondo([A], { url: "http://x.test/n.jpg" })).toHaveLength(1);
  });

  it("no pasa del máximo", () => {
    let fondos = [];
    for (let i = 0; i < MAXIMO_FONDOS_PREDICA + 2; i++) fondos = agregarFondo(fondos, { url: `https://x.test/${i}.jpg` });
    expect(fondos).toHaveLength(MAXIMO_FONDOS_PREDICA);
  });

  it("quita uno y cambia el oscurecido de otro", () => {
    expect(quitarFondo([A, B], "a")).toEqual([B]);
    expect(cambiarOscuroFondo([A, B], "b", 65).find((f) => f.id === "b").oscuro).toBe(65);
  });
});

describe("lo que se guarda en la prédica", () => {
  it("solo pantallas que existen: si se borró la pieza, se va de su fondo", () => {
    expect(fondosParaGuardar([{ ...A, piezas: ["p1", "p-borrada"] }], ["p1", "p2"])[0].piezas).toEqual(["p1"]);
  });

  it("el documento guarda los fondos y descarta las piezas que no se guardan", () => {
    const doc = documentoDePredica({
      titulo: "La fe",
      piezas: [{ id: "p1", tipo: "mensaje", contenido: "Hola" }, { id: "p2", tipo: "mensaje", contenido: "   " }],
      fondos: [{ ...A, piezas: ["p1", "p2"] }],
    });
    expect(doc.fondos).toEqual([{ ...A, piezas: ["p1"] }]);
  });

  it("una prédica de antes, sin fondos, se lee con la lista vacía", () => {
    expect(normalizarPredica("x", { titulo: "Vieja", piezas: [] }).fondos).toEqual([]);
    expect(normalizarPredica("x", { titulo: "Nueva", piezas: [], fondos: [A] }).fondos).toEqual([A]);
  });
});
