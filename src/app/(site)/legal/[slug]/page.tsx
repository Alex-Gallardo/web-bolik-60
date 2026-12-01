import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Section } from "@/components/layout/section";
import { LegalText } from "@/components/legal/legal-text";
import { breadcrumbsText } from "@/content/breadcrumbs";
import { legalPage as t } from "@/content/legal-page";
import { env } from "@/env";
import {
  LEGAL_SLUGS,
  isLegalPublished,
  isLegalSlug,
  legalUpdatedAt,
} from "@/features/legal/documents";
import { buildMetadata } from "@/features/seo/metadata";
import { formatDate } from "@/lib/format";
import { getLegalDocument } from "@/server/legal";

/** Las tres páginas legales, prerenderizadas (docs/06 §3.18). */
export function generateStaticParams() {
  return LEGAL_SLUGS.map((slug) => ({ slug }));
}

/** Como las categorías: sus params fuera de un Suspense (todas están prerenderizadas). */
export const instant = false;

const legalPath = (slug: string) => `/legal/${slug}`;

export async function generateMetadata({ params }: PageProps<"/legal/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  if (!isLegalSlug(slug)) return {};
  const doc = await getLegalDocument(slug);
  const published = isLegalPublished(doc, env.APP_ENV);
  return buildMetadata({
    title: doc.title,
    // Sin publicar, ni la descripción del borrador sale (también va en Open Graph al compartir).
    description: published ? doc.description : `${doc.title}. ${t.comingSoon}`,
    path: legalPath(slug),
    // En producción, un borrador no se indexa ni va al sitemap (BD-112, decisión del usuario).
    noindex: !published,
  });
}

/**
 * Privacidad, términos y cookies (docs/06 §3.18, BD-112): Markdown de src/content/legal, en el
 * repo (decisión del usuario). Migas, h1 con el título, la fecha de la última revisión y el texto.
 * Un borrador (Legal todavía no lo aprueba) se ve en desarrollo y staging con su aviso; en
 * producción la página dice «Próximamente», con noindex y fuera del sitemap.
 */
export default async function LegalPage({ params }: PageProps<"/legal/[slug]">) {
  const { slug } = await params;
  if (!isLegalSlug(slug)) notFound();
  const doc = await getLegalDocument(slug);
  const published = isLegalPublished(doc, env.APP_ENV);
  const crumbs = [breadcrumbsText.home, { name: doc.title, path: legalPath(slug) }];

  return (
    <Section background="paper" spacing="sm">
      <article className="mx-auto flex max-w-3xl flex-col gap-5">
        {/* Sin publicar (noindex), sin BreadcrumbList, como las demás páginas noindex (BD-093). */}
        <Breadcrumbs crumbs={crumbs} structuredData={published} />
        <h1 className="font-display text-[length:var(--fs-h1)] leading-tight font-extrabold">
          {doc.title}
        </h1>
        {published ? (
          <>
            <p className="text-sm text-muted">
              {t.updated(formatDate(legalUpdatedAt(doc.updated)))}
            </p>
            {doc.status === "borrador" ? (
              <p
                role="note"
                className="rounded-lg border-2 border-s-4 border-line border-s-warning bg-soft px-4 py-3 font-bold"
              >
                {t.draft}
              </p>
            ) : null}
            <LegalText blocks={doc.blocks} />
          </>
        ) : (
          <p className="text-[length:var(--fs-lead)] font-bold">{t.comingSoon}</p>
        )}
      </article>
    </Section>
  );
}
