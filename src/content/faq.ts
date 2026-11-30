import type { FaqTopic } from "@/lib/constants";

/**
 * Página /preguntas-frecuentes (docs/06 §3.14, docs/17 §2, §6 y §7, docs/10 §1, BD-110). Las
 * preguntas salen de Faq, agrupadas por su tema; el aviso sin resultados del buscador está en
 * content/feedback.ts (feedback.faq).
 */
export const faqPage = {
  title: "Preguntas frecuentes",
  /** docs/10 §1: «Preguntas frecuentes | Bolik». */
  metaTitle: "Preguntas frecuentes",
  /** docs/17 §6; también es la entrada de la página. */
  metaDescription:
    "Respuestas sobre productos Bolik, dónde comprar, compras por mayor, personalizados y visitas a escuelas.",
  /** Nombre del índice de grupos (nav) para el lector de pantalla. */
  topicsLabel: "Temas",
  /** Los grupos de docs/17 §7, en el orden de FAQ_TOPICS. */
  topics: {
    productos: "Productos",
    "donde-comprar": "Dónde comprar",
    mayoreo: "Mayoreo",
    empresas: "Empresas",
    escuelas: "Escuelas",
    general: "General",
  } satisfies Record<FaqTopic, string>,
  /** Buscador (decisión del usuario, 30 nov 2026): solo con JavaScript. */
  searchLabel: "Busca en las preguntas",
  /** Cierre (decisión del usuario): los botones del CTA final de la home (docs/17 §2). */
  closing: {
    title: "¿No encontraste tu respuesta?",
    quote: { label: "Armar mi cotización", href: "/cotizacion" },
    whatsapp: "Escribir por WhatsApp",
    /** BD-111 (decisión del usuario): el formulario de /contacto. */
    contact: { label: "Escríbenos un mensaje", href: "/contacto" },
  },
} as const;
