import { render } from "@testing-library/react";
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
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: matches[query] ?? false,
    media: query,
  }));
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
    <BandFrame>
      <p>Contenido</p>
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
