import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BandFrame } from "./band-frame";
import { POINTER_QUERY, REDUCED_QUERY } from "./hero-pointer";

const { startBandPointer, stop } = vi.hoisted(() => {
  const stop = vi.fn();
  return {
    stop,
    startBandPointer: vi.fn<(frame: HTMLElement, first?: Event) => () => void>(() => stop),
  };
});
vi.mock("./band-pointer-effects", () => ({ startBandPointer }));

function media(matches: Record<string, boolean>) {
  vi.stubGlobal("matchMedia", (query: string) => {
    const list = new EventTarget() as EventTarget & { matches: boolean; media: string };
    return Object.assign(list, { matches: matches[query] ?? false, media: query });
  });
}

/** jsdom no trae PointerEvent: un MouseEvent con pointerType basta para el listener. */
function move(pointerType: string) {
  const event = new MouseEvent("pointermove", { bubbles: true, clientX: 10 });
  Object.defineProperty(event, "pointerType", { value: pointerType });
  return event;
}

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));
const renderFrame = () => {
  const view = render(
    <BandFrame labels={{ pause: "Pausar las frases", play: "Reanudar las frases" }}>
      <p className="band-item">Contenido</p>
      <span className="crayon-edges" data-reveal="" />
    </BandFrame>,
  );
  return { ...view, frame: view.container.querySelector<HTMLElement>(".stats-band-frame")! };
};

beforeEach(() => {
  startBandPointer.mockClear();
  stop.mockClear();
});
afterEach(() => {
  vi.unstubAllGlobals();
});

describe("BandFrame (BD-079, A-27)", () => {
  it("con mouse: carga los efectos con el primer movimiento, una sola vez, y los quita al desmontar", async () => {
    media({ [POINTER_QUERY]: true });
    const { frame, unmount } = renderFrame();
    expect(frame.textContent).toBe("Contenido");
    // Un toque no cuenta.
    frame.dispatchEvent(move("touch"));
    await flush();
    expect(startBandPointer).not.toHaveBeenCalled();
    frame.dispatchEvent(move("mouse"));
    const last = move("mouse");
    frame.dispatchEvent(last);
    await vi.waitFor(() => expect(startBandPointer).toHaveBeenCalledTimes(1));
    // El crayón aparece donde va el mouse al llegar el archivo, no donde entró.
    expect(startBandPointer.mock.calls[0]![0]).toBe(frame);
    expect(startBandPointer.mock.calls[0]![1]).toBe(last);
    frame.dispatchEvent(move("mouse"));
    await flush();
    expect(startBandPointer).toHaveBeenCalledTimes(1);
    unmount();
    expect(stop).toHaveBeenCalled();
  });

  it("en táctil o con movimiento reducido (real o simulado) no hace nada", async () => {
    const root = document.documentElement;
    for (const { matches, simulated } of [
      { matches: { [POINTER_QUERY]: false }, simulated: false },
      { matches: { [POINTER_QUERY]: true, [REDUCED_QUERY]: true }, simulated: false },
      { matches: { [POINTER_QUERY]: true }, simulated: true },
    ]) {
      media(matches);
      root.toggleAttribute("data-reduced-motion", simulated);
      const { frame, unmount } = renderFrame();
      frame.dispatchEvent(move("mouse"));
      await flush();
      unmount();
    }
    root.removeAttribute("data-reduced-motion");
    expect(startBandPointer).not.toHaveBeenCalled();
  });

  it("si se desmonta antes de que llegue el archivo, no arranca; si falla, no deja un error suelto", async () => {
    media({ [POINTER_QUERY]: true });
    const early = renderFrame();
    early.frame.dispatchEvent(move("mouse"));
    early.unmount();
    await flush();
    expect(startBandPointer).not.toHaveBeenCalled();

    startBandPointer.mockImplementationOnce(() => {
      throw new Error("chunk");
    });
    renderFrame().frame.dispatchEvent(move("mouse"));
    await vi.waitFor(() => expect(startBandPointer).toHaveBeenCalledTimes(1));
    await flush();
  });
});

