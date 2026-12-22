import { approach, livePoints, readDuration } from "./pointer-math";

/**
 * Efectos de mouse de la franja de marca (A-27, BD-079). JS puro: lo carga BandFrame con el primer
 * movimiento del mouse sobre la franja.
 *
 * - El crayón de la entrada (A-24) vuelve y toma el lugar del cursor en toda la franja: la punta va
 *   justo donde apunta el mouse (--crayon-x y --crayon-y).
 * - Deja una línea de crayón que se difumina en --dur-wax, en un <canvas> detrás de los textos. Lleva
 *   los colores de los trazos, de esquina a esquina.
 * - Los colores de los dos trazos (A-26) se aceleran, y al salir vuelven a su ritmo.
 *
 * Un solo requestAnimationFrame, que se detiene cuando no queda nada que mover ni que borrar.
 */

/** Cuántas veces más rápido corren los colores con el mouse encima. */
export const FAST_RATE = 3;
/** Un punto de la línea cada tantos px como mínimo. */
const MIN_STEP = 3;
/** A esta distancia del borde derecho el crayón se inclina al otro lado: si no, saldría cortado. */
const FLIP_AT = 48;
/** Densidad de píxeles del canvas, con tope: más no se nota y cuesta memoria. */
const MAX_DPR = 2;
/** Las hebras de la línea, como las del borde: una gruesa y dos finas a los lados. */
const STRANDS = [
  { width: 8, dx: 0, dy: 0, alpha: 0.9 },
  { width: 2, dx: 4, dy: 5, alpha: 0.6 },
  { width: 1.5, dx: -4, dy: -5.5, alpha: 0.6 },
] as const;

/** `start`: aquí empieza una línea nueva (el mouse acaba de entrar). */
type Point = { x: number; y: number; t: number; start: boolean };

/** El grano de la cera: huecos sueltos que se le quitan a la línea para que no parezca marcador. */
function grain(context: CanvasRenderingContext2D, dpr: number): CanvasPattern | null {
  const size = 128;
  const tile = document.createElement("canvas");
  tile.width = tile.height = size;
  const dots = tile.getContext("2d");
  if (!dots) return null;
  for (let i = 0; i < 1300; i++) {
    dots.globalAlpha = 0.3 + Math.random() * 0.6;
    const side = (0.6 + Math.random()) * dpr;
    dots.fillRect(Math.random() * size, Math.random() * size, side, side);
  }
  return context.createPattern(tile, "repeat");
}

