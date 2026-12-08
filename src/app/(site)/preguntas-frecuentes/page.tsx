import type { Route } from "next";
import Link from "next/link";
import { FaqSearch } from "@/components/faq/faq-search";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Section } from "@/components/layout/section";
import { Accordion } from "@/components/ui/accordion";
import { buttonVariants } from "@/components/ui/button-variants";
import { breadcrumbsText } from "@/content/breadcrumbs";
import { faqPage as t } from "@/content/faq";
import { ui } from "@/content/ui";
import { faqSearchText } from "@/features/content/faq-search";
import { JsonLd, faqPageJsonLd } from "@/features/seo/jsonld";
import { buildMetadata } from "@/features/seo/metadata";
import { whatsappEventData } from "@/lib/whatsapp-event";
import { whatsappMessage, whatsappUrl } from "@/lib/whatsapp";
import { getSiteSettings, listFaqGroups } from "@/server/data/content";
import { Icon } from "@/components/icons/icon";
import { quoteIcon, whatsappIcon } from "@/components/icons/action-icons";
import { iconForHref } from "@/components/icons/route-icon";

const PATH = "/preguntas-frecuentes";

export const metadata = buildMetadata({
  title: t.metaTitle,
  description: t.metaDescription,
  path: PATH,
});

const faqId = (key: string) => `faq-${key}`;

/**
 * Preguntas frecuentes (docs/06 §3.14, BD-110). Estática.
 *
 * Hero (migas, h1 y la descripción de doc 17), índice de temas con anclas (#productos…) y un grupo
 * por tema (h2 + acordeón nativo: las respuestas están en el HTML aunque estén cerradas y se leen
 * sin JS), cada pregunta con su ancla #faq-{clave}. El buscador (solo con JS) filtra sin tildes y
 * abre la pregunta del hash (FaqSearch). Cierre con cotización y WhatsApp (si hay número).
 * JSON-LD: BreadcrumbList y un FAQPage con todas las preguntas que se ven.
 */
export default async function FaqPage() {
  const [groups, settings] = await Promise.all([listFaqGroups(), getSiteSettings()]);
  const faqs = groups.flatMap((group) => group.faqs);
  const whatsapp = settings.whatsappNumber
    ? whatsappUrl(settings.whatsappNumber, whatsappMessage({ context: "general" }))
    : null;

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
          <p className="text-[length:var(--fs-lead)]">{t.metaDescription}</p>
        </div>
      </Section>

      {groups.length > 0 ? (
        <Section background="paper">
          <div className="mx-auto flex max-w-[860px] flex-col gap-8">
            <nav aria-label={t.topicsLabel}>
              <ul className="flex flex-wrap gap-3">
                {groups.map((group) => (
                  // data-faq-topic: el buscador oculta el enlace de un grupo sin coincidencias.
                  <li key={group.topic} data-faq-topic={group.topic}>
                    <a
                      href={`#${group.topic}`}
                      className="inline-flex min-h-11 items-center rounded-full border-2 border-line px-5 font-bold text-heading hover:border-blue"
                    >
                      {t.topics[group.topic]}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <FaqSearch
              entries={faqs.map((faq) => ({ id: faqId(faq.key), text: faqSearchText(faq) }))}
            >
              {groups.map((group) => (
                <section
                  key={group.topic}
                  id={group.topic}
                  aria-labelledby={`${group.topic}-titulo`}
                  data-faq-group=""
                  className="mt-10"
                >
                  <h2
                    id={`${group.topic}-titulo`}
                    className="font-display text-[length:var(--fs-h2)] font-extrabold"
                  >
                    {t.topics[group.topic]}
                  </h2>
                  <Accordion
                    className="mt-4"
                    items={group.faqs.map((faq) => ({
                      id: faqId(faq.key),
                      title: faq.question,
                      content: <p>{faq.answer}</p>,
                    }))}
                  />
                </section>
              ))}
            </FaqSearch>
          </div>
          <JsonLd data={faqPageJsonLd(faqs)} />
        </Section>
      ) : null}

      <Section background="soft" spacing="sm" aria-labelledby="preguntas-cierre">
        <div className="mx-auto flex max-w-4xl flex-col items-center gap-4 text-center">
          <h2
            id="preguntas-cierre"
            className="font-display text-[length:var(--fs-h2)] font-extrabold"
          >
            {t.closing.title}
          </h2>
          <div className="mt-2 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:justify-center">
            <Link
              href={t.closing.quote.href as Route}
              prefetch={false}
              className={buttonVariants({ variant: "accent", block: true })}
              data-event="quote_open"
            >
              <Icon node={quoteIcon} />
              {t.closing.quote.label}
            </Link>
            {whatsapp ? (
              <a
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({ variant: "whatsapp", block: true })}
                {...whatsappEventData("general")}
              >
                <Icon node={whatsappIcon} />
                {t.closing.whatsapp}
                <span className="sr-only">{` ${ui.cards.newTab}`}</span>
              </a>
            ) : null}
            {/* BD-111: el formulario de /contacto. */}
            <Link
              href={t.closing.contact.href as Route}
              prefetch={false}
              className={buttonVariants({ variant: "outline", block: true })}
            >
              <Icon node={iconForHref(t.closing.contact.href)} />
              {t.closing.contact.label}
            </Link>
          </div>
        </div>
      </Section>
    </>
  );
}
