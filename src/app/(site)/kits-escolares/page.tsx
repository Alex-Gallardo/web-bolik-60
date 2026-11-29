import type { Route } from "next";
import Link from "next/link";
import { KitQuoteButton } from "@/components/kits/kit-quote-button";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { RelatedPageLink } from "@/components/layout/related-page-link";
import { Section } from "@/components/layout/section";
import { breadcrumbsText } from "@/content/breadcrumbs";
import { kitsPage as t } from "@/content/kits";
import { schoolsPage } from "@/content/schools";
import { buildMetadata } from "@/features/seo/metadata";
import type { BackgroundPreset } from "@/lib/constants";
import { listVisibleKits } from "@/server/data/content";
import type { KitView } from "@/server/data/types";

const PATH = "/kits-escolares";
/** El orden de los niveles en la página (docs/06 §3.12). */
const LEVELS: KitView["level"][] = ["preprimaria", "primaria", "basicos", "diversificado"];

/** Sin kits, «Próximamente» y noindex (docs/06 §3.12); tampoco entra al sitemap. */
export async function generateMetadata() {
  const kits = await listVisibleKits();
  return buildMetadata({
    title: t.metaTitle,
    description: t.metaDescription,
    path: PATH,
    noindex: kits.length === 0,
  });
}

const h2 = "font-display text-[length:var(--fs-h2)] font-extrabold";

/**
 * Kits escolares (docs/06 §3.12, BD-108). Estática. Hero con migas, h1 e intro; los kits por nivel
 * (un h2 por nivel con kits) con su contenido, el precio sugerido si Mercadeo lo aprobó, las
 * librerías donde está y «Cotizar para mi colegio»; al final, el enlace a /escuelas (docs/10 §7).
 * Sin kits publicados o con los kits apagados: «Próximamente» y noindex. JSON-LD: BreadcrumbList.
 */
export default async function KitsPage() {
  const kits = await listVisibleKits();
  const groups = LEVELS.map((level) => ({
    level,
    kits: kits.filter((k) => k.level === level),
  })).filter((g) => g.kits.length > 0);

  // Fondos alternados: el hero es soft, la primera sección después de él va en blanco.
  const shown = [...groups.map((g) => g.level), "escuelas"];
  const bg = (key: string): BackgroundPreset => (shown.indexOf(key) % 2 === 0 ? "paper" : "soft");

  // La última miga es la página actual, con el texto de su h1 (BD-093, seo.spec.ts).
  const crumbs = [breadcrumbsText.home, { name: t.title, path: PATH }];

  return (
    <>
      <Section background="soft" spacing="sm">
        <div className="flex max-w-2xl flex-col gap-5">
          <Breadcrumbs crumbs={crumbs} />
          <h1 className="font-display text-[length:var(--fs-h1)] leading-tight font-extrabold">
            {t.title}
          </h1>
          <p className="text-[length:var(--fs-lead)]">{t.intro}</p>
          {groups.length === 0 ? (
            <p className="text-[length:var(--fs-lead)]">
              <strong>{t.comingSoon.title}</strong> {t.comingSoon.text}
            </p>
          ) : null}
        </div>
      </Section>

      {groups.map((group) => (
        <Section
          key={group.level}
          background={bg(group.level)}
          aria-labelledby={`kits-${group.level}`}
        >
          <h2 id={`kits-${group.level}`} className={h2}>
            {t.levels[group.level]}
          </h2>
          <ul className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {group.kits.map((kit) => (
              <li key={kit.slug}>
                <article className="flex h-full flex-col gap-4 rounded-xl border-2 border-line bg-paper p-6">
                  <h3 className="font-display text-[length:var(--fs-h3)] leading-tight font-extrabold">
                    {kit.name}
                  </h3>
                  <p className="text-muted">{kit.description}</p>
                  <ul aria-label={t.itemsLabel(kit.name)} className="flex flex-col gap-1">
                    {kit.items.map((item, index) => (
                      <li key={`${item.description}-${index}`}>
                        {t.item(item.quantity, item.description)}
                      </li>
                    ))}
                  </ul>
                  {kit.suggestedPrice !== null ? (
                    <p className="font-bold text-heading">{t.price(kit.suggestedPrice)}</p>
                  ) : null}
                  {kit.stores.length > 0 ? (
                    <div className="flex flex-col gap-1 text-sm">
                      <p id={`tiendas-${kit.slug}`} className="font-bold text-heading">
                        {t.storesLabel}
                      </p>
                      <ul
                        aria-labelledby={`tiendas-${kit.slug}`}
                        className="flex flex-wrap gap-x-3 gap-y-1"
                      >
                        {kit.stores.map((store) => (
                          <li key={store.slug}>
                            <Link
                              href={
                                `/donde-comprar/${store.department.slug}#tienda-${store.slug}` as Route
                              }
                              prefetch={false}
                              className="inline-flex min-h-11 items-center text-accent-text underline underline-offset-4"
                            >
                              {store.name}, {store.department.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  <div className="mt-auto pt-2">
                    <KitQuoteButton
                      slug={kit.slug}
                      name={kit.name}
                      detail={`${t.levels[kit.level]} · ${kit.season}`}
                      label={t.quoteCta}
                      singular={t.unit(1)}
                      plural={t.unit(2)}
                    />
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </Section>
      ))}

      {/* Kits escolares ↔ escuelas (docs/10 §7): el h1 y la intro de la otra página. */}
      <Section background={groups.length === 0 ? "paper" : bg("escuelas")} spacing="sm">
        <RelatedPageLink href="/escuelas" title={schoolsPage.title} text={schoolsPage.intro} />
      </Section>
    </>
  );
}
