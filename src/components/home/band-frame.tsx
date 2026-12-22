"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { POINTER_QUERY, REDUCED_QUERY } from "./hero-pointer";

/**
 * Marco de la franja de marca (motion.css, .stats-band-frame) y sus efectos de mouse (A-27, BD-079).
 * El contenido viene del servidor. Como en el hero: con mouse o trackpad y sin movimiento reducido,
 * los efectos (band-pointer-effects.ts) se cargan con el primer movimiento sobre la franja; en la
 * carga de la página no se pide nada más.
 */
export function BandFrame({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const frame = ref.current;
    const reduced =
      matchMedia(REDUCED_QUERY).matches ||
      document.documentElement.hasAttribute("data-reduced-motion");
    if (!frame || !matchMedia(POINTER_QUERY).matches || reduced) return;
    let stop: (() => void) | undefined;
    let cancelled = false;
    // Mientras llega el archivo, se guarda por dónde va el mouse: el crayón aparece ahí.
    let last: PointerEvent | undefined;
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
      const loading = last !== undefined;
      last = event;
      if (loading) return;
      import("./band-pointer-effects")
        .then(({ startBandPointer }) => {
          if (cancelled) return;
          frame.removeEventListener("pointermove", onMove);
          stop = startBandPointer(frame, last);
        })
        // Sin el archivo (un despliegue nuevo con la pestaña abierta): la franja sigue sin efectos.
        .catch(() => {});
    };
    frame.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelled = true;
      frame.removeEventListener("pointermove", onMove);
      stop?.();
    };
  }, []);
  return (
    <div ref={ref} className="stats-band-frame">
      {children}
    </div>
  );
}
