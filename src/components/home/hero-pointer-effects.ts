/**
 * Efectos del puntero del hero de bienvenida (BD-057, docs/09 A-17). JS puro (sin React ni Motion):
 * lo carga HeroPointer con el primer movimiento del mouse sobre el hero.
 *
 * - Rastro de tinta: el cursor «escribe» una línea amarilla que se desvanece en --dur-slower, en un
 *   <canvas> que no recibe clics.
 * - Luz: un brillo radial que sigue al cursor (.welcome-spot, con translate).
 * - Profundidad: --px y --py (de -1 a 1) en el hero; el CSS mueve las decoraciones según su
 *   profundidad e inclina un poco el logo.
 * - Botones magnéticos: se acercan unos píxeles al cursor (--mx y --my de .welcome-magnet).
 *
 * Todo pasa por un solo requestAnimationFrame que corre solo mientras hay algo que mover: con el
 * cursor quieto, fuera de la pantalla o con la pestaña oculta, se detiene. Los eventos son pasivos
 * y las medidas se leen al empezar, al cambiar de tamaño o al desplazarse, nunca en cada cuadro.
 */

type Point = { x: number; y: number; t: number };

/** Suavizado de la luz y la profundidad: fracción del camino que se avanza en cada cuadro. */
export const EASE_FACTOR = 0.14;
/** Distancia (px) a la que un botón empieza a atraer, y cuánto se mueve como máximo. */
export const MAGNET_RADIUS = 120;
export const MAGNET_MAX = 6;
/** Un punto del rastro cada tantos px como mínimo. */
const MIN_STEP = 3;
/** Densidad de píxeles del canvas, con tope: más no se nota y cuesta memoria. */
const MAX_DPR = 2;

/** Una duración de motion.css (`700ms` o `0.7s`) en ms; `fallback` si no se puede leer. */
export function readDuration(value: string, fallback: number): number {
  const match = /^\s*([\d.]+)\s*(ms|s)\s*$/.exec(value);
  if (!match) return fallback;
  const amount = Number(match[1]);
  return match[2] === "s" ? amount * 1000 : amount;
}

/** Acerca `current` a `target` una fracción del camino. */
export function approach(current: number, target: number, factor = EASE_FACTOR): number {
  return current + (target - current) * factor;
}

/** Posición del puntero respecto del centro del rectángulo, de -1 a 1 en cada eje. */
export function normalizedOffset(
  x: number,
  y: number,
  rect: { left: number; top: number; width: number; height: number },
) {
  const clamp = (value: number) => Math.max(-1, Math.min(1, value));
  return {
    x: clamp(((x - rect.left) / rect.width) * 2 - 1),
    y: clamp(((y - rect.top) / rect.height) * 2 - 1),
  };
}

/**
 * Atracción de un botón: hacia el puntero, más fuerte cuanto más cerca, como mucho `MAGNET_MAX`;
 * fuera de `MAGNET_RADIUS`, nada.
 */
export function magnetPull(
  pointer: { x: number; y: number },
  center: { x: number; y: number },
): { x: number; y: number } {
  const dx = pointer.x - center.x;
  const dy = pointer.y - center.y;
  const distance = Math.hypot(dx, dy);
  if (distance === 0 || distance > MAGNET_RADIUS) return { x: 0, y: 0 };
  const strength = (1 - distance / MAGNET_RADIUS) * MAGNET_MAX;
  return { x: (dx / distance) * strength, y: (dy / distance) * strength };
}

/** Los puntos del rastro que siguen vivos (más nuevos que `life` ms). */
export function livePoints(points: Point[], now: number, life: number): Point[] {
  return points.filter((point) => now - point.t < life);
}

