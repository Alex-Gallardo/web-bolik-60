import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { fillFaqPlaceholders } from "@/features/content/faq-placeholders";
import { faqValues } from "@/features/content/faq-values";
import { TAGS } from "@/lib/cache-tags";
import { dataSource } from "./source";
import type { LlmsDataView } from "./types";

/**
 * Lo que resume /llms.txt y /llms-full.txt (BD-100): categorías con sus productos, departamentos
 * con puntos de venta y las FAQs publicadas (en el orden de FAQ_SCOPES, sin las de un producto o
 * categoría oculta). Con los mismos tags que el sitio: cambiar un producto, una tienda o una FAQ
 * actualiza el archivo. Los marcadores de las FAQs ({pedidoMinimo}) salen de los ajustes, y una
 * pregunta sin su valor se omite (BD-107).
 */
export async function getLlmsData(): Promise<LlmsDataView> {
  "use cache";
  cacheLife("max");
  cacheTag(TAGS.llms, TAGS.products, TAGS.categories, TAGS.stores, TAGS.faqs, TAGS.settings);
  const source = await dataSource();
  const [categories, products, departments, faqs, settings] = await Promise.all([
    source.listCategories(),
    source.listProducts(),
    source.listDepartments(),
    source.listPublishedFaqs(),
    source.getSiteSettings(),
  ]);
  return {
    categories,
    products,
    faqs: fillFaqPlaceholders(faqs, faqValues(settings)),
    departmentsWithStores: departments.filter((d) => d.storeCount > 0),
  };
}
