import { describe, expect, it, vi } from "vitest";
import { setDoc } from "firebase/firestore";
import { marcarProyectada, marcasQueSiguen } from "./proyectadas.js";

vi.mock("../Firebase/Firebase", () => ({ db: {} }));
vi.mock("firebase/firestore", () => ({ collection: vi.fn(), doc: vi.fn(() => "repertorio"), setDoc: vi.fn(), arrayUnion: (...ids) => ids }));

describe("canciones proyectadas", () => {
  it("conservan la marca solo las que estaban y siguen", () => {
    expect(marcasQueSiguen(["a", "b", "c"], ["a", "b"], ["b", "c", "d"])).toEqual(["b"]);
    expect(marcasQueSiguen(["a"], ["a"], [])).toEqual([]);
  });

  it("si no se puede anotar, no interrumpe la proyección", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    setDoc.mockRejectedValueOnce(new Error("sin red"));
    await expect(marcarProyectada("g1", "c1")).resolves.toBeUndefined();
    expect(setDoc).toHaveBeenCalledWith("repertorio", { proyectadas: ["c1"] }, { merge: true });
    console.error.mockRestore();
  });
});
