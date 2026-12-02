"use client";

import { useEffect, useLayoutEffect } from "react";

/** Mouse o trackpad, y sin movimiento reducido: los únicos que ven los efectos del puntero. */
export const POINTER_QUERY = "(hover: hover) and (pointer: fine)";
export const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

/**
 * Efectos del puntero del hero de bienvenida (BD-057, docs/09 A-17). Esta isla no dibuja nada y
 * pesa casi nada: con mouse o trackpad y sin movimiento reducido, espera el primer movimiento del
 * puntero sobre el hero y recién ahí carga los efectos (hero-pointer-effects.ts, JS puro). En la
 * carga de la página (y en Lighthouse, que no mueve el mouse) no se pide nada más. En táctil o
 * con movimiento reducido no hace nada.
 *
 * También mantiene `data-welcome` en <html> (el header transparente sobre el hero): lo pone al
 * mostrarse y lo quita al ocultarse. Con Cache Components, Next no desmonta la home al navegar: la
 * oculta con <Activity> y la deja en el DOM (por eso no sirve `html:has(.welcome-hero)`); al
 * ocultarla corre la limpieza de este efecto.
 */
export function HeroPointer({ heroId }: { heroId: string }) {
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-welcome", "");
    return () => root.removeAttribute("data-welcome");
  }, []);

  useEffect(() => {
    const hero = document.getElementById(heroId);
    if (!hero) return;
    const reduced =
      matchMedia(REDUCED_QUERY).matches ||
      document.documentElement.hasAttribute("data-reduced-motion");
    if (!matchMedia(POINTER_QUERY).matches || reduced) return;
    let stop: (() => void) | undefined;
    let cancelled = false;
    const onFirstMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
      hero.removeEventListener("pointermove", onFirstMove);
      import("./hero-pointer-effects")
        .then(({ startHeroPointer }) => {
          if (!cancelled) stop = startHeroPointer(hero, event);
        })
        // Sin el archivo (un despliegue nuevo con la pestaña abierta): sin efectos, el hero sigue.
        .catch(() => {});
    };
    hero.addEventListener("pointermove", onFirstMove, { passive: true });
    return () => {
      cancelled = true;
      hero.removeEventListener("pointermove", onFirstMove);
      stop?.();
    };
  }, [heroId]);
  return null;
}
