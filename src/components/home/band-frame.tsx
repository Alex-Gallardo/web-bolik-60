"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { PlayPauseIcon } from "@/components/icons/play-pause-icon";
import { POINTER_QUERY, REDUCED_QUERY } from "./hero-pointer";

/**
 * Marco de la franja de marca (motion.css, .stats-band-frame): qué frases se ven, con su botón de
 * pausa (A-28, BD-087), y los efectos de mouse (A-27, BD-079). El contenido viene del servidor.
 *
 * El botón es obligatorio: las frases cambian solas y son texto para leer (WCAG 2.2.2). Sin JS o con
 * movimiento reducido no aparece, porque nada cambia. El reloj (band-rotation.ts) se carga aparte:
 * Next junta este archivo con los que llevan todas las páginas, y así no pesa donde no hay franja.
 *
 * Los efectos de mouse, como en el hero: con mouse o trackpad y sin movimiento reducido,
 * los efectos (band-pointer-effects.ts) se cargan con el primer movimiento sobre la franja; en la
 * carga de la página no se pide nada más.
 */
export function BandFrame({
  labels,
  children,
}: {
  /** Nombre del botón según lo que hará. */
  labels: { pause: string; play: string };
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [set, setSet] = useState(0);
  const painted = useRef(0);
  useEffect(() => {
    const frame = ref.current;
    if (!frame || paused) return;
    let stop: (() => void) | undefined;
    let cancelled = false;
    import("./band-rotation")
      .then(({ startBandRotation }) => {
        if (!cancelled) stop = startBandRotation(frame, painted, () => setSet((n) => 1 - n));
      })
      // Sin el archivo, la franja se queda con la primera tanda y sin botón.
      .catch(() => {});
    return () => {
      cancelled = true;
      stop?.();
    };
  }, [paused]);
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
    <div ref={ref} className="stats-band-frame" data-set={set}>
      {children}
      <div className="band-pause container-site">
        <button
          type="button"
          onClick={() => setPaused((value) => !value)}
          aria-label={paused ? labels.play : labels.pause}
          className="press flex size-11 items-center justify-center rounded-full border-2 border-line-control bg-paper text-blue hover:border-blue"
        >
          <PlayPauseIcon paused={paused} />
        </button>
      </div>
    </div>
  );
}
