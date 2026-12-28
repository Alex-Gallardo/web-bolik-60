# 10 · SEO

El SEO es la prioridad número uno junto con la velocidad. Este documento cubre el SEO **técnico** (lo que hace desarrollo). Código de referencia: `starter/src/features/seo/*`, `starter/src/app/sitemap.ts`, `robots.ts`, `starter/src/proxy.ts`.

## 1. Mapa de palabras clave por página

Cada página apunta a **una intención principal**. No se repite la misma palabra clave principal en dos páginas (canibalización).

| Página | Palabra clave principal | Secundarias | `<title>` (≤ 60 caracteres) |
|---|---|---|---|
| `/` | Bolik | lapiceros Bolik, útiles escolares Guatemala, fábrica de lapiceros Guatemala | Bolik · Útiles escolares y de oficina hechos en Guatemala desde 1966 *(título por defecto, sin plantilla)* |
| `/productos` | catálogo Bolik | útiles escolares Bolik, productos Bolik | Catálogo de útiles escolares y de oficina |
| `/productos/boligrafos` | bolígrafos Guatemala | lapiceros, lapiceros Bolik, bolígrafos por mayor | Bolígrafos y lapiceros |
| `/productos/marcadores` | marcadores Guatemala | marcadores de pizarra, permanentes, fluorescentes | Marcadores de pizarra, permanentes y fluorescentes |
| `/productos/lapices-y-lapices-de-colores` | lápices de colores Guatemala | lápices de grafito | Lápices y lápices de colores |
| `/productos/crayones-de-cera` | crayones de cera | crayones jumbo | Crayones de cera para niños |
| `/productos/boligrafos/bolik-ultra` | Bolik Ultra | bolígrafo hexagonal, lapicero Bolik azul, PT00058 | Bolik Ultra, bolígrafo hexagonal punta 1.0 mm |
| `/donde-comprar` | dónde comprar Bolik | librerías Guatemala, útiles escolares cerca de mí | Dónde comprar Bolik en Guatemala |
| `/donde-comprar/quetzaltenango` | útiles escolares Quetzaltenango | librerías Quetzaltenango | Dónde comprar Bolik en Quetzaltenango (el departamento de Guatemala: «Dónde comprar Bolik en el departamento de Guatemala», BD-082) |
| `/mayoreo` | lapiceros por mayor Guatemala | útiles escolares al por mayor, distribuidor de útiles | Lapiceros y útiles escolares por mayor |
| `/empresas` | lapiceros personalizados Guatemala | bolígrafos con logo, artículos promocionales | Lapiceros personalizados con tu logo |
| `/escuelas` | actividades escolares de escritura | talleres para escuelas, Bolik en tu escuela | Bolik en tu escuela: talleres y actividades |
| `/kits-escolares` | kit escolar Guatemala 2027 | lista de útiles escolares | Kits escolares 2027 por grado |
| `/nuestra-historia` | historia de Bolik | Fábrica de Bolígrafos K-66, hecho en Guatemala | 60 años de historia Bolik |
| `/preguntas-frecuentes` | preguntas frecuentes Bolik | — | Preguntas frecuentes |
| `/contacto` | contacto Bolik | teléfono, dirección de la planta | Contacto (BD-111: el nombre del pie; el `h1` es «Hablemos») |
| `/legal/{slug}` | — | — | El título de su cabecera: Política de privacidad, Términos de uso, Política de cookies (BD-112; en producción, con `noindex` y fuera del sitemap mientras sean borradores) |

Slugs de categorías: `boligrafos`, `lapices-y-lapices-de-colores`, `crayones-de-cera`, `marcadores`, `pegamentos-y-silicon`, `borradores-y-sacapuntas`, `tijeras-reglas-y-geometria`, `articulos-publicitarios`.

**Descripciones (meta description):** 140–160 caracteres, con la palabra clave y un beneficio + acción. Editables en el admin (`seoTitle`, `seoDescription`); si están vacías se generan con una plantilla (ej. ficha: `"{nombre}: {tagline}. {dato clave}. Encuentra dónde comprar o cotiza por mayor con Bolik, hecho en Guatemala."`).

## 2. Rastreo e indexación

