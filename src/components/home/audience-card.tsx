import { cva, type VariantProps } from "class-variance-authority";
import type { IconNode } from "lucide";
import type { Route } from "next";
import Link from "next/link";
import {
  companyIcon,
  distributorIcon,
  schoolIcon,
  storeIcon,
  universityIcon,
} from "@/components/icons/action-icons";
import { Icon } from "@/components/icons/icon";
import type { audiences } from "@/content/home";

/** Dibujo de cada público (decorativo): va aquí y no en content/home.ts, que leen islas de cliente. */
const audienceIcons: Record<(typeof audiences)[number]["key"], IconNode> = {
  colegios: schoolIcon,
  universidades: universityIcon,
  empresas: companyIcon,
  librerias: storeIcon,
  distribuidores: distributorIcon,
};

/**
 * Nota adhesiva por público (docs/06 §3.1 «Un Bolik para cada etapa», BD-023; post-it desde
 * BD-086): hoja cuadrada, algo torcida, con la esquina doblada y sombra de papel despegado
 * (.postit en motion.css, A-42 y A-43). Toda la nota es un solo enlace: el <a> se queda quieto y
 * se mueve la hoja, así el mouse no la pierde. Cada color lleva su texto con contraste AA
 * (amarillo con tinta; el resto con blanco): el papel solo se oscurece, nunca se aclara.
 */
export const audienceCardVariants = cva("postit group no-underline", {
  variants: {
    tone: {
      blue: "text-paper [--note-tilt:-1deg] [--note:var(--blue)]",
      navy: "text-paper [--note-tilt:1deg] [--note:var(--navy)]",
      yellow: "text-ink [--note-tilt:-1.5deg] [--note:var(--yellow)]",
      red: "text-paper [--note-tilt:-1.25deg] [--note:var(--red)]",
      green: "text-paper [--note-tilt:1.5deg] [--note:var(--green)]",
    },
  },
  defaultVariants: { tone: "blue" },
});

type AudienceCardProps = VariantProps<typeof audienceCardVariants> & {
  title: string;
  text: string;
  href: string;
  /** Clave del público: elige el dibujo de la nota. Sin ella, la nota va sin dibujo. */
  audience?: keyof typeof audienceIcons;
  headingLevel?: 2 | 3 | 4;
  /** Prefetch del Link; false donde la página todavía no existe. */
  prefetch?: boolean;
} & DataAttributes;

/** data-* para la analítica (data-event, BD-051) que pasan tal cual al enlace. */
type DataAttributes = { [key: `data-${string}`]: string | undefined };

export function AudienceCard({
  title,
  text,
  href,
  tone,
  audience,
  headingLevel = 3,
  prefetch,
  ...data
}: AudienceCardProps) {
  const Heading = `h${headingLevel}` as const;
  return (
    <Link
      {...data}
      href={href as Route}
      prefetch={prefetch}
      className={audienceCardVariants({ tone })}
    >
      <span className="postit__shadow" aria-hidden="true" />
      <div className="postit__sheet">
        <span className="postit__paper" aria-hidden="true" />
        {audience && <Icon node={audienceIcons[audience]} className="postit__doodle size-10" />}
        <Heading className="mt-6 font-display text-[1.375rem] leading-tight font-extrabold text-current xl:mt-1">
          {title}
        </Heading>
        {/* Raya a mano debajo del título: se dibuja al pegarse la nota. Es lo último de A-42:
            data-reveal-last evita que la entrada se repita al volver con «Atrás» (RevealObserver). */}
        <svg
          viewBox="0 0 120 8"
          preserveAspectRatio="none"
          aria-hidden="true"
          focusable="false"
          className="postit__stroke"
        >
          <path data-reveal-last pathLength="1" d="M2 5C22 2 38 2 58 4s38 2 60-1" />
        </svg>
        <p className="text-current">{text}</p>
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          focusable="false"
          className="nudge mt-auto size-6 shrink-0"
        >
          <path
            d="M5 12h14m-6-6 6 6-6 6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </Link>
  );
}
