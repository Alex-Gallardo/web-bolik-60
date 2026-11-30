import { FAQ_TOPICS } from "@/lib/constants";
import type { FaqGroupView, PublishedFaqView } from "@/server/data/types";

/**
 * Agrupa las FAQs publicadas por tema para /preguntas-frecuentes (BD-110): los grupos en el orden
 * de FAQ_TOPICS (Productos … General) y, dentro de cada uno, en el orden en que llegan (el de
 * listPublishedFaqs). Un tema sin preguntas no forma grupo: nunca un h2 vacío.
 */
export function groupFaqsByTopic(faqs: PublishedFaqView[]): FaqGroupView[] {
  return FAQ_TOPICS.flatMap((topic) => {
    const inTopic = faqs
      .filter((faq) => faq.topic === topic)
      .map(({ key, question, answer }) => ({ key, question, answer }));
    return inTopic.length > 0 ? [{ topic, faqs: inTopic }] : [];
  });
}
