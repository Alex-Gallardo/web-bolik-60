/**
 * Mapa de redirecciones del sitio Joomla con VirtueMart (bolik66.com) al nuevo (BD-094, docs/10 §6).
 * Sale del rastreo del 1 dic 2026 (scripts/data/joomla-urls.txt). Lo consulta proxy.ts antes que la
 * tabla Redirect, sin consultar la base en cada petición.
 *
 * Cada URL vieja da una lista de destinos en orden de preferencia: el proxy usa el primero que esté
 * publicado (una ficha o una categoría pueden no estarlo todavía) y, si no puede saberlo, el último.
 * El último siempre es una página fija, que existe siempre (lo vigila la prueba): una categoría
 * puede quedar sin publicar (el perfil prod de la semilla despublica las que no tienen productos
 * reales, y el admin puede despublicarla). Las imágenes y archivos internos de Joomla responden
 * 410: no tienen equivalente.
 *
 * Las fichas del mapa son las del catálogo de ejemplo (prisma/seed): cuando lleguen los slugs reales
 * del catálogo (BD-039), se ajustan aquí. Mientras una ficha no exista, la URL vieja va a su
 * categoría y, si tampoco está publicada, al catálogo.
 */

export type LegacyResult =
  { kind: "redirect"; targets: readonly [string, ...string[]] } | { kind: "gone" };

const HOME = "/";
const PRODUCTS = "/productos";
const HISTORY = "/nuestra-historia";
const CONTACT = "/contacto";
const STORES = "/donde-comprar";
const SCHOOLS = "/escuelas";
const COMPANIES = "/empresas";

const PENS = "/productos/boligrafos";
const PENCILS = "/productos/lapices-y-lapices-de-colores";
const CRAYONS = "/productos/crayones-de-cera";
const MARKERS = "/productos/marcadores";
const GLUES = "/productos/pegamentos-y-silicon";
const ERASERS = "/productos/borradores-y-sacapuntas";
const GEOMETRY = "/productos/tijeras-reglas-y-geometria";
const PROMO = "/productos/articulos-publicitarios";
/** Sin publicar hasta tener productos (BD-039): mientras tanto, el catálogo. */
const BOARDS = "/productos/tablas-y-estuches";

type Targets = readonly [string, ...string[]];

/** Páginas fijas, que siempre existen: el último destino de cada lista es una de ellas. */
export const LEGACY_SAFE_TARGETS: ReadonlySet<string> = new Set([
  HOME,
  PRODUCTS,
  HISTORY,
  CONTACT,
  STORES,
  SCHOOLS,
  COMPANIES,
]);

/** La categoría (si está publicada) y, si no, el catálogo. */
const category = (path: string): Targets => [path, PRODUCTS];

/** La ficha (si se publica), su categoría (si está publicada) y, si no, el catálogo. */
const product = (categoryPath: string, slug: string): Targets => [
  `${categoryPath}/${slug}`,
  categoryPath,
  PRODUCTS,
];

const BOARDS_OR_CATALOG = category(BOARDS);
/**
 * Los productos publicitarios: su categoría y, si no, la página de empresas. El menú de Joomla
 * «Artículos publicitarios» va directo a /empresas (docs/10 §6): era la página del servicio de
 * personalización, no una lista de productos.
 */
const PROMO_OR_COMPANIES: Targets = [PROMO, COMPANIES];

