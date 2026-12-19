import { describe, expect, it, vi } from "vitest";
import { renderHook } from "@testing-library/react";
import { AuthContext } from "../Context/AuthContext";
import { AppContext } from "../Context/AppContext";
import { useTurno } from "./useTurno.js";

function usar(role, { predicaAlAire = false, opciones } = {}) {
  const showNotif = vi.fn();
  const envoltura = ({ children }) => (
    <AuthContext.Provider value={{ userData: role ? { name: "X", role, groupId: "g1" } : null }}>
      <AppContext.Provider value={{ predicaAlAire, showNotif }}>{children}</AppContext.Provider>
    </AuthContext.Provider>
  );
  const { result } = renderHook(() => useTurno(opciones), { wrapper: envoltura });
  return { ...result.current, showNotif };
}

describe("useTurno", () => {
  it("el pastor y la pastora proyectan siempre, también con una prédica en pantalla", () => {
    for (const rol of ["Pastor", "Pastora"]) {
      for (const predicaAlAire of [false, true]) {
        const { puedoProyectar, exigirTurno, showNotif } = usar(rol, { predicaAlAire });
        expect(puedoProyectar).toBe(true);
        expect(exigirTurno()).toBe(true);
        expect(showNotif).not.toHaveBeenCalled();
      }
    }
  });

  it("el operador proyecta cuando no hay una prédica en pantalla", () => {
    const { puedoProyectar, exigirTurno } = usar("Operador");
    expect(puedoProyectar).toBe(true);
    expect(exigirTurno()).toBe(true);
  });

  it("con una prédica en pantalla el operador no proyecta y se le explica por qué", () => {
    const { puedoProyectar, exigirTurno, showNotif } = usar("Operador", { predicaAlAire: true });
    expect(puedoProyectar).toBe(false);
    expect(exigirTurno()).toBe(false);
    expect(showNotif).toHaveBeenCalledWith("warning", expect.stringContaining("solo puedes usar Ticker"));
  });

  it("con una prédica en pantalla el operador sí usa Ticker, pidiéndolo en el hook o en la guardia", () => {
    const delHook = usar("Operador", { predicaAlAire: true, opciones: { ticker: true } });
    expect(delHook.puedoProyectar).toBe(true);
    expect(delHook.exigirTurno()).toBe(true);
    const suelto = usar("Operador", { predicaAlAire: true });
    expect(suelto.exigirTurno({ ticker: true })).toBe(true);
    expect(suelto.showNotif).not.toHaveBeenCalled();
  });

  it("sin sesión, o con un rol retirado como Líder, nadie proyecta (y no se avisa de la prédica)", () => {
    for (const rol of [null, "Líder", "Otro"]) {
      const { puedoProyectar, exigirTurno, showNotif } = usar(rol, { predicaAlAire: true });
      expect(puedoProyectar).toBe(false);
      expect(exigirTurno({ ticker: true })).toBe(false);
      expect(showNotif).not.toHaveBeenCalled();
    }
  });
});
