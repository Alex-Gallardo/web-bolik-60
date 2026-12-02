import { render, screen, within } from "@testing-library/react";
import type { ReactElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { WELCOME_HERO_ID, WelcomeHero } from "./welcome-hero";

// Section lee la apariencia de la BD; el hero no usa una clave, pero el mock evita la base.
const { getSectionAppearance } = vi.hoisted(() => ({ getSectionAppearance: vi.fn() }));
vi.mock("@/server/data/content", () => ({ getSectionAppearance }));

beforeEach(() => {
  getSectionAppearance.mockReset();
  getSectionAppearance.mockResolvedValue(null);
  // jsdom no trae matchMedia: sin puntero fino, HeroPointer no hace nada.
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query }));
});

afterEach(() => {
  vi.unstubAllGlobals();
});

async function renderAsync(element: ReactElement) {
  const section = element.type as (props: unknown) => Promise<ReactElement>;
  return render(await section(element.props));
}

describe("WelcomeHero (BD-057)", () => {
  it("el único h1, el chip y los dos CTA con su evento, sobre navy fijo", async () => {
    await renderAsync(WelcomeHero());
    const headings = screen.getAllByRole("heading", { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]!.textContent).toBe("De la materia prima a tu primer trazo.");
    const region = screen.getByRole("region", { name: "De la materia prima a tu primer trazo." });
    expect(region.id).toBe(WELCOME_HERO_ID);
    expect(region.dataset.bg).toBe("navy");
    expect(region.classList.contains("welcome-hero")).toBe(true);
    // Sin clave de apariencia: el fondo no lo cambia el admin (el relevo del splash es navy).
    expect(getSectionAppearance).not.toHaveBeenCalled();
    expect(region.textContent).toContain("60 años · Hecho en Guatemala");
    const primary = within(region).getByRole("link", { name: "Ver productos" });
    expect(primary.getAttribute("href")).toBe("/productos");
    expect(primary.dataset.event).toBe("hero_cta_click");
    expect(primary.dataset.cta).toBe("productos");
    const secondary = within(region).getByRole("link", { name: "Cotizar por mayor" });
    expect(secondary.getAttribute("href")).toBe("/mayoreo");
    expect(secondary.dataset.cta).toBe("mayoreo");
  });

  it("el h1 no se anima (es el LCP); el logo, las decoraciones y el indicador son decorativos", async () => {
    const { container } = await renderAsync(WelcomeHero());
    const h1 = screen.getByRole("heading", { level: 1 });
    expect(h1.closest(".welcome-enter")).toBeNull();
    expect(container.querySelector("img")).toBeNull();
    for (const selector of [".welcome-mark", ".welcome-decos", ".welcome-cue", ".welcome-spot"]) {
      expect(container.querySelector(selector)?.getAttribute("aria-hidden"), selector).toBe("true");
    }
    // El logo es el mismo del splash: el wordmark a 240 px con el trazo de tinta.
    const word = container.querySelector(".welcome-mark__word")!;
    expect(word.getAttribute("width")).toBe("240");
    expect(container.querySelector(".welcome-mark__ink path")).not.toBeNull();
    // Decoraciones con su bucle y su profundidad; las de escritorio marcadas.
    const decorations = container.querySelectorAll<HTMLElement>(".welcome-deco");
    expect(decorations.length).toBeGreaterThanOrEqual(6);
    for (const decoration of decorations) {
      expect(decoration.style.getPropertyValue("--depth")).not.toBe("");
      expect(decoration.querySelector("[class*='welcome-loop-']")).not.toBeNull();
    }
    expect(container.querySelectorAll(".welcome-deco[data-wide='false']").length).toBeGreaterThan(
      2,
    );
    expect(container.querySelectorAll(".welcome-orbit__dot")).toHaveLength(3);
    // Los botones van dentro de su capa magnética.
    expect(container.querySelectorAll(".welcome-magnet a")).toHaveLength(2);
  });
});
