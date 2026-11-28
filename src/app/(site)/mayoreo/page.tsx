import type { Route } from "next";
import Link from "next/link";
import { ProductCard } from "@/components/catalog/product-card";
import { DistributorFormLoader } from "@/components/forms/distributor-form-loader";
import { FormNoScript } from "@/components/forms/form-noscript";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Section } from "@/components/layout/section";
import { Accordion } from "@/components/ui/accordion";
import { buttonVariants } from "@/components/ui/button-variants";
import type { BackgroundPreset } from "@/lib/constants";
import { QuickAddButton, type QuickAddItem } from "@/components/wholesale/quick-add-button";
import { breadcrumbsText } from "@/content/breadcrumbs";
import { distributorForm } from "@/content/forms";
import { purchaseText } from "@/content/product-purchase";
import { wholesalePage as t } from "@/content/wholesale";
import { JsonLd, faqPageJsonLd } from "@/features/seo/jsonld";
import { buildMetadata } from "@/features/seo/metadata";
import { PACKAGING_LABELS } from "@/lib/constants";
import { whatsappEventData } from "@/lib/whatsapp-event";
import { whatsappMessage, whatsappUrl } from "@/lib/whatsapp";
import { getProduct, listProducts } from "@/server/data/catalog";
import { getSiteSettings, listFaqs } from "@/server/data/content";
import { listDepartments } from "@/server/data/stores";
import type { ProductView } from "@/server/data/types";

const PATH = "/mayoreo";
/** Ancla del formulario (docs/06 §3.10): el hero, el pie y /donde-comprar llevan aquí. */
const FORM_ID = "distribuidor";
/** El tipo «Librería o tienda» ya elegido en /cotizacion (quote-form.tsx lee ?tipo=). */
const QUOTE_HREF = "/cotizacion?tipo=libreria";

export const metadata = buildMetadata({
  title: t.metaTitle,
  description: t.metaDescription,
  path: PATH,
});

const h2 = "font-display text-[length:var(--fs-h2)] font-extrabold";
/** 2 columnas en móvil y 3 desde sm (6 tarjetas: 3 × 2), con el contenedor de 1280 px. */
const CARD_SIZES = "(min-width: 1280px) 400px, (min-width: 640px) 33vw, 50vw";

/** Lo que agrega el botón de la tarjeta: el color por defecto, en cajilla de 12 si la tiene. */
function quickAddItem(product: ProductView): QuickAddItem | null {
  const variant = product.variants.find((v) => v.isDefault) ?? product.variants[0];
  if (!variant) return null;
  const pack = product.packagings.find((p) => p.code === "cajilla12");
  const labels = pack ? PACKAGING_LABELS[pack.code] : null;
  const image = product.images.find((i) => i.kind === "main" && i.colorKey === variant.color.key);
  return {
    sku: variant.sku,
    name: product.name,
    displayName:
      product.variants.length > 1 ? `${product.name} ${variant.color.name}` : product.name,
    detail: `${variant.color.name} · ${variant.sku}`,
    packaging: pack?.code,
    singular: labels?.singular ?? purchaseText.unit(1),
    plural: labels?.plural ?? purchaseText.unit(2),
    image: image?.src,
    url: product.href,
  };
}

/**
 * Librerías y distribuidores (docs/06 §3.10, BD-106), en el orden del doc. Estática.
 *
 * 1. Hero: migas, h1, intro y los botones «Cotizar por mayor» (con «Librería o tienda» elegido)
 *    y «Ser distribuidor» (baja al formulario). 2. Beneficios. 3. Un ejecutivo por zona, si hay
 *    (ajuste sales_executives). 4. Cómo cotizar. 5. Presentaciones. 6. Los más pedidos por
 *    librerías (ajuste wholesale_products) con «Agregar a mi cotización». 7. «Quiero ser
 *    distribuidor» (BD-076, diferido) con su aviso sin JavaScript. 8. Preguntas de mayoreo.
 * JSON-LD: BreadcrumbList y, con preguntas, FAQPage.
 */
