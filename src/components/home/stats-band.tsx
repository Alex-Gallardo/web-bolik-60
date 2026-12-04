import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { CountUp } from "@/components/motion/count-up";
import { stats as text } from "@/content/home";
import type { SiteStatView } from "@/server/data/types";

/** Capas del fondo en bucle (A-23), encima del azul de la sección: el color y sus cambios, en motion.css. */
const COLOR_LAYERS = ["red", "green", "navy"] as const;

/**
 * Franja de cifras (docs/06 §3.1 sección 2, BD-052) sobre el azul de marca. Solo llegan las
 * cifras publicadas: SiteStat.published es su validación (las «(validar)» de docs/17 están en
 * false). Con menos de 4 quedan centradas; sin ninguna, no hay franja. CountUp (A-20) trae el
 * número final en el HTML: lo leen el buscador y el lector de pantalla, y sin JS se ve igual.
 *
 * Fondo de colores en bucle (A-23, BD-058): azul, rojo, verde y navy con cambios bruscos; cada
 * ciclo empieza rápido y se va frenando. Solo sobre el fondo de marca y sin movimiento reducido
 * (motion.css). Las etiquetas van en --heading (blanco sobre los cuatro colores; --on-dark no
 * llega a AA sobre rojo ni verde).
 */
export function StatsBand({
  items,
  appearanceKey = "home.stats",
}: {
  items: SiteStatView[];
  /** Fondo guardado en SectionAppearance (la home); "" para usar el de marca (BD-109). */
  appearanceKey?: string;
}) {
  if (items.length === 0) return null;
  const titleId = "cifras-titulo";
  return (
    <Section
      appearanceKey={appearanceKey}
      background="brand"
      spacing="sm"
      contained={false}
      className="stats-band"
      aria-labelledby={titleId}
    >
      {/* data-reveal solo avisa cuándo entra en pantalla (RevealObserver); si ya está a la vista al
          cargar, el atributo llega antes de hidratar. */}
      <span aria-hidden="true" className="stats-colors" data-reveal suppressHydrationWarning>
        {COLOR_LAYERS.map((color) => (
          <span key={color} className={`stats-colors__layer stats-colors__layer--${color}`} />
        ))}
      </span>
      <Container>
        <h2 id={titleId} className="sr-only">
          {text.title}
        </h2>
        <ul className="flex flex-wrap justify-center gap-y-8 text-center">
          {items.map((stat) => (
            <li key={stat.key} className="flex w-1/2 flex-col items-center gap-1 px-2 lg:w-1/4">
              <CountUp
                value={stat.value}
                prefix={stat.prefix ?? ""}
                suffix={stat.suffix ?? ""}
                // Sin color fijo: lo pone el tono de la sección (el admin puede cambiar el fondo).
                className="font-display text-[length:var(--fs-h1)] leading-none font-extrabold"
              />
              <span className="text-heading">{stat.label}</span>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
