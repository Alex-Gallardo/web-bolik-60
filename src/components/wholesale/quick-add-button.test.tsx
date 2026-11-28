import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { QuickAddButton, type QuickAddItem } from "./quick-add-button";

const { addToQuote } = vi.hoisted(() => ({ addToQuote: vi.fn() }));
vi.mock("@/components/product/add-to-quote", () => ({ addToQuote }));

const item: QuickAddItem = {
  sku: "PT00058",
  name: "Bolik Ultra",
  displayName: "Bolik Ultra Azul",
  detail: "Azul · PT00058",
  packaging: "cajilla12",
  singular: "cajilla de 12",
  plural: "cajillas de 12",
  image: "/media/products/bolik-ultra-azul-principal-c9384adc",
  url: "/productos/boligrafos/bolik-ultra",
};

describe("QuickAddButton (BD-106)", () => {
  it("nombra el producto para el lector de pantalla", () => {
    render(<QuickAddButton item={item} label="Agregar a mi cotización" />);
    expect(
      screen.getByRole("button", { name: "Agregar a mi cotización: Bolik Ultra Azul" }),
    ).toBeTruthy();
  });

  it("agrega una cajilla del color por defecto, con su unidad para el toast", async () => {
    render(<QuickAddButton item={item} label="Agregar a mi cotización" />);
    fireEvent.click(screen.getByRole("button"));
    await waitFor(() => expect(addToQuote).toHaveBeenCalledTimes(1));
    const input = addToQuote.mock.calls[0]![0];
    expect(input).toMatchObject({
      type: "variante",
      ref: "PT00058",
      name: "Bolik Ultra",
      detail: "Azul · PT00058",
      packaging: "cajilla12",
      url: "/productos/boligrafos/bolik-ultra",
      displayName: "Bolik Ultra Azul",
    });
    expect(input.quantity).toBeUndefined();
    expect(input.unit(1)).toBe("cajilla de 12");
    expect(input.unit(3)).toBe("cajillas de 12");
  });

  it("un doble toque mientras descarga agrega una sola vez", async () => {
    addToQuote.mockClear();
    render(<QuickAddButton item={item} label="Agregar a mi cotización" />);
    const button = screen.getByRole("button");
    fireEvent.click(button);
    fireEvent.click(button);
    await waitFor(() => expect(addToQuote).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(button.getAttribute("aria-busy")).toBeNull());
  });
});
