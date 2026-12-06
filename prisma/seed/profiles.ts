import type { SeedData } from "./schema";

/**
 * Perfiles de `pnpm db:seed` (BD-031, docs/05 §6):
 * - dev: base local, con los datos de ejemplo (`sample`), igual que DATA_SOURCE=fixtures.
 * - e2e: lo mismo que dev; las pruebas E2E ven los mismos datos con fixtures y con la base.
 * - prod: staging con base y producción; sin datos de ejemplo ni nada que apunte a ellos.
 */
export const SEED_PROFILES = ["dev", "e2e", "prod"] as const;
export type SeedProfile = (typeof SEED_PROFILES)[number];

/**
 * sync: el JSON manda (actualiza lo que existe y quita las partes que ya no están en el JSON).
 * create-only: solo crea lo que falta y nunca sobrescribe, para no pisar lo editado en el admin.
 */
export type SeedMode = "sync" | "create-only";

export function seedMode(profile: SeedProfile): SeedMode {
  return profile === "prod" ? "create-only" : "sync";
}

export function isSeedProfile(value: string): value is SeedProfile {
  return (SEED_PROFILES as readonly string[]).includes(value);
}

/**
 * Por qué no se debe sembrar con este perfil en esta base, o null si se puede. dev y e2e cargan
 * ejemplos y sincronizan (pisan lo editado): solo van a una base de desarrollo o de pruebas
 * (BolikDigital_Dev, BolikDigital_Test) y nunca con APP_ENV production. La única excepción es
 * staging mientras no llega el catálogo real (BD-016, BD-038): `allowSampleData`
 * (`--allow-sample-data`) permite el perfil dev con APP_ENV=staging en la base BolikDigital_Stg,
 * y solo en ella: el servidor de staging comparte SQL Server con las bases de SMART-K66.
 */
export function seedTargetProblem(
  profile: SeedProfile,
  {
    appEnv,
    databaseName,
    allowSampleData = false,
  }: { appEnv: string; databaseName: string; allowSampleData?: boolean },
): string | null {
  const isStgDatabase = /^BolikDigital_Stg$/i.test(databaseName);
  if (allowSampleData) {
    if (profile === "dev" && appEnv === "staging" && isStgDatabase) return null;
    return `--allow-sample-data solo sirve con --profile dev, APP_ENV=staging y la base BolikDigital_Stg (no ${profile}, ${appEnv} y "${databaseName}").`;
  }
  if (profile === "prod") return null;
  if (appEnv === "staging" || appEnv === "production") {
    const hint =
      appEnv === "staging" && profile === "dev" && isStgDatabase
        ? " (o --profile dev --allow-sample-data para tener ejemplos en staging)"
        : "";
    return `El perfil ${profile} carga datos de ejemplo: en ${appEnv} usa --profile prod${hint}.`;
  }
  if (!/_(dev|test)$/i.test(databaseName)) {
    return `El perfil ${profile} solo siembra bases de desarrollo o de pruebas (…_Dev, …_Test), no "${databaseName}". Para staging o producción usa --profile prod.`;
  }
  return null;
}

/**
 * Los datos que carga un perfil: en prod, sin ejemplos ni relaciones, FAQs o líneas de kit hacia
 * ellos, y sin los pósters y videos de la demo en el hero (BD-050). Una categoría sin productos
 * reales publicados se crea sin publicar (BD-038): no queda una página vacía en el sitemap.
 */
