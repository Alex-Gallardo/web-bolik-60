# 12 · Performance y KPIs

## 1. Metas de Core Web Vitals (percentil 75, móvil, datos de campo)

| Métrica | Meta Bolik | Umbral "bueno" de Google |
|---|---|---|
| **LCP** (carga del elemento principal) | ≤ **2.0 s** | ≤ 2.5 s |
| **INP** (respuesta a interacciones) | ≤ **150 ms** | ≤ 200 ms |
| **CLS** (estabilidad visual) | ≤ **0.05** | ≤ 0.1 |
| TTFB (servidor) | ≤ 400 ms | ≤ 800 ms |
| FCP | ≤ 1.5 s | ≤ 1.8 s |

Laboratorio (Lighthouse móvil, throttling por defecto) en CI: **Rendimiento ≥ 90** en todas las páginas (BD-060, decisión del usuario: el puntaje cae por el LCP simulado de ~3.0 s; era ≥ 95 salvo la home; con BD-047 `/productos` da 0.98, categoría y `/buscar` 0.95, `/cotizacion` 0.94 y la ficha 0.93: el tope sigue en 90), **Accesibilidad ≥ 95**, **Buenas prácticas ≥ 95**, **SEO = 100**.

**LCP en laboratorio (BD-055 en la home; BD-060 en todas las páginas):** la meta de 2.0 s de esta tabla es de campo (p75 móvil, BD-126). En Lighthouse cada página tiene una guardia de regresión de **3.2 s** (las fichas de producto y `/cotizacion`, **3.5 s**: ver abajo), no de 2.0 s (`/productos` dio entre 2.0 y 3.1 s en 3 corridas). El LCP es el texto del h1 y el navegador lo pinta a los ~0.5 s, pero Lantern simula la red lenta cargándole todo lo que se pidió antes del primer pintado (~140 KB de Next/React, el JS de la página y las fuentes), y eso da 2.9–3.2 s. Lo que se probó en BD-055, con el mejor de 3 corridas:

**Fichas de producto (BD-062, decisión del usuario del 16 nov 2026):** guardia de LCP de **3.5 s**. Su LCP es la foto principal, no texto, y Lantern le suma el documento, más pesado que el de una categoría (27 KB comprimido contra 17: el contenido de la ficha y su payload RSC). Medido: 3.39 s en Lighthouse, con la foto en el navegador a los ~0.6 s (`fetchpriority="high"`, sin competir con las fotos de los otros colores). El JS (≤ 165 KB desde BD-047) y el rendimiento (≥ 0.90) son los mismos que en el resto; la ficha entra en Lighthouse CI.

**Mi cotización (`/cotizacion`, BD-106, decisión del usuario del 28 nov 2026):** guardia de LCP de **3.5 s**, como las fichas. Es la página con más JS (174.8 KB, sin cambios desde BD-083) y Lantern se lo suma al LCP: en la CI su mediana fue 3.06, 3.19, 3.30, 3.16 y 3.34 s en los PR #185 a #189, y la mejor de 3 corridas pasaba de 3.2 s al azar (BD-105 y BD-106). La meta de 2.0 s sigue siendo de campo (BD-126).

| Ajuste | LCP | Resultado |
|---|---|---|
| Base (dos fuentes precargadas) | 3.05 s | — |
| Favicon de 15 KB a 1.4 KB (sin el cuadro de 48 px) | 3.08 s | Se queda (menos bytes, sin efecto en el LCP) |
| Solo la fuente del h1 precargada | 2.96 s | Se descarta: en la CI, el texto cambia de fuente después del splash (CLS 0.002) y el LCP queda dentro de la variación entre corridas |
| Ninguna fuente precargada | 2.94 s | Se descarta: 0.02 s menos a cambio de un salto del h1 (CLS 0.023); se prefiere CLS 0 |
| Fuentes estáticas por peso | — | Se descarta: 4 o 5 archivos por ~18 KB menos |
| Throttling aplicado (`devtools`) en vez de simulado | 2.2–5.3 s | Se descarta: muy variable |

El JS propio de la home pesa poco (reproductor de video y contador: 3.8 KB; layout: 8.8 KB): diferirlo no mueve el número.

