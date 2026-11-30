import { z } from "zod";
import {
  BACKGROUND_PRESETS,
  BRANDS,
  FAQ_SCOPES,
  FAQ_TOPICS,
  LINE_GROUPS,
  PACKAGING_CODES,
  PRODUCT_IMAGE_KINDS,
  STORE_TYPES,
} from "../../src/lib/constants";
import { isValidGtin } from "../../src/lib/gtin";
import { imageAltSchema } from "../../src/lib/image-names";

/**
 * Formato de los datos de prisma/seed/*.json (BD-037). Los lee la fuente de ejemplo de la web
 * (src/server/data/fixtures) y los carga en SQL Server el seed (BD-031). Las claves naturales
 * (slug, sku, key) son las que usa el seed para no duplicar; el orden del arreglo es el sortOrder.
 * `sample: true` marca datos de ejemplo que no existen en el catálogo real: nunca van a producción.
 * Sin "server-only": también lo importa el seed, que corre fuera de Next.
 */

const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "slug en minúsculas con guiones");
const key = z.string().regex(/^[a-z0-9]+(?:[-_][a-z0-9]+)*$/);
const hex = z.string().regex(/^#[0-9A-F]{6}$/, "color #RRGGBB en mayúsculas");
const mm = z.number().positive();
const text = (max: number) => z.string().trim().min(1).max(max);
// Terminan como href públicos: solo https.
const httpsUrl = z.url({ protocol: /^https$/ });
// Ruta del propio sitio: "/productos", nunca "//otro-dominio.com".
const internalPath = z.string().regex(/^\/(?!\/)/, "ruta interna que empieza con una sola /");
const lat = z.number().min(-90).max(90);
const lng = z.number().min(-180).max(180);
/** Dato de ejemplo (de la demo, sin validar): se ve con DATA_SOURCE=fixtures, nunca va a producción. */
const sample = z.boolean().default(false);
/** Clave de MediaAsset (BD-034): carpeta/nombre-hash8, la misma que genera process-image.ts. */
const mediaKey = z
  .string()
  .max(200)
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*\/[a-z0-9]+(?:-[a-z0-9]+)*-[0-9a-f]{8}$/,
    "clave carpeta/nombre-hash8 de process-image.ts",
  );

/**
 * Imágenes de ejemplo ya procesadas (media.json, BD-050): sus medidas, para que la fuente
 * `fixtures` arme la vista sin base y el seed registre la fila de MediaAsset. Los archivos no van
 * al repo: los genera `pnpm media:samples` en MEDIA_DIR, y en la CI se usan reemplazos con la
 * misma clave (scripts/ci/sample-media.mjs). `originalName` es la ruta del archivo dentro de la
 * carpeta de origen (la de la demo o la de fotos de Mercadeo). Las fotos de producto provisionales
 * (BD-062: 750 px y en CMYK) también van como `sample`: no llegan a producción hasta tener los
 * originales que pide «Fotos de producto para bolik66.com».
 */
export const mediaSchema = z.object({
  key: mediaKey,
  originalName: text(200),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  bytes: z.number().int().positive(),
  /** Describe lo que se ve: no un nombre de archivo ni «foto 1» (BD-097, docs/10 §8). */
  alt: imageAltSchema(),
  sample,
});

export const categorySchema = z.object({
  slug,
  name: text(120),
  lineGroup: z.enum(LINE_GROUPS),
  shortText: text(200),
  intro: z.string().trim().min(1).optional(),
  /**
   * Title y description de su página (docs/10 §1, docs/17 §6); sin ellos, los arma la página.
   * Title ≤ 52: con « | Bolik» queda en 60. Descripción de 140–160 caracteres.
   */
  seoTitle: text(52).optional(),
  seoDescription: z.string().trim().min(140).max(160).optional(),
  published: z.boolean().default(true),
});

export const useTagSchema = z.object({ slug, name: text(60) });

export const variantSchema = z.object({
  sku: z.string().regex(/^[A-Z0-9-]{3,30}$/),
  barcode: z
    .string()
    .refine(isValidGtin, "código de barras con dígito verificador inválido")
    .nullable(), // null = por confirmar (no se inventa)
  colorKey: key,
  colorName: text(40),
  colorHex: hex,
  isDefault: z.boolean().default(false),
  published: z.boolean().default(true),
});

