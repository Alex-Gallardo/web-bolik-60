import type { CSSProperties } from "react";
import { Section } from "@/components/layout/section";
import { audiences, solutions } from "@/content/home";
import { AudienceCard } from "./audience-card";

/**
 * «Un Bolik para cada etapa» (docs/06 §3.1 sección 4, BD-051): una nota adhesiva por público (BD-086).
 * En móvil es un carrusel con scroll-snap (sin JS); desde lg, 3 columnas y desde xl, 5 (a 1024 px
 * «Universidades» no cabe en una quinta parte). Cada nota entra con el revelado A-21 (data-reveal en
 * el <li>) y se pega (A-42), escalonada solo desde lg: en el carrusel, la nota que entra al deslizar
 * aparece sin esperar su turno. data-event queda listo para la analítica (solution_click).
 */
export function SolutionsSection() {
  const titleId = "soluciones-titulo";
  return (
    // overflow-x-clip: al pegarse (A-42), la nota levantada se ensancha y no debe crear scroll lateral.
    <Section appearanceKey="home.solutions" aria-labelledby={titleId} className="overflow-x-clip">
      <h2
        id={titleId}
        className="font-display text-[length:var(--fs-h2)] font-extrabold text-heading"
      >
        {solutions.title}
      </h2>
      <ul
        // El carrusel ocupa el ancho completo en móvil: sale del margen y lo devuelve con padding.
        // py-7: caben el translateY del revelado (16 px), la nota torcida y su sombra, sin que la
        // lista las corte ni cree scroll vertical. Abajo, 56 px (28 los devuelve -mb-7): con el mouse,
        // la sombra de la nota baja más (A-43).
        className="-mx-[var(--gutter)] mt-4 -mb-7 flex snap-x snap-mandatory scroll-px-[var(--gutter)] gap-5 overflow-x-auto px-[var(--gutter)] pt-7 pb-14 lg:mx-0 lg:mb-0 lg:grid lg:grid-cols-3 lg:justify-items-center lg:gap-y-8 lg:overflow-visible lg:px-0 lg:pb-7 xl:grid-cols-5"
      >
        {audiences.map((audience, index) => (
          <li
            key={audience.key}
            data-reveal
            style={{ "--n": index } as CSSProperties}
            className="w-[min(18rem,78vw)] shrink-0 snap-start [--i:0] lg:w-full lg:max-w-80 lg:[--i:var(--n)]"
          >
            <AudienceCard
              audience={audience.key}
              title={audience.title}
              text={audience.text}
              href={audience.href}
              tone={audience.tone}
              prefetch={false}
              data-event="solution_click"
              data-audience={audience.key}
            />
          </li>
        ))}
      </ul>
    </Section>
  );
}
