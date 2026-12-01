import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { parseMarkdown } from "@/lib/markdown";
import { LegalText } from "./legal-text";

describe("LegalText (BD-112)", () => {
  it("h2 y h3 con su ancla, listas, negritas y enlaces; el HTML del texto sale como texto", () => {
    render(
      <LegalText
        blocks={parseMarkdown(
          "## Qué datos recogemos\n\n- **Cotización:** tu nombre\n\n### Detalle\n\n1. Uno\n\nEscríbenos desde [Contacto](/contacto) o [Maps](https://maps.google.com). <b>no</b>",
        )}
      />,
    );
    expect(screen.getByRole("heading", { level: 2, name: "Qué datos recogemos" }).id).toBe(
      "que-datos-recogemos",
    );
    expect(screen.getByRole("heading", { level: 3, name: "Detalle" })).toBeTruthy();
    expect(screen.getAllByRole("list").map((list) => list.tagName)).toEqual(["UL", "OL"]);
    expect(screen.getByText("Cotización:").tagName).toBe("STRONG");
    expect(screen.getByRole("link", { name: "Contacto" }).getAttribute("href")).toBe("/contacto");
    expect(screen.getByRole("link", { name: "Maps" }).getAttribute("href")).toBe(
      "https://maps.google.com",
    );
    expect(document.querySelector("b")).toBeNull();
    expect(screen.getByText(/<b>no<\/b>/)).toBeTruthy();
  });
});