| Regla | Implementación |
|---|---|
| HTML completo en el servidor | Server Components + prerender. El contenido nunca depende de JS para aparecer |
| Un dominio canónico | `https://www.bolik66.com`. IIS redirige http→https y `bolik66.com`→`www` (301, un solo salto) |
| Sin barra final | `trailingSlash: false` (por defecto) |
| Minúsculas, guiones, sin acentos | Función `slugify()` en `lib/slug.ts`; validación en el admin |
| Canónica en cada página | `alternates.canonical` vía `buildMetadata()` |
| Parámetros | `?color=`, `?linea=`, `utm_*` → canónica sin parámetros |
| Utilidades sin indexar | `noindex, follow` en `/buscar`, `/cotizacion`, `/cotizacion/enviada/*`, sin `Disallow` (el bot tiene que leer el noindex); `/styleguide` (`noindex, nofollow`, 404 en producción), `/admin` y `/api/` en `Disallow` (BD-092) |
| Staging | `robots.txt` con `Disallow: /` + cabecera `X-Robots-Tag: noindex` en IIS + contraseña básica |
| 404 reales | Con Cache Components, `notFound()` en una ruta dinámica llega con el layout ya enviado (200 + `noindex`): por eso `proxy.ts` valida los slugs del catálogo en memoria (`server/seo/catalog-routes.ts`, BD-061) y responde 404 real. Páginas de departamento sin tiendas → 404 o `noindex` |
| Paginación | No se necesita en el MVP (catálogo pequeño) |

## 3. Metadata por página

```tsx
// src/app/(site)/productos/[categoria]/[producto]/page.tsx
import { buildMetadata } from "@/features/seo/metadata";
import { getProductBySlug, listProductParams } from "@/server/data/products";

export async function generateStaticParams() {
  return listProductParams(); // [{ categoria: "boligrafos", producto: "bolik-ultra" }, …]
}

export async function generateMetadata({ params }: PageProps<"/productos/[categoria]/[producto]">) {
  const { categoria, producto } = await params;
  const p = await getProductBySlug(producto);
  if (!p) return {};
  return buildMetadata({
    title: p.seoTitle ?? `${p.name}, ${p.tagline ?? p.category.name}`,
    description: p.seoDescription ?? defaultProductDescription(p),
    path: `/productos/${categoria}/${producto}`,
    // Su opengraph-image.tsx pone la imagen: si la página exportara una, mandaría sobre ese archivo.
    image: false,
  });
}
```

> `PageProps<"…">` es el tipo global que generan las versiones recientes de Next para rutas tipadas. Si tu versión no lo tiene, tipa `params` como `Promise<{ categoria: string; producto: string }>`.

Checklist por página pública:
- [ ] `title` único (≤ 60 caracteres) y `description` única (140–160).
- [ ] Canónica absoluta correcta.
- [ ] Imagen Open Graph 1200 × 630 (`opengraph-image.tsx` generado con `next/og` para productos y categorías; la de la marca, para el resto, en `src/app/opengraph-image.tsx`).
- [ ] Un solo `h1` que contiene la palabra clave principal.
- [ ] `h2` por sección, sin saltar niveles.
- [ ] JSON-LD válido (ver §4).
- [ ] Enlaces internos a páginas relacionadas (ver §7).
- [ ] Imágenes con `alt` descriptivo.

## 4. Datos estructurados (JSON-LD)

| Página | Tipos |
|---|---|
| Todas (en el layout) | `Organization` (con `@id` estable) |
| Inicio | `WebSite` + `SearchAction`, `FAQPage` |
| Catálogo y categorías | `CollectionPage`, `ItemList`, `BreadcrumbList`, `FAQPage` |
| Ficha de producto | `ProductGroup` con variantes `Product` (`sku`, `gtin12`, `color`), `BreadcrumbList`, `FAQPage` |
| Dónde comprar y departamentos | `ItemList` de `Store` (dirección y coordenadas solo si verificadas), `BreadcrumbList` |
| Historia | `AboutPage` + `Organization` (`foundingDate: 1966-06`) |
| Preguntas frecuentes | `FAQPage` con todas las preguntas que se ven (BD-110), `BreadcrumbList` |
| Contacto | `ContactPage` hacia la organización, que lleva el NAP (BD-111), `BreadcrumbList` |
| Legales | `BreadcrumbList` (BD-112) |

Reglas:
- **No inventar:** sin `offers`, `price`, `aggregateRating` ni `review`. Google puede no mostrar fragmento enriquecido de producto sin precio; está bien: el objetivo es que Google y la IA **entiendan** el producto, su código y su fabricante.
- `gtin12` solo si el código de barras tiene 12 dígitos y pasó la validación del dígito verificador (`lib/gtin.ts`). Los de uso interno (UPC que empieza con 2 o 4), como los de ejemplo del seed, no se declaran (BD-085).
- El texto del JSON-LD debe coincidir con lo visible en la página.
- Validar con la Prueba de resultados enriquecidos de Google y con validator.schema.org (ticket BD-091).