## 2. Presupuestos por página

| Página | JS inicial (gzip) | CSS (gzip) | Imágenes arriba del pliegue | Fuentes | Peticiones iniciales |
|---|---|---|---|---|---|
| Inicio | ≤ 160 KB | ≤ 25 KB | Póster ≤ 120 KB | 2 familias, ≤ 4 archivos woff2 | ≤ 25 |
| Catálogo / categoría | ≤ 165 KB | ≤ 25 KB | ≤ 6 tarjetas × 25 KB | 2 familias | categoría ≤ 25; `/productos` ≤ 35 (BD-068: 32, una foto por tarjeta, ~5 KB cada una; BD-069: 34; BD-078: 35, sin margen; BD-085: igual con 4 tarjetas más, por `lazy`) |
| Ficha | ≤ 165 KB | ≤ 25 KB | Imagen principal ≤ 90 KB | 2 familias | ≤ 27 (BD-071, BD-076) |
| Mi cotización (`/cotizacion`) | ≤ 180 KB (BD-072, BD-047, BD-029); BD-107: 175.0 KB (la pregunta del logo suma 0.2); BD-111: 176.5 KB (los componentes de formulario que comparte con `/contacto` pasan a un archivo común: uno más y 1.5 KB; quedan 1.5 KB de margen); BD-029: 178.1 KB (los íconos de los botones; los de la isla se dibujan en el servidor y la pantalla de error los lleva en sus dos chunks, `error` y `global-error`): el tope pasa a 180 KB por decisión del usuario, 8 dic 2026) | ≤ 25 KB | — | 2 familias | ≤ 25 (BD-111: 23) |
| Dónde comprar | ≤ 165 KB (+ mapa diferido ≤ 60 KB); BD-080: 160.8 KB; BD-081: 163.0 KB (+ mapa 44.8 KB) | ≤ 25 KB (+ CSS de Leaflet diferido, 2.7 KB) | — | 2 familias | ≤ 25 (BD-080 y BD-081: 20) |
| Un departamento (`/donde-comprar/{slug}`, BD-082) | ≤ 165 KB (+ mapa diferido); BD-082: 161.0 KB (sin precarga de `/donde-comprar` en las migas: con ella, 169.7) | ≤ 25 KB | — | 2 familias | ≤ 25 (BD-082: 21) |
| Escuelas | ≤ 165 KB; BD-105: 160.0 KB (el formulario diferido; con él en la carga, 167.2); rendimiento 0.93 en la CI, tope 0.90 (desvío aceptado del ≥ 0.95 del ticket) | ≤ 25 KB | ≤ 150 KB | 3 familias (incluye Baloo 2, sin precarga) | ≤ 28 (BD-105: 22; Lighthouse CI aplica el tope común de 25) |
| Mayoreo (BD-106) | ≤ 165 KB; BD-106: 160.0 KB (formulario diferido; el botón de las tarjetas sin tailwind-merge en el navegador: con `cn`, 169.0); BD-107: 160.2 KB (el nombre del botón con la cantidad) | ≤ 25 KB | ≤ 6 tarjetas × 25 KB | 2 familias | ≤ 25 (BD-106: 21) |
| Nuestra historia (BD-109) | ≤ 165 KB; BD-109: 156.4 KB (con el `CountUp` de la franja de cifras, que salió con BD-059: 155.0 KB; con los efectos de mouse de BD-079: 156.5 KB; el póster sin el componente `Image`) | ≤ 25 KB | póster de la planta (`getImageProps` + `<img>`, diferido, sin `priority`: con el componente `Image`, Turbopack partía un chunk común y todas las páginas pedían un archivo más) | 2 familias | ≤ 25 (BD-109: 22) |
| Preguntas frecuentes (BD-110) | ≤ 165 KB; BD-110: 159.6 KB (el buscador y las anclas, una isla pequeña sobre la lista del servidor, sin el motor de `/buscar`) | ≤ 25 KB | sin imágenes | 2 familias | ≤ 25 (BD-110: 21) |
| Contacto (BD-111) | ≤ 170 KB (tope propio, decisión del usuario del 30 nov 2026: la página existe para su formulario); BD-111: 166.0 KB con el formulario directo (diferido midió 167.0: va justo debajo del hero y se descargaba al cargar igual) | ≤ 25 KB | mapa estático solo si hay imagen (`getImageProps` + `<img>`, diferido); sin librerías de mapa | 2 familias | ≤ 25 (BD-111: 22) |
| Legales (`/legal/{slug}`, BD-112) | ≤ 165 KB; BD-112: 154.0 KB (el texto es Markdown pintado en el servidor: 0 KB propios). Con BD-112 todas las páginas piden un archivo común menos (~0.7 KB): Turbopack reagrupó un chunk | ≤ 25 KB | sin imágenes | 2 familias | ≤ 25 (BD-112: 19) |
| Kits escolares (BD-108) | ≤ 165 KB; BD-108: 156.8 KB (el botón descarga zustand al primer toque) | ≤ 25 KB | sin imágenes | 2 familias | ≤ 25 (BD-108: 21) |
| Empresas (BD-107) | ≤ 165 KB; BD-107: 157.1 KB (sin formulario: el de `/cotizacion`) | ≤ 25 KB | ≤ 6 tarjetas × 25 KB | 2 familias | ≤ 25 (BD-107: 21) |

