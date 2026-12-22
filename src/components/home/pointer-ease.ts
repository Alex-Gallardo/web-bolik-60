/** Suavizado de los efectos del puntero (hero y franja): fracción del camino que se avanza por cuadro. */
export const EASE_FACTOR = 0.14;

/** Acerca `current` a `target` una fracción del camino. */
export function approach(current: number, target: number, factor = EASE_FACTOR): number {
  return current + (target - current) * factor;
}
