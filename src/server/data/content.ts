import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { fillFaqPlaceholders } from "@/features/content/faq-placeholders";
import { groupFaqsByTopic } from "@/features/content/faq-groups";
import { faqValues } from "@/features/content/faq-values";
import { TAGS } from "@/lib/cache-tags";
import { dataSource } from "./source";
import type { FaqFilter } from "./types";

/** Contenido editable: hero, cifras, historia, actividades, FAQs, kits, apariencia y ajustes (BD-037). */

export async function listHeroChapters() {
  "use cache";
  cacheLife("max");
  cacheTag(TAGS.content);
  return (await dataSource()).listHeroChapters();
}

export async function listSiteStats() {
  "use cache";
  cacheLife("max");
  cacheTag(TAGS.content);
  return (await dataSource()).listSiteStats();
}

/** Solo los hitos verificados. */
export async function listMilestones() {
  "use cache";
  cacheLife("max");
  cacheTag(TAGS.content);
  return (await dataSource()).listMilestones();
}

export async function listSchoolActivities() {
  "use cache";
  cacheLife("max");
  cacheTag(TAGS.content);
  return (await dataSource()).listSchoolActivities();
}

/**
 * FAQs de una página, con sus marcadores ({pedidoMinimo}) ya llenos con los ajustes: una pregunta
 * sin su valor no sale (BD-107). Ninguna página publica el marcador tal cual.
 */
export async function listFaqs(filter: FaqFilter) {
  "use cache";
  cacheLife("max");
  cacheTag(TAGS.faqs, TAGS.settings);
  const source = await dataSource();
  const [faqs, settings] = await Promise.all([source.listFaqs(filter), source.getSiteSettings()]);
  return fillFaqPlaceholders(faqs, faqValues(settings));
}

/**
 * Todas las FAQs publicadas, agrupadas por tema, para /preguntas-frecuentes (BD-110). Sin las de un
 * producto o categoría que no se ve (por eso cambian con el catálogo) y con los marcadores llenos:
 * una pregunta sin su valor no sale y un tema vacío no forma grupo.
 */
export async function listFaqGroups() {
  "use cache";
  cacheLife("max");
  cacheTag(TAGS.faqs, TAGS.settings, TAGS.products, TAGS.categories);
  const source = await dataSource();
  const [faqs, settings] = await Promise.all([
    source.listPublishedFaqs(),
    source.getSiteSettings(),
  ]);
  return groupFaqsByTopic(fillFaqPlaceholders(faqs, faqValues(settings)));
}

/**
 * El mapa estático de la planta en /contacto (BD-111): la imagen del ajuste contact_map_image.
 * Sin el ajuste, o si la imagen ya no está en la biblioteca, null (la página no muestra mapa).
 */
export async function getContactMapImage() {
  "use cache";
  cacheLife("max");
  cacheTag(TAGS.settings, TAGS.content);
  const source = await dataSource();
  const { contactMapImage } = await source.getSiteSettings();
  return contactMapImage ? source.getMediaImage(contactMapImage) : null;
}

/** Kits publicados, con sus librerías (BD-108): cambian también con las tiendas. */
export async function listKits() {
  "use cache";
  cacheLife("max");
  cacheTag(TAGS.kits, TAGS.stores);
  return (await dataSource()).listKits();
}

/**
 * Los kits que el sitio muestra y deja cotizar (BD-108): los publicados, solo con los kits activos
 * en los ajustes (kits_enabled). Una sola regla para /kits-escolares, el pie y la cotización.
 */
export async function listVisibleKits() {
  "use cache";
  cacheLife("max");
  cacheTag(TAGS.kits, TAGS.stores, TAGS.settings);
  const source = await dataSource();
  const [settings, kits] = await Promise.all([source.getSiteSettings(), source.listKits()]);
  return settings.kitsEnabled ? kits : [];
}

/** null = sin registro: la sección usa su fondo por defecto (docs/08 §3). */
export async function getSectionAppearance(sectionKey: string) {
  "use cache";
  cacheLife("max");
  cacheTag(TAGS.appearance);
  return (await dataSource()).getSectionAppearance(sectionKey);
}

export async function getSiteSettings() {
  "use cache";
  cacheLife("max");
  cacheTag(TAGS.settings);
  return (await dataSource()).getSiteSettings();
}
