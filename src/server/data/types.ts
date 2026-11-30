import type {
  BackgroundPreset,
  Brand,
  FAQ_SCOPES,
  FaqTopic,
  LINE_GROUPS,
  PackagingCode,
  ProductImageKind,
  STORE_TYPES,
} from "@/lib/constants";

/**
 * Tipos de vista: lo único que reciben las páginas (docs/03 §3, BD-037). Son iguales con la fuente
 * de ejemplo y con SQL Server, así que cambiar DATA_SOURCE no toca ninguna página. Nunca se exponen
 * modelos de Prisma. Solo incluyen lo publicado; lo no verificado se marca o se filtra según el caso.
 */

export type LineGroup = (typeof LINE_GROUPS)[number];

export type CategoryView = {
  slug: string;
  name: string;
  lineGroup: LineGroup;
  shortText: string;
  intro: string | null;
  /** Title y description propios (docs/10 §1, docs/17 §6, editables en el admin); null = los arma categoryMeta. */
  seoTitle: string | null;
  seoDescription: string | null;
  href: string;
  productCount: number;
};

export type UseTagView = { slug: string; name: string };

export type ColorView = { key: string; name: string; hex: string };

export type VariantView = {
  sku: string;
  barcode: string | null; // null = por confirmar
  color: ColorView;
  isDefault: boolean;
};

/** Imagen ya procesada (BD-034): ruta base del loader, alt real, medidas y blur. */
export type ImageView = {
  src: string;
  alt: string;
  width: number;
  height: number;
  blurDataUrl: string | null;
};

export type ProductCardView = {
  slug: string;
  name: string;
  /** Marca del grupo (BD-038): la tarjeta muestra un chip cuando no es Bolik. */
  brand: Brand;
  href: string;
  category: { slug: string; name: string; lineGroup: LineGroup };
  shortDescription: string;
  colors: ColorView[];
  skus: string[];
  /** Slugs de sus usos (Escolar, Oficina…), en el orden de UseTag: filtros del catálogo (BD-060). */
  useSlugs: string[];
  featured: boolean;
  /** Producto de ejemplo (no existe en el catálogo real): nunca llega a producción. */
  sample: boolean;
  /**
   * Foto principal del color por defecto (o la primera que haya); null sin fotos: la tarjeta
   * muestra sus colores.
   */
  image: ImageView | null;
};

export type SpecGroupView = { name: string; items: { label: string; value: string }[] };

export type DimensionView = {
  partKey: string;
  label: string;
  valueMm: number;
  tolerance: string | null;
};

export type PackagingView = {
  code: PackagingCode;
  name: string;
  unitsPerPack: number;
  innerPacks: number | null;
  lengthMm: number | null;
  widthMm: number | null;
  heightMm: number | null;
  weightG: number | null;
  isWholesale: boolean;
};

export type BenefitView = { iconKey: string; title: string; text: string | null };

/** Foto de la galería (BD-062): su toma y, si es de un color, la clave de esa variante. */
export type ProductImageView = ImageView & {
  kind: ProductImageKind;
  colorKey: string | null;
};

export type ProductView = ProductCardView & {
  /** Title y description propios (docs/10 §1, editables en el admin); null = los arma productMeta. */
  seoTitle: string | null;
  seoDescription: string | null;
  /** Última edición del producto o de sus variantes; null con la fuente de ejemplo. */
  updatedAt: UpdatedAt;
  /** Galería en orden; solo de colores visibles. Vacía hasta tener fotos. */
  images: ProductImageView[];
  tagline: string | null;
  description: string | null;
  keyFacts: string[];
  safetyWarning: string | null;
  variants: VariantView[];
  specs: SpecGroupView[];
  dimensions: DimensionView[];
  packagings: PackagingView[];
  benefits: BenefitView[];
  uses: UseTagView[];
  related: ProductCardView[];
};

export type ProductFilter = { categorySlug?: string; useSlug?: string };

/** Resultado de buscar por SKU o código de barras (acceso por QR, buscador). */
export type VariantMatch = { product: ProductCardView; variant: VariantView };

export type DepartmentView = {
  slug: string;
  name: string;
  country: "GT" | "SV";
  lat: number;
  lng: number;
  /** Texto local de su página (BD-082); null mientras Mercadeo no lo escriba. */
  intro: string | null;
  href: string;
  storeCount: number;
};

