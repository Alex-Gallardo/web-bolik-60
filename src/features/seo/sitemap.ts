import type { MetadataRoute } from "next";
import bolikImageLoader, { MEDIA_WIDTHS } from "@/lib/image-loader";
import type { SitemapEntriesView, UpdatedAt } from "@/server/data/types";

const LARGEST_WIDTH = MEDIA_WIDTHS[MEDIA_WIDTHS.length - 1]!;

/** De qué datos sale la fecha de una página fija: su contenido, el catálogo o las tiendas. */
type PageSource = "content" | "catalog" | "stores";

type StaticPage = { path: string; changesWith: readonly PageSource[] };

/**
 * Páginas fijas e indexables del sitemap (BD-092, docs/10 §5). Solo las que ya existen: una ruta
 * que todavía responde 404 (las del footer que llegan en S3) no entra, porque Google la reportaría
 * como error. Cada ticket que crea una página pública la agrega aquí (nota en doc 14). Las
 * utilidades con noindex (/buscar, /cotizacion, /styleguide) y /admin nunca van.
 */
export const STATIC_PAGES: readonly StaticPage[] = [
  // La home muestra categorías y el producto estrella: cambia con el contenido y con el catálogo.
  { path: "/", changesWith: ["content", "catalog"] },
  { path: "/productos", changesWith: ["catalog"] },
  // La lista de tiendas (BD-080): su fecha es la del departamento con la tienda más reciente.
  { path: "/donde-comprar", changesWith: ["stores"] },
  // Bolik en tu escuela (BD-105): su fecha es la del contenido (ajustes, apariencia y FAQs; las
  // actividades y las cifras no tienen fecha propia).
  { path: "/escuelas", changesWith: ["content"] },
  // Mayoreo (BD-106): sus productos, ejecutivos y FAQs salen del contenido y del catálogo.
  { path: "/mayoreo", changesWith: ["content", "catalog"] },
  // Empresas (BD-107): pedido mínimo y FAQs (contenido) y los productos personalizables.
  { path: "/empresas", changesWith: ["content", "catalog"] },
  // Nuestra historia (BD-109): su fecha es la de los ajustes (pasos) y la apariencia; los hitos, el
  // capítulo Planta y las cifras no tienen fecha propia.
  { path: "/nuestra-historia", changesWith: ["content"] },
  // Preguntas frecuentes (BD-110): todas las FAQs publicadas (contenido), incluidas las de las
  // fichas, que salen o entran con su producto (catálogo).
  { path: "/preguntas-frecuentes", changesWith: ["content", "catalog"] },
  // Contacto (BD-111): sus datos y el mapa salen de los ajustes (contenido).
  { path: "/contacto", changesWith: ["content"] },
];

/** /kits-escolares: va al sitemap solo con kits (kitsIndexable). */
export const KITS_PATH = "/kits-escolares";

/** La fecha más reciente; null si ninguna tiene fecha (la fuente de ejemplo no las tiene). */
function latest(dates: UpdatedAt[]): UpdatedAt {
  let max: number | null = null;
  for (const date of dates) {
    if (!date) continue;
    const time = Date.parse(date);
    if (!Number.isNaN(time) && (max === null || time > max)) max = time;
  }
  return max === null ? null : new Date(max).toISOString();
}

/**
 * Arma /sitemap.xml: URLs absolutas sin barra final y `lastModified` solo con fecha real (sin
 * fecha se omite: el sitemap no inventa «ahora»). Cada ficha lleva sus fotos visibles (BD-097,
 * sitemap de imágenes): el WebP más grande, que process-image siempre genera.
 */
export function buildSitemap(
  entries: SitemapEntriesView,
  siteUrl: string,
  /** Las páginas legales publicadas (BD-112): en producción, solo las aprobadas por Legal. */
  legalPages: readonly { path: string; updatedAt: UpdatedAt }[] = [],
): MetadataRoute.Sitemap {
  const absolute = (path: string) => new URL(path, siteUrl).toString();
  const imageUrl = (src: string) => absolute(bolikImageLoader({ src, width: LARGEST_WIDTH }));
  const catalogUpdatedAt = latest([
    ...entries.categories.map((c) => c.updatedAt),
    ...entries.products.map((p) => p.updatedAt),
  ]);
  const sourceDate: Record<PageSource, UpdatedAt> = {
    content: entries.contentUpdatedAt,
    catalog: catalogUpdatedAt,
    stores: latest(entries.departments.map((d) => d.updatedAt)),
  };
  const entry = (path: string, updatedAt: UpdatedAt): MetadataRoute.Sitemap[number] =>
    updatedAt ? { url: absolute(path), lastModified: updatedAt } : { url: absolute(path) };

  return [
    ...STATIC_PAGES.map((page) =>
      entry(page.path, latest(page.changesWith.map((source) => sourceDate[source]))),
    ),
    // Kits escolares (BD-108): solo con kits activos y publicados; si no, «Próximamente» y noindex.
    // Los kits no tienen fecha propia: la del contenido.
    ...(entries.kitsIndexable ? [entry(KITS_PATH, sourceDate.content)] : []),
    // Privacidad, términos y cookies (BD-112): su fecha, la de su cabecera.
    ...legalPages.map((page) => entry(page.path, page.updatedAt)),
    // Los departamentos con tiendas publicadas y su texto local (BD-082, docs/10 §9): su fecha, la
    // de su tienda más reciente. Sin texto, su página lleva noindex.
    ...entries.departments
      .filter((d) => d.indexable)
      .map((d) => entry(`/donde-comprar/${d.slug}`, d.updatedAt)),
    ...entries.categories.map((c) => entry(`/productos/${c.slug}`, c.updatedAt)),
    ...entries.products.map((p) => {
      const page = entry(`/productos/${p.categorySlug}/${p.slug}`, p.updatedAt);
      const images = [...new Set(p.images.map(imageUrl))];
      return images.length > 0 ? { ...page, images } : page;
    }),
  ];
}