**JS común más liviano (BD-047, 23 nov 2026).** Medido el JS de `/productos`: Next y React son ~134 KB comprimidos en 6 archivos; el layout entero (header, contador, buscador, menús, avisos, revelado, entrada de página) es un solo archivo de 9.5 KB, y 3.5 de ellos son `next/link`, que cualquier página con enlaces necesita. Lo que más pesaba eran las **cabeceras**: Next mandaba la CSP y las demás cabeceras de documento también en cada `.js` (~1.7 KB por archivo, ~0.8 KB de ellas inútiles en un script). Ahora la CSP, `Permissions-Policy`, `X-Frame-Options` y COOP van solo en documentos; `nosniff` y `Referrer-Policy`, en todo (`next.config.ts`, docs/15 §6). En producción IIS sirve `/_next/static` y `/media` sin pasar por Next (docs/15 §4): esas respuestas nunca las llevaron, así que la CI ahora mide lo mismo que recibe el visitante. Además, las islas del header importan sus textos de `content/header.ts` y no todo `content/ui`, y el contador no usa `cx` (clsx): −1 KB en el archivo del layout.

| Página (Lighthouse, transferido) | Antes | BD-047 | Tope nuevo |
|---|---|---|---|
| Inicio (rendimiento 0.81–0.90) | 162.2 KB | 153.9 KB | 160 KB (antes 165) |
| `/productos` y categoría | 166.9 KB | 158.3 KB | 165 KB (antes 170) |
| Ficha | 169.1 KB · 26 pet. | 161.0 KB · 26 pet. | 165 KB · 26 pet. |
| `/buscar?q=` | 169.1 KB | 160.6 KB | 165 KB |
| `/cotizacion` | 182.6 KB | 173.6 KB | 178 KB (antes 186) |

El 404 (sin código propio, fuera de Lighthouse CI) queda en ~140 KB. Rendimiento (mejor de 3 corridas locales): `/productos` 0.98, categoría y `/buscar` 0.95, `/cotizacion` 0.94, ficha 0.93: el tope sigue en 0.90 porque la ficha y `/cotizacion` no llegan a 0.95 en todas las corridas. Las 26 peticiones de la ficha siguen: el mapa de `import()` del layout no volvió al chunk común.

**Formularios públicos con Server Actions (BD-076, 24 nov 2026).** Pasó lo que anticipaba la nota siguiente: los formularios de escuelas, distribuidores y contacto llaman a su Server Action desde el navegador, y Turbopack sacó el cliente de Flight de React del chunk común a su propio archivo (en develop iba dentro de un chunk de 166 KB; ahora son 138 + 28.5 KB sin comprimir). Comparado con un build de develop: una petición más en cada página pública, con el JS casi igual (ficha 161.8 KB, `/cotizacion` 174.7 KB, confirmación 154.6 KB, home 154.6 KB). Cargar la acción con `import()` al enviar no lo evita. Decisión del usuario: la ficha admite 27 peticiones (categoría, 25; el resto, menos). La alternativa descartada era enviar por `fetch` a route handlers en vez de Server Actions (fuera de la convención de CLAUDE.md). Para BD-115 ya no cuesta nada más: el archivo ya está separado.