export default async function WholesalePage() {
  const [departments, settings, faqs, products] = await Promise.all([
    listDepartments(),
    getSiteSettings(),
    listFaqs({ scope: "mayoreo" }),
    listProducts(),
  ]);
  const whatsapp = settings.whatsappNumber
    ? whatsappUrl(settings.whatsappNumber, whatsappMessage({ context: "general" }))
    : null;

  // Los del ajuste que existen y están publicados, en su orden.
  const picked = settings.wholesaleProducts
    .map((slug) => products.find((p) => p.slug === slug))
    .filter((p) => p !== undefined);
  const details = await Promise.all(picked.map((p) => getProduct(p.category.slug, p.slug)));
  const cards = picked.flatMap((card, i) => {
    const detail = details[i];
    const item = detail ? quickAddItem(detail) : null;
    return item ? [{ card, item }] : [];
  });

  const departmentName = new Map(departments.map((d) => [d.slug, d.name]));
  const zones = settings.salesExecutives.map((zone) => ({
    ...zone,
    departments: zone.departments.flatMap((slug) => departmentName.get(slug) ?? []),
  }));

  // Fondos alternados entre las secciones que salen (ejecutivos y productos pueden faltar).
  const shown = [
    "beneficios",
    ...(zones.length > 0 ? ["ejecutivos"] : []),
    "pasos",
    "presentaciones",
    ...(cards.length > 0 ? ["productos"] : []),
    "formulario",
    ...(faqs.length > 0 ? ["faq"] : []),
  ];
  // El hero es soft: la primera sección después de él va en blanco.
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
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href={QUOTE_HREF as Route}
              prefetch={false}
              className={buttonVariants({ variant: "primary", block: true })}
            >
              {t.quoteCta}
            </Link>
            <a href={`#${FORM_ID}`} className={buttonVariants({ variant: "outline", block: true })}>
              {t.distributorCta}
            </a>
          </div>
        </div>
      </Section>

      <Section background={bg("beneficios")} spacing="sm" aria-labelledby="mayoreo-beneficios">
        <h2 id="mayoreo-beneficios" className="sr-only">
          {t.benefitsTitle}
        </h2>
        <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {t.benefits.map((benefit) => (
            <li
              key={benefit.key}
              className="flex rounded-xl border-2 border-line bg-paper font-bold text-heading sm:text-lg"
            >
              {benefit.key === "whatsapp" && whatsapp ? (
                // Toda la tarjeta es el enlace (44 px o más), subrayado para que se vea como tal.
                <a
                  href={whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center p-4 text-accent-text underline underline-offset-4 sm:p-6"
                  {...whatsappEventData("general")}
                >
                  {benefit.title}
                  <span className="sr-only"> {purchaseText.newTab}</span>
                </a>
              ) : (
                <span className="flex items-center p-4 sm:p-6">{benefit.title}</span>
              )}
            </li>
          ))}
        </ul>
      </Section>

      {zones.length > 0 ? (
        <Section background={bg("ejecutivos")} aria-labelledby="mayoreo-ejecutivos">
          <h2 id="mayoreo-ejecutivos" className={h2}>
            {t.executivesTitle}
          </h2>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {zones.map((zone) => (
              <li key={zone.zone} className="flex flex-col gap-1 rounded-xl bg-paper p-6">
                <h3 className="text-sm font-bold tracking-wide text-blue uppercase">{zone.zone}</h3>
                <p className="text-lg font-bold text-heading">{zone.name}</p>
                <p className="text-muted">{zone.departments.join(", ")}</p>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      <Section background={bg("pasos")} aria-labelledby="mayoreo-pasos">
        <h2 id="mayoreo-pasos" className={h2}>
          {t.stepsTitle}
        </h2>
        <ol className="mt-8 grid gap-6 sm:grid-cols-3">
          {t.steps.map((step, index) => (
            <li key={step} className="flex items-center gap-4">
              <span
                aria-hidden="true"
                className="grid size-12 shrink-0 place-items-center rounded-full bg-blue font-display text-2xl font-extrabold text-paper"
              >
                {index + 1}
              </span>
              {index === 0 ? (
                <Link
                  href="/productos"
                  prefetch={false}
                  className="text-lg font-bold text-accent-text underline underline-offset-4"
                >
                  {step}
                </Link>
              ) : (
                <span className="text-lg font-bold text-heading">{step}</span>
              )}
            </li>
          ))}
        </ol>
      </Section>

      <Section background={bg("presentaciones")} aria-labelledby="mayoreo-presentaciones">
        <h2 id="mayoreo-presentaciones" className={h2}>
          {t.packagingsTitle}
        </h2>
        <ul className="mt-8 grid gap-4 sm:grid-cols-3">
          {t.packagings.map((pack) => (
            <li key={pack.key} className="flex flex-col gap-1 rounded-xl bg-paper p-6">
              <h3 className="font-display text-[length:var(--fs-h3)] font-extrabold">
                {pack.name}
              </h3>
              <p>{pack.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      {cards.length > 0 ? (
        <Section background={bg("productos")} aria-labelledby="mayoreo-productos">
          <h2 id="mayoreo-productos" className={h2}>
            {t.productsTitle}
          </h2>
          <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6">
            {cards.map(({ card, item }) => (
              <li key={card.slug} className="flex flex-col gap-3">
                <div className="flex-1">
                  <ProductCard product={card} sizes={CARD_SIZES} prefetch={false} />
                </div>
                <QuickAddButton item={item} label={t.addToQuote} />
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      <Section background={bg("formulario")} aria-labelledby="mayoreo-formulario">
        <div id={FORM_ID} className="flex max-w-2xl scroll-mt-24 flex-col gap-4">
          <h2 id="mayoreo-formulario" className={h2}>
            {distributorForm.title}
          </h2>
          <p>{distributorForm.intro}</p>
          <FormNoScript whatsappUrl={whatsapp} whatsappNumber={settings.whatsappNumber} />
          {/* Diferido: se descarga al acercarse (deferred-form.tsx, docs/12 §2). */}
          <DistributorFormLoader
            departments={departments.map(({ slug, name }) => ({ slug, name }))}
            whatsappUrl={whatsapp}
          />
        </div>
      </Section>

      {faqs.length > 0 ? (
        <Section background={bg("faq")} aria-labelledby="mayoreo-faq">
          <div className="max-w-[860px]">
            <h2 id="mayoreo-faq" className={h2}>
              {t.faqTitle}
            </h2>
            <Accordion
              className="mt-8"
              exclusive="faq-mayoreo"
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
    </>
  );
}
