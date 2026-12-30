import { cx } from "class-variance-authority";
import type { IconNode } from "lucide";
import type { CSSProperties, ReactNode } from "react";
import {
  generationsIcon,
  handmadeIcon,
  plantIcon,
  recycleIcon,
  strokeIcon,
} from "@/components/icons/action-icons";
import { Icon } from "@/components/icons/icon";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { statsBand } from "@/content/home";
import { BandCrayon } from "./band-crayon";
import { BandFrame } from "./band-frame";
import { SixtyMark } from "./sixty-mark";

type ItemKey = (typeof statsBand.slots)[number][number]["key"];

/** Cada línea del ícono mide 1: así se dibuja con el trazo (A-24). */
const drawable = (node: IconNode): IconNode =>
  node.map(([tag, attrs]) => [tag, { ...attrs, pathLength: 1 }]);

const lineIcon = (node: IconNode) => <Icon node={drawable(node)} className="size-7" />;

/**
 * Cada ícono con un color de la marca, sin repetir color en una misma tanda; sobre un fondo oscuro,
 * todos en el color de acento.
 */
const ICONS: Record<ItemKey, { icon: ReactNode; color: string }> = {
  manos: { icon: lineIcon(handmadeIcon), color: "text-green" },
  anios: { icon: <SixtyMark className="h-6 w-9" />, color: "text-red" },
  generaciones: { icon: lineIcon(generationsIcon), color: "text-blue" },
  planta: { icon: lineIcon(plantIcon), color: "text-blue" },
  trazo: { icon: lineIcon(strokeIcon), color: "text-red" },
  reciclables: { icon: lineIcon(recycleIcon), color: "text-green" },
};

/**
 * Franja de marca (docs/06 §3.1 sección 2, BD-059): textos cortos con su ícono entre dos trazos de
 * crayón. Tres lugares con dos frases cada uno, que se turnan sin fin (A-28, BD-087): BandFrame dice
 * cuál tanda se ve (data-set) y el CSS borra y vuelve a pintar. Las seis están siempre en el HTML; sin
 * JS, con movimiento reducido y al imprimir se ven todas, una debajo de otra.
 * Va debajo del hero de la home y en /nuestra-historia. Los textos son fijos
 * (content/home.ts): las cifras de SiteStat ya no salen aquí.
 *
 * Apilada en móvil, con los íconos alineados; en fila con divisores desde md (tres columnas iguales,
 * el texto puede usar dos líneas) y en una sola línea desde lg.
 *
 * Se monta un poco sobre las secciones vecinas con un borde ondulado y el trazo encima de la unión:
 * no hay corte recto (motion.css).
 *
 * Al entrar en pantalla se escribe sola, una vez y solo con CSS (A-24, BD-049): BandCrayon dibuja el
 * trazo de arriba, los íconos se dibujan con sus textos y el trazo de abajo cierra. data-reveal avisa
 * cuándo (RevealObserver); si ya está a la vista al cargar, el atributo llega antes de hidratar y
 * todo queda completo.
 *
 * Después, los colores siguen corriendo por los dos trazos (A-26, BD-079). Con mouse, el crayón
 * es el cursor y deja una línea que se difumina, los colores se aceleran (BandFrame) y cada ícono
 * reacciona (A-25 y A-27): no son enlaces. El espacio de arriba y abajo incluye los 2 rem del trazo.
 */
export function StatsBand({
  appearanceKey = "home.stats",
}: {
  /** Fondo guardado en SectionAppearance (la home); "" para usar siempre el blanco (BD-109). */
  appearanceKey?: string;
}) {
  const titleId = "franja-marca-titulo";
  return (
    <BandFrame labels={{ pause: statsBand.pause, play: statsBand.play }}>
      <Section
        appearanceKey={appearanceKey}
        background="paper"
        spacing="none"
        contained={false}
        className="stats-band group/band"
        aria-labelledby={titleId}
      >
        <Container className="band-body pt-16 pb-[calc(var(--space-16)+var(--band-room,0rem))] md:py-24">
          <h2 id={titleId} className="sr-only">
            {statsBand.title}
          </h2>
          <ul className="mx-auto flex w-fit flex-col gap-4 md:grid md:w-full md:grid-cols-3 md:gap-0 md:divide-x-2 md:divide-line lg:flex lg:flex-row lg:justify-center">
            {statsBand.slots.map((slot, index) => (
              <li
                key={slot[0].key}
                style={{ "--i": index } as CSSProperties}
                className="grid gap-4 md:justify-center"
              >
                {slot.map(({ key, text }, set) => (
                  <p
                    key={key}
                    data-item={key}
                    data-set={set}
                    className="band-item flex items-center gap-3 font-bold text-heading md:px-4 md:text-sm lg:px-5 lg:whitespace-nowrap xl:px-10 xl:text-base"
                  >
                    <span
                      className={cx(
                        "band-icon flex w-9 shrink-0 justify-center group-data-[tone=dark]/band:text-accent-text",
                        ICONS[key].color,
                      )}
                    >
                      {ICONS[key].icon}
                    </span>
                    <span className="band-text leading-snug text-balance">{text}</span>
                  </p>
                ))}
              </li>
            ))}
          </ul>
        </Container>
        <span aria-hidden="true" className="crayon-edges" data-reveal suppressHydrationWarning>
          <span className="crayon-edge crayon-edge--top" />
          <span className="crayon-edge crayon-edge--bottom" data-reveal-last />
        </span>
      </Section>
      <BandCrayon />
    </BandFrame>
  );
}
