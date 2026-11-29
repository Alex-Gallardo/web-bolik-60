import { cx } from "class-variance-authority";
import type { CSSProperties } from "react";
import type { MilestoneView } from "@/server/data/types";

type TimelineProps = { milestones: MilestoneView[]; className?: string };

/**
 * Línea de tiempo de hitos (A-50; la home, BD-053, y /nuestra-historia, BD-109): vertical en móvil
 * y horizontal desde md (como mucho 3 columnas en md; desde lg, una por hito).
 *
 * Revelado por hito sin CLS (criterio de BD-109): la línea va en su propio envoltorio data-reveal
 * y se traza desde el origen (.timeline-line, scaleY/scaleX); cada hito es otro data-reveal que
 * entra escalonado (--i). Sin anidarlos, y solo con opacity y transform: nada cambia de tamaño ni
 * empuja al resto. Sin JS o con movimiento reducido se ve todo desde el inicio (motion.css).
 */
export function Timeline({ milestones, className }: TimelineProps) {
  if (milestones.length === 0) return null;
  return (
    <div className={cx("relative", className)}>
      {/* suppressHydrationWarning: si la línea ya está a la vista al cargar, RevealObserver le pone
          data-revealed="instant" antes de que React hidrate esta parte (es a propósito; ver
          reveal-observer.tsx). */}
      <div data-reveal suppressHydrationWarning aria-hidden="true" className="absolute inset-0">
        <span className="timeline-line absolute top-0 left-3 h-full w-0.5 bg-yellow md:top-3 md:left-0 md:h-0.5 md:w-full" />
      </div>
      <ol
        className="relative grid gap-8 md:grid-cols-[repeat(min(var(--count),3),minmax(0,1fr))] md:gap-6 lg:grid-cols-[repeat(var(--count),minmax(0,1fr))]"
        style={{ "--count": milestones.length } as CSSProperties}
      >
        {milestones.map((milestone, index) => (
          <li
            key={milestone.key}
            data-reveal
            suppressHydrationWarning
            style={{ "--i": index } as CSSProperties}
            className="flex gap-4 md:flex-col md:gap-3"
          >
            <span
              aria-hidden="true"
              className="mt-1 size-6.5 shrink-0 rounded-full border-4 border-yellow bg-paper md:mt-0"
            />
            <div className="flex flex-col gap-1">
              {/* El año va dentro del encabezado: quien navega por encabezados lo oye. */}
              <h3 className="flex flex-col gap-1 text-lg leading-tight">
                <span className="font-display text-2xl font-extrabold text-accent-text">
                  {milestone.year}
                </span>
                {milestone.title}
              </h3>
              <p className="text-muted">{milestone.description}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
