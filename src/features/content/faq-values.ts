import { formatNumber } from "@/lib/format";
import type { SiteSettings } from "@/server/data/types";
import type { FaqPlaceholderValues } from "./faq-placeholders";

/** Valores de los marcadores de las FAQs desde los ajustes del sitio (BD-107). */
export function faqValues(settings: Pick<SiteSettings, "minCustomOrder">): FaqPlaceholderValues {
  return {
    pedidoMinimo: settings.minCustomOrder ? formatNumber(settings.minCustomOrder) : null,
  };
}
