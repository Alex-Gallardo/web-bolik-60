import { kits as homeKits } from "./home";

/**
 * Página /kits-escolares (docs/17 §4 y §6, docs/10 §1, docs/06 §3.12, BD-108). Los niveles y el
 * contenido de cada kit usan los mismos textos que la sección de la home (content/home.ts).
 */
export const kitsPage = {
  title: "Kits escolares 2027",
  /** docs/10 §1. */
  metaTitle: "Kits escolares 2027 por grado",
  /** docs/17 §6. */
  metaDescription:
    "Kits escolares Bolik 2027 por grado: la lista completa en un solo paquete. Cotiza para tu colegio o encuentra dónde comprar.",
  intro: "La lista completa del grado en un solo paquete.",
  /** Botón de cada kit (doc 17 §4): lo agrega a la cotización y la abre con «Colegio». */
  quoteCta: "Cotizar para mi colegio",
  /** Sin kits publicados (doc 17 §4): la página queda noindex. */
  comingSoon: {
    title: "Próximamente.",
    text: "Estamos preparando los kits del ciclo 2027.",
  },
  levels: homeKits.levels,
  itemsLabel: homeKits.itemsLabel,
  item: homeKits.item,
  /** «Precio sugerido» de docs/06 §3.12, solo si Mercadeo lo aprobó (priceVisible). */
  price: (value: number) =>
    `Precio sugerido: ${value.toLocaleString("es-GT", { style: "currency", currency: "GTQ" })}`,
  /** Librerías donde está disponible (docs/06 §3.12; texto de BD-108, anotado en doc 17). */
  storesLabel: "Disponible en:",
  /** Unidad de la línea de la cotización (el toast: «1 kit de Kit Primaria Completa»). */
  unit: (n: number) => (n === 1 ? "kit" : "kits"),
} as const;