**Primera isla cliente del admin (medido en BD-047 para BD-115).** Una isla del admin sin Server Actions (botón, avisos, `next/link`) no cambia el JS público. Una que llama a una Server Action desde el cliente (`useActionState`, como el primer login de BD-114) hace que Turbopack saque el cliente de Flight de React (~7.6 KB, código del framework) a su propio archivo compartido: **+0.3 KB y una petición más en cada página pública** (~1.5 KB en Lighthouse). Los topes de KB ya tienen margen para eso; el de peticiones no (la ficha pasaría a 27, el resto a ≤ 25 sigue cabiendo): BD-115 decide entre formularios del admin que envían sin isla (`<form action={…}>` desde el servidor, como el login actual) o subir ese tope.

**Formulario de `/cotizacion` (BD-072, decisión del usuario, 18 nov 2026).** Medido con esbuild: React Hook Form + resolver + `zod/mini` = 19 KB gzip; `zod/mini` solo = 6.2 KB; Zod completo, ~92 KB. Sin margen (la parte común ya ocupa ~166 KB), el formulario valida sin React Hook Form, con un esquema `zod/mini` compartido con la Server Action (`features/quote/schema.ts`). Turbopack no recorta `zod/mini` como esbuild (~25 KB gzip en el navegador), así que el esquema se descarga al primer uso del formulario (foco o envío) y no cuenta en el JS inicial. Lo propio de la página (store, lista, controles, textos) queda en ~18 KB: 185.2 KB en total. Tope propio de **186 KB** para `/cotizacion` (página `noindex`); BD-047 lo bajó a 178 KB. Lighthouse CI la mide sin la categoría SEO (es `noindex` a propósito).

**Buscador (BD-066).** En el JS común solo entra el ícono del header con su atajo (`search-link.tsx`); el diálogo, Radix, Fuse.js y el índice (`/api/search-index`) se descargan al usar el buscador. `/buscar?q=` se pinta completa en el servidor (proxy.ts → `/buscar/-{q}`) y Next la guarda en su caché en memoria (LRU, 50 MB por defecto): nada en disco. Lighthouse CI la mide con 165 KB (170 hasta BD-047) y sin la categoría SEO (es `noindex`).

**Mensajes del sistema fuera del JS común (BD-073, 18 nov 2026).** La pantalla de error de Next (`error.tsx`, `global-error.tsx`) se carga en todas las páginas e importaba todo `content/feedback.ts`: cada mensaje nuevo pesaba en el sitio entero. Ahora usa `content/feedback-system.ts` (los mismos textos, expuestos como `feedback.system`): −3.9 KB gzip en todas las páginas. Medido: home 161.5 KB, `/productos` 166.2 KB, ficha 168.4 KB, `/cotizacion` 181.8 KB. Los topes de home y ficha vuelven a 165 y 170 KB; siguen las 26 peticiones de la ficha (BD-071) y los 186 KB de `/cotizacion` (BD-072).

**Drawer de la cotización (BD-071, 17 nov 2026).** El drawer se descarga al abrirlo (25.4 KB: su chunk con el store, 13.0 KB, y Radix Dialog, 12.7 KB), pero su anfitrión y el clic del contador van en el header: ~0.4 KB comprimidos en todas las páginas. Al crecer el chunk común, Turbopack separa el mapa de los `import()` del layout en otro archivo (339 B, pero una petición más: ~1.6 KB transferidos con sus cabeceras), y no se pudo evitar desde el código (con el `import()` en el header o en `FeedbackHost`, igual). En develop la ficha estaba a 31 bytes del tope: queda en 172.2 KB y 26 peticiones, y la home en 165.2 KB. Ajuste mínimo de los topes: home 165.5 KB, ficha 172.5 KB y 26 peticiones; «Mi cotización (n)» en la barra móvil quedó fuera (el ticket lo condicionaba al presupuesto). BD-047 los devuelve a 165 y 170 KB (resultado de BD-047: 160 y 165 KB; las 26 peticiones siguen).

