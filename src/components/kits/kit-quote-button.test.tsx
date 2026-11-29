import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { AddToQuoteInput } from "@/components/product/add-to-quote";
import { KitQuoteButton } from "./kit-quote-button";

const { addToQuote, push } = vi.hoisted(() => ({
  addToQuote: vi.fn<(input: AddToQuoteInput) => { ok: boolean }>(() => ({ ok: true })),
  push: vi.fn(),
}));
vi.mock("@/components/product/add-to-quote", () => ({ addToQuote }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

const props = {
  slug: "kit-primaria-completa",
  name: "Kit Primaria Completa",
  detail: "Primaria · 2027",
  label: "Cotizar para mi colegio",
  singular: "kit",
  plural: "kits",
};

describe("KitQuoteButton (BD-108)", () => {
  it("nombra el kit para el lector de pantalla y marca el origen", () => {
    render(<KitQuoteButton {...props} />);
    const button = screen.getByRole("button", {
      name: "Cotizar para mi colegio: Kit Primaria Completa",
    });
    expect(button.getAttribute("data-source")).toBe("kits");
    expect(button.getAttribute("data-event")).toBe("quote_add");
  });

  it("agrega una línea tipo kit y abre la cotización con «Colegio» elegido", async () => {
    addToQuote.mockClear();
    push.mockClear();
    render(<KitQuoteButton {...props} />);
    fireEvent.click(screen.getByRole("button"));
    await waitFor(() => expect(push).toHaveBeenCalledWith("/cotizacion?tipo=colegio"));
    const input = addToQuote.mock.calls[0]![0];
    expect(input).toMatchObject({
      type: "kit",
      ref: "kit-primaria-completa",
      name: "Kit Primaria Completa",
      detail: "Primaria · 2027",
      url: "/kits-escolares",
      displayName: "Kit Primaria Completa",
    });
    expect(input.packaging).toBeUndefined();
    // Sin «Ver cotización» en el toast: ya se va a la cotización.
    expect(input.onView).toBeUndefined();
    expect(screen.getByRole("button").getAttribute("data-item-type")).toBe("kit");
    expect(input.unit(1)).toBe("kit");
    expect(input.unit(30)).toBe("kits");
  });

  it("con la cotización llena (50 líneas) no navega y el botón queda libre", async () => {
    addToQuote.mockClear();
    push.mockClear();
    addToQuote.mockReturnValueOnce({ ok: false });
    render(<KitQuoteButton {...props} />);
    const button = screen.getByRole("button");
    fireEvent.click(button);
    await waitFor(() => expect(addToQuote).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(button.getAttribute("aria-busy")).toBeNull());
    expect(push).not.toHaveBeenCalled();
  });

  it("un doble toque mientras descarga agrega una sola vez", async () => {
    addToQuote.mockClear();
    push.mockClear();
    render(<KitQuoteButton {...props} />);
    const button = screen.getByRole("button");
    fireEvent.click(button);
    fireEvent.click(button);
    await waitFor(() => expect(push).toHaveBeenCalledTimes(1));
    expect(addToQuote).toHaveBeenCalledTimes(1);
  });
});