Ejemplo de salida (Bolik Ultra, abreviado):

```json
{
  "@context": "https://schema.org",
  "@type": "ProductGroup",
  "name": "Bolik Ultra",
  "productGroupID": "bolik-ultra",
  "brand": { "@type": "Brand", "name": "Bolik" },
  "manufacturer": { "@id": "https://www.bolik66.com/#organization" },
  "countryOfOrigin": "GT",
  "variesBy": "https://schema.org/color",
  "additionalProperty": [
    { "@type": "PropertyValue", "name": "Tipo de punta", "value": "Mediana 1.0 mm" },
    { "@type": "PropertyValue", "name": "Forma", "value": "Hexagonal" }
  ],
  "hasVariant": [
    { "@type": "Product", "name": "Bolik Ultra Azul", "sku": "PT00058", "gtin12": "759364663092", "color": "Azul" },
    { "@type": "Product", "name": "Bolik Ultra Negro", "sku": "PT00059", "gtin12": "759364663108", "color": "Negro" }
  ]
}
```

## 5. Sitemap y robots

- `src/app/sitemap.ts`: una sola URL `/sitemap.xml` con páginas estáticas, categorías, productos publicados (con sus imágenes) y departamentos con tiendas. `lastModified` = `updatedAt` real.
- Se regenera con los mismos tags de caché que los datos; tiene respaldo de revalidación cada hora.
- `src/app/robots.ts`: producción permite todo excepto `/admin`, `/api/` y `/styleguide`; staging bloquea todo y desarrollo (localhost) sale igual que producción para que Lighthouse CI evalúe las reglas reales. Bots de IA permitidos explícitamente (doc 11), con los mismos `Disallow` (un bot con grupo propio ignora el de `*`). `/buscar` y `/cotizacion` no van en `Disallow`: llevan `noindex, follow` y el bot tiene que poder entrar a leerlo.
- Solo entran al sitemap las páginas que ya existen e indexan: cada página pública nueva se suma a `STATIC_PAGES` (`src/features/seo/sitemap.ts`) y la E2E `seo.spec.ts` comprueba que cada URL responda 200 con `index` y canónica propia (BD-092).
- Al publicar: enviar el sitemap en Google Search Console y Bing Webmaster Tools (ticket BD-096); IndexNow notifica cambios a Bing y otros (doc 11).

## 6. Redirecciones desde el sitio Joomla

**Riesgo principal de la migración:** perder las posiciones que ya tiene bolik66.com. Cada URL vieja con tráfico o enlaces debe responder **301** a su equivalente nuevo, en **un solo salto**.

Proceso (ticket BD-094):
1. **Inventario:** rastrear el sitio actual (Screaming Frog o script con `fetch` + parseo de enlaces) y exportar de Search Console las páginas con impresiones de los últimos 16 meses. Hecho con el rastreo (BD-094): `scripts/data/joomla-urls.txt`.
2. **Mapear** cada URL vieja → nueva en `src/features/seo/legacy-redirects.ts` (mapa estático, que el proxy consulta antes que la tabla) o en la tabla `Redirect` (casos sueltos, editables en el admin; una URL que el mapa ya conoce no se puede cambiar desde ahí).
3. **Implementación:**
   - Rutas `/index.php/*`, `/index.php?option=com_virtuemart&…` y `/component/virtuemart/*` → `proxy.ts` (mapa estático en memoria, sin BD).
   - Redirecciones de la tabla `Redirect` (las del admin) → también en `proxy.ts` (BD-046), con **301** (o el estado guardado) en un solo salto: el mapa vive en memoria (`server/seo/redirects.ts`), se recarga cada 60 s sin bloquear peticiones y resuelve cadenas; solo acepta destinos internos. Así no se toca la BD en cada petición. (`permanentRedirect()` en `not-found.tsx` respondería 308 y volvería dinámica la 404.)
   - Rutas que dan 404 → `NotFoundLog`: la 404 (estática) avisa con un script mínimo a `/api/not-found`, que cuenta en memoria y escribe en lote cada 30 s, con tope de 500 rutas por lote.
   - `http`, sin `www` → IIS URL Rewrite.
4. **Prueba automática** `pnpm check:redirects [--base <url>]` (sin `--base`, `NEXT_PUBLIC_SITE_URL`): lee `scripts/data/joomla-urls.txt`, hace petición a cada una y verifica: estado 301, un solo salto, al mismo sitio, a un destino del mapa que responde 200; las imágenes, 410. En CI la corre la E2E `redirecciones.spec.ts` contra el build.
5. **Después del lanzamiento:** revisar `NotFoundLog` y el informe de cobertura de Search Console cada semana durante 2 meses.