describe("las frases se turnan (BD-087, A-28)", () => {
  /** Avisa a los IntersectionObserver vivos si la franja está en pantalla. */
  let seen: (visible: boolean) => void;
  beforeEach(() => {
    vi.useFakeTimers();
    media({});
    const callbacks = new Set<IntersectionObserverCallback>();
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(private callback: IntersectionObserverCallback) {}
        observe() {
          callbacks.add(this.callback);
        }
        disconnect() {
          callbacks.delete(this.callback);
        }
      },
    );
    seen = (isIntersecting) =>
      act(() =>
        callbacks.forEach((callback) =>
          callback([{ isIntersecting } as IntersectionObserverEntry], {} as IntersectionObserver),
        ),
      );
  });
  afterEach(() => {
    vi.useRealTimers();
    document.documentElement.removeAttribute("data-reduced-motion");
  });

  const HOLD = 4000;
  /** Borrar (700), pintar (1000) y el escalonado de las líneas (3 × 60): los tokens de motion.css. */
  const CHANGE = 1880;
  const pass = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));
  /** El reloj va en su propio archivo: hay que esperar a que llegue. */
  const loaded = () => act(() => vi.dynamicImportSettled());
  /** La franja ya escrita y en pantalla. */
  const start = async () => {
    const view = renderFrame();
    await loaded();
    seen(true);
    view.frame.querySelector<HTMLElement>(".crayon-edges")!.dataset.revealed = "instant";
    await pass(0);
    return view;
  };
  const over = (target: Element, type: string, pointerType = "mouse") => {
    const event = new MouseEvent(type, { bubbles: type === "pointerover" });
    Object.defineProperty(event, "pointerType", { value: pointerType });
    act(() => void target.dispatchEvent(event));
  };

  it("cambia de tanda cada 4 s completos, sin fin", async () => {
    const { frame } = await start();
    expect(frame.dataset).toMatchObject({ set: "0", turns: "on" });
    await pass(HOLD - 1);
    expect(frame.dataset.set).toBe("0");
    await pass(1);
    expect(frame.dataset.set).toBe("1");
    for (const next of ["0", "1", "0", "1"]) {
      const current = frame.dataset.set;
      await pass(CHANGE + HOLD - 1);
      expect(frame.dataset.set).toBe(current);
      await pass(1);
      expect(frame.dataset.set).toBe(next);
    }
  });

  it("no empieza mientras la franja se escribe ni fuera de pantalla", async () => {
    const { frame } = renderFrame();
    await loaded();
    const edges = frame.querySelector<HTMLElement>(".crayon-edges")!;
    seen(true);
    edges.dataset.revealed = "";
    await pass(HOLD * 3);
    expect(frame.dataset.set).toBe("0");
    edges.dataset.revealed = "instant";
    await pass(HOLD);
    expect(frame.dataset.set).toBe("1");
    seen(false);
    await pass(HOLD * 5);
    expect(frame.dataset.set).toBe("1");
    seen(true);
    await pass(HOLD);
    expect(frame.dataset.set).toBe("0");
  });

  it("el botón la detiene y la reanuda, y dice lo que hará", async () => {
    const { frame } = await start();
    await pass(HOLD - 100);
    fireEvent.click(screen.getByRole("button", { name: "Pausar las frases" }));
    await pass(HOLD * 5);
    expect(frame.dataset.set).toBe("0");
    fireEvent.click(screen.getByRole("button", { name: "Reanudar las frases" }));
    await loaded();
    seen(true);
    await pass(HOLD);
    expect(frame.dataset.set).toBe("1");
    expect(screen.getByRole("button", { name: "Pausar las frases" })).toBeTruthy();
  });

  it("con el mouse sobre una frase espera; un toque no cuenta", async () => {
    const { frame } = await start();
    const phrase = screen.getByText("Contenido");
    over(phrase, "pointerover");
    await pass(HOLD * 5);
    expect(frame.dataset.set).toBe("0");
    // Del texto al espacio vacío de la franja: sigue, y cuenta desde cero.
    over(frame, "pointerover");
    await pass(HOLD - 1);
    expect(frame.dataset.set).toBe("0");
    await pass(1);
    expect(frame.dataset.set).toBe("1");
    // Una pasada mientras se pinta la tanda nueva: igual se ve los 4 s completos.
    await pass(100);
    over(phrase, "pointerover");
    over(frame, "pointerleave");
    await pass(CHANGE - 100 + HOLD - 1);
    expect(frame.dataset.set).toBe("1");
    await pass(1);
    expect(frame.dataset.set).toBe("0");
    over(phrase, "pointerover", "touch");
    await pass(CHANGE + HOLD);
    expect(frame.dataset.set).toBe("1");
  });

  it("pausar y reanudar durante el cambio no acorta los 4 s", async () => {
    const { frame } = await start();
    await pass(HOLD);
    expect(frame.dataset.set).toBe("1");
    await pass(100);
    fireEvent.click(screen.getByRole("button", { name: "Pausar las frases" }));
    fireEvent.click(screen.getByRole("button", { name: "Reanudar las frases" }));
    await loaded();
    seen(true);
    await pass(CHANGE - 100 + HOLD - 1);
    expect(frame.dataset.set).toBe("1");
    await pass(1);
    expect(frame.dataset.set).toBe("0");
  });

  it("si se quita el movimiento reducido con la página abierta, empieza sin recargar", async () => {
    const list = Object.assign(new EventTarget(), { matches: true });
    vi.stubGlobal("matchMedia", (query: string) =>
      query === REDUCED_QUERY ? list : { matches: false },
    );
    const { frame } = await start();
    await pass(HOLD * 3);
    expect(frame.dataset.set).toBe("0");
    list.matches = false;
    list.dispatchEvent(new Event("change"));
    await pass(HOLD);
    expect(frame.dataset.set).toBe("1");
  });

  it("sin IntersectionObserver no hay turnos ni aviso para mostrar el botón", async () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    Reflect.deleteProperty(window, "IntersectionObserver");
    const { frame } = renderFrame();
    await loaded();
    await pass(HOLD * 3);
    expect(frame.dataset.set).toBe("0");
    expect(frame.dataset.turns).toBeUndefined();
  });

  it("si se pausa o se desmonta antes de que llegue el reloj, no arranca", async () => {
    const paused = renderFrame();
    fireEvent.click(screen.getByRole("button", { name: "Pausar las frases" }));
    await loaded();
    expect(paused.frame.dataset.turns).toBeUndefined();
    paused.unmount();
    const gone = renderFrame();
    gone.unmount();
    await loaded();
    expect(gone.frame.dataset.turns).toBeUndefined();
  });

  it("con movimiento reducido (real o simulado) no cambia nunca", async () => {
    for (const simulated of [false, true]) {
      media({ [REDUCED_QUERY]: !simulated });
      document.documentElement.toggleAttribute("data-reduced-motion", simulated);
      const { frame, unmount } = await start();
      await pass(HOLD * 5);
      expect(frame.dataset.set).toBe("0");
      unmount();
    }
  });
});
