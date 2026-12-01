import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { cacheLife } from "next/cache";
import { env } from "@/env";
import {
  LEGAL_SLUGS,
  isLegalPublished,
  legalUpdatedAt,
  parseLegalFile,
  type LegalDocument,
  type LegalSlug,
} from "@/features/legal/documents";

/**
 * Los textos legales (BD-112): Markdown en src/content/legal, en el repo (decisión del usuario:
 * cambiarlos es un PR). Se leen al construir; next.config los incluye en el standalone. En
 * `pnpm dev`, un cambio al .md no se ve hasta reiniciar: el archivo no es un módulo y la caché
 * («max») no se entera.
 */
export async function getLegalDocument(slug: LegalSlug): Promise<LegalDocument> {
  "use cache";
  cacheLife("max");
  const file = path.join(process.cwd(), "src", "content", "legal", `${slug}.md`);
  return parseLegalFile(slug, await readFile(file, "utf8"));
}

/**
 * Las páginas legales que se publican (para el sitemap): en producción solo las aprobadas; en
 * desarrollo y staging también los borradores. Su fecha, la de la cabecera a mediodía en Guatemala.
 */
export async function listPublishedLegalPages() {
  const docs = await Promise.all(LEGAL_SLUGS.map(getLegalDocument));
  return docs
    .filter((doc) => isLegalPublished(doc, env.APP_ENV))
    .map((doc) => ({
      path: `/legal/${doc.slug}`,
      updatedAt: legalUpdatedAt(doc.updated),
    }));
}
