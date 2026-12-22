import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FAST_RATE, startBandPointer } from "./band-pointer-effects";

/** Los cuadros y el reloj se mueven a mano; así se ve también cuándo se detiene. */
let frames: FrameRequestCallback[];
let now: number;
const runFrames = (count: number) => {
  for (let i = 0; i < count && frames.length; i++) {
    now += 16;
    frames.splice(0).forEach((callback) => callback(now));
  }
};

let frame: HTMLElement;
let crayon: HTMLElement;
let edges: HTMLElement;
let rect: { left: number; top: number; width: number; height: number };
let resized: () => void;
let context: Record<string, ReturnType<typeof vi.fn>>;
let gradient: { addColorStop: ReturnType<typeof vi.fn> };
const flow = { animationName: "crayon-flow", updatePlaybackRate: vi.fn() };
const other = { animationName: "crayon-draw", updatePlaybackRate: vi.fn() };

function pointer(type: string, x: number, y = 100, pointerType = "mouse") {
  const event = new MouseEvent(type, { clientX: x, clientY: y });
  Object.defineProperty(event, "pointerType", { value: pointerType });
  return event as PointerEvent;
}
const move = (x: number, y?: number) => frame.dispatchEvent(pointer("pointermove", x, y));
const leave = () => frame.dispatchEvent(pointer("pointerleave", 0));
const at = () => [
  crayon.style.getPropertyValue("--crayon-x"),
  crayon.style.getPropertyValue("--crayon-y"),
];

