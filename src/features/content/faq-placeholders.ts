import type { FaqView } from "@/server/data/types";

/** Marcadores que admiten las FAQs (doc 17 §7): `{pedidoMinimo}`, ya con formato es-GT. */
export type FaqPlaceholderValues = Partial<Record<"pedidoMinimo", string | null>>;

const PLACEHOLDER = /\{(\w+)\}/g;

/**
 * Llena los marcadores de las FAQs con los ajustes del sitio (BD-107). Una pregunta con un
 * marcador sin valor (en producción, sin pedido mínimo definido) o desconocido se quita entera:
 * nunca se publica «{pedidoMinimo}», ni en la página ni en su FAQPage. listFaqs
 * (server/data/content.ts) lo aplica a toda página, y /llms.txt (server/data/llms.ts) a las que
 * publica.
 */
export function fillFaqPlaceholders<T extends FaqView>(
  faqs: T[],
  values: FaqPlaceholderValues,
): T[] {
  return faqs.flatMap((faq) => {
    let missing = false;
    const fill = (text: string) =>
      text.replace(PLACEHOLDER, (match, name: string) => {
        const value = Object.hasOwn(values, name)
          ? values[name as keyof FaqPlaceholderValues]
          : null;
        if (!value) missing = true;
        return value ?? match;
      });
    const filled = { ...faq, question: fill(faq.question), answer: fill(faq.answer) };
    return missing ? [] : [filled];
  });
}
