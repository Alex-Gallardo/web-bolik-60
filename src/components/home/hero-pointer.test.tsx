import { render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HeroPointer, POINTER_QUERY, REDUCED_QUERY } from "./hero-pointer";

const { startHeroPointer, stop } = vi.hoisted(() => {
  const stop = vi.fn();
  return {
    stop,
    startHeroPointer: vi.fn<(hero: HTMLElement, first?: Event) => () => void>(() => stop),
  };
});
vi.mock("./hero-pointer-effects", () => ({ startHeroPointer }));

function media(matches: Record<string, boolean>) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: matches[query] ?? false,
    media: query,
  }));
}

/** jsdom no trae PointerEvent: un MouseEvent con pointerType basta para el listener. */
function pointer(type: string, pointerType: string) {
  const event = new MouseEvent(type, { bubbles: true, clientX: 10, clientY: 20 });
  Object.defineProperty(event, "pointerType", { value: pointerType });
  return event;
}

let hero: HTMLElement;
beforeEach(() => {
  startHeroPointer.mockClear();
  stop.mockClear();
  hero = document.createElement("section");
  hero.id = "hero";
  document.body.append(hero);
});
afterEach(() => {
  hero.remove();
  vi.unstubAllGlobals();
});

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

describe("HeroPointer (BD-057)", () => {
  it("con mouse: carga los efectos con el primer movimiento, una sola vez, y los quita al desmontar", async () => {
    media({ [POINTER_QUERY]: true, [REDUCED_QUERY]: false });
    const { unmount } = render(<HeroPointer heroId="hero" />);
    expect(startHeroPointer).not.toHaveBeenCalled();
    // Un toque no cuenta.
    hero.dispatchEvent(pointer("pointermove", "touch"));
    await flush();
    expect(startHeroPointer).not.toHaveBeenCalled();
    hero.dispatchEvent(pointer("pointermove", "mouse"));
    hero.dispatchEvent(pointer("pointermove", "mouse"));
    await vi.waitFor(() => expect(startHeroPointer).toHaveBeenCalledTimes(1));
    expect(startHeroPointer.mock.calls[0]![0]).toBe(hero);
    unmount();
    expect(stop).toHaveBeenCalled();
  });

  it("en táctil o con movimiento reducido no hace nada", async () => {
    for (const matches of [
      { [POINTER_QUERY]: false, [REDUCED_QUERY]: false },
      { [POINTER_QUERY]: true, [REDUCED_QUERY]: true },
    ]) {
      media(matches);
      const { unmount } = render(<HeroPointer heroId="hero" />);
      hero.dispatchEvent(pointer("pointermove", "mouse"));
      await flush();
      unmount();
    }
    expect(startHeroPointer).not.toHaveBeenCalled();
  });

  it("con el movimiento reducido simulado de /styleguide, tampoco", async () => {
    media({ [POINTER_QUERY]: true });
    document.documentElement.setAttribute("data-reduced-motion", "");
    try {
      render(<HeroPointer heroId="hero" />);
      hero.dispatchEvent(pointer("pointermove", "mouse"));
      await flush();
      expect(startHeroPointer).not.toHaveBeenCalled();
    } finally {
      document.documentElement.removeAttribute("data-reduced-motion");
    }
  });

  it("mantiene data-welcome en <html> mientras se muestra (header sobre el hero)", () => {
    media({});
    const { unmount } = render(<HeroPointer heroId="hero" />);
    expect(document.documentElement.hasAttribute("data-welcome")).toBe(true);
    unmount();
    expect(document.documentElement.hasAttribute("data-welcome")).toBe(false);
  });

  it("si el archivo de los efectos no llega, no deja un error suelto", async () => {
    media({ [POINTER_QUERY]: true });
    startHeroPointer.mockImplementationOnce(() => {
      throw new Error("chunk");
    });
    render(<HeroPointer heroId="hero" />);
    hero.dispatchEvent(pointer("pointermove", "mouse"));
    await flush();
    await flush();
    expect(startHeroPointer).toHaveBeenCalledTimes(1);
  });

  it("sin el hero en la página, nada", async () => {
    media({ [POINTER_QUERY]: true });
    render(<HeroPointer heroId="no-existe" />);
    hero.dispatchEvent(pointer("pointermove", "mouse"));
    await flush();
    expect(startHeroPointer).not.toHaveBeenCalled();
  });
});