beforeEach(() => {
  frames = [];
  now = 1000;
  vi.spyOn(performance, "now").mockImplementation(() => now);
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => frames.push(callback));
  vi.stubGlobal("cancelAnimationFrame", () => (frames = []));
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(callback: () => void) {
        resized = callback;
      }
      observe() {}
      disconnect() {}
    },
  );
  gradient = { addColorStop: vi.fn() };
  const names = ["setTransform", "clearRect", "beginPath", "moveTo", "stroke", "fillRect"];
  context = Object.fromEntries(
    [...names, "quadraticCurveTo", "createPattern"].map((name) => [name, vi.fn()]),
  );
  context.createLinearGradient = vi.fn(() => gradient);
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
    context as unknown as RenderingContext,
  );
  frame = document.createElement("div");
  frame.innerHTML = `<section class="stats-band" style="--green: verde; --blue: azul"><p>Texto</p>
    <span class="crayon-edges" data-revealed="instant"></span></section>
    <span class="band-crayon"></span>`;
  document.body.append(frame);
  crayon = frame.querySelector<HTMLElement>(".band-crayon")!;
  edges = frame.querySelector<HTMLElement>(".crayon-edges")!;
  edges.getAnimations = () => [flow, other] as unknown as Animation[];
  rect = { left: 100, top: 50, width: 1000, height: 220 };
  frame.getBoundingClientRect = () => ({ ...rect }) as DOMRect;
  flow.updatePlaybackRate.mockClear();
  other.updatePlaybackRate.mockClear();
});
afterEach(() => {
  frame.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("startBandPointer (BD-079, A-27)", () => {
  it("la punta del crayón va justo donde está el mouse, en toda la franja", () => {
    startBandPointer(frame);
    move(350, 80);
    expect(frame.dataset.follow).toBe("on");
    expect(at()).toEqual(["250.0px", "30.0px"]);
    move(900, 240);
    expect(at()).toEqual(["800.0px", "190.0px"]);
  });

  it("junto al borde derecho se inclina al otro lado para no salir cortado", () => {
    startBandPointer(frame);
    move(1040);
    expect(crayon.hasAttribute("data-flip")).toBe(false);
    move(1080);
    expect(crayon.hasAttribute("data-flip")).toBe(true);
  });

  it("al desplazar la página con el mouse quieto, el crayón sigue bajo el cursor", () => {
    startBandPointer(frame);
    move(350, 80);
    rect.top = 10;
    window.dispatchEvent(new Event("scroll"));
    runFrames(1);
    expect(at()).toEqual(["250.0px", "70.0px"]);
    // Ya sin línea, la siguiente empieza donde quedó la punta después de desplazar.
    runFrames(200);
    context.moveTo!.mockClear();
    move(400, 80);
    runFrames(1);
    expect(context.moveTo!.mock.calls[0]).toEqual([250, 70]);
  });

  it("deja una línea detrás de los textos que se borra sola, y después no quedan cuadros", () => {
    startBandPointer(frame);
    const canvas = frame.querySelector(".stats-band")!.firstElementChild!;
    expect(canvas.className).toBe("band-wax");
    expect(canvas.getAttribute("aria-hidden")).toBe("true");
    move(300);
    move(340);
    move(380);
    runFrames(1);
    // Dos tramos con tres hebras cada uno.
    expect(context.stroke).toHaveBeenCalledTimes(6);
    // 1600 ms, el valor de reserva de --dur-wax.
    runFrames(99);
    context.stroke!.mockClear();
    runFrames(5);
    expect(context.stroke).not.toHaveBeenCalled();
    expect(frames).toHaveLength(0);
    // Tras la pausa, la línea sigue desde donde quedó el crayón.
    context.moveTo!.mockClear();
    move(420);
    runFrames(1);
    expect(context.moveTo!.mock.calls[0]).toEqual([280, 50]);
  });

  it("al salir y volver a entrar por otro lado no une los dos puntos", () => {
    startBandPointer(frame);
    move(300);
    leave();
    move(900);
    runFrames(1);
    expect(context.stroke).not.toHaveBeenCalled();
  });

  it("lleva los colores de los trazos: empieza y termina en azul, o en blanco sobre fondo oscuro", () => {
    startBandPointer(frame);
    move(300);
    const stops = () => gradient.addColorStop.mock.calls.map(([, color]) => color as string);
    expect(stops()).toHaveLength(5);
    expect([stops()[0], stops()[1], stops()[4]]).toEqual(["azul", "verde", "azul"]);
    leave();
    gradient.addColorStop.mockClear();
    frame.querySelector<HTMLElement>(".stats-band")!.style.setProperty("--crayon-from", "blanco");
    move(300);
    expect(stops()[0]).toBe("blanco");
  });

  it("acelera solo el bucle de los colores; al salir vuelve a su ritmo y el crayón se va", () => {
    startBandPointer(frame);
    move(350);
    runFrames(60);
    expect(flow.updatePlaybackRate).toHaveBeenLastCalledWith(FAST_RATE);
    leave();
    expect(frame.dataset.follow).toBe("off");
    runFrames(200);
    expect(flow.updatePlaybackRate).toHaveBeenLastCalledWith(1);
    expect(other.updatePlaybackRate).not.toHaveBeenCalled();
    expect(frames).toHaveLength(0);
  });

  it("espera a que la franja termine de escribirse, y un toque no cuenta", () => {
    startBandPointer(frame);
    frame.dispatchEvent(pointer("pointermove", 350, 100, "touch"));
    edges.dataset.revealed = "";
    move(350);
    leave();
    expect(frame.dataset.follow).toBeUndefined();
    expect(frames).toHaveLength(0);
  });

  it("el movimiento que cargó los efectos cuenta si el mouse sigue encima", () => {
    frame.matches = () => false;
    startBandPointer(frame, pointer("pointermove", 350))();
    expect(frame.dataset.follow).toBeUndefined();
    frame.matches = () => true;
    startBandPointer(frame, pointer("pointermove", 350));
    // El primer aviso de ResizeObserver, sin cambio de tamaño, no lo quita.
    resized();
    expect(frame.dataset.follow).toBe("on");
  });

  it("con otro tamaño vuelve a medir y suelta el crayón hasta el siguiente movimiento", () => {
    startBandPointer(frame);
    move(350);
    rect.width = 600;
    // El zoom también desplaza: la posición se lee antes del aviso de tamaño.
    window.dispatchEvent(new Event("scroll"));
    runFrames(1);
    resized();
    expect(frame.dataset.follow).toBe("off");
    expect(frame.querySelector("canvas")!.width).toBe(600);
  });

  it("al quitarlo, todo queda como estaba y deja de escuchar", () => {
    const stop = startBandPointer(frame);
    move(350);
    stop();
    expect(frame.dataset.follow).toBeUndefined();
    expect(at()).toEqual(["", ""]);
    expect(frame.querySelector("canvas")).toBeNull();
    expect(flow.updatePlaybackRate).toHaveBeenLastCalledWith(1);
    move(600);
    expect(frame.dataset.follow).toBeUndefined();
  });

  it("sin el crayón en el marco, o sin canvas, no falla", () => {
    vi.mocked(HTMLCanvasElement.prototype.getContext).mockReturnValue(null);
    const stop = startBandPointer(frame);
    move(350);
    move(400);
    runFrames(3);
    expect(frame.dataset.follow).toBe("on");
    stop();
    crayon.remove();
    expect(() => startBandPointer(frame)()).not.toThrow();
  });
});
