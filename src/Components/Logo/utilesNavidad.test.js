import { describe, expect, it } from "vitest";
import { navidadActiva } from "./utilesNavidad.js";

describe("navidadActiva", () => {
  it("empieza el 1 de diciembre", () => {
    expect(navidadActiva(new Date(2026, 10, 30))).toBe(false);
    expect(navidadActiva(new Date(2026, 11, 1))).toBe(true);
  });

  it("incluye todo diciembre y el cambio de año", () => {
    expect(navidadActiva(new Date(2026, 11, 25))).toBe(true);
    expect(navidadActiva(new Date(2026, 11, 31))).toBe(true);
    expect(navidadActiva(new Date(2027, 0, 1))).toBe(true);
  });

  it("termina el 6 de enero, día de Reyes", () => {
    expect(navidadActiva(new Date(2027, 0, 6))).toBe(true);
    expect(navidadActiva(new Date(2027, 0, 7))).toBe(false);
  });

  it("el resto del año no se activa", () => {
    expect(navidadActiva(new Date(2027, 5, 15))).toBe(false);
    expect(navidadActiva(new Date(2026, 9, 31))).toBe(false);
  });
});