export function dataForProfile(data: SeedData, profile: SeedProfile): SeedData {
  if (profile !== "prod") return { ...data, settings: settingsForProfile(data.settings, profile) };

  const products = data.products.filter((p) => !p.sample);
  const realStores = new Set(data.stores.filter((store) => !store.sample).map((st) => st.slug));
  const productSlugs = new Set(products.map((p) => p.slug));
  const skus = new Set(products.flatMap((p) => p.variants.map((v) => v.sku)));

  const withProducts = new Set(products.filter((p) => p.published).map((p) => p.categorySlug));
  // Las imágenes de ejemplo no van; las fotos reales (BD-068), solo las de productos reales: las de
  // los productos de ejemplo quedarían en MediaAsset sin uso (y sin archivo en ese servidor).
  const sampleMedia = new Set(data.media.filter((m) => m.sample).map((m) => m.key));
  const productPhotos = new Set(products.flatMap((p) => p.images.map((image) => image.mediaKey)));

  return {
    ...data,
    categories: data.categories.map((c) =>
      c.published && !withProducts.has(c.slug) ? { ...c, published: false } : c,
    ),
    products: products.map((p) => ({
      ...p,
      related: p.related.filter((slug) => productSlugs.has(slug)),
      images: p.images.filter((image) => !sampleMedia.has(image.mediaKey)),
    })),
    settings: settingsForProfile(data.settings, profile),
    stores: data.stores.filter((store) => !store.sample),
    faqs: data.faqs.filter((f) => !f.sample && (!f.productSlug || productSlugs.has(f.productSlug))),
    content: {
      ...data.content,
      stats: data.content.stats.filter((stat) => !stat.sample),
      activities: data.content.activities.filter((a) => !a.sample),
      heroChapters: data.content.heroChapters.map((h) =>
        h.sampleMedia
          ? {
              ...h,
              posterKey: undefined,
              videoDesktop: undefined,
              videoMobile: undefined,
              sampleMedia: false,
            }
          : h,
      ),
    },
    media: data.media.filter(
      (m) => !m.sample && (!m.key.startsWith("products/") || productPhotos.has(m.key)),
    ),
    kits: data.kits
      .filter((k) => !k.sample)
      .map((k) => ({
        ...k,
        items: k.items.filter((i) => !i.variantSku || skus.has(i.variantSku)),
        stores: k.stores.filter((ref) => realStores.has(ref)),
      }))
      .filter((k) => k.items.length > 0),
  };
}

/**
 * Los ajustes que van a SiteSetting. `sample_whatsapp_number` es el número de prueba de WhatsApp
 * (BD-062, el ejemplo de docs/17 §5): en dev, e2e y la fuente fixtures hace de `whatsapp_number`
 * mientras no haya uno real, para ver y probar los botones. `sample_kits_enabled` (BD-105) activa
 * ahí los kits de ejemplo. prod nunca lleva ninguno de los dos.
 */
export function settingsForProfile(
  settings: SeedData["settings"],
  profile: SeedProfile,
): SeedData["settings"] {
  const {
    sample_whatsapp_number: sampleNumber,
    sample_kits_enabled: sampleKits,
    sample_wholesale_products: sampleWholesale,
    sample_sales_executives: sampleExecutives,
    sample_min_custom_order: sampleMinOrder,
    sample_process_steps: sampleSteps,
  } = settings;
  // Ninguna clave sample_ sigue adelante, aunque se agregue una y no se nombre arriba.
  const real = Object.fromEntries(
    Object.entries(settings).filter(([key]) => !key.startsWith("sample_")),
  ) as SeedData["settings"];
  if (profile === "prod") return real;
  // Los de ejemplo nunca pisan un valor real.
  return {
    ...real,
    ...(sampleNumber && !real.whatsapp_number ? { whatsapp_number: sampleNumber } : {}),
    // Kits de ejemplo activos (BD-105) mientras Mercadeo arma los reales.
    ...(sampleKits === "true" ? { kits_enabled: "true" as const } : {}),
    // /mayoreo (BD-106): productos y ejecutivos de ejemplo mientras Ventas define los reales.
    ...(sampleWholesale && !real.wholesale_products ? { wholesale_products: sampleWholesale } : {}),
    ...(sampleExecutives && !real.sales_executives ? { sales_executives: sampleExecutives } : {}),
    // /empresas (BD-107): pedido mínimo de ejemplo mientras Ventas define el real.
    ...(sampleMinOrder && !real.min_custom_order ? { min_custom_order: sampleMinOrder } : {}),
    // /nuestra-historia (BD-109): pasos de fabricación de ejemplo mientras Mercadeo escribe los reales.
    ...(sampleSteps && !real.process_steps ? { process_steps: sampleSteps } : {}),
  };
}