export const productSchema = z.object({
  slug,
  name: text(120),
  /** Marca del grupo (BD-038); los productos sin marca son Bolik. */
  brand: z.enum(BRANDS).default("bolik"),
  categorySlug: slug,
  sample,
  tagline: text(160).optional(),
  shortDescription: text(300),
  description: z.string().trim().min(1).optional(),
  keyFacts: z.array(text(200)).default([]),
  safetyWarning: z.string().trim().min(1).optional(),
  featured: z.boolean().default(false),
  published: z.boolean().default(false),
  uses: z.array(slug).default([]),
  related: z.array(slug).default([]),
  variants: z.array(variantSchema).min(1),
  specs: z.array(z.object({ groupName: text(60), label: text(80), value: text(300) })).default([]),
  dimensions: z
    .array(z.object({ partKey: key, label: text(80), valueMm: mm, tolerance: text(20).optional() }))
    .default([]),
  packagings: z
    .array(
      z.object({
        code: z.enum(PACKAGING_CODES),
        name: text(80),
        unitsPerPack: z.number().int().positive(),
        innerPacks: z.number().int().positive().optional(),
        lengthMm: mm.optional(),
        widthMm: mm.optional(),
        heightMm: mm.optional(),
        weightG: mm.optional(),
        isWholesale: z.boolean().default(false),
      }),
    )
    .default([]),
  benefits: z
    .array(z.object({ iconKey: key, title: text(80), text: text(200).optional() }))
    .default([]),
  /**
   * Fotos de la galería (BD-062), en orden: imágenes de media.json con su toma y, si son de un
   * color, la clave de la variante. El texto alternativo es el del manifiesto.
   */
  images: z
    .array(
      z.object({
        mediaKey,
        kind: z.enum(PRODUCT_IMAGE_KINDS),
        colorKey: key.optional(),
      }),
    )
    .default([]),
  /**
   * Title y description de la ficha (docs/10 §1, docs/17 §6); sin ellos, los arma la página
   * (features/catalog/product-meta.ts). Title ≤ 52: con « | Bolik» queda en 60. La descripción
   * admite desde 120: la del Bolik Ultra (docs/17 §6) tiene 137.
   */
  seoTitle: text(52).optional(),
  seoDescription: z.string().trim().min(120).max(160).optional(),
});

export const departmentSchema = z.object({
  slug,
  name: text(60),
  country: z.enum(["GT", "SV"]),
  lat,
  lng,
  /** Texto local de su página (BD-082); lo escribe Mercadeo en el admin (BD-120). */
  intro: z.string().trim().min(1).optional(),
});

export const storeSchema = z
  .object({
    slug,
    name: text(120),
    type: z.enum(STORE_TYPES),
    departmentSlug: slug,
    municipality: text(80).optional(),
    address: text(250).optional(),
    phone: text(30).optional(),
    websiteUrl: httpsUrl.optional(),
    onlineShopUrl: httpsUrl.optional(),
    lat: lat.optional(),
    lng: lng.optional(),
    isVerified: z.boolean().default(false), // dirección validada por Ventas
    published: z.boolean().default(true),
    // Tienda de ejemplo para la demo (BD-082): ubicación en el parque central de su municipio.
    sample,
  })
  .refine((s) => (s.lat === undefined) === (s.lng === undefined), "lat y lng van juntas");

export const faqSchema = z
  .object({
    key,
    scope: z.enum(FAQ_SCOPES),
    // Grupo en /preguntas-frecuentes (BD-110): la columna «Grupo» de docs/17 §7.
    topic: z.enum(FAQ_TOPICS),
    categorySlug: slug.optional(),
    productSlug: slug.optional(),
    question: text(200),
    answer: z.string().trim().min(1),
    published: z.boolean().default(true),
    // Pregunta de ejemplo para la demo (BD-105) mientras llegan las propias: nunca en producción.
    sample,
  })
  .refine((f) => f.scope !== "product" || f.productSlug, "scope product requiere productSlug")
  .refine((f) => f.scope !== "category" || f.categorySlug, "scope category requiere categorySlug");