export function startHeroPointer(hero: HTMLElement, first?: PointerEvent): () => void {
  const root = getComputedStyle(document.documentElement);
  const trailLife = readDuration(root.getPropertyValue("--dur-slower"), 700);
  const inkColor = root.getPropertyValue("--yellow").trim() || "currentColor";

  const canvas = document.createElement("canvas");
  canvas.className = "welcome-ink";
  canvas.setAttribute("aria-hidden", "true");
  hero.prepend(canvas);
  const context = canvas.getContext("2d");
  const spot = hero.querySelector<HTMLElement>(".welcome-spot");
  // --px y --py solo en las capas que las usan (no en toda la sección: menos estilos que recalcular).
  const layers = [...hero.querySelectorAll<HTMLElement>(".welcome-decos, .welcome-mark__tilt")];
  const magnets = [...hero.querySelectorAll<HTMLElement>(".welcome-magnet")];

  let rect = hero.getBoundingClientRect();
  let magnetCenters = magnets.map((magnet) => {
    const box = magnet.getBoundingClientRect();
    return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
  });
  let dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
  const points: Point[] = [];
  const target = { x: 0, y: 0, px: 0, py: 0 };
  const current = { x: 0, y: 0, px: 0, py: 0 };
  let inside = false;
  /** Tras un desplazamiento, las posiciones se vuelven a leer con el siguiente movimiento. */
  let stale = false;
  let visible = true;
  let frame = 0;

  /** Posición del hero y de los botones (cambia al desplazarse). */
  const locate = () => {
    stale = false;
    rect = hero.getBoundingClientRect();
    magnetCenters = magnets.map((magnet) => {
      const box = magnet.getBoundingClientRect();
      // Sin la atracción que ya tiene: el centro de reposo.
      const mx = Number.parseFloat(magnet.style.getPropertyValue("--mx")) || 0;
      const my = Number.parseFloat(magnet.style.getPropertyValue("--my")) || 0;
      return { x: box.left + box.width / 2 - mx, y: box.top + box.height / 2 - my };
    });
  };

  /** Además, el tamaño del canvas (al cambiar el tamaño del hero). */
  const measure = () => {
    locate();
    dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
  };

  const draw = (now: number) => {
    if (!context) return;
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    context.clearRect(0, 0, rect.width, rect.height);
    const alive = livePoints(points, now, trailLife);
    points.splice(0, points.length - alive.length);
    if (alive.length < 2) return;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.strokeStyle = inkColor;
    // Tramo por tramo: cada uno con la opacidad y el grosor de su edad (la cola se afina y se va).
    for (let i = 1; i < alive.length; i++) {
      const a = alive[i - 1]!;
      const b = alive[i]!;
      const life = 1 - (now - b.t) / trailLife;
      context.globalAlpha = Math.max(0, life) * 0.85;
      context.lineWidth = 1.5 + life * 4.5;
      context.beginPath();
      context.moveTo(a.x, a.y);
      context.lineTo(b.x, b.y);
      context.stroke();
    }
    context.globalAlpha = 1;
  };

  const tick = (now: number) => {
    frame = 0;
    current.x = approach(current.x, target.x);
    current.y = approach(current.y, target.y);
    current.px = approach(current.px, target.px);
    current.py = approach(current.py, target.py);
    for (const layer of layers) {
      layer.style.setProperty("--px", current.px.toFixed(3));
      layer.style.setProperty("--py", current.py.toFixed(3));
    }
    spot?.style.setProperty("translate", `${current.x.toFixed(1)}px ${current.y.toFixed(1)}px`);
    draw(now);
    const settled =
      Math.abs(current.px - target.px) < 0.001 &&
      Math.abs(current.py - target.py) < 0.001 &&
      Math.abs(current.x - target.x) < 0.5 &&
      Math.abs(current.y - target.y) < 0.5;
    if (visible && (!settled || points.length > 0)) frame = requestAnimationFrame(tick);
  };

  const wake = () => {
    if (!frame && visible && !document.hidden) frame = requestAnimationFrame(tick);
  };

  const onMove = (event: PointerEvent) => {
    if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
    if (stale) locate();
    inside = true;
    hero.setAttribute("data-pointer", "");
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const last = points.at(-1);
    if (!last || Math.hypot(x - last.x, y - last.y) >= MIN_STEP) {
      points.push({ x, y, t: performance.now() });
    }
    target.x = x;
    target.y = y;
    const offset = normalizedOffset(event.clientX, event.clientY, rect);
    target.px = offset.x;
    target.py = offset.y;
    magnets.forEach((magnet, index) => {
      const pull = magnetPull({ x: event.clientX, y: event.clientY }, magnetCenters[index]!);
      magnet.style.setProperty("--mx", `${pull.x.toFixed(1)}px`);
      magnet.style.setProperty("--my", `${pull.y.toFixed(1)}px`);
    });
    wake();
  };

  const onLeave = () => {
    inside = false;
    hero.removeAttribute("data-pointer");
    target.px = 0;
    target.py = 0;
    for (const magnet of magnets) {
      magnet.style.removeProperty("--mx");
      magnet.style.removeProperty("--my");
    }
    wake();
  };

  const onScroll = () => {
    stale = true;
  };

  const onVisibility = () => {
    if (document.hidden) {
      cancelAnimationFrame(frame);
      frame = 0;
    } else wake();
  };

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? true;
    if (!visible) {
      cancelAnimationFrame(frame);
      frame = 0;
      points.length = 0;
      context?.clearRect(0, 0, canvas.width, canvas.height);
    } else if (inside) wake();
  });
  const resizer = new ResizeObserver(measure);

  measure();
  observer.observe(hero);
  resizer.observe(hero);
  hero.addEventListener("pointermove", onMove, { passive: true });
  hero.addEventListener("pointerleave", onLeave, { passive: true });
  window.addEventListener("scroll", onScroll, { passive: true });
  document.addEventListener("visibilitychange", onVisibility);
  if (first) {
    // El primer movimiento: la luz aparece donde está el cursor, sin viajar desde la esquina.
    current.x = target.x = first.clientX - rect.left;
    current.y = target.y = first.clientY - rect.top;
    onMove(first);
  }

  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    resizer.disconnect();
    hero.removeEventListener("pointermove", onMove);
    hero.removeEventListener("pointerleave", onLeave);
    window.removeEventListener("scroll", onScroll);
    document.removeEventListener("visibilitychange", onVisibility);
    hero.removeAttribute("data-pointer");
    for (const layer of layers) {
      layer.style.removeProperty("--px");
      layer.style.removeProperty("--py");
    }
    for (const magnet of magnets) {
      magnet.style.removeProperty("--mx");
      magnet.style.removeProperty("--my");
    }
    canvas.remove();
  };
}
