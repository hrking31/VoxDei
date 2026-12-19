import { describe, expect, it } from "vitest";
import { parsearCita } from "./parsearCita.js";
// TEMPORAL DHH: borrar con la DHH (y el bloque «con el catálogo de la DHH»).
import * as librosDHH from "../LibrosBiblia/LibrosBibliaDHH.js";

describe("parsearCita", () => {
  it("entiende la forma habitual y sus variantes", () => {
    for (const texto of ["Juan 3:16", "juan 3 16", "San Juan 3.16", "S. Juan 3:16", "  JUAN 3:16 "]) {
      expect(parsearCita(texto), texto).toMatchObject({
        sigla: "JHN",
        libro: "Juan",
        capitulo: 3,
        versiculo: 16,
        cita: "Juan 3:16",
      });
    }
  });

  it("acepta tildes o no, y libros con número", () => {
    expect(parsearCita("Genesis 1:1")?.sigla).toBe("GEN");
    expect(parsearCita("1 Corintios 13:4")?.cita).toBe("1 Corintios 13:4");
    expect(parsearCita("1 Juan 4:8")?.libro).toBe("1 Juan");
  });

  it("acepta el comienzo del nombre si no hay dos libros que empiecen igual", () => {
    expect(parsearCita("sal 23:1")?.libro).toBe("Salmos");
    expect(parsearCita("1 cor 13:4")?.libro).toBe("1 Corintios");
    // «Jo» empieza Josué, Job, Joel, Jonás y Juan: no se adivina.
    expect(parsearCita("jo 1:1")).toBeNull();
  });

  it("rechaza capítulos y versículos que no existen", () => {
    expect(parsearCita("Juan 22:1")).toBeNull(); // Juan tiene 21 capítulos
    expect(parsearCita("Juan 3:37")).toBeNull(); // Juan 3 tiene 36 versículos
    expect(parsearCita("Juan 0:1")).toBeNull();
  });

  it("rechaza lo que no es una cita", () => {
    for (const texto of ["", "Juan", "Juan 3", "Libro Falso 1:1", null]) {
      expect(parsearCita(texto), String(texto)).toBeNull();
    }
  });

  // TEMPORAL DHH (11-11-2026): Prédica le pasa el catálogo de la Biblia elegida.
  it("con el catálogo de la DHH reconoce los deuterocanónicos", () => {
    expect(parsearCita("Tobit 4:7")).toBeNull(); // la RVR1960 no lo tiene
    expect(parsearCita("Tobit 4:7", librosDHH)).toMatchObject({ sigla: "TOB", cita: "Tobit 4:7" });
    expect(parsearCita("1 mac 2 1", librosDHH)?.sigla).toBe("1MA");
    expect(parsearCita("San Juan 3:16", librosDHH)?.sigla).toBe("JHN");
  });

  it("si un libro es el comienzo de otro, el abreviado va al más corto", () => {
    expect(parsearCita("est 4 14", librosDHH)?.sigla).toBe("EST"); // y no «Ester (dc)»
    expect(parsearCita("dan 3 1", librosDHH)?.sigla).toBe("DAN");
    expect(parsearCita("jo 1:1", librosDHH)).toBeNull(); // sigue siendo ambiguo
  });
});
