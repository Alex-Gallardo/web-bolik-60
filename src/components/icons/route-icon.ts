import type { IconNode } from "lucide";
import {
  catalogIcon,
  companyIcon,
  directionsIcon,
  faqIcon,
  historyIcon,
  homeIcon,
  kitsIcon,
  mailIcon,
  moreIcon,
  phoneIcon,
  quoteIcon,
  schoolIcon,
  searchIcon,
  whatsappIcon,
  whereToBuyIcon,
} from "./action-icons";

/** Secciones del sitio y su ícono, de la más específica a la más general. */
const SECTIONS: [prefix: string, icon: IconNode][] = [
  ["/productos", catalogIcon],
  ["/donde-comprar", whereToBuyIcon],
  ["/cotizacion", quoteIcon],
  ["/mayoreo", quoteIcon],
  ["/kits-escolares", kitsIcon],
  ["/escuelas", schoolIcon],
  ["/empresas", companyIcon],
  ["/nuestra-historia", historyIcon],
  ["/preguntas-frecuentes", faqIcon],
  ["/contacto", mailIcon],
  ["/buscar", searchIcon],
];

/**
 * Ícono de un botón según su destino (BD-029), para los que vienen de datos (CTAs del hero en
 * content.json) o de `content/*.ts`: así el JSON no guarda íconos. Lo que no es una sección del
 * sitio (un ancla, una ruta desconocida) lleva la flecha de «ver más».
 */
export function iconForHref(href: string): IconNode {
  if (href.startsWith("tel:")) return phoneIcon;
  if (href.startsWith("mailto:")) return mailIcon;
  if (/^https:\/\/(?:wa\.me|api\.whatsapp\.com)\//.test(href)) return whatsappIcon;
  if (/^https:\/\/(?:www\.)?google\.[a-z.]+\/maps|^https:\/\/maps\.app\.goo\.gl\//.test(href))
    return directionsIcon;
  const path = href.split(/[?#]/)[0]!;
  if (path === "/") return homeIcon;
  const section = SECTIONS.find(([prefix]) => path === prefix || path.startsWith(`${prefix}/`));
  return section ? section[1] : moreIcon;
}
