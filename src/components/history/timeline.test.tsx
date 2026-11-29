import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Timeline } from "./timeline";

const milestones = [
  {
    key: "nace-k66",
    year: 1966,
    title: "Nace la Fábrica de Bolígrafos K-66",
    description: "Junio.",
  },
  { key: "sesenta-anios", year: 2026, title: "60 años de Bolik", description: "Celebramos." },
];

describe("Timeline (BD-053, BD-109)", () => {
  it("un hito por elemento, con el año dentro de su encabezado", () => {
    render(<Timeline milestones={milestones} />);
    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(2);
    expect(
      screen.getByRole("heading", {
        level: 3,
        name: /^1966\s*Nace la Fábrica de Bolígrafos K-66$/,
      }),
    ).toBeTruthy();
  });

  it("revelado por hito: cada uno es su propio data-reveal, escalonado, sin anidarse", () => {
    const { container } = render(<Timeline milestones={milestones} />);
    const items = screen.getAllByRole("listitem");
    expect(items.map((li) => li.hasAttribute("data-reveal"))).toEqual([true, true]);
    expect(items.map((li) => li.style.getPropertyValue("--i"))).toEqual(["0", "1"]);
    // La línea va en otro envoltorio: ningún data-reveal dentro de otro (no se suman los desplazamientos).
    const reveals = [...container.querySelectorAll("[data-reveal]")];
    expect(reveals).toHaveLength(3);
    expect(reveals.some((el) => el.parentElement?.closest("[data-reveal]"))).toBe(false);
    expect(container.querySelector("[data-reveal] .timeline-line")).toBeTruthy();
  });

  it("sin hitos no dibuja nada", () => {
    const { container } = render(<Timeline milestones={[]} />);
    expect(container.innerHTML).toBe("");
  });
});