export const contentSchema = z.object({
  heroChapters: z.array(
    z
      .object({
        key,
        label: text(40),
        hint: text(60),
        eyebrow: text(80),
        line: text(220),
        ctaLabel: text(40),
        ctaKind: z.enum(["link", "quote"]),
        ctaHref: internalPath.optional(),
        ctaQuoteType: z.enum(["empresa", "libreria"]).optional(),
        // CTA secundario de doc 17 §2 (BD-050): siempre un enlace interno.
        secondaryCtaLabel: text(40).optional(),
        secondaryCtaHref: internalPath.optional(),
        videoDesktop: internalPath.optional(),
        videoMobile: internalPath.optional(),
        posterKey: mediaKey.optional(),
        // Póster y videos de la demo (media.json): el perfil prod los quita, nunca van a producción.
        sampleMedia: sample,
        published: z.boolean().default(true),
      })
      .refine((h) => h.ctaKind !== "link" || h.ctaHref, "un CTA link requiere ctaHref")
      .refine((h) => h.ctaKind !== "quote" || h.ctaQuoteType, "un CTA quote requiere ctaQuoteType")
      .refine(
        (h) => !h.secondaryCtaLabel === !h.secondaryCtaHref,
        "el CTA secundario lleva texto y enlace, o ninguno",
      ),
  ),
  stats: z.array(
    z.object({
      key,
      value: z.number().int().nonnegative(),
      prefix: z.string().max(5).optional(),
      suffix: z.string().max(5).optional(),
      label: text(80),
      sourceNote: text(200).optional(),
      published: z.boolean().default(true),
      // Cifra de ejemplo para la demo (BD-105, cifras de escuelas): nunca en producción.
      sample,
    }),
  ),
  milestones: z.array(
    z.object({
      key,
      year: z.number().int().min(1966).max(2100),
      title: text(120),
      description: text(400),
      isVerified: z.boolean().default(false),
      published: z.boolean().default(true),
    }),
  ),
  activities: z.array(
    z.object({
      key,
      title: text(120),
      description: text(400),
      colorKey: z.enum(["coral", "kblue", "kgreen", "paper"]),
      iconKey: key,
      sample,
      published: z.boolean().default(true),
    }),
  ),
  appearance: z.array(
    z.object({
      sectionKey: z.string().regex(/^[a-z]+(\.[a-z-]+)+$/),
      backgroundPreset: z.enum(BACKGROUND_PRESETS),
      tone: z.enum(["light", "dark"]),
    }),
  ),
});

export const kitSchema = z.object({
  slug,
  name: text(120),
  sample,
  level: z.enum(["preprimaria", "primaria", "basicos", "diversificado"]),
  season: z.number().int().min(2026),
  description: text(400),
  suggestedPrice: z.number().positive().optional(),
  priceVisible: z.boolean().default(false),
  published: z.boolean().default(false),
  items: z
    .array(
      z.object({
        description: text(120),
        quantity: z.number().int().positive(),
        variantSku: z.string().optional(),
      }),
    )
    .min(1),
  /** Librerías donde está disponible (BD-108, KitStore); la página las ordena por nombre. */
  stores: z.array(slug).default([]),
});

/** Slugs separados por comas, sin espacios (wholesale_products, BD-106). */
const slugList = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*(?:,[a-z0-9]+(?:-[a-z0-9]+)*)*$/, "slugs separados por comas")
  .refine((value) => new Set(value.split(",")).size === value.split(",").length, "slugs repetidos");

/** Un ejecutivo de ventas y su zona (BD-106): lo que muestra /mayoreo. */
export const salesExecutiveSchema = z
  .object({
    zone: text(60),
    name: text(80),
    /** Slugs de Department, en el orden en que se muestran. */
    departments: z.array(slug).min(1),
  })
  .strict();
/** Sin zonas repetidas y cada departamento en una sola zona. */
export const salesExecutivesSchema = z
  .array(salesExecutiveSchema)
  .min(1)
  .max(12)
  .refine((zones) => new Set(zones.map((z) => z.zone)).size === zones.length, "zonas repetidas")
  .refine((zones) => {
    const departments = zones.flatMap((z) => z.departments);
    return new Set(departments).size === departments.length;
  }, "un departamento en dos zonas");

/** SiteSetting es clave → texto: los ejecutivos van como JSON y se validan al leerlos. */
const salesExecutivesJson = z.string().refine((value) => {
  try {
    return salesExecutivesSchema.safeParse(JSON.parse(value)).success;
  } catch {
    return false;
  }
}, "JSON de ejecutivos por zona inválido");

