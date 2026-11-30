/**
 * Página /contacto (docs/06 §3.15, docs/17 §4 y §6, BD-111). Los datos (razón social, dirección,
 * teléfono, horario, WhatsApp) salen de los ajustes, los mismos del pie (NAP idéntico, docs/10
 * §11); el formulario y sus textos, de content/forms.ts (contactForm, BD-076). «Cómo llegar» es el
 * de las tarjetas de tienda (ui.cards.directions) y el botón de WhatsApp, el del CTA final de la
 * home (finalCta.whatsapp).
 */
export const contactPage = {
  title: "Hablemos",
  /** docs/17 §6; también es la entrada de la página. */
  metaDescription:
    "Contacta a Bolik: teléfono, WhatsApp y dirección de la planta en Villa Nueva, Guatemala. Escríbenos para cotizaciones e información.",
  /** Título del documento: «Contacto | Bolik» (el h1 «Hablemos» no dice qué página es). */
  metaTitle: "Contacto",
  /** Accesos rápidos de docs/17 §4. */
  shortcuts: [
    { question: "¿Quieres cotizar?", label: "Armar cotización", href: "/cotizacion" },
    { question: "¿Eres un colegio?", label: "Bolik en tu escuela", href: "/escuelas" },
  ],
  /** Títulos de sección (decisión del usuario, 30 nov 2026). */
  formTitle: "Escríbenos",
  visitTitle: "Visítanos",
  /** «Cómo llegar» de las tarjetas de tienda (ui.cards.directions). */
  directions: "Cómo llegar",
  whatsapp: "Escribir por WhatsApp",
} as const;
