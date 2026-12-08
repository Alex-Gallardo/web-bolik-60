import type { Route } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Logo } from "@/components/brand/logo";
import { Section } from "@/components/layout/section";
import { buttonVariants } from "@/components/ui/button-variants";
import { mainHero } from "@/content/home";
import { HeroDecorations } from "./hero-decorations";
import { HeroPointer } from "./hero-pointer";
import { Icon } from "@/components/icons/icon";
import { iconForHref } from "@/components/icons/route-icon";

/** El id de la sección: lo usa el componente de los efectos del puntero para encontrarla. */
export const WELCOME_HERO_ID = "hero-bienvenida";

/**
 * Hero de bienvenida de la home (BD-057, docs/06 §3.1 sección 1, docs/09 A-15): la continuación
 * del splash. Server Component. El splash (BD-043) muestra el wordmark BOLIK® con su trazo
 * amarillo sobre navy; aquí está el mismo wordmark, en el mismo lugar (--welcome-mark-y) y al mismo
 * tamaño (240 px), sobre el mismo navy. Al quitarse el splash, el logo «aterriza»: crece a su
 * tamaño final con rebote y alrededor entran las decoraciones y los botones (motion.css). Sin
 * splash, la misma entrada. Sin JS, todo en su estado final.
 *
 * - El h1 es el LCP: se pinta desde el primer cuadro, nunca empieza con opacidad 0.
 * - El logo es un SVG en línea (no compite como LCP) y decorativo: el header ya nombra a Bolik.
 * - La sección sube debajo del header (margen negativo) y el header es transparente encima hasta
 *   bajar 80 px (motion.css, html:has(.welcome-hero)).
 * - El cursor propio y los efectos del puntero (tinta, luz, profundidad y botones magnéticos) son
 *   solo con mouse o trackpad: HeroPointer los carga con el primer movimiento.
 * - Fondo navy fijo, sin SectionAppearance: el relevo con el splash necesita el mismo color.
 */
export function WelcomeHero() {
  return (
    <Section
      id={WELCOME_HERO_ID}
      background="navy"
      spacing="none"
      contained={false}
      aria-labelledby="hero-titulo"
      className="welcome-hero"
    >
      <span className="welcome-spot" aria-hidden="true" />
      <HeroDecorations />

      {/* El wordmark y su trazo de tinta, igual que en el splash (components/layout/splash.tsx). */}
      <div className="welcome-mark" aria-hidden="true">
        <div className="welcome-mark__tilt">
          <Logo variant="wordmark" width={240} className="welcome-mark__word" />
          <svg
            className="welcome-mark__ink"
            viewBox="0 0 240 24"
            width="240"
            height="24"
            focusable="false"
          >
            <path d="M8 15C56 5 104 21 152 12s64-6 80-2" pathLength={1} />
          </svg>
        </div>
      </div>

      <div className="welcome-hero__content container-site">
        <p
          className="welcome-enter w-fit rounded-full bg-yellow px-3 py-1 text-sm font-bold text-ink"
          style={{ "--i": 0 } as CSSProperties}
        >
          {mainHero.chip}
        </p>
        <h1
          id="hero-titulo"
          className="max-w-3xl text-center font-display text-[length:var(--fs-h1)] leading-[var(--lh-heading)] font-extrabold text-balance"
        >
          {mainHero.title.lead} <span className="text-yellow">{mainHero.title.emphasis}</span>
        </h1>
        <div className="flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:justify-center">
          <span className="welcome-enter welcome-magnet" style={{ "--i": 1 } as CSSProperties}>
            <Link
              href={mainHero.primary.href as Route}
              prefetch={false}
              className={buttonVariants({ variant: "accent", block: true })}
              data-event="hero_cta_click"
              data-chapter="principal"
              data-cta="productos"
            >
              <Icon node={iconForHref(mainHero.primary.href)} />
              {mainHero.primary.label}
            </Link>
          </span>
          <span className="welcome-enter welcome-magnet" style={{ "--i": 2 } as CSSProperties}>
            <Link
              href={mainHero.secondary.href as Route}
              prefetch={false}
              className={buttonVariants({ variant: "outline", block: true })}
              data-event="hero_cta_click"
              data-chapter="principal"
              data-cta="mayoreo"
            >
              <Icon node={iconForHref(mainHero.secondary.href)} />
              {mainHero.secondary.label}
            </Link>
          </span>
        </div>
      </div>

      {/* Indicador de bajar: decorativo, sin texto (el contenido sigue debajo). */}
      <svg
        className="welcome-cue"
        viewBox="0 0 24 36"
        width="24"
        height="36"
        aria-hidden="true"
        focusable="false"
      >
        <rect x="1.5" y="1.5" width="21" height="33" rx="10.5" />
        <path className="welcome-cue__dot" d="M12 9v6" />
      </svg>

      <HeroPointer heroId={WELCOME_HERO_ID} />
    </Section>
  );
}