**Resto de páginas a 170 KB (BD-060, decisión del usuario, 14 nov 2026).** Con el layout del sitio completo (header con menú y contador, pie, flotantes, avisos, revelado), la parte común ya ocupa unos 160 KB en cualquier página: el 404, sin código propio, ronda 151 KB y `/productos` queda en 167.4 KB (sus filtros suman ~4 KB). Por eso el tope del resto pasa de 150 a 170 KB (también la ficha, que era de 155). BD-047 aligera el JS común del layout para volver a bajarlo (resultado: 165 KB). En `/productos`, `ProductCard` dejó de usar el componente `Image` (cliente) y pasa por `getImageProps`: −6.5 KB en la página y −1.4 KB en la home.

**Por qué estos números (BD-015, 3 nov 2026).** La guía original pedía 120 KB en la home y 100 KB en el resto, pensando en un runtime de Next de ~100 KB. Con Next 16.4.3 + React 19.3, una app **vacía** ya carga 132 KB gzip y nuestra home sin código de cliente, 146 KB transferidos (Lighthouse cuenta también las cabeceras). Se mantuvo el margen que daba la guía sobre el runtime: ~+20 KB en la home (hero, splash, drawer) y ~+10 KB en la ficha; en el resto la guía no dejaba margen y aquí queda una holgura mínima (+4 KB). JS inicial = todo script que se descarga mientras Lighthouse mide la carga, **incluidos** los chunks de `dynamic()` que cargan al montar o en ocioso (splash, drawer); solo queda fuera lo que se carga al interactuar (clic, scroll a la sección). Al actualizar Next o React, medir de nuevo el runtime (app vacía) y ajustar si cambia.

Verificación: `pnpm analyze` (bundle analyzer) y `pnpm lhci` con las aserciones de `lighthouse.config.cjs` (JS, CSS, fuentes y peticiones de esta tabla).

## 3. Checklist de rendimiento

### Servidor y red
- [ ] Páginas públicas prerenderizadas (sin consultas a BD en la petición).
- [ ] IIS con **HTTP/2**, TLS 1.2+, compresión **Brotli** (o gzip) para HTML, JS, CSS, JSON, SVG, TXT.
- [ ] `/_next/static/*` y `/media/*` con `Cache-Control: public, max-age=31536000, immutable`.
- [ ] HTML con `Cache-Control` que permita revalidar (lo gestiona Next).
- [ ] `preconnect` solo a dominios que se usan arriba del pliegue (ninguno en el MVP: todo es propio).

### HTML, CSS y JS
- [ ] Server Components por defecto; cada `"use client"` justificado.
- [ ] `dynamic(() => import(...))` para: mapa, buscador (Fuse), drawer de cotización (al primer clic), diálogos, Motion, PDF.
- [ ] Analítica con `@next/third-parties` o `next/script` `strategy="afterInteractive"`/`"lazyOnload"`; Clarity con `lazyOnload`.
- [ ] Sin librerías de iconos completas (importar ícono por ícono).
- [ ] Tailwind sin CSS sin usar (v4 lo hace automáticamente); CSS crítico en línea lo maneja Next.
- [ ] Sin `useEffect` que cambie el layout tras la carga (CLS).

### Fuentes
- [ ] `next/font/google` (autohospedadas), `display: "swap"`, `subsets: ["latin"]`, `adjustFontFallback` activo (reduce CLS).
- [ ] Solo los pesos usados: Bricolage 700/800, DM Sans 400/500/700 (o variable), Baloo 2 700/800 solo en escuelas.

### Imágenes y video
- [ ] `next/image` siempre; `sizes` exactos; `priority` solo en el LCP; `loading="lazy"` en el resto (por defecto).
- [ ] Formato WebP (AVIF opcional), 6 anchos generados al subir; `placeholder="blur"` con `blurDataURL`.
- [ ] Contenedores con proporción fija (`aspect-ratio`) para evitar CLS.
- [ ] Video por capítulos (sección 3 desde BD-056): póster y video tras `load` y al entrar la sección en pantalla; sin video con Save-Data o 2g/3g; `preload="none"` en capítulos no activos. El LCP de la home es el texto del h1 del hero de bienvenida (BD-057): se pinta desde el primer cuadro, sin animación; el logo es un SVG en línea y las decoraciones también. Los efectos del puntero (BD-057) no entran en la carga: una isla de menos de 1 KB espera el primer movimiento del mouse y recién ahí pide `hero-pointer-effects.ts` (Lighthouse nunca mueve el mouse).
- [ ] Se precargan las dos fuentes del sitio (Bricolage y DM Sans); Baloo 2, no (BD-055).
- [ ] Mapa estático (imagen) en `/contacto`; mapa interactivo solo en `/donde-comprar` y al entrar en pantalla.