/** Un paso de «Hecho en Guatemala» de /nuestra-historia (BD-109): cómo se fabrica un Bolik. */
export const processStepSchema = z.object({ title: text(60), text: text(200) }).strict();
/** De 2 a 6 pasos, sin títulos repetidos. */
export const processStepsSchema = z
  .array(processStepSchema)
  .min(2)
  .max(6)
  .refine((steps) => new Set(steps.map((st) => st.title)).size === steps.length, "pasos repetidos");

/** SiteSetting es clave → texto: los pasos van como JSON y se validan al leerlos. */
const processStepsJson = z.string().refine((value) => {
  try {
    return processStepsSchema.safeParse(JSON.parse(value)).success;
  } catch {
    return false;
  }
}, "JSON de pasos de fabricación inválido");

/**
 * Unidades enteras sin ceros a la izquierda (min_custom_order, BD-107), de 1 a 9999: el botón de
 * /empresas agrega el pedido mínimo como una línea, y una línea no pasa de QUOTE_LIMITS.maxQty.
 */
const customOrderUnits = z.string().regex(/^[1-9]\d{0,3}$/, "unidades de 1 a 9999");

/** Claves de SiteSetting que conoce la web; el valor siempre es texto (como en la tabla). */
export const settingsSchema = z
  .object({
    phone: text(30),
    address: text(200),
    business_hours: text(120),
    legal_name: text(120),
    whatsapp_number: z
      .string()
      .regex(/^\d{8,15}$/)
      .optional(), // sin inventar: vacío hasta tenerlo
    /** Número de prueba (BD-062): solo dev, e2e y fixtures; nunca prod (settingsForProfile). */
    sample_whatsapp_number: z
      .string()
      .regex(/^\d{8,15}$/)
      .optional(),
    splash_enabled: z.enum(["true", "false"]),
    kits_enabled: z.enum(["true", "false"]),
    /** Kits de ejemplo activos (BD-105): solo dev, e2e y fixtures; nunca prod (settingsForProfile). */
    sample_kits_enabled: z.enum(["true", "false"]).optional(),
    /** «Los más pedidos por librerías» de /mayoreo (BD-106): slugs de producto, en orden. */
    wholesale_products: slugList.optional(),
    /** Los de ejemplo (BD-106): solo dev, e2e y fixtures; nunca prod (settingsForProfile). */
    sample_wholesale_products: slugList.optional(),
    /** Un ejecutivo por zona en /mayoreo (BD-106): JSON de salesExecutivesSchema. */
    sales_executives: salesExecutivesJson.optional(),
    /** Los de ejemplo (BD-106): solo dev, e2e y fixtures; nunca prod (settingsForProfile). */
    sample_sales_executives: salesExecutivesJson.optional(),
    show_kit_prices: z.enum(["true", "false"]).optional(),
    erp_enabled: z.enum(["true", "false"]).optional(),
    /** Pedido mínimo de los personalizados de /empresas (BD-107), en unidades: 1 a 9999. */
    min_custom_order: customOrderUnits.optional(),
    /** El de ejemplo (BD-107): solo dev, e2e y fixtures; nunca prod (settingsForProfile). */
    sample_min_custom_order: customOrderUnits.optional(),
    /** Los pasos de «Hecho en Guatemala» en /nuestra-historia (BD-109): JSON de processStepsSchema. */
    process_steps: processStepsJson.optional(),
    /** Los de ejemplo (BD-109): solo dev, e2e y fixtures; nunca prod (settingsForProfile). */
    sample_process_steps: processStepsJson.optional(),
    quote_email_to: z.email().optional(),
    /**
     * Imagen del mapa estático de la planta en /contacto (BD-111): clave de una imagen de la
     * biblioteca (MediaAsset). Sin ella, la página no muestra mapa (no hay hueco).
     */
    contact_map_image: mediaKey.optional(),
    social_facebook: httpsUrl.optional(),
  })
  .strict(); // una clave mal escrita falla aquí y no queda ignorada