/** Menús de Joomla: /index.php/{alias} (y sus variantes de orden: /by,…/dirDesc). */
export const LEGACY_MENUS: Readonly<Record<string, Targets>> = {
  productos: [PRODUCTS],
  "productos-nuevos": [PRODUCTS],
  "descargar-catalogo-com": [PRODUCTS],
  "fabik-productos": [PRODUCTS], // Fabik mezcla lápices de colores y marcadores
  boligrafos: category(PENS),
  lapices: category(PENCILS),
  "lapices-de-colores": category(PENCILS),
  crayones: category(CRAYONS),
  "marcadores-permanentes": category(MARKERS),
  "marcadores-de-pizarra": category(MARKERS),
  "marcadores-fluorescentes": category(MARKERS),
  "marcadores-recargables": category(MARKERS),
  "marcadores-escolares": category(MARKERS),
  "marcadores-metalizados": product(MARKERS, "marcador-metalizado-bolik"),
  "tintas-para-recargar": category(MARKERS),
  "goma-blanca": category(GLUES),
  "goma-en-barra": category(GLUES),
  silicon: category(GLUES),
  borradores: category(ERASERS),
  sacapuntas: category(ERASERS),
  reglas: category(GEOMETRY),
  "tijera-escolar": category(GEOMETRY),
  "tabla-para-escritura": BOARDS_OR_CATALOG,
  "cepillos-dentales": BOARDS_OR_CATALOG, // el alias viejo de «Estuche escolar»
  "articulos-publicitarios": [COMPANIES],
  distribuidores: [STORES],
  contactenos: [CONTACT],
  "3-vision-y-mision": [HISTORY],
  "catalogo-2": [SCHOOLS], // «Actividades»
};

/** Productos de VirtueMart por su alias: /index.php/component/virtuemart/{alias}. */
export const LEGACY_PRODUCTS: Readonly<Record<string, Targets>> = {
  // Bolígrafos
  "trio-ultra": product(PENS, "bolik-ultra"),
  "trio-ultrafino": product(PENS, "bolik-ultra-fino"),
  "trio-punto-mediano": category(PENS),
  "trio-skul": category(PENS),
  "trio-spacial": category(PENS),
  "ultra-hot-color": product(PENS, "bolik-ultra-hot-color"),
  // Lápices de grafito y de colores
  "lápiz-triangular": product(PENCILS, "bolik-triangular"),
  black: category(PENCILS),
  "bolik-284": product(PENCILS, "bolik-284"),
  "confort-284": product(PENCILS, "bolik-comfort-284"),
  económico: category(PENCILS),
  "bolik-24-colores": product(PENCILS, "lapices-de-colores-largos-24"),
  "bolik-corto": product(PENCILS, "lapices-de-colores-cortos-12"),
  "bolik-triangular": product(PENCILS, "lapices-de-colores-triangulares-12"), // de colores
  "fabik-color": category(PENCILS),
  "fabik-largo": category(PENCILS),
  // Crayones
  "jumbo-celeste": product(CRAYONS, "crayon-de-cera-jumbo"),
  "bolik-cera": product(CRAYONS, "crayones-de-cera-triangulares-12"),
  // Marcadores y tintas
  "bolik-visor": product(MARKERS, "marcador-fluorescente"),
  "bolik-visor-42": category(MARKERS),
  "bolik-visor-43": category(MARKERS),
  "bolik-permanente": category(MARKERS),
  "bolik-permanente-38": category(MARKERS),
  "bolik-permanente-38-94": category(MARKERS),
  "bolik-permanente-recargable": product(
    MARKERS,
    "marcador-permanente-bolik-recargable-punta-biselada",
  ),
  "bolik-pizarra": product(MARKERS, "marcador-de-pizarra-bolik"),
  "bolik-pizarra-recargable": product(MARKERS, "marcador-de-pizarra-bolik-recargable"),
  "bote-de-tinta": product(MARKERS, "tinta-para-recargar"),
  "tinta-permanente-para-recargar": product(MARKERS, "tinta-para-recargar"),
  "caja-bolik-lavables-2": category(MARKERS),
  "estuche-bolik": product(MARKERS, "marcadores-lavables-bolik-punta-fina-12"),
  "estuche-bolik-44": product(MARKERS, "marcadores-lavables-bolik-plus-12"),
  "piso-de-prueba": product(MARKERS, "marcador-metalizado-bolik"), // «Bolik Metálico Fino»
  "fabik-pizarra": product(MARKERS, "fabik-pizarra"),
  "fabik-permanente": product(MARKERS, "fabik-permanente"),
  "fabik-permanente-47": category(MARKERS), // resaltador
  "marcadores-fabik-permanentes-punta-redonda": category(MARKERS),
  "estuche-fabik": category(MARKERS),
  // Pegamentos
  "goma-blanca-de-4-4-oz": product(GLUES, "goma-escolar"),
  "goma-blanca-de-4-4-oz-87": product(GLUES, "goma-escolar"),
  "goma-blanca-de-8-8-oz": product(GLUES, "goma-escolar"),
  "goma-en-barra": product(GLUES, "goma-en-barra"),
  "silicón-de-30-ml": product(GLUES, "silicon-liquido"),
  "silicón-de-60-ml": product(GLUES, "silicon-liquido"),
  "silicón-de-250-ml": product(GLUES, "silicon-liquido"),
  // Borradores y sacapuntas
  borrador: category(ERASERS),
  "borrador-2x3": category(ERASERS),
  "sacapuntas-2": category(ERASERS),
  // Tijeras, reglas y geometría
  tijera: product(GEOMETRY, "tijera-escolar-punta-roma"),
  "regla-30cm": product(GEOMETRY, "regla-de-30-cm"),
  "regla-de-20-cm": category(GEOMETRY),
  transportador: category(GEOMETRY),
  k1: product(GEOMETRY, "juego-de-geometria"),
  k3: product(GEOMETRY, "juego-de-geometria"),
  // Tablas y estuches
  "tabla-shanon": BOARDS_OR_CATALOG,
  "tabla-shanon-63": BOARDS_OR_CATALOG,
  "portalápiz-bolik": BOARDS_OR_CATALOG,
  // Artículos publicitarios
  "top-bolik": PROMO_OR_COMPANIES,
  "top-bolik-103": PROMO_OR_COMPANIES,
  "top-bolik-103-104": PROMO_OR_COMPANIES,
  "top-bolik-103-104-105": PROMO_OR_COMPANIES,
  "top-bolik-103-104-105-106": PROMO_OR_COMPANIES,
  "top-bolik-103-104-105-106-107": PROMO_OR_COMPANIES,
  "top-bolik-103-104-105-106-107-108": PROMO_OR_COMPANIES,
  "top-bolik-103-104-105-106-107-108-109": PROMO_OR_COMPANIES,
  "top-bolik-103-104-105-106-107-108-109-110": PROMO_OR_COMPANIES,
  // «¡Muy pronto!»
  "producto-nuevo-1": [PRODUCTS],
};

