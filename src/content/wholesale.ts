/**
 * Página /mayoreo, «Librerías y distribuidores» (docs/17 §4 y §6, docs/10 §1, docs/06 §3.10,
 * BD-106). Los textos del formulario están en content/forms.ts (distributorForm); los de sus
 * avisos, en content/feedback.ts.
 */
export const wholesalePage = {
  title: "Compra Bolik por mayor, directo de fábrica",
  /** docs/10 §1. */
  metaTitle: "Lapiceros y útiles escolares por mayor",
  /** docs/17 §6. */
  metaDescription:
    "Compra lapiceros y útiles escolares Bolik por mayor, directo de fábrica: precio por cajilla y fardo. Cotiza en minutos o hazte distribuidor.",
  /** El texto de librerías y distribuidores de la home (docs/17 §2). */
  intro: "Precio por cajilla y fardo, ejecutivo por zona y preventa escolar.",
  /** Botones del hero (docs/17 §2, tarjeta «Librería»). */
  quoteCta: "Cotizar por mayor",
  distributorCta: "Ser distribuidor",
  /** Solo para el lector de pantalla: las tarjetas ya dicen cada beneficio. */
  benefitsTitle: "Beneficios de comprar por mayor",
  /** «Un ejecutivo para tu zona» publicado por decisión del usuario (28 nov 2026). */
  benefits: [
    { key: "precio", title: "Precio por cajilla y por fardo" },
    { key: "ejecutivo", title: "Un ejecutivo para tu zona" },
    { key: "preventa", title: "Preventa para la temporada escolar" },
    { key: "whatsapp", title: "Cotización por WhatsApp" },
  ],
  stepsTitle: "Cómo cotizar",
  steps: ["Agrega productos", "Envía tus datos", "Recibe tu precio en un día hábil"],
  packagingsTitle: "Presentaciones",
  packagings: [
    { key: "blister", name: "Blíster", text: "1, 3 o 5 unidades, listo para colgar" },
    { key: "cajilla", name: "Cajilla", text: "12 unidades" },
    { key: "fardo", name: "Fardo", text: "100 cajillas" },
  ],
  productsTitle: "Los más pedidos por librerías",
  /** Botón de cada tarjeta (docs/06 §3.10): agrega el color por defecto en cajilla de 12. */
  addToQuote: "Agregar a mi cotización",
  executivesTitle: "Un ejecutivo para tu zona",
  faqTitle: "Preguntas frecuentes",
} as const;
