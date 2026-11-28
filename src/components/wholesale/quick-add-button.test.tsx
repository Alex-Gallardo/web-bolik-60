import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { QuickAddItem } from "@/features/quote/quick-add-item";
import { QuickAddButton } from "./quick-add-button";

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
    render(<QuickAddButton item={item} label="Agregar a mi cotización" source="mayoreo" />);
    expect(
      screen.getByRole("button", { name: "Agregar a mi cotización: Bolik Ultra Azul" }),
    ).toBeTruthy();
  });

  it("agrega una cajilla del color por defecto, con su unidad para el toast", async () => {
    render(<QuickAddButton item={item} label="Agregar a mi cotización" source="mayoreo" />);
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
    render(<QuickAddButton item={item} label="Agregar a mi cotización" source="mayoreo" />);
    const button = screen.getByRole("button");
    fireEvent.click(button);
    fireEvent.click(button);
    await waitFor(() => expect(addToQuote).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(button.getAttribute("aria-busy")).toBeNull());
  });
});

describe("QuickAddButton en /empresas (BD-107)", () => {
  it("agrega el pedido mínimo en unidades y marca el origen", async () => {
    addToQuote.mockClear();
    const units = { ...item, packaging: undefined, singular: "unidad", plural: "unidades" };
    render(
      <QuickAddButton
        item={units}
        label="Agregar a mi cotización"
        quantity={500}
        source="empresas"
      />,
    );
    const button = screen.getByRole("button", {
      name: "Agregar a mi cotización: Bolik Ultra Azul, 500 unidades",
    });
    expect(button.getAttribute("data-source")).toBe("empresas");
    fireEvent.click(button);
    await waitFor(() => expect(addToQuote).toHaveBeenCalledTimes(1));
    const input = addToQuote.mock.calls[0]![0];
    expect(input).toMatchObject({ quantity: 500, packaging: undefined });
    expect(input.unit(500)).toBe("unidades");
  });
});
