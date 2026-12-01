/**
 * Textos de la plantilla de /legal/[slug] (BD-112, docs/06 §3.18). Los textos legales mismos están
 * en src/content/legal/*.md.
 */
export const legalPage = {
  updated: (date: string) => `Actualizado el ${date}`,
  /** En desarrollo y staging, sobre un texto que Legal todavía no aprueba (decisión del usuario). */
  draft: "Borrador en revisión por Legal.",
  /** En producción, mientras Legal no apruebe el texto: como los kits sin publicar (BD-108). */
  comingSoon: "Próximamente.",
} as const;