export const seedDataSchema = z
  .object({
    categories: z.array(categorySchema),
    useTags: z.array(useTagSchema),
    products: z.array(productSchema),
    departments: z.array(departmentSchema),
    stores: z.array(storeSchema),
    faqs: z.array(faqSchema),
    content: contentSchema,
    kits: z.array(kitSchema),
    settings: settingsSchema,
    media: z.array(mediaSchema),
  })
  .superRefine((data, ctx) => {
    const fail = (path: (string | number)[], message: string) =>
      ctx.addIssue({ code: "custom", path, message });
    const unique = (name: string, values: string[]) => {
      const seen = new Set<string>();
      values.forEach((value, index) => {
        if (seen.has(value)) fail([name, index], `${value} repetido`);
        seen.add(value);
      });
    };

    unique(
      "categories",
      data.categories.map((c) => c.slug),
    );
    unique(
      "useTags",
      data.useTags.map((u) => u.slug),
    );
    unique(
      "products",
      data.products.map((p) => p.slug),
    );
    unique(
      "variants",
      data.products.flatMap((p) => p.variants.map((v) => v.sku)),
    );
    unique(
      "departments",
      data.departments.map((d) => d.slug),
    );
    unique(
      "stores",
      data.stores.map((s) => s.slug),
    );
    unique(
      "faqs",
      data.faqs.map((f) => f.key),
    );
    unique(
      "kits",
      data.kits.map((k) => k.slug),
    );
    unique(
      "milestones",
      data.content.milestones.map((m) => m.key),
    );
    unique(
      "activities",
      data.content.activities.map((a) => a.key),
    );
    unique(
      "heroChapters",
      data.content.heroChapters.map((h) => h.key),
    );
    unique(
      "stats",
      data.content.stats.map((s) => s.key),
    );

    const categories = new Set(data.categories.map((c) => c.slug));
    const uses = new Set(data.useTags.map((u) => u.slug));
    const products = new Set(data.products.map((p) => p.slug));
    const departments = new Set(data.departments.map((d) => d.slug));
    const skus = new Set(data.products.flatMap((p) => p.variants.map((v) => v.sku)));

    // Ajustes de /mayoreo (BD-106): productos y departamentos que existen.
    for (const name of ["wholesale_products", "sample_wholesale_products"] as const) {
      for (const ref of data.settings[name]?.split(",") ?? [])
        if (!products.has(ref)) fail(["settings", name], `producto ${ref} no existe`);
    }
    for (const name of ["sales_executives", "sample_sales_executives"] as const) {
      const value = data.settings[name];
      if (!value) continue;
      let zones;
      try {
        zones = salesExecutivesSchema.safeParse(JSON.parse(value));
      } catch {
        continue; // el JSON mal formado ya lo reporta settingsSchema
      }
      for (const zone of zones.success ? zones.data : [])
        for (const dep of zone.departments)
          if (!departments.has(dep)) fail(["settings", name], `departamento ${dep} no existe`);
    }

    data.products.forEach((p, i) => {
      if (!categories.has(p.categorySlug))
        fail(["products", i], `categoría ${p.categorySlug} no existe`);
      for (const use of p.uses) if (!uses.has(use)) fail(["products", i], `uso ${use} no existe`);
      for (const rel of p.related)
        if (!products.has(rel) || rel === p.slug)
          fail(["products", i], `relacionado ${rel} inválido`);
      if (p.variants.filter((v) => v.isDefault).length !== 1)
        fail(["products", i], "debe tener exactamente una variante por defecto");
      const colors = p.variants.map((v) => v.colorKey);
      if (new Set(colors).size !== colors.length) fail(["products", i], "colores repetidos");
      // Cada parte tiene clave única en la base (BD-031) y SQL Server no distingue mayúsculas
      // (collation CI): un repetido se fundiría en una sola fila y la base diferiría de fixtures.
      const partKeys: [string, string[]][] = [
        ["especificación", p.specs.map((s) => `${s.groupName}|${s.label}`)],
        ["medida", p.dimensions.map((d) => d.partKey)],
        ["empaque", p.packagings.map((k) => k.code)],
        ["beneficio", p.benefits.map((b) => b.iconKey)],
        ["uso", p.uses],
        ["relacionado", p.related],
      ];
      for (const [part, keys] of partKeys) {
        const lower = keys.map((k) => k.toLowerCase());
        if (new Set(lower).size !== lower.length)
          fail(["products", i], `${part} con clave repetida`);
      }
      // Los códigos de ejemplo nunca deben parecer de SAP (PT…).
      for (const v of p.variants)
        if (p.sample !== v.sku.startsWith("EJ-"))
          fail(["products", i], `${v.sku}: los ejemplos usan EJ-… y los reales no`);
    });
    data.stores.forEach((s, i) => {
      if (!departments.has(s.departmentSlug))
        fail(["stores", i], `departamento ${s.departmentSlug} no existe`);
      // Una tienda de ejemplo se reconoce también en la base (Store no tiene columna sample).
      if (s.sample !== s.slug.startsWith("ejemplo-"))
        fail(
          ["stores", i],
          "una tienda de ejemplo (sample) lleva el slug «ejemplo-…», y solo ella",
        );
    });
    data.faqs.forEach((f, i) => {
      if (f.categorySlug && !categories.has(f.categorySlug))
        fail(["faqs", i], `categoría ${f.categorySlug} no existe`);
      if (f.productSlug && !products.has(f.productSlug))
        fail(["faqs", i], `producto ${f.productSlug} no existe`);
    });
    const storesBySlug = new Map(data.stores.map((st) => [st.slug, st]));
    data.kits.forEach((k, i) => {
      const items = k.items.map((item) => item.description.toLowerCase());
      if (new Set(items).size !== items.length) fail(["kits", i], "línea de kit repetida");
      // Librerías del kit (BD-108): que existan, sin repetir, y un kit real nunca en una de ejemplo
      // (en prod la tienda de ejemplo no existe).
      if (new Set(k.stores).size !== k.stores.length) fail(["kits", i], "tienda repetida");
      for (const ref of k.stores) {
        const store = storesBySlug.get(ref);
        if (!store) fail(["kits", i], `tienda ${ref} no existe`);
        else if (store.sample && !k.sample)
          fail(["kits", i], `tienda de ejemplo ${ref} en un kit real`);
      }
      for (const item of k.items)
        if (item.variantSku && !skus.has(item.variantSku))
          fail(["kits", i], `${item.variantSku} no existe`);
    });
    unique(
      "media",
      data.media.map((m) => m.key),
    );
    // La fuente fixtures solo resuelve pósters del manifiesto; un póster de la demo debe ir marcado
    // como sampleMedia para que el perfil prod lo quite (y el manifiesto, como sample).
    const media = new Map(data.media.map((m) => [m.key, m]));
    const slugsByLength = data.products.map((p) => p.slug).sort((a, b) => b.length - a.length);
    const photoOwner = (key: string) => slugsByLength.find((s) => key.startsWith(`products/${s}-`));
    data.products.forEach((p, i) => {
      const colors = new Set(p.variants.map((v) => v.colorKey));
      const keys = p.images.map((image) => image.mediaKey);
      if (new Set(keys).size !== keys.length) fail(["products", i], "foto repetida");
      for (const image of p.images) {
        if (!media.has(image.mediaKey))
          fail(["products", i], `foto ${image.mediaKey} no está en media.json`);
        if (image.colorKey && !colors.has(image.colorKey))
          fail(["products", i], `foto de un color que no tiene: ${image.colorKey}`);
        // Nombre descriptivo desde el slug (BD-097, docs/10 §8): products/bolik-ultra-azul-…. La
        // dueña es la del slug más largo que encaja: «bolik-ultra-fino-…» no es del Bolik Ultra.
        // Solo revisa la carpeta products/; una foto compartida entre productos (de familia) iría
        // en otra carpeta, como las del hero.
        if (image.mediaKey.startsWith("products/") && photoOwner(image.mediaKey) !== p.slug)
          fail(["products", i], `la foto ${image.mediaKey} debe empezar con products/${p.slug}-`);
      }
    });
    // El mapa de /contacto (BD-111): una imagen real de media.json. Una de ejemplo no llega a
    // producción (el perfil prod la quita) y el ajuste quedaría apuntando a nada.
    const mapKey = data.settings.contact_map_image;
    const map = mapKey ? media.get(mapKey) : undefined;
    if (mapKey && !map)
      fail(["settings", "contact_map_image"], `imagen ${mapKey} no está en media.json`);
    if (map?.sample)
      fail(["settings", "contact_map_image"], `imagen ${mapKey} es de ejemplo: no sirve de mapa`);
    data.content.heroChapters.forEach((h, i) => {
      const poster = h.posterKey ? media.get(h.posterKey) : undefined;
      if (h.posterKey && !poster)
        fail(["content", "heroChapters", i], `póster ${h.posterKey} no está en media.json`);
      if (poster?.sample && !h.sampleMedia)
        fail(["content", "heroChapters", i], "un póster de ejemplo requiere sampleMedia");
    });
  });

export type SeedData = z.infer<typeof seedDataSchema>;
