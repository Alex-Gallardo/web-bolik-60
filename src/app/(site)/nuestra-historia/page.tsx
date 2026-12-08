import type { Route } from "next";
import { getImageProps } from "next/image";
import Link from "next/link";
import { Timeline } from "@/components/history/timeline";
import { StatsBand } from "@/components/home/stats-band";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Section } from "@/components/layout/section";
import { buttonVariants } from "@/components/ui/button-variants";
import { breadcrumbsText } from "@/content/breadcrumbs";
import { historyPage as t } from "@/content/history";
import { JsonLd, aboutPageJsonLd } from "@/features/seo/jsonld";
import { buildMetadata } from "@/features/seo/metadata";
import { isSchoolStatKey } from "@/lib/constants";
import {
  getSiteSettings,
  listHeroChapters,
  listMilestones,
  listSiteStats,
} from "@/server/data/content";
import { Icon } from "@/components/icons/icon";
import { iconForHref } from "@/components/icons/route-icon";

const PATH = "/nuestra-historia";

export const metadata = buildMetadata({
  title: t.metaTitle,
  description: t.metaDescription,
  path: PATH,
});

const h2 = "font-display text-[length:var(--fs-h2)] font-extrabold";

/**
 * Nuestra historia (docs/06 §3.13, BD-109), en el orden del doc. Estática.
 *
 * 1. Hero: migas, h1 e intro (doc 17). 2. Línea de tiempo: solo los hitos verificados
 * (listMilestones ya filtra), cada uno revelado por separado sin CLS (Timeline). 3. «Hecho en
 * Guatemala»: el texto del capítulo Planta con su póster (si hay) y los pasos de fabricación
 * (ajuste process_steps; sin él, solo el texto). 4. Cifras de la planta (las publicadas que no son
 * de escuelas). 5. «Ver productos». JSON-LD: BreadcrumbList y AboutPage hacia la organización.
 */
export default async function HistoryPage() {
  const [milestones, chapters, stats, settings] = await Promise.all([
    listMilestones(),
    listHeroChapters(),
    listSiteStats(),
    getSiteSettings(),
  ]);
  const planta = chapters.find((chapter) => chapter.key === "planta") ?? null;
  const steps = settings.processSteps;

  // La última miga es la página actual, con el texto de su h1 (BD-093, seo.spec.ts).
  const crumbs = [breadcrumbsText.home, { name: t.title, path: PATH }];

  return (
    <>
      <Section background="soft" spacing="sm">
        <div className="flex max-w-3xl flex-col gap-5">
          <Breadcrumbs crumbs={crumbs} />
          <h1 className="font-display text-[length:var(--fs-h1)] leading-tight font-extrabold">
            {t.title}
          </h1>
          <p className="text-[length:var(--fs-lead)]">{t.intro}</p>
        </div>
      </Section>

      {milestones.length > 0 ? (
        <Section background="paper" aria-labelledby="historia-hitos">
          <h2 id="historia-hitos" className="sr-only">
            {t.timelineTitle}
          </h2>
          <Timeline milestones={milestones} />
        </Section>
      ) : null}

      {planta || steps.length > 0 ? (
        <Section background="soft" aria-labelledby="historia-planta">
          {/* Dos columnas solo con el póster: en producción (sin póster de ejemplo) el texto va solo. */}
          <div
            className={
              planta?.poster ? "grid items-center gap-8 md:grid-cols-2 md:gap-12" : "max-w-3xl"
            }
          >
            <div className="flex flex-col gap-4">
              <h2 id="historia-planta" className={h2}>
                {t.madeTitle}
              </h2>
              {planta ? <p className="text-[length:var(--fs-lead)]">{planta.line}</p> : null}
            </div>
            {planta?.poster ? (
              // Atributos de next/image (getImageProps, como product-card, BD-060): mismo loader,
              // srcset y sizes, sin el JS del componente Image (con él, Turbopack partía un chunk
              // común y todas las páginas pedían un archivo más). No es el LCP: diferida, sin
              // priority; el fondo de la sección hace de placeholder.
              // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
              <img
                {...getImageProps({
                  src: planta.poster.src,
                  alt: planta.poster.alt,
                  width: planta.poster.width,
                  height: planta.poster.height,
                  sizes: "(min-width: 1280px) 600px, (min-width: 768px) 50vw, 100vw",
                }).props}
                className="h-auto w-full rounded-xl"
              />
            ) : null}
          </div>
          {steps.length > 0 ? (
            <ol
              aria-label={t.stepsLabel}
              className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
            >
              {steps.map((step, index) => (
                <li key={step.title} className="flex flex-col gap-3 rounded-xl bg-paper p-6">
                  <span
                    aria-hidden="true"
                    className="grid size-12 place-items-center rounded-full bg-blue font-display text-2xl font-extrabold text-paper"
                  >
                    {index + 1}
                  </span>
                  <h3 className="text-lg leading-tight font-bold text-heading">{step.title}</h3>
                  <p className="text-muted">{step.text}</p>
                </li>
              ))}
            </ol>
          ) : null}
        </Section>
      ) : null}

      {/* Sin appearanceKey: el fondo que el admin elija para las cifras de la home no cambia aquí. */}
      <StatsBand items={stats.filter((stat) => !isSchoolStatKey(stat.key))} appearanceKey="" />

      <Section background="paper" spacing="sm">
        <div className="sm:max-w-xs">
          <Link
            href={t.cta.href as Route}
            prefetch={false}
            className={buttonVariants({ variant: "primary", block: true })}
          >
            <Icon node={iconForHref(t.cta.href)} />
            {t.cta.label}
          </Link>
        </div>
      </Section>

      <JsonLd
        data={aboutPageJsonLd({ name: t.title, description: t.metaDescription, path: PATH })}
      />
    </>
  );
}