### Interacción (INP)
- [ ] Manejadores de clic livianos; trabajo pesado con `startTransition` o diferido.
- [ ] Búsqueda con *debounce* de 120 ms; índice cargado al enfocar, no al cargar.
- [ ] Filtros del catálogo sin peticiones al servidor (datos en la página).
- [ ] Animaciones solo con `transform`/`opacity` (doc 09).

## 4. Analítica: eventos (GA4)

Nombres en `snake_case`. Implementación en `src/features/analytics/track.ts` con una función `track(event, params)` que envía a GA4; los clics salientes van además a `/api/beacon` (tabla `OutboundClick`) desde el script en línea de BD-083 (abajo). Desde BD-075 existe en su versión mínima: deja el evento en `window.dataLayer` (sin scripts ni red); BD-125 conecta GA4 a esa cola. Ya se manda `quote_submit`, y desde BD-076 `school_request_submit`, `distributor_submit` y `contact_submit`.

**Clics salientes (BD-083).** Un script en línea del layout del sitio (`features/analytics/outbound-script.ts`, sin JS de React) escucha los clics (también el clic medio) en los enlaces `a[data-event]` de `retailer_click`, `maps_click` y `whatsapp_open` que salen del sitio, y manda a `/api/beacon` con `navigator.sendBeacon` el evento, los `data-*` del enlace (`retailer`, `store`, `department`, `sku`, `context`) y la ruta sin query. La ruta valida con Zod, rechaza más de 2 KB con 413, ignora (204) los avisos de otro sitio, inválidos, con una tienda, departamento o SKU que no existen o de más de 60 por minuto desde una IP, y guarda una fila en `OutboundClick` (la ruta sin folios ni búsquedas: `/cotizacion/enviada/{folio}` se guarda como `/cotizacion/enviada`) (`kind` retailer, maps o whatsapp; `target` la tienda, `google_maps` o el contexto de WhatsApp; tienda, departamento y variante por su slug o SKU; móvil o escritorio por `Sec-CH-UA-Mobile`). Con `DATA_SOURCE=fixtures` no guarda nada. El `dataLayer` (GA4) de esos clics llega con BD-125 y BD-127.

| Evento | Cuándo | Parámetros |
|---|---|---|
| `hero_chapter_view` | Cambia el capítulo del hero (por clic) | `chapter` |
| `hero_cta_click` | Clic en CTA del hero de bienvenida (BD-057; antes el hero principal) o de la sección de video | `chapter` (`principal` en el hero de bienvenida; la clave del capítulo en el video), `cta` (`productos`/`mayoreo` en el hero de bienvenida; `principal`/`secundario` en el video) |
| `solution_click` | Tarjeta de público en home | `audience` |
| `category_click` | Tarjeta de categoría | `category` |
| `search_open` / `search` / `search_no_results` | Buscador | `query`, `results` |
| `product_view` | Carga de ficha | `product`, `sku` |
| `color_select` | Cambio de color | `product`, `sku` |
| `pack_select` | Cambio de presentación | `product`, `packaging` |
| `quote_add` | Agregar a cotización | `item_type`, `sku`, `packaging`, `quantity`, `source` (BD-108: un kit lleva `data-item-type="kit"` y su slug en `data-kit`, sin `sku`; `source` «kits») |
| `quote_remove` | Quitar línea | `sku` |
| `quote_open` | Abrir drawer o página | `lines` |
| `quote_form_start` | Primer campo tocado | `customer_type` |
| `quote_submit` | Envío exitoso (**conversión**) | `lines`, `customer_type`, `department` |
| `quote_error` | Error al enviar | `reason` |
| `school_request_submit` | Solicitud de visita (**conversión**) | `level`, `department` |
| `distributor_submit` | Solicitud de distribuidor (**conversión**) | `business_type`, `department` |
| `contact_submit` | Mensaje de contacto | `subject` |
| `whatsapp_open` | Abrir WhatsApp (**conversión secundaria**) | `context` (`product`/`quote`/`general`), `sku` |
| `retailer_click` | Clic a Walmart/La Torre (**conversión secundaria**) | `retailer`, `sku` |
| `maps_click` | "Cómo llegar" | `store`, `department` |
| `store_filter` | Cambio de departamento | `department` |
| `store_locate` | Usar mi ubicación (BD-081; nunca la posición) | `result` (`ok`, `denegado`, `error`, `lejos`, `sin-soporte`), `department` (solo con `ok`) |
| `pdf_download` | Ficha técnica PDF | `sku` |
| `dimension_open` | Diagrama de medidas | `part` |
| `splash_skip` | Saltar splash | — |

