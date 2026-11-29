import { formatNumber } from "@/lib/format";
import { wholesale as homeWholesale } from "./home";
import { wholesalePage } from "./wholesale";

/** «Cotizar personalizados»: el botón de la tarjeta de empresas de la home (una sola fuente). */
const HOME_COMPANIES_CTA = homeWholesale.cards[1].cta;

/**
 * Página /empresas, «Empresas y universidades» (docs/17 §4 y §6, docs/10 §1, docs/06 §3.11,
 * BD-107). La pregunta «¿Tienes tu logo listo?» está en content/quote.ts (formulario de
 * /cotizacion, con «Empresa» o «Colegio o universidad»).
 */
export const companiesPage = {
  title: "Bolígrafos personalizados con el logo de tu empresa",
  /** docs/10 §1. */
  metaTitle: "Lapiceros personalizados con tu logo",
  /** docs/17 §6. */
  metaDescription:
    "Lapiceros personalizados con el logo de tu empresa o universidad, fabricados en Guatemala por Bolik. Cotiza tu pedido para eventos y ferias.",
  intro:
    "Para eventos, ferias, kits de bienvenida, universidades y campañas. Fabricados en Guatemala.",
  /** Botón de la tarjeta de empresas de la home (docs/17 §2). */
  quoteCta: HOME_COMPANIES_CTA,
  /**
   * Títulos de sección (BD-107, anotados en doc 17): «Usos» y «Productos personalizables» de
   * docs/06 §3.11; «Cómo funciona» por su «Proceso en 4 pasos».
   */
  usesTitle: "Usos",
  /** Solo los títulos, sin descripciones inventadas (decisión del usuario, 28 nov 2026). */
  uses: ["Eventos", "Ferias", "Kits de bienvenida", "Universidades"],
  productsTitle: "Productos personalizables",
  /** Botón de cada tarjeta: agrega el pedido mínimo en unidades. */
  addToQuote: wholesalePage.addToQuote,
  stepsTitle: "Cómo funciona",
  steps: [
    "Cotizas",
    "Nos envías tu logo",
    "Apruebas la muestra digital",
    "Producimos y entregamos",
  ],
  /** Desde el ajuste min_custom_order (docs/17 §4). */
  minOrder: (units: number) => `Pedido mínimo: ${formatNumber(units)} unidades`,
  faqTitle: "Preguntas frecuentes",
} as const;
