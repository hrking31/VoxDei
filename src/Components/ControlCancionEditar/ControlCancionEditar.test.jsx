import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import { Route, Routes } from "react-router-dom";
import { addDoc, getDoc } from "firebase/firestore";
import { montar } from "../Navegacion/pruebas.utils.jsx";
import ControlCancionEditar from "./ControlCancionEditar.jsx";

vi.mock("../Firebase/Firebase", () => ({ db: {} }));
vi.mock("firebase/firestore", () => ({ collection: vi.fn(() => "canciones"), doc: vi.fn(), addDoc: vi.fn(), setDoc: vi.fn(), getDoc: vi.fn(), serverTimestamp: () => "ahora" }));

const abrir = (ruta) =>
  montar(
    <Routes>
      <Route path="/ViewCancionEditar" element={<ControlCancionEditar />} />
      <Route path="/ViewCancionEditar/:id" element={<ControlCancionEditar />} />
      <Route path="/ViewCanciones" element={<p>catálogo</p>} />
    </Routes>,
    { ruta, auth: { userData: { name: "Ana", role: "Pastor", groupId: "g1" } } }
  );

beforeEach(() => vi.clearAllMocks());

describe("escribir una canción en el celular", () => {
  it("guarda una nueva y vuelve al catálogo", async () => {
    abrir("/ViewCancionEditar");
    fireEvent.change(screen.getByPlaceholderText("Título de la canción"), { target: { value: "Santo" } });
    fireEvent.change(screen.getByPlaceholderText(/Pega aquí la letra/), { target: { value: "uno\n\ndos" } });
    expect(screen.getByText(/2 láminas se crearán/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    await waitFor(() => expect(screen.getByText("catálogo")).toBeTruthy());
    expect(addDoc).toHaveBeenCalledWith("canciones", expect.objectContaining({ titulo: "Santo", diapositivas: ["uno", "dos"], creadoPor: "g1" }));
  });

  it("no deja corregir la de otra iglesia", async () => {
    getDoc.mockResolvedValue({ exists: () => true, data: () => ({ titulo: "Ajena", creadoPor: "otra" }) });
    const { app } = abrir("/ViewCancionEditar/c9");
    await waitFor(() => expect(screen.getByText("catálogo")).toBeTruthy());
    expect(app.showNotif).toHaveBeenCalledWith("warning", "Esa canción es de otra iglesia");
  });
});