Sin datos personales en los eventos (nunca nombre, teléfono ni correo).

## 5. KPIs

### Negocio (los que se reportan a Gerencia)

| KPI | Definición | Fuente | Meta inicial* |
|---|---|---|---|
| Cotizaciones recibidas | `QuoteRequest` creadas / semana (sin spam) | BD | Línea base en 4 semanas; luego +10 % mensual |
| Tasa de envío de cotización | `quote_submit` / `quote_open` | GA4 | ≥ 30 % |
| Cotizaciones ganadas | `status = ganada` / cerradas | BD (Ventas actualiza) | Línea base |
| Clics a puntos de venta | `retailer_click` + `maps_click` / mes | BD (`OutboundClick`) + GA4 | Línea base; +15 % en temporada escolar |
| Conversaciones de WhatsApp | `whatsapp_open` / mes | GA4 + BD | Línea base |
| Solicitudes de escuelas | `SchoolVisitRequest` / mes | BD | ≥ 10 en enero–febrero |
| Solicitudes de distribuidor | `DistributorApplication` / mes | BD | ≥ 3 / mes |
| Tráfico orgánico | Clics desde Google | Search Console | +50 % a 3 meses vs. sitio actual |
| Palabras clave en top 10 | De la lista del doc 10 §1 | Search Console | 10 de 15 a 6 meses |
| Tráfico desde IA | Sesiones del canal "IA" | GA4 | Medir desde el lanzamiento |

\* Las metas iniciales se ajustan con Gerencia y Ventas tras 4 semanas de datos reales.

### Técnicos

| KPI | Meta | Fuente |
|---|---|---|
| LCP / INP / CLS p75 móvil | 2.0 s / 150 ms / 0.05 | Search Console (CrUX), RUM con `useReportWebVitals` |
| Lighthouse móvil en CI | ≥ 95 / 95 / 95 / 100 | Lighthouse CI |
| Disponibilidad | ≥ 99.5 % mensual | Monitor de disponibilidad |
| Errores 5xx | < 0.1 % de peticiones | Logs |
| 404 desde URLs viejas | 0 con tráfico | `NotFoundLog`, Search Console |
| Cotizaciones con `erpStatus = error`, o `pendiente` > 24 h | 0 | Dashboard admin |
| Tiempo de build | < 5 min | CI |

### RUM (datos reales de usuarios)
`src/app/(site)/web-vitals.tsx` con `useReportWebVitals` envía LCP, INP, CLS, TTFB a GA4 como eventos (`web_vital`, con `name`, `value`, `rating`, `path`). En GA4 se crea un informe por página.

## 6. Dashboard del admin

Tarjetas (últimos 7 y 30 días, comparadas con el periodo anterior):
- Cotizaciones nuevas, en proceso, ganadas.
- Solicitudes de escuelas y distribuidores.
- Clics a tiendas por cadena y por departamento (top 5).
- Clics a WhatsApp.
- Productos más agregados a cotizaciones (top 10).
- Cotizaciones con error de envío a SAP (con botón reintentar).
- Última sincronización del catálogo.
- 404 más frecuentes (con "Crear redirección").