Mapa (BD-094, rastreo del 1 dic 2026: 170 páginas y 260 imágenes y archivos, en `scripts/data/joomla-urls.txt`). Por decisión del usuario se cerró con el rastreo, sin el export de Search Console: una URL con tráfico que el rastreo no encontró llega como 404 a `NotFoundLog` y se resuelve con una fila de la tabla `Redirect` desde el admin.

- **Cada URL vieja da una lista de destinos en orden:** el proxy usa el primero publicado. El último es siempre una página fija (`/productos`, `/empresas`…; lo vigila la prueba), nunca una categoría: el perfil `prod` de la semilla despublica las categorías sin productos reales, y el admin puede despublicar una. Así un producto viejo va a su ficha nueva cuando está publicada; si no, a su categoría; si tampoco, a `/productos`; siempre en un salto. Si la lista del catálogo no cargó (base caída), **302 sin caché** al último destino: ni el navegador ni Google guardan el respaldo. Las fichas del mapa son las del catálogo de ejemplo: se ajustan al cargar el catálogo real (BD-039).
- **Se ignoran** `Itemid`, mayúsculas, la barra final y las variantes de orden y página de las listas (`/by,product_name/dirDesc`, `/results,1-20`); los acentos se decodifican (`/silic%C3%B3n-de-30-ml`). Las `utm_*` pasan al destino. El 301 lleva `Cache-Control` de una hora: el destino cambia cuando se publica la ficha. El «un solo salto» se mide sobre `https://www.bolik66.com`: una URL vieja con `http` o sin `www` da antes el salto de IIS.
- **Imágenes y archivos de Joomla** (`/images/`, `/components/`, `/plugins/`, `/modules/`, `/templates/`): **410** con `noindex`, por decisión del usuario; las fotos nuevas tienen otras URLs. Excepción: `/images/catalogo.pdf` → `/productos`. La carpeta `/media/` de Joomla no pasa por el proxy (la sirve IIS, con los medios nuevos): sus archivos viejos dan 404 de IIS; el rastreo no encontró ninguno enlazado.
- **Lo que el mapa no conoce:** un producto o categoría de VirtueMart va a `/productos`; cualquier otra `/index.php/{x}` sigue a la tabla `Redirect` y, sin fila, a la 404.

| URL vieja | Destino |
|---|---|
| `/index.php` (sin componente) | `/` |
| `/index.php/productos`, `productos-nuevos`, `descargar-catalogo-com`, `fabik-productos` (Fabik mezcla lápices y marcadores) | `/productos` |
| `/index.php/boligrafos` | `/productos/boligrafos` |
| `/index.php/lapices`, `lapices-de-colores` | `/productos/lapices-y-lapices-de-colores` |
| `/index.php/crayones` | `/productos/crayones-de-cera` |
| `/index.php/marcadores-*` (cinco menús) y `tintas-para-recargar` | `/productos/marcadores` |
| `/index.php/marcadores-metalizados` | `/productos/marcadores/marcador-metalizado-bolik` (BD-085) |
| `/index.php/goma-blanca`, `goma-en-barra`, `silicon` | `/productos/pegamentos-y-silicon` |
| `/index.php/borradores`, `sacapuntas` | `/productos/borradores-y-sacapuntas` |
| `/index.php/reglas`, `tijera-escolar` | `/productos/tijeras-reglas-y-geometria` |
| `/index.php/tabla-para-escritura`, `cepillos-dentales` (era «Estuche escolar») | `/productos/tablas-y-estuches`; mientras no se publique, `/productos` |
| `/index.php/articulos-publicitarios` | `/empresas` |
| `/index.php/distribuidores` | `/donde-comprar` |
| `/index.php/contactenos`, `option=com_visforms` | `/contacto` |
| `/index.php/3-vision-y-mision` (y sus copias bajo otros menús), `/index.php/component/content/…`, `option=com_content` | `/nuestra-historia` |
| `/index.php/catalogo-2` («Actividades») | `/escuelas` |
| `/index.php/component/virtuemart/{alias}` (67 productos, con o sin `/index.php`, `-detail` o bajo su menú) | su ficha si está publicada (p. ej. `trio-ultra` → `/productos/boligrafos/bolik-ultra`), si no su categoría, si no `/productos`; los publicitarios, `/productos/articulos-publicitarios` y si no `/empresas` (el menú «Artículos publicitarios» va directo a `/empresas`: era la página del servicio de personalización) |
| `/index.php?option=com_virtuemart&…virtuemart_product_id=17` (y los demás ids rastreados) | como su alias (`17` = `trio-ultra`) |
| `/index.php?option=com_virtuemart&…virtuemart_category_id=30` (y los demás ids) | como su menú (`30` = `marcadores-fluorescentes`) |
| `/images/stories/virtuemart/product/*`, `/images/*` y demás archivos de Joomla | 410 |

