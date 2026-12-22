/** Cuentas de los efectos del puntero, compartidas por el hero (A-17) y la franja de marca (A-27). */

/** Suavizado: fracción del camino que se avanza en cada cuadro. */
export const EASE_FACTOR = 0.14;

/** Acerca `current` a `target` una fracción del camino. */
export function approach(current: number, target: number, factor = EASE_FACTOR): number {
  return current + (target - current) * factor;
}

/** Una duración de motion.css (`700ms` o `0.7s`) en ms; `fallback` si no se puede leer. */
export function readDuration(value: string, fallback: number): number {
  const match = /^\s*([\d.]+)\s*(ms|s)\s*$/.exec(value);
  if (!match) return fallback;
  const amount = Number(match[1]);
  return match[2] === "s" ? amount * 1000 : amount;
}

/** Los puntos del rastro que siguen vivos (más nuevos que `life` ms). */
export function livePoints<P extends { t: number }>(points: P[], now: number, life: number): P[] {
  return points.filter((point) => now - point.t < life);
}