/** index.php?option=com_virtuemart&virtuemart_product_id={id} → alias del producto. */
export const LEGACY_PRODUCT_IDS: Readonly<Record<string, string>> = {
  "17": "trio-ultra",
  "18": "trio-ultrafino",
  "24": "bolik-triangular",
  "41": "bolik-pizarra",
  "42": "bolik-visor",
  "51": "caja-bolik-lavables-2",
  "54": "k1",
  "62": "sacapuntas-2",
  "63": "tabla-shanon",
  "64": "tijera",
};

/** index.php?option=com_virtuemart&virtuemart_category_id={id} → alias del menú. */
export const LEGACY_CATEGORY_IDS: Readonly<Record<string, string>> = {
  "2": "boligrafos",
  "6": "marcadores-escolares",
  "9": "lapices-de-colores",
  "12": "reglas",
  "13": "marcadores-de-pizarra",
  "17": "silicon",
  "18": "goma-blanca",
  "20": "borradores",
  "21": "sacapuntas",
  "22": "tabla-para-escritura",
  "30": "marcadores-fluorescentes",
  "32": "tijera-escolar",
};

/** Carpetas de archivos de Joomla: imágenes, componentes y plantillas. El nuevo sitio no las usa. */
const GONE_ROOTS = new Set(["images", "components", "plugins", "modules", "templates"]);

/** Archivos con equivalente: el catálogo en PDF de Joomla va al catálogo. */
const LEGACY_FILES: Readonly<Record<string, Targets>> = {
  "images/catalogo.pdf": [PRODUCTS],
};

/** Segmentos de las listas de VirtueMart que solo cambian el orden o la página. */
const LISTING_SEGMENT = /^(?:by,.*|dir(?:asc|desc)|results,.*|limit,.*)$/;

