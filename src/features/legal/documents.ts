import { z } from "zod";
import { parseMarkdown, type MarkdownBlock } from "@/lib/markdown";

import type { LegalSlug } from "./slugs";

export { LEGAL_SLUGS, isLegalSlug, type LegalSlug } from "./slugs";

/**
 * Cabecera de cada archivo (entre `---`): título, descripción (la meta), fecha de la última
 * revisión y estado. `borrador`: el texto que redactó el equipo para que Legal lo revise; en
 * producción no se publica (BD-112, decisión del usuario). `aprobado`: el que entregó o aprobó Legal.
 */
export const legalFrontmatterSchema = z
  .object({
    title: z.string().trim().min(1).max(80),
    // docs/10: 140 a 160 caracteres (el SEO de las páginas indexables lo exige).
    description: z.string().trim().min(140).max(160),
    updated: z.iso.date(),
    status: z.enum(["borrador", "aprobado"]),
  })
  .strict();

export type LegalFrontmatter = z.infer<typeof legalFrontmatterSchema>;

export type LegalDocument = LegalFrontmatter & { slug: LegalSlug; blocks: MarkdownBlock[] };

/** Separa la cabecera `---` del cuerpo y valida la cabecera. */
export function parseLegalFile(slug: LegalSlug, source: string): LegalDocument {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(source);
  if (!match) throw new Error(`src/content/legal/${slug}.md: falta la cabecera entre ---.`);
  const header = Object.fromEntries(
    match[1]!
      .split(/\r?\n/)
      .filter((line) => line.trim() !== "")
      .map((line) => {
        const at = line.indexOf(":");
        if (at < 0) throw new Error(`src/content/legal/${slug}.md: «${line}» no es clave: valor.`);
        return [line.slice(0, at).trim(), line.slice(at + 1).trim()];
      }),
  );
  const parsed = legalFrontmatterSchema.safeParse(header);
  if (!parsed.success)
    throw new Error(
      `src/content/legal/${slug}.md: cabecera inválida (${parsed.error.issues
        .map((i) => i.path.join("."))
        .join(", ")}).`,
    );
  return { ...parsed.data, slug, blocks: parseMarkdown(match[2]!) };
}

/** La fecha de la cabecera (AAAA-MM-DD) a mediodía en Guatemala: nunca el día anterior por UTC. */
export const legalUpdatedAt = (date: string) => new Date(`${date}T12:00:00-06:00`).toISOString();

/** ¿Se publica? En producción, solo lo aprobado; en desarrollo y staging también los borradores. */
export const isLegalPublished = (
  doc: Pick<LegalDocument, "status">,
  appEnv: "development" | "staging" | "production",
) => doc.status === "aprobado" || appEnv !== "production";
