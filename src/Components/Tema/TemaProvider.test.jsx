import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { AuthContext } from "../Context/AuthContext";
import { TemaProvider } from "./TemaProvider.jsx";
import { useTema } from "./TemaContext.js";
import SelectorAcento from "./SelectorAcento.jsx";

function Palanca() {
  const { tema, acento, cambiarTema } = useTema();
  return (
    <>
      <p data-testid="estado">{`${tema} ${acento}`}</p>
      <button onClick={() => cambiarTema("claro")}>claro</button>
      <SelectorAcento />
    </>
  );
}

const montar = (user, ruta = "/ViewVersiculo") =>
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <AuthContext.Provider value={{ user }}>
        <TemaProvider>
          <Palanca />
        </TemaProvider>
      </AuthContext.Provider>
    </MemoryRouter>
  );

const html = document.documentElement;
const limpiar = () => {
  localStorage.clear();
  delete html.dataset.tema;
  html.style.removeProperty("--acento-elegido");
};
beforeEach(limpiar);
afterEach(() => {
  cleanup();
  limpiar();
});

describe("TemaProvider", () => {
  it("con sesión empieza en oscuro y dorado, sin tocar <html>", () => {
    montar({ uid: "u1" });
    expect(screen.getByTestId("estado").textContent).toBe("oscuro #f2be55");
    expect(html.dataset.tema).toBeUndefined();
  });

  it("cambiar al claro y de acento se aplica, se guarda para ese usuario y no pasa a otro", () => {
    montar({ uid: "u1" });
    fireEvent.click(screen.getByText("claro"));
    fireEvent.click(screen.getByRole("button", { name: "Azul" }));
    expect(html.dataset.tema).toBe("claro");
    expect(html.style.getPropertyValue("--acento-elegido")).toBe("#60a5fa");
    expect(JSON.parse(localStorage.getItem("voxdei-aspecto-u1"))).toEqual({ tema: "claro", acento: "#60a5fa" });
    cleanup();
    montar({ uid: "u2" });
    expect(screen.getByTestId("estado").textContent).toBe("oscuro #f2be55");
    expect(html.dataset.tema).toBeUndefined();
  });

  it("al volver, el mismo usuario recupera lo suyo", () => {
    localStorage.setItem("voxdei-aspecto-u1", JSON.stringify({ tema: "claro", acento: "#4ade80" }));
    montar({ uid: "u1" });
    expect(html.dataset.tema).toBe("claro");
    expect(html.style.getPropertyValue("--acento-elegido")).toBe("#4ade80");
  });

  it("sin sesión siempre es oscuro y dorado, aunque haya algo guardado", () => {
    localStorage.setItem("voxdei-aspecto-u1", JSON.stringify({ tema: "claro", acento: "#4ade80" }));
    montar(null, "/ViewLogin");
    expect(html.dataset.tema).toBeUndefined();
    expect(html.style.getPropertyValue("--acento-elegido")).toBe("");
  });

  it("la ventana del proyector no cambia", () => {
    localStorage.setItem("voxdei-aspecto-u1", JSON.stringify({ tema: "claro", acento: "#4ade80" }));
    montar({ uid: "u1" }, "/VOXDEI");
    expect(html.dataset.tema).toBeUndefined();
  });

  it("«Volver al dorado» solo sale con otro acento y lo devuelve", () => {
    montar({ uid: "u1" });
    expect(screen.queryByText("Volver al dorado")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Rosa" }));
    fireEvent.click(screen.getByText("Volver al dorado"));
    expect(screen.getByTestId("estado").textContent).toBe("oscuro #f2be55");
    expect(html.style.getPropertyValue("--acento-elegido")).toBe("");
  });
});