const redirect = (targets: Targets): LegacyResult => ({ kind: "redirect", targets });

/**
 * Los segmentos de la ruta, decodificados uno por uno (un «%2F» no parte un segmento, y una
 * secuencia % rota solo deja sin decodificar el suyo, que no coincidirá con nada), en NFC y en
 * minúsculas.
 */
function segmentsOf(pathname: string): string[] {
  return pathname
    .split("/")
    .filter(Boolean)
    .map((segment) => {
      let decoded = segment;
      try {
        decoded = decodeURIComponent(segment);
      } catch {
        // Se deja tal cual.
      }
      return decoded.normalize("NFC").toLowerCase();
    });
}

/** Las carpetas de Joomla: el resto de las peticiones no paga la decodificación. */
const LEGACY_ROOT =
  /^\/(?:index\.php|component|images|components|plugins|modules|templates)(?:\/|$)/i;

/** El producto por su alias; VirtueMart también publica «{alias}-detail». */
function productTargets(alias: string | undefined): Targets | undefined {
  if (!alias) return undefined;
  return LEGACY_PRODUCTS[alias] ?? LEGACY_PRODUCTS[alias.replace(/-detail$/, "")];
}

/** /component/{componente}/… (con o sin /index.php delante). */
function componentResult(rest: string[]): LegacyResult | null {
  if (rest[1] === "virtuemart") {
    const alias = rest
      .slice(2)
      .filter((segment) => !LISTING_SEGMENT.test(segment))
      .at(-1);
    return redirect(productTargets(alias) ?? [PRODUCTS]);
  }
  if (rest[1] === "content") return redirect([HISTORY]);
  return null;
}

/** /index.php?option=…: VirtueMart por id, artículos y el formulario de contacto. */
function queryResult(params: URLSearchParams): LegacyResult | null {
  const option = params.get("option")?.toLowerCase();
  if (!option) return redirect([HOME]);
  if (option === "com_virtuemart") {
    const productAlias = LEGACY_PRODUCT_IDS[params.get("virtuemart_product_id") ?? ""];
    const fromProduct = productTargets(productAlias);
    if (fromProduct) return redirect(fromProduct);
    const menu = LEGACY_CATEGORY_IDS[params.get("virtuemart_category_id") ?? ""];
    return redirect((menu && LEGACY_MENUS[menu]) || [PRODUCTS]);
  }
  if (option === "com_content") return redirect([HISTORY]);
  if (option === "com_visforms") return redirect([CONTACT]);
  return null;
}

/**
 * Qué hacer con una URL del sitio viejo; null si no es una URL de Joomla conocida (sigue el
 * proxy: la tabla Redirect y, si nada coincide, la 404 que queda en NotFoundLog).
 */
export function resolveLegacy(pathname: string, params: URLSearchParams): LegacyResult | null {
  if (!LEGACY_ROOT.test(pathname)) return null;
  const segments = segmentsOf(pathname);
  const root = segments[0];
  if (!root) return null;

  if (GONE_ROOTS.has(root)) {
    const file = LEGACY_FILES[segments.join("/")];
    return file ? redirect(file) : { kind: "gone" };
  }
  if (root === "component") return componentResult(segments);
  if (root !== "index.php") return null;

  const rest = segments.slice(1);
  if (rest.length === 0) return queryResult(params);
  if (rest.at(-1) === "3-vision-y-mision") return redirect([HISTORY]);
  if (rest[0] === "component") return componentResult(rest);

  const menu = LEGACY_MENUS[rest[0]!];
  if (!menu) return null;
  // /index.php/{menú}/{producto} (URL amigable de VirtueMart) o una variante de orden del menú.
  const extra = rest.slice(1).filter((segment) => !LISTING_SEGMENT.test(segment));
  return redirect(productTargets(extra.at(-1)) ?? menu);
}

/** Ruta de catálogo que puede no estar publicada: /productos/{categoría}[/{ficha}]. */
export function isCatalogTarget(path: string): boolean {
  return /^\/productos\/[^/]+(?:\/[^/]+)?$/.test(path);
}
