import type { Route } from "next";
import Link from "next/link";
import { ProductCard } from "@/components/catalog/product-card";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { RelatedPageLink } from "@/components/layout/related-page-link";
import { Section } from "@/components/layout/section";
import { Accordion } from "@/components/ui/accordion";
import { buttonVariants } from "@/components/ui/button-variants";
import { QuickAddButton } from "@/components/wholesale/quick-add-button";
import { quickAddItem } from "@/features/quote/quick-add-item";
import { breadcrumbsText } from "@/content/breadcrumbs";
import { companiesPage as t } from "@/content/companies";
import { wholesalePage } from "@/content/wholesale";
import { JsonLd, faqPageJsonLd } from "@/features/seo/jsonld";
import { buildMetadata } from "@/features/seo/metadata";
import type { BackgroundPreset } from "@/lib/constants";
import { getProduct, listProducts } from "@/server/data/catalog";
import { getSiteSettings, listFaqs } from "@/server/data/content";
import { Icon } from "@/components/icons/icon";
import { quoteIcon } from "@/components/icons/action-icons";

const PATH = "/empresas";
/** La categoría de los productos con logo (docs/17 §3, «Artículos publicitarios»). */
const CUSTOM_CATEGORY = "articulos-publicitarios";
/** El tipo «Empresa» ya elegido en /cotizacion, con la pregunta del logo (quote-form.tsx). */
const QUOTE_HREF = "/cotizacion?tipo=empresa";
const MAX_PRODUCTS = 6;

export const metadata = buildMetadata({
  title: t.metaTitle,
  description: t.metaDescription,
  path: PATH,
});

const h2 = "font-display text-[length:var(--fs-h2)] font-extrabold";
/** 2 columnas en móvil y 3 desde sm, con el contenedor de 1280 px. */
const CARD_SIZES = "(min-width: 1280px) 400px, (min-width: 640px) 33vw, 50vw";

/**
 * Empresas y universidades (docs/06 §3.11, BD-107), en el orden del doc. Estática.
 *
 * 1. Hero: migas, h1, intro y «Cotizar personalizados» (a /cotizacion con «Empresa» elegido).
 * 2. Usos. 3. Productos personalizables (la categoría de artículos publicitarios) con «Agregar a
 * mi cotización», que agrega el pedido mínimo. 4. Cómo funciona, en 4 pasos, con el pedido mínimo
 * (ajuste min_custom_order) si hay. 5. Preguntas de empresas, con {pedidoMinimo} ya lleno por
 * listFaqs (sin él, la pregunta no sale). 6. Enlace a /mayoreo (docs/10 §7). JSON-LD: BreadcrumbList y FAQPage.
 */
export default async function CompaniesPage() {
  const [settings, faqs, allProducts] = await Promise.all([
    getSiteSettings(),
    listFaqs({ scope: "empresas" }),
    listProducts({ categorySlug: CUSTOM_CATEGORY }),
  ]);
  const minOrder = settings.minCustomOrder;
  // Como /mayoreo: 6 tarjetas como mucho (peticiones y peso de la página, docs/12).
  const products = allProducts.slice(0, MAX_PRODUCTS);

  const details = await Promise.all(products.map((p) => getProduct(p.category.slug, p.slug)));
  const cards = products.flatMap((card, i) => {
    const detail = details[i];
    // En unidades: los personalizados se cotizan por pieza.
    const item = detail ? quickAddItem(detail) : null;
    return item ? [{ card, item }] : [];
  });

  // Fondos alternados entre las secciones que salen (productos y preguntas pueden faltar).
  const shown = [
    "usos",
    ...(cards.length > 0 ? ["productos"] : []),
    "pasos",
    ...(faqs.length > 0 ? ["faq"] : []),
    "mayoreo",
  ];
  // El hero es soft: la primera sección después de él va en blanco.
  const bg = (key: string): BackgroundPreset => (shown.indexOf(key) % 2 === 0 ? "paper" : "soft");

  // La última miga es la página actual, con el texto de su h1 (BD-093, seo.spec.ts).
  const crumbs = [breadcrumbsText.home, { name: t.title, path: PATH }];

  const quoteLink = (
    <Link
      href={QUOTE_HREF as Route}
      prefetch={false}
      className={buttonVariants({ variant: "primary", block: true })}
    >
      <Icon node={quoteIcon} />
      {t.quoteCta}
    </Link>
  );

  return (
    <>
      <Section background="soft" spacing="sm">
        <div className="flex max-w-2xl flex-col gap-5">
          <Breadcrumbs crumbs={crumbs} />
          <h1 className="font-display text-[length:var(--fs-h1)] leading-tight font-extrabold">
            {t.title}
          </h1>
          <p className="text-[length:var(--fs-lead)]">{t.intro}</p>
          <div className="sm:max-w-xs">{quoteLink}</div>
        </div>
      </Section>

      <Section background={bg("usos")} spacing="sm" aria-labelledby="empresas-usos">
        <h2 id="empresas-usos" className={h2}>
          {t.usesTitle}
        </h2>
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {t.uses.map((use) => (
            <li
              key={use}
              className="flex items-center rounded-xl border-2 border-line bg-paper p-4 font-bold text-heading sm:p-6 sm:text-lg"
            >
              {use}
            </li>
          ))}
        </ul>
      </Section>

      {cards.length > 0 ? (
        <Section background={bg("productos")} aria-labelledby="empresas-productos">
          <h2 id="empresas-productos" className={h2}>
            {t.productsTitle}
          </h2>
          <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6">
            {cards.map(({ card, item }) => (
              <li key={card.slug} className="flex flex-col gap-3">
                <div className="flex-1">
                  <ProductCard product={card} sizes={CARD_SIZES} prefetch={false} />
                </div>
                <QuickAddButton
                  item={item}
                  label={t.addToQuote}
                  quantity={minOrder ?? undefined}
                  source="empresas"
                />
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      <Section background={bg("pasos")} aria-labelledby="empresas-pasos">
        <h2 id="empresas-pasos" className={h2}>
          {t.stepsTitle}
        </h2>
        <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {t.steps.map((step, index) => (
            <li key={step} className="flex items-center gap-4">
              <span
                aria-hidden="true"
                className="grid size-12 shrink-0 place-items-center rounded-full bg-blue font-display text-2xl font-extrabold text-paper"
              >
                {index + 1}
              </span>
              <span className="text-lg font-bold text-heading">{step}</span>
            </li>
          ))}
        </ol>
        <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
          {minOrder ? (
            <p className="text-[length:var(--fs-lead)] font-bold text-heading">
              {t.minOrder(minOrder)}
            </p>
          ) : null}
          <div className="sm:max-w-xs">{quoteLink}</div>
        </div>
      </Section>

      {faqs.length > 0 ? (
        <Section background={bg("faq")} aria-labelledby="empresas-faq">
          <div className="max-w-[860px]">
            <h2 id="empresas-faq" className={h2}>
              {t.faqTitle}
            </h2>
            <Accordion
              className="mt-8"
              exclusive="faq-empresas"
              items={faqs.map((faq) => ({
                id: `faq-${faq.key}`,
                title: faq.question,
                content: <p>{faq.answer}</p>,
              }))}
            />
          </div>
          <JsonLd data={faqPageJsonLd(faqs)} />
        </Section>
      ) : null}

      {/* Mayoreo ↔ empresas (docs/10 §7): el h1 y la intro de la otra página. */}
      <Section background={bg("mayoreo")} spacing="sm">
        <RelatedPageLink href="/mayoreo" title={wholesalePage.title} text={wholesalePage.intro} />
      </Section>
    </>
  );
}
