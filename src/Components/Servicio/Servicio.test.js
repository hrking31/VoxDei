import { describe, expect, it, vi } from "vitest";

vi.mock("../Firebase/Firebase", () => ({ db: {} }));
vi.mock("firebase/firestore", () => ({}));

import { mover } from "./listas.js";
import { alternarVideo, elementoFondo, elementoYouTube } from "./elementosVideo.js";
import { nombreDeRespaldo, proximosServicios } from "./proximosServicios.js";

describe("mover", () => {
  it("corre un elemento un lugar, sin salirse de la lista", () => {
    expect(mover(["a", "b", "c"], 0, 1)).toEqual(["b", "a", "c"]);
    expect(mover(["a", "b", "c"], 0, -1)).toEqual(["a", "b", "c"]);
    expect(mover(["a", "b", "c"], 2, 1)).toEqual(["a", "b", "c"]);
  });
});

describe("videos que se preparan", () => {
  it("cada clase lleva solo sus campos: Firestore no admite `undefined`", () => {
    expect(Object.values(elementoYouTube({ id: "v1", titulo: "Santo", videoId: "abc123xyz00" }))).not.toContain(undefined);
    expect(Object.values(elementoFondo({ id: "f1", url: "https://x.test/1.mp4" }))).not.toContain(undefined);
  });

  it("se pone y se quita", () => {
    const video = elementoFondo({ id: "f1", url: "u" });
    expect(alternarVideo([], video)).toEqual([video]);
    expect(alternarVideo([video], video)).toEqual([]);
  });
});

describe("próximos servicios", () => {
  // Miércoles 2 de diciembre de 2026, 12:00
  const ahora = new Date(2026, 11, 2, 12, 0).getTime();
  const servicios = [
    { id: "a", nombre: "Oración", dias: [3], inicio: "07:00", fin: "08:00" },
    { id: "b", nombre: "Culto", dias: [3], inicio: "19:00", fin: "21:00" },
    { id: "c", nombre: "Dominical", dias: [0], inicio: "10:00", fin: "12:00" },
  ];

  it("empieza por el de hoy que aún no termina, y sigue en orden", () => {
    const nombres = proximosServicios(servicios, ahora, 3);
    expect(nombres[0]).toMatch(/^Culto · /);
    expect(nombres[1]).toMatch(/^Dominical · /);
    expect(nombres[2]).toMatch(/^Oración · /);
  });

  it("sin cronograma no propone ninguno, y hay un nombre de respaldo", () => {
    expect(proximosServicios([], ahora)).toEqual([]);
    expect(nombreDeRespaldo(ahora)).toMatch(/^Servicio · /);
  });
});