## 7. Enlazado interno

- Header y footer enlazan a todas las secciones principales y a cada categoría.
- Breadcrumbs en todas las páginas excepto el inicio.
- Ficha → su categoría, productos relacionados, dónde comprar, mayoreo.
- Categoría → todas sus fichas + categorías hermanas.
- Dónde comprar → cada departamento; cada departamento → departamentos vecinos (BD-082: los 3 con tiendas más cercanos, de centro a centro).
- Escuelas ↔ kits escolares (BD-108: `/escuelas` enlaza con «Ver kits escolares» y `/kits-escolares` vuelve con la tarjeta de `/escuelas`); mayoreo ↔ empresas (BD-107: al final de cada una, una tarjeta con el `h1` y la intro de la otra, `components/layout/related-page-link.tsx`).
- Textos de enlace descriptivos ("Ver marcadores de pizarra"), nunca "clic aquí".
- Ninguna página pública a más de 3 clics de la home. Lo vigila `tests/e2e/seo.spec.ts` (BD-093): recorre el sitio desde la home y exige que cada URL del sitemap quede a 3 clics o menos, migas en todas las páginas salvo la home y ningún enlace genérico («clic aquí», «ver más»). Las páginas noindex (`/buscar`, `/cotizacion`) llevan migas visibles sin `BreadcrumbList`.

## 8. Imágenes

- `next/image` con `alt` real (obligatorio en el admin), `width`/`height` (sin CLS), `sizes` acorde al diseño. El `alt` se valida con `imageAltSchema()` (`src/lib/image-names.ts`): describe la foto, no es un nombre de archivo ni «foto 1». Si en la base queda vacío, sale el `defaultAlt` del medio o el respaldo de docs/17 §5 («{Producto} {color}, vista {n}»): ninguna foto sin `alt` (BD-097).
- Nombres de archivo descriptivos generados desde el slug: `bolik-ultra-azul-punta-a1b2c3-960.webp`. `pnpm import:media` omite las fotos con nombre de cámara o genérico (`IMG_4521.jpg`, «WhatsApp Image…») y pide la convención de docs/02 (`producto_color_vista.jpg`).
- Imágenes de producto incluidas en el sitemap: en la `<url>` de cada ficha, sus fotos visibles (las de la galería) con la URL absoluta del WebP de 1920 px.
- Formato WebP (y AVIF opcional); el LCP de cada página con `priority`.

## 9. SEO local

- **NAP idéntico** (nombre, dirección, teléfono) en el pie, en `/contacto` y en el JSON-LD `Organization`.
- Páginas por departamento con texto propio (no plantillas idénticas): cuántas tiendas hay, municipios, y por qué comprar Bolik ahí. Mínimo 120 palabras únicas por página; si un departamento no tiene contenido propio ni tiendas, no se publica. BD-082: la página de un departamento con tiendas existe, pero lleva `noindex` y queda fuera del sitemap mientras no tenga su texto (`Department.intro`, lo escribe Mercadeo en BD-120).
- La ficha de Google Business Profile de la planta la gestiona Mercadeo; el sitio solo debe coincidir con sus datos.

## 10. Velocidad como factor SEO

Las Core Web Vitals son parte de la evaluación de Google. Metas y técnicas en `docs/12-performance-y-kpis.md`. Regla práctica: **ninguna página pública sale a producción con Lighthouse móvil < 90 en Rendimiento o < 100 en SEO.**

## 11. Herramientas y verificación

| Herramienta | Uso | Cuándo |
|---|---|---|
| Google Search Console | Cobertura, rendimiento, Core Web Vitals, sitemaps, inspección de URL | Desde staging (propiedad de dominio) y semanal tras el lanzamiento |
| Bing Webmaster Tools | Igual + IndexNow; Bing alimenta a Copilot y otros asistentes | Lanzamiento |
| Prueba de resultados enriquecidos / validator.schema.org | Validar JSON-LD | Cada plantilla nueva |
| Lighthouse / PageSpeed Insights | SEO y rendimiento | En CI y antes de cada release |
| `pnpm check:redirects` | Redirecciones | Antes y después del lanzamiento |
| Screaming Frog (o script de rastreo) | Enlaces rotos, títulos duplicados, canónicas | Antes del lanzamiento y mensual |
