/**
 * Búsqueda de /preguntas-frecuentes (BD-110): sin tildes, mayúsculas ni espacios de más, en la
 * pregunta y la respuesta. Puro y pequeño: va al navegador (no usa el motor de /buscar, que trae
 * Fuse.js).
 */

/** «¿Dónde  COMPRO?» → «¿donde compro?». */
export function normalizeFaqText(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/\s+/g, " ").trim();
}

/** El texto en que se busca una pregunta: la pregunta y su respuesta, ya normalizadas. */
export const faqSearchText = (faq: { question: string; answer: string }) =>
  normalizeFaqText(`${faq.question} ${faq.answer}`);

/** ¿El texto (ya normalizado) contiene la búsqueda (ya normalizada)? Búsqueda vacía: sí. */
export const matchesFaq = (normalizedText: string, normalizedQuery: string) =>
  normalizedText.includes(normalizedQuery);

/** La pregunta a la que apunta el hash («#faq-donde-compro»), o null si no es de una pregunta. */
export function faqIdFromHash(hash: string): string | null {
  let id: string;
  try {
    id = decodeURIComponent(hash.replace(/^#/, ""));
  } catch {
    return null;
  }
  // Las claves del seed admiten guion bajo (envio_gratis): el ancla también.
  return /^faq-[a-z0-9_-]+$/.test(id) ? id : null;
}
