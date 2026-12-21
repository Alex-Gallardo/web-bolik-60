import { cx } from "class-variance-authority";
import type { ReactNode } from "react";
import { generationsIcon, handmadeIcon } from "@/components/icons/action-icons";
import { Icon } from "@/components/icons/icon";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { statsBand } from "@/content/home";
import { SixtyMark } from "./sixty-mark";

type ItemKey = (typeof statsBand.items)[number]["key"];

/** Cada ícono con un color de la marca; sobre un fondo oscuro, todos en el color de acento. */
const ICONS: Record<ItemKey, { icon: ReactNode; color: string }> = {
  manos: { icon: <Icon node={handmadeIcon} className="size-7" />, color: "text-green" },
  anios: { icon: <SixtyMark className="h-6 w-9" />, color: "text-red" },
  generaciones: { icon: <Icon node={generationsIcon} className="size-7" />, color: "text-blue" },
};

/**
 * Franja de marca (docs/06 §3.1 sección 2, BD-059): tres textos cortos con su ícono entre dos trazos
 * de crayón. Va debajo del hero de la home y en /nuestra-historia. Los textos son fijos
 * (content/home.ts): las cifras de SiteStat ya no salen aquí.
 *
 * Apilada en móvil, con los íconos alineados; en fila con divisores desde md (tres columnas iguales,
 * el texto puede usar dos líneas) y en una sola línea desde lg.
 *
 * Se monta un poco sobre las secciones vecinas con un borde ondulado y el trazo encima de la unión:
 * no hay corte recto (motion.css). Los trazos (A-39) se dibujan al entrar en pantalla, solo con CSS:
 * data-reveal avisa cuándo (RevealObserver); si ya están a la vista al cargar, el atributo llega
 * antes de hidratar.
 */
export function StatsBand({
  appearanceKey = "home.stats",
}: {
  /** Fondo guardado en SectionAppearance (la home); "" para usar siempre el blanco (BD-109). */
  appearanceKey?: string;
}) {
  const titleId = "franja-marca-titulo";
  return (
    <Section
      appearanceKey={appearanceKey}
      background="paper"
      spacing="none"
      contained={false}
      className="stats-band group/band"
      aria-labelledby={titleId}
    >
      <Container className="py-11 lg:py-12">
        <h2 id={titleId} className="sr-only">
          {statsBand.title}
        </h2>
        <ul className="mx-auto flex w-fit flex-col gap-4 md:grid md:w-full md:grid-cols-3 md:gap-0 md:divide-x-2 md:divide-line lg:flex lg:flex-row lg:justify-center">
          {statsBand.items.map(({ key, text }) => (
            <li
              key={key}
              className="flex items-center gap-3 font-bold text-heading md:justify-center md:px-4 md:text-sm lg:px-5 lg:whitespace-nowrap xl:px-10 xl:text-base"
            >
              <span
                className={cx(
                  "flex w-9 shrink-0 justify-center group-data-[tone=dark]/band:text-accent-text",
                  ICONS[key].color,
                )}
              >
                {ICONS[key].icon}
              </span>
              <span className="leading-snug text-balance">{text}</span>
            </li>
          ))}
        </ul>
      </Container>
      <span aria-hidden="true" className="crayon-edges" data-reveal suppressHydrationWarning>
        <span className="crayon-edge crayon-edge--top" />
        <span className="crayon-edge crayon-edge--bottom" />
      </span>
    </Section>
  );
}
