/**
 * Página /nuestra-historia (docs/17 §4 y §6, docs/10 §1, docs/06 §3.13, BD-109). Los hitos salen
 * de HistoryMilestone (solo los verificados); el texto de la planta, del capítulo «Planta» del
 * hero (HeroChapter, docs/17 §2); los pasos de fabricación, del ajuste process_steps.
 */
export const historyPage = {
  title: "60 años escribiendo con Guatemala",
  /** docs/10 §1. */
  metaTitle: "60 años de historia Bolik",
  /** docs/17 §6. */
  metaDescription:
    "Desde 1966, Bolik fabrica en Guatemala los útiles con los que miles aprenden y trabajan. Conoce la historia de la Fábrica de Bolígrafos K-66.",
  intro:
    "En junio de 1966 nació en Guatemala la Fábrica de Bolígrafos K-66. Hoy, como parte de Grupo K-66, seguimos fabricando en Villa Nueva los útiles con los que miles de guatemaltecos aprenden, trabajan y crean.",
  /** Solo para el lector de pantalla: la línea de tiempo ya se explica sola. */
  timelineTitle: "Nuestra historia",
  /** «Hecho en Guatemala» de docs/06 §3.13. */
  madeTitle: "Hecho en Guatemala",
  stepsLabel: "Cómo se fabrica un Bolik",
  /** CTA final (decisión del usuario, 28 nov 2026): el principal del hero y del capítulo Planta. */
  cta: { label: "Ver productos", href: "/productos" },
} as const;