export type StoreView = {
  slug: string;
  name: string;
  type: (typeof STORE_TYPES)[number];
  department: { slug: string; name: string };
  municipality: string | null;
  address: string | null;
  phone: string | null;
  websiteUrl: string | null;
  onlineShopUrl: string | null;
  lat: number | null;
  lng: number | null;
  /** Dirección validada por Ventas. */
  isVerified: boolean;
};

export type StoreFilter = { departmentSlug?: string; onlineOnly?: boolean };

export type FaqView = { key: string; question: string; answer: string };

/** Una FAQ publicada con su tema (BD-110): /preguntas-frecuentes las agrupa por él. */
export type PublishedFaqView = FaqView & { topic: FaqTopic };

/** Un grupo de /preguntas-frecuentes (BD-110): el tema (también su ancla) y sus preguntas. */
export type FaqGroupView = { topic: FaqTopic; faqs: FaqView[] };

export type FaqFilter = {
  scope: (typeof FAQ_SCOPES)[number];
  categorySlug?: string;
  productSlug?: string;
};

export type HeroChapterView = {
  key: string;
  label: string;
  hint: string;
  eyebrow: string;
  line: string;
  cta:
    | { kind: "link"; label: string; href: string }
    | { kind: "quote"; label: string; quoteType: "empresa" | "libreria" };
  /** Segundo CTA de doc 17 §2 (BD-050): siempre un enlace interno. */
  secondaryCta: { label: string; href: string } | null;
  videoDesktop: string | null;
  videoMobile: string | null;
  /** Póster del capítulo (MediaAsset); null si no hay o si la clave no existe. */
  poster: ImageView | null;
};

export type SiteStatView = {
  key: string;
  value: number;
  prefix: string | null;
  suffix: string | null;
  label: string;
};

export type MilestoneView = { key: string; year: number; title: string; description: string };

export type SchoolActivityView = {
  key: string;
  title: string;
  description: string;
  colorKey: "coral" | "kblue" | "kgreen" | "paper";
  iconKey: string;
  /** Texto de ejemplo de la demo, sin validar: nunca llega a producción. */
  sample: boolean;
};

export type SectionAppearanceView = { backgroundPreset: BackgroundPreset; tone: "light" | "dark" };

export type KitView = {
  slug: string;
  name: string;
  level: "preprimaria" | "primaria" | "basicos" | "diversificado";
  season: number;
  description: string;
  /** Solo si Mercadeo aprobó mostrar el precio (priceVisible). */
  suggestedPrice: number | null;
  items: { description: string; quantity: number }[];
  /** Librerías publicadas donde está disponible (BD-108), con su departamento para enlazarlas. */
  stores: KitStoreView[];
  /** Kit de ejemplo de la demo: nunca llega a producción. */
  sample: boolean;
};

export type KitStoreView = {
  slug: string;
  name: string;
  department: { slug: string; name: string };
};

export type SiteSettings = {
  phone: string;
  address: string;
  businessHours: string;
  legalName: string;
  /** null mientras no haya número: los botones de WhatsApp no se muestran. */
  whatsappNumber: string | null;
  /** Página de Facebook (https); null si no hay: el pie no muestra el enlace. */
  socialFacebook: string | null;
  splashEnabled: boolean;
  kitsEnabled: boolean;
  minCustomOrder: number | null;
  /** Mandar las cotizaciones a SAP (ajuste erp_enabled, BD-035); false = erpStatus omitida. */
  erpEnabled: boolean;
  /** A quién llegan las cotizaciones (ajuste quote_email_to); null = MAIL_SALES_TO. */
  quoteEmailTo: string | null;
  /** «Los más pedidos por librerías» de /mayoreo (BD-106): slugs en orden; [] = sin sección. */
  wholesaleProducts: string[];
  /** Un ejecutivo por zona en /mayoreo (BD-106); [] = sin sección. */
  salesExecutives: SalesExecutiveView[];
  /** «Hecho en Guatemala» de /nuestra-historia (BD-109); vacío sin el ajuste. */
  processSteps: ProcessStepView[];
  /** Clave (MediaAsset) del mapa estático de /contacto (BD-111); null = sin mapa. */
  contactMapImage: string | null;
};

export type ProcessStepView = { title: string; text: string };