export function startBandPointer(frame: HTMLElement, first?: PointerEvent): () => void {
  const band = frame.querySelector<HTMLElement>(".stats-band");
  const crayon = frame.querySelector<HTMLElement>(".band-crayon");
  const edges = frame.querySelector<HTMLElement>(".crayon-edges");
  if (!band || !crayon || !edges) return () => {};

  const root = getComputedStyle(document.documentElement);
  const life = readDuration(root.getPropertyValue("--dur-wax"), 1600);
  const canvas = document.createElement("canvas");
  canvas.className = "band-wax";
  canvas.setAttribute("aria-hidden", "true");
  // Dentro de la sección: su máscara recorta la línea con la onda de los bordes.
  band.prepend(canvas);
  const context = canvas.getContext("2d");

  let rect = frame.getBoundingClientRect();
  /** El tamaño con que se midió el canvas (`rect` se vuelve a leer al desplazar la página). */
  let size = { width: 0, height: 0 };
  let dpr = 1;
  let wax: CanvasGradient | null = null;
  let texture: CanvasPattern | null = null;
  /** Tras un desplazamiento, la posición se vuelve a leer. */
  let stale = true;
  let inside = false;
  let raf = 0;
  let rate = 1;
  const mouse = { x: 0, y: 0 };
  const points: Point[] = [];
  /** Donde quedó la punta con el último movimiento. */
  let pen = { x: 0, y: 0 };

  /** Los bucles de los trazos (viven en ::before). Se buscan cada vez: al ocultar la página cambian. */
  const setRate = (value: number) => {
    for (const animation of edges.getAnimations({ subtree: true })) {
      if ((animation as CSSAnimation).animationName === "crayon-flow") {
        animation.updatePlaybackRate(value);
      }
    }
  };

  /** Tamaño del canvas y su grano: al empezar y al cambiar de tamaño. */
  const measure = () => {
    stale = true;
    points.length = 0;
    rect = frame.getBoundingClientRect();
    size = { width: rect.width, height: rect.height };
    dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    if (context) texture = grain(context, dpr);
  };

  /** Los mismos colores que los trazos; sobre un fondo oscuro empiezan en blanco (--crayon-from). */
  const mix = () => {
    if (!context) return;
    const style = getComputedStyle(band);
    const color = (name: string) => style.getPropertyValue(name).trim();
    const from = color("--crayon-from") || color("--blue") || "currentColor";
    wax = context.createLinearGradient(0, 0, rect.width, rect.height);
    [from, color("--green"), color("--yellow"), color("--red"), from].forEach((stop, index) =>
      wax!.addColorStop(index / 4, stop || from),
    );
  };

  const draw = (now: number) => {
    if (!context || !wax) return;
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    context.clearRect(0, 0, rect.width, rect.height);
    const alive = livePoints(points, now, life);
    points.splice(0, points.length - alive.length);
    if (alive.length < 2) return;
    context.lineJoin = "round";
    context.strokeStyle = wax;
    for (const { width, dx, dy, alpha } of STRANDS) {
      context.lineWidth = width;
      // De punto medio a punto medio, con el punto como control: una curva sin esquinas ni cortes.
      for (let i = 1; i < alive.length; i++) {
        const a = alive[i - 1]!;
        const b = alive[i]!;
        if (b.start) continue;
        const next = alive[i + 1];
        const from = i === 1 || a.start ? a : { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        const to = next && !next.start ? { x: (b.x + next.x) / 2, y: (b.y + next.y) / 2 } : b;
        // Mantiene su color el primer tercio y después se difumina.
        context.globalAlpha = Math.min(1, Math.max(0, 1 - (now - b.t) / life) * 1.5) * alpha;
        context.beginPath();
        context.moveTo(from.x + dx, from.y + dy);
        context.quadraticCurveTo(b.x + dx, b.y + dy, to.x + dx, to.y + dy);
        context.stroke();
      }
    }
    context.globalAlpha = 1;
    if (texture) {
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.globalCompositeOperation = "destination-out";
      context.fillStyle = texture;
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.globalCompositeOperation = "source-over";
    }
  };

  /** La punta del crayón, justo donde está el mouse. */
  const place = () => {
    if (stale) rect = frame.getBoundingClientRect();
    stale = false;
    const at = { x: mouse.x - rect.left, y: mouse.y - rect.top };
    // En el crayón y no en el marco: así no se recalcula el estilo de toda la franja.
    crayon.style.setProperty("--crayon-x", `${at.x.toFixed(1)}px`);
    crayon.style.setProperty("--crayon-y", `${at.y.toFixed(1)}px`);
    crayon.toggleAttribute("data-flip", rect.width - at.x < FLIP_AT);
    return at;
  };

  const tick = () => {
    raf = 0;
    const targetRate = inside ? FAST_RATE : 1;
    if (rate !== targetRate) {
      rate = Math.abs(targetRate - rate) < 0.02 ? targetRate : approach(rate, targetRate);
      setRate(rate);
    }
    if (inside && stale) pen = place();
    draw(performance.now());
    if (rate !== targetRate || points.length > 0) wake();
  };
  const wake = () => {
    raf ||= requestAnimationFrame(tick);
  };

  const onMove = (event: PointerEvent) => {
    if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
    // Mientras la franja se escribe (A-24), el crayón está ocupado.
    if (edges.dataset.revealed !== "instant") return;
    mouse.x = event.clientX;
    mouse.y = event.clientY;
    const entering = !inside;
    if (entering) {
      inside = true;
      stale = true;
    }
    const at = place();
    if (entering) {
      mix();
      frame.dataset.follow = "on";
    }
    const t = performance.now();
    if (entering) points.push({ ...at, t, start: true });
    // Tras una pausa la línea ya se borró: la nueva empieza donde se detuvo el crayón.
    else if (points.length === 0) points.push({ ...pen, t, start: true });
    const last = points.at(-1)!;
    if (Math.hypot(at.x - last.x, at.y - last.y) >= MIN_STEP) {
      points.push({ ...at, t, start: false });
    }
    pen = at;
    wake();
  };

  const onLeave = () => {
    if (!inside) return;
    inside = false;
    frame.dataset.follow = "off";
    wake();
  };

  const onScroll = () => {
    stale = true;
    if (inside) wake();
  };

  // Avisa también al empezar, sin cambio de tamaño: ahí no se borra nada.
  const resizer = new ResizeObserver(() => {
    const { width, height } = frame.getBoundingClientRect();
    if (width === size.width && height === size.height) return;
    measure();
    onLeave();
  });

  measure();
  resizer.observe(frame);
  frame.addEventListener("pointermove", onMove, { passive: true });
  frame.addEventListener("pointerleave", onLeave, { passive: true });
  window.addEventListener("scroll", onScroll, { passive: true });
  // El último movimiento antes de que llegara este archivo cuenta, si el mouse sigue encima.
  if (first && frame.matches(":hover")) onMove(first);

  return () => {
    cancelAnimationFrame(raf);
    resizer.disconnect();
    frame.removeEventListener("pointermove", onMove);
    frame.removeEventListener("pointerleave", onLeave);
    window.removeEventListener("scroll", onScroll);
    setRate(1);
    canvas.remove();
    delete frame.dataset.follow;
    crayon.removeAttribute("data-flip");
    crayon.style.removeProperty("--crayon-x");
    crayon.style.removeProperty("--crayon-y");
  };
}
