import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

vi.mock("@emoji-mart/react", () => ({
  default: ({ onEmojiSelect }) => <button onClick={() => onEmojiSelect({ native: "🔥" })}>fuego</button>,
}));
vi.mock("@emoji-mart/data", () => ({ default: {} }));

import EmojiButton from "./EmojiButton.jsx";

afterEach(cleanup);

const abrir = () => {
  const onSelect = vi.fn();
  render(
    <>
      <p>afuera</p>
      <EmojiButton onSelect={onSelect} />
    </>
  );
  fireEvent.click(screen.getByRole("button", { name: "Más emojis" }));
  return onSelect;
};
const selector = () => document.querySelector("[data-selector-emojis]");

describe("Botón de emojis", () => {
  it("se cierra al tocar en otro lado o con Escape", () => {
    abrir();
    fireEvent.pointerDown(screen.getByText("afuera"));
    expect(selector()).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Más emojis" }));
    fireEvent.keyDown(document, { key: "Escape" });
    expect(selector()).toBeNull();
  });

  it("tocar dentro no lo cierra; elegir envía el emoji y lo cierra", () => {
    const onSelect = abrir();
    const fuego = screen.getByRole("button", { name: "fuego" });
    fireEvent.pointerDown(fuego);
    expect(selector()).not.toBeNull();
    fireEvent.click(fuego);
    expect(onSelect).toHaveBeenCalledWith("🔥");
    expect(selector()).toBeNull();
  });
});