export type SalesExecutiveView = { zone: string; name: string; departments: string[] };

/** Fecha ISO de la última edición en la base; null con la fuente de ejemplo (no inventa "ahora"). */
export type UpdatedAt = string | null;

/** Lo que necesita el sitemap (BD-092): solo páginas publicadas, con su fecha real. */
export type SitemapEntriesView = {
  categories: { slug: string; updatedAt: UpdatedAt }[];
  /** `images`: ruta base de cada foto visible («/media/products/bolik-ultra-azul-…»), BD-097. */
  products: { slug: string; categorySlug: string; updatedAt: UpdatedAt; images: string[] }[];
  /**
   * Solo departamentos con al menos un punto de venta publicado. `indexable`: tiene su texto local
   * (docs/10 §9, BD-082); sin él su página lleva noindex y no va al sitemap.
   */
  departments: { slug: string; updatedAt: UpdatedAt; indexable: boolean }[];
  /** Última edición de ajustes, apariencia o FAQs: fecha de las páginas de contenido. */
  contentUpdatedAt: UpdatedAt;
  /**
   * /kits-escolares es indexable (BD-108): kits activos en los ajustes y al menos uno publicado. Si
   * no, la página dice «Próximamente», lleva noindex y no va al sitemap.
   */
  kitsIndexable: boolean;
};

/** Una entrada del índice del buscador (BD-066): se busca por nombre, código o código de barras. */
export type SearchEntryView = {
  slug: string;
  name: string;
  href: string;
  category: string;
  lineGroup: LineGroup;
  shortDescription: string;
  colors: string[];
  skus: string[];
  barcodes: string[];
  sample: boolean;
  /** Marca del grupo («Fabik»): buscar la marca encuentra sus productos (BD-038). */
  brand: string;
  /** Cada color con sus códigos: la tarjeta «¿Buscas el Bolik Ultra Azul (PT00058)?» (BD-066). */
  variants: { sku: string; barcode: string | null; color: string; colorKey: string }[];
};

/** Lo que resume /llms.txt (BD-100). */
export type LlmsDataView = {
  categories: CategoryView[];
  products: ProductCardView[];
  faqs: FaqView[];
  departmentsWithStores: DepartmentView[];
};

/**
 * Lo que debe ofrecer cada fuente (fixtures: los JSON de prisma/seed; db: SQL Server). Las páginas no la usan
 * directo: pasan por las funciones cacheadas de src/server/data/*.ts.
 */
export type DataSource = {
  listCategories(): Promise<CategoryView[]>;
  getCategory(slug: string): Promise<CategoryView | null>;
  listUseTags(): Promise<UseTagView[]>;
  listProducts(filter?: ProductFilter): Promise<ProductCardView[]>;
  getProduct(categorySlug: string, slug: string): Promise<ProductView | null>;
  getFeaturedProduct(): Promise<ProductView | null>;
  /** Todas las variantes visibles con su producto: índice para buscar por código en memoria. */
  listVariantMatches(): Promise<VariantMatch[]>;
  listDepartments(): Promise<DepartmentView[]>;
  getDepartment(slug: string): Promise<DepartmentView | null>;
  listStores(filter?: StoreFilter): Promise<StoreView[]>;
  listFaqs(filter: FaqFilter): Promise<FaqView[]>;
  /**
   * Todas las FAQs publicadas, en el orden de FAQ_SCOPES y luego de sortOrder, sin las de un
   * producto o categoría que no se ve (para /llms.txt: nunca habla de lo que el sitio oculta).
   */
  listPublishedFaqs(): Promise<PublishedFaqView[]>;
  listHeroChapters(): Promise<HeroChapterView[]>;
  listSiteStats(): Promise<SiteStatView[]>;
  listMilestones(): Promise<MilestoneView[]>;
  listSchoolActivities(): Promise<SchoolActivityView[]>;
  getSectionAppearance(sectionKey: string): Promise<SectionAppearanceView | null>;
  listKits(): Promise<KitView[]>;
  getSiteSettings(): Promise<SiteSettings>;
  /** Una imagen de la biblioteca por su clave (BD-111); null si no existe o no es imagen. */
  getMediaImage(key: string): Promise<ImageView | null>;
  listSitemapEntries(): Promise<SitemapEntriesView>;
};
