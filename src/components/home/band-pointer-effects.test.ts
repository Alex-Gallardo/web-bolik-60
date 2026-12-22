import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FAST_RATE, startBandPointer } from "./band-pointer-effects";

/** Los cuadros se corren a mano; así se ve también cuándo se detiene. */
let frames: FrameRequestCallback[];
const runFrames = (max = 300) => {
  let count = 0;
  while (frames.length && count < max) {
    frames.splice(0).forEach((callback) => callback(0));
    count++;
  }
  return count;
};

let frame: HTMLElement;
let crayon: HTMLElement;
let edges: HTMLElement;
const flow = { animationName: "crayon-flow", updatePlaybackRate: vi.fn() };
const other = { animationName: "crayon-draw", updatePlaybackRate: vi.fn() };

function pointer(type: string, clientX: number, pointerType = "mouse") {
  const event = new MouseEvent(type, { clientX });
  Object.defineProperty(event, "pointerType", { value: pointerType });
  return event as PointerEvent;
}
const at = () => crayon.style.getPropertyValue("--crayon-at");

beforeEach(() => {
  frames = [];
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => frames.push(callback));
  vi.stubGlobal("cancelAnimationFrame", () => (frames = []));
  frame = document.createElement("div");
  frame.innerHTML = `<span class="crayon-edges" data-revealed="instant"></span>
    <span class="band-crayon"><span class="band-crayon__run"></span></span>`;
  document.body.append(frame);
  crayon = frame.querySelector<HTMLElement>(".band-crayon")!;
  edges = frame.querySelector<HTMLElement>(".crayon-edges")!;
  edges.getAnimations = () => [flow, other] as unknown as Animation[];
  frame.getBoundingClientRect = () => ({ left: 100 }) as DOMRect;
  Object.defineProperty(frame.querySelector(".band-crayon__run"), "offsetWidth", { value: 1000 });
  flow.updatePlaybackRate.mockClear();
  other.updatePlaybackRate.mockClear();
});
afterEach(() => {
  frame.remove();
  vi.unstubAllGlobals();
});

describe("startBandPointer (BD-079, A-27)", () => {
  it("el crayón aparece bajo el cursor, lo sigue suave y no pasa de los extremos", () => {
    startBandPointer(frame);
    frame.dispatchEvent(pointer("pointermove", 350));
    expect(crayon.dataset.follow).toBe("on");
    expect(at()).toBe("0.2500");
    frame.dispatchEvent(pointer("pointermove", 600));
    expect(at(), "avanza en los cuadros, no de golpe").toBe("0.2500");
    expect(runFrames()).toBeLessThan(120);
    expect(at()).toBe("0.5000");
    frame.dispatchEvent(pointer("pointermove", 5000));
    runFrames();
    expect(at()).toBe("1.0000");
  });

  it("acelera solo el bucle de los colores; al salir vuelve a su ritmo, el crayón se va y no quedan cuadros", () => {
    startBandPointer(frame);
    frame.dispatchEvent(pointer("pointermove", 350));
    runFrames();
    expect(flow.updatePlaybackRate).toHaveBeenLastCalledWith(FAST_RATE);
    frame.dispatchEvent(pointer("pointerleave", 350));
    expect(crayon.dataset.follow).toBe("off");
    runFrames();
    expect(flow.updatePlaybackRate).toHaveBeenLastCalledWith(1);
    expect(other.updatePlaybackRate).not.toHaveBeenCalled();
    expect(frames).toHaveLength(0);
  });

  it("espera a que la franja termine de escribirse, y un toque no cuenta", () => {
    startBandPointer(frame);
    frame.dispatchEvent(pointer("pointermove", 350, "touch"));
    edges.dataset.revealed = "";
    frame.dispatchEvent(pointer("pointermove", 350));
    frame.dispatchEvent(pointer("pointerleave", 350));
    expect(crayon.dataset.follow).toBeUndefined();
    expect(frames).toHaveLength(0);
  });

  it("el movimiento que cargó los efectos cuenta si el mouse sigue encima", () => {
    frame.matches = () => false;
    startBandPointer(frame, pointer("pointermove", 350))();
    expect(crayon.dataset.follow).toBeUndefined();
    frame.matches = () => true;
    startBandPointer(frame, pointer("pointermove", 350));
    expect(crayon.dataset.follow).toBe("on");
  });

  it("al quitarlo, todo queda como estaba y deja de escuchar", () => {
    const stop = startBandPointer(frame);
    frame.dispatchEvent(pointer("pointermove", 350));
    stop();
    expect(crayon.dataset.follow).toBeUndefined();
    expect(at()).toBe("");
    expect(flow.updatePlaybackRate).toHaveBeenLastCalledWith(1);
    frame.dispatchEvent(pointer("pointermove", 600));
    expect(crayon.dataset.follow).toBeUndefined();
  });

  it("sin el crayón en el marco no hace nada", () => {
    crayon.remove();
    expect(() => startBandPointer(frame)()).not.toThrow();
  });
});
