import { approach } from "./pointer-ease";

/**
 * Efectos de mouse de la franja de marca (A-27, BD-079). JS puro: lo carga BandFrame con el primer
 * movimiento del mouse sobre la franja.
 *
 * - El crayón de la entrada (A-24) vuelve y sigue al cursor por la onda de arriba: aquí solo se
 *   escribe --crayon-at (de 0 a 1, su lugar a lo ancho); el CSS pone la punta sobre el trazo.
 * - Los colores de los dos trazos (A-26) se aceleran, y al salir vuelven a su ritmo.
 *
 * Un solo requestAnimationFrame, que se detiene cuando todo llegó a su lugar.
 */

/** Cuántas veces más rápido corren los colores con el mouse encima. */
export const FAST_RATE = 3;

export function startBandPointer(frame: HTMLElement, first?: PointerEvent): () => void {
  const crayon = frame.querySelector<HTMLElement>(".band-crayon");
  const run = frame.querySelector<HTMLElement>(".band-crayon__run");
  const edges = frame.querySelector<HTMLElement>(".crayon-edges");
  if (!crayon || !run || !edges) return () => {};

  let left = 0;
  let width = 1;
  let inside = false;
  let raf = 0;
  let at = 0;
  let targetAt = 0;
  let rate = 1;

  /** Los bucles de los trazos (viven en ::before). Se buscan cada vez: al ocultar la página cambian. */
  const setRate = (value: number) => {
    for (const animation of edges.getAnimations({ subtree: true })) {
      if ((animation as CSSAnimation).animationName === "crayon-flow") {
        animation.updatePlaybackRate(value);
      }
    }
  };
  const place = () => crayon.style.setProperty("--crayon-at", at.toFixed(4));

  const tick = () => {
    raf = 0;
    const targetRate = inside ? FAST_RATE : 1;
    if (at !== targetAt) {
      at = Math.abs(targetAt - at) < 0.0005 ? targetAt : approach(at, targetAt);
      place();
    }
    if (rate !== targetRate) {
      rate = Math.abs(targetRate - rate) < 0.02 ? targetRate : approach(rate, targetRate);
      setRate(rate);
    }
    if (at !== targetAt || rate !== targetRate) raf = requestAnimationFrame(tick);
  };

  const onMove = (event: PointerEvent) => {
    if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
    // Mientras la franja se escribe (A-24), el crayón está ocupado.
    if (edges.dataset.revealed !== "instant") return;
    const entering = !inside;
    if (entering) {
      inside = true;
      left = frame.getBoundingClientRect().left;
      width = run.offsetWidth || 1;
    }
    targetAt = Math.max(0, Math.min(1, (event.clientX - left) / width));
    if (entering) {
      // Aparece donde está el cursor, sin viajar desde el último lugar.
      at = targetAt;
      place();
      crayon.dataset.follow = "on";
    }
    raf ||= requestAnimationFrame(tick);
  };

  const onLeave = () => {
    if (!inside) return;
    inside = false;
    targetAt = at;
    crayon.dataset.follow = "off";
    raf ||= requestAnimationFrame(tick);
  };

  frame.addEventListener("pointermove", onMove, { passive: true });
  frame.addEventListener("pointerleave", onLeave, { passive: true });
  // Con otro ancho, la posición se vuelve a medir con el siguiente movimiento.
  window.addEventListener("resize", onLeave, { passive: true });
  // El último movimiento antes de que llegara este archivo cuenta, si el mouse sigue encima.
  if (first && frame.matches(":hover")) onMove(first);

  return () => {
    cancelAnimationFrame(raf);
    frame.removeEventListener("pointermove", onMove);
    frame.removeEventListener("pointerleave", onLeave);
    window.removeEventListener("resize", onLeave);
    setRate(1);
    delete crayon.dataset.follow;
    crayon.style.removeProperty("--crayon-at");
  };
}
