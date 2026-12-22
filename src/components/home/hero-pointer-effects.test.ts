import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  livePoints,
  MAGNET_MAX,
  MAGNET_RADIUS,
  magnetPull,
  normalizedOffset,
  readDuration,
  startHeroPointer,
} from "./hero-pointer-effects";
import { approach, EASE_FACTOR } from "./pointer-ease";

describe("cuentas de los efectos del puntero (BD-057)", () => {
  it("lee las duraciones de motion.css en ms", () => {
    expect(readDuration("700ms", 1)).toBe(700);
    expect(readDuration(" 0.42s ", 1)).toBe(420);
    expect(readDuration("", 700)).toBe(700);
    expect(readDuration("rápido", 90)).toBe(90);
  });

  it("acerca un valor una fracción del camino", () => {
    expect(approach(0, 100)).toBeCloseTo(100 * EASE_FACTOR);
    expect(approach(50, 50)).toBe(50);
    expect(approach(0, 10, 0.5)).toBe(5);
  });

  it("la posición respecto del centro va de -1 a 1 y no se pasa", () => {
    const rect = { left: 100, top: 50, width: 200, height: 100 };
    expect(normalizedOffset(200, 100, rect)).toEqual({ x: 0, y: 0 });
    expect(normalizedOffset(100, 50, rect)).toEqual({ x: -1, y: -1 });
    expect(normalizedOffset(300, 150, rect)).toEqual({ x: 1, y: 1 });
    expect(normalizedOffset(900, -400, rect)).toEqual({ x: 1, y: -1 });
  });

  it("el botón atrae más cuanto más cerca, como mucho MAGNET_MAX, y nada lejos", () => {
    const center = { x: 0, y: 0 };
    expect(magnetPull({ x: 0, y: 0 }, center)).toEqual({ x: 0, y: 0 });
    expect(magnetPull({ x: MAGNET_RADIUS + 1, y: 0 }, center)).toEqual({ x: 0, y: 0 });
    const near = magnetPull({ x: 1, y: 0 }, center);
    expect(near.x).toBeGreaterThan(MAGNET_MAX * 0.95);
    expect(near.x).toBeLessThanOrEqual(MAGNET_MAX);
    const far = magnetPull({ x: 0, y: MAGNET_RADIUS * 0.75 }, center);
    expect(far.y).toBeCloseTo(MAGNET_MAX * 0.25);
    expect(far.x).toBe(0);
  });

  it("el rastro guarda solo los puntos vivos", () => {
    const points = [
      { x: 0, y: 0, t: 0 },
      { x: 1, y: 1, t: 500 },
      { x: 2, y: 2, t: 900 },
    ];
    expect(livePoints(points, 1000, 700)).toEqual(points.slice(1));
    expect(livePoints(points, 2000, 700)).toEqual([]);
  });
});

/** jsdom no trae PointerEvent: un MouseEvent con pointerType. */
function pointer(type: string, x: number, y: number, pointerType = "mouse") {
  const event = new MouseEvent(type, { bubbles: true, clientX: x, clientY: y });
  Object.defineProperty(event, "pointerType", { value: pointerType });
  return event as PointerEvent;
}

describe("startHeroPointer (BD-057)", () => {
  let hero: HTMLElement;
  let intersect: (visible: boolean) => void;
  let strokes = 0;
  const frames: FrameRequestCallback[] = [];

  beforeEach(() => {
    hero = document.createElement("section");
    hero.innerHTML = `<span class="welcome-spot"></span><div class="welcome-decos"></div><div class="welcome-mark__tilt"></div><span class="welcome-magnet"><a href="/">A</a></span>`;
    document.body.append(hero);
    hero.getBoundingClientRect = () =>
      ({ left: 0, top: 0, width: 400, height: 300, right: 400, bottom: 300 }) as DOMRect;
    hero.querySelector<HTMLElement>(".welcome-magnet")!.getBoundingClientRect = () =>
      ({ left: 180, top: 140, width: 40, height: 20 }) as DOMRect;
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
          intersect = (visible) => callback([{ isIntersecting: visible }]);
        }
        observe() {}
        disconnect() {}
      },
    );
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe() {}
        disconnect() {}
      },
    );
    frames.length = 0;
    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
      frames.push(callback);
      return frames.length;
    });
    vi.stubGlobal("cancelAnimationFrame", () => {});
    // jsdom no dibuja: un contexto 2D de mentira que cuenta los trazos.
    strokes = 0;
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
      setTransform() {},
      clearRect() {},
      beginPath() {},
      moveTo() {},
      lineTo() {},
      stroke() {
        strokes += 1;
      },
    } as unknown as CanvasRenderingContext2D);
  });
  afterEach(() => {
    hero.remove();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  const runFrames = (count: number) => {
    for (let i = 0; i < count && frames.length > 0; i++) frames.shift()!(performance.now());
  };

  it("pone el canvas, sigue al cursor (luz y profundidad), atrae el botón y limpia al terminar", () => {
    const stop = startHeroPointer(hero, pointer("pointermove", 200, 150));
    const canvas = hero.querySelector("canvas.welcome-ink")!;
    expect(canvas.getAttribute("aria-hidden")).toBe("true");
    expect(hero.hasAttribute("data-pointer")).toBe(true);

    hero.dispatchEvent(pointer("pointermove", 400, 300));
    // El rastro se dibuja mientras hay puntos vivos.
    runFrames(1);
    expect(strokes).toBeGreaterThan(0);
    runFrames(60);
    // La profundidad va en las capas que la usan, no en toda la sección.
    const decos = hero.querySelector<HTMLElement>(".welcome-decos")!;
    expect(Number(decos.style.getPropertyValue("--px"))).toBeGreaterThan(0.9);
    expect(Number(decos.style.getPropertyValue("--py"))).toBeGreaterThan(0.9);
    expect(
      hero.querySelector<HTMLElement>(".welcome-mark__tilt")!.style.getPropertyValue("--px"),
    ).not.toBe("");
    expect(hero.style.getPropertyValue("--px")).toBe("");
    expect(hero.querySelector<HTMLElement>(".welcome-spot")!.style.translate).toMatch(/px/);

    // Cerca del botón (centro 200, 150): se acerca hacia el cursor.
    hero.dispatchEvent(pointer("pointermove", 230, 150));
    const magnet = hero.querySelector<HTMLElement>(".welcome-magnet")!;
    expect(Number.parseFloat(magnet.style.getPropertyValue("--mx"))).toBeGreaterThan(0);

    // Un toque no mueve nada.
    hero.dispatchEvent(pointer("pointermove", 0, 0, "touch"));
    expect(Number.parseFloat(magnet.style.getPropertyValue("--mx"))).toBeGreaterThan(0);

    hero.dispatchEvent(pointer("pointerleave", 0, 0));
    expect(hero.hasAttribute("data-pointer")).toBe(false);
    expect(magnet.style.getPropertyValue("--mx")).toBe("");

    stop();
    expect(hero.querySelector("canvas")).toBeNull();
    expect(decos.style.getPropertyValue("--px")).toBe("");
  });

  it("fuera de la pantalla se detiene y no pide cuadros", () => {
    startHeroPointer(hero);
    intersect(false);
    frames.length = 0;
    hero.dispatchEvent(pointer("pointermove", 100, 100));
    expect(frames).toHaveLength(0);
    intersect(true);
    expect(frames.length).toBeGreaterThan(0);
  });
});
