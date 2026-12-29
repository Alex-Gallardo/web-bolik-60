# 06 · Vistas

Estructura de cada vista del sitio público y del admin. Las animaciones mencionadas (`A-xx`) están detalladas en `docs/09-animaciones.md`; los eventos de analítica (`ev:`) en `docs/12-performance-y-kpis.md`; los textos en `docs/17-copys.md`.

## 1. Mapa del sitio

```mermaid
flowchart TB
  HOME["/ Inicio"]
  HOME --> PROD["/productos"]
  PROD --> CAT["/productos/[categoria]"]
  CAT --> PDP["/productos/[categoria]/[producto]"]
  PDP --> PDF["…/ficha/[sku] PDF"]
  QR["/p/[codigo] QR"] -.->|301| PDP
  HOME --> DC["/donde-comprar"]
  DC --> DEP["/donde-comprar/[departamento]"]
  HOME --> ESC["/escuelas"]
  HOME --> MAY["/mayoreo"]
  HOME --> EMP["/empresas"]
  HOME --> KIT["/kits-escolares"]
  HOME --> HIS["/nuestra-historia"]
  HOME --> FAQ["/preguntas-frecuentes"]
  HOME --> CON["/contacto"]
  HOME --> BUS["/buscar (noindex)"]
  HOME --> COT["/cotizacion (noindex)"]
  COT --> ENV["/cotizacion/enviada/[folio] (noindex)"]
  HOME --> LEG["/legal/privacidad · /legal/terminos"]
  SG["/styleguide (noindex)"]
  ADM["/admin (privado)"]
```

## 2. Estructura global (todas las páginas públicas)

```text
┌──────────────────────────────────────────────┐
│ Enlace "Saltar al contenido" (visible al foco)│
│ Splash (solo 1.ª visita de la sesión) A-01   │
├──────────────────────────────────────────────┤
│ Header sticky: Logo · Menú · Buscar ·        │
│ Mi cotización (contador) · Cotizar           │
├──────────────────────────────────────────────┤
│ <main id="contenido"> (PageEnter A-02)       │
│   Breadcrumbs (excepto home)                 │
│   Secciones de la página                     │
│   CTA final de página                        │
├──────────────────────────────────────────────┤
│ Footer                                       │
├──────────────────────────────────────────────┤
│ Flotantes: WhatsApp (desktop) · barra de     │
│ acciones (móvil) · Drawer "Mi cotización"    │
│ Toaster · FriendlyDialog                     │
└──────────────────────────────────────────────┘
```

### Header
- **Móvil (< 1024 px):** logo a la izquierda; a la derecha Buscar, Mi cotización (con contador) y menú hamburguesa. El menú abre un **sheet** desde la derecha (A-08) con: Productos, Soluciones (Colegios, Universidades, Empresas, Librerías, Distribuidores), Bolik en tu escuela, Dónde comprar, Historia, Contacto, y un botón grande "Cotizar al por mayor".
- **Desktop:** logo · navegación central (Productos con mega-menú de líneas, Soluciones, Escuelas, Dónde comprar, Historia) · Buscar · Mi cotización · botón "Cotizar al por mayor".
- Sticky con fondo blanco; al hacer scroll hacia abajo se compacta (altura 72 → 60 px, A-07); nunca se oculta (la cotización debe estar siempre a mano).
- `top: env(safe-area-inset-top)`; altura reservada para evitar CLS.

### Footer
- Logo, frase de marca y "Una marca de Grupo K-66".
- Columnas: Productos (líneas), Soluciones, Bolik (historia, escuelas, preguntas frecuentes), Contacto.
- **NAP consistente** (mismo texto en todo el sitio y en JSON-LD): dirección 6a. Avenida 6-31, zona 2, San José Villa Nueva, Guatemala · PBX (502) 6628-2600 · horario.
- Redes sociales, enlaces legales, "Hecho en Guatemala desde 1966".

### Flotantes
- **WhatsApp (desktop):** botón circular abajo a la derecha; abre `WhatsAppSheet` con mensaje contextual (página/producto actual). Hasta BD-067 es un enlace a `wa.me` con el mensaje general prellenado.
- **Barra móvil:** fija abajo con 2 botones: WhatsApp y Cotizar. Respeta `safe-area-inset-bottom`. Se oculta cuando el teclado o un sheet están abiertos. «Mi cotización (3)» en lugar de «Cotizar» queda para BD-071 si el presupuesto de JS lo permite (el contador ya está siempre en el header).
- **Volver arriba:** botón redondo pasada una pantalla (encima del de WhatsApp o de la barra) y enlace en el pie.
- El pie reserva abajo el alto de los flotantes: al final de la página nada queda debajo de ellos.
- **Drawer de cotización:** desde la derecha en desktop, desde abajo (bottom sheet) en móvil.

## 3. Vistas públicas

### 3.0 Splash (primera visita)
- Fondo `--navy` con puntos sutiles, logo al centro que se dibuja (trazo de tinta) y aparece la frase "60 años · 1966–2026". Duración total **2 s**, luego se desvanece y revela el hero.
- Solo la **primera visita de la sesión**; no aparece al navegar entre páginas ni al volver. Se puede saltar con clic, toque o Escape. Con `prefers-reduced-motion`: fundido de 400 ms.
- El HTML del hero ya está debajo: no retrasa el contenido para Google ni el LCP. Detalle técnico en `docs/09-animaciones.md#splash`.

### 3.1 `/` Inicio
**Busca posicionar:** "Bolik", "lapiceros Bolik", "útiles escolares Guatemala", "fábrica de lapiceros Guatemala".
**Render:** estático · **JSON-LD:** `Organization`, `WebSite` (con `SearchAction`), `FAQPage`.
**Title:** `Bolik · Útiles escolares y de oficina hechos en Guatemala desde 1966`

| # | Sección | Contenido y componentes | Móvil | Desktop | Animación |
|---|---|---|---|---|---|
| 1 | **Hero de bienvenida** (BD-057; antes el hero principal de BD-056) | `WelcomeHero` sobre navy fijo, a pantalla completa y debajo del header, que es transparente encima (controles blancos y «Cotizar» amarillo) hasta bajar 80 px; sin JS, el header de siempre. La continuación del splash: el wordmark BOLIK® con su trazo amarillo en el centro (donde estaba el del splash), una órbita de tres puntos y decoraciones de escritura en bucle; chip "60 años · Hecho en Guatemala"; el único `h1` "De la materia prima a *tu primer trazo.*" (la segunda parte en amarillo); CTA "Ver productos" y "Cotizar por mayor". Con mouse: cursor propio (la pluma Bolik) y efectos del puntero. El LCP es el texto del `h1` | Logo, chip, `h1` y CTA apilados; 3 decoraciones y la órbita | Lo mismo centrado, el logo más grande (×1.6 en md, ×2 desde lg); 7 decoraciones e indicador de bajar | A-15 aterrizaje, A-16 decoraciones, A-17 cursor |
| 2 | **Franja de marca** | `StatsBand` (BD-059) sobre `paper`, con bordes ondulados que se montan sobre las secciones vecinas y un trazo de crayón encima de cada unión (sin corte recto): tres lugares con dos frases cada uno, que se turnan cada 4 s sin fin (BD-087), con su ícono (manos, «60» dibujado y personas; planta, lápiz y reciclaje), de `content/home.ts`. Botón de pausa abajo a la derecha. Sin JS, con movimiento reducido y al imprimir se ven las seis. Las cifras de `SiteStat` ya no salen aquí | Apilada, íconos alineados | 3 columnas desde 768 px con divisores; una línea desde 1024 | A-24 se escribe sola, A-25 y A-27 reacción al mouse, A-26 colores en movimiento (BD-079), A-28 frases por turnos (BD-087), A-39 trazos |
| 3 | **Así nace un Bolik** (video por capítulos, BD-050) | `VideoHero`: video de fondo + capa oscura; título (`h2`), texto y CTA que cambian por capítulo (BD-084); 4 pestañas Planta · Aula · Oficina · Librería con barra de progreso. Póster y video se piden después de `load` y al entrar la sección en pantalla | Video vertical 4:5 (hoy solo Planta, BD-084) o solo póster; pestañas con scroll horizontal; CTA a ancho completo | Video 16:9 (Planta: fabricación del lapicero en 3D, 36 s, BD-084); texto a la izquierda, pestañas abajo | A-10 crossfade, A-12 cambio de texto, A-13 progreso |
| 4 | **Soluciones** | "Un Bolik para cada etapa": 5 notas adhesivas de color (BD-086: hoja torcida, esquina doblada y dibujo; Colegios, Universidades, Empresas, Librerías, Distribuidores) que llevan a su página o abren cotización | Carrusel con *scroll snap* | 5 columnas (3 desde 1024 px) | A-21 reveal escalonado, A-42 se pega, A-43 hover |
| 5 | **Catálogo destacado** | Buscador grande + chips de línea + 8 `CategoryCard` | 2 columnas | 4 columnas | A-21, A-30 |
| 6 | **Bolik Ultra** | `ProductSpotlight`: ilustración/foto, 4 beneficios, chips de color con código, CTAs "Ver ficha" y "Dónde comprar" | Apilado | 2 columnas | A-31 cambio de color |
| 7 | **Bolik en tu escuela** (estilo infantil) | Fondo `sun`, título en Baloo 2, 3 cifras, 4 actividades en tarjetas inclinadas, CTA "Lleva Bolik a tu escuela" | 1 columna | 4 columnas | A-40 tarjetas, A-41 garabatos |
| 8 | **Mayoreo y empresas** | 2 tarjetas grandes: Librerías y distribuidores (azul) · Empresas y universidades (navy) | Apiladas | 2 columnas | A-21 |
| 9 | **Dónde comprar** | Selector de departamento (lleva a `/donde-comprar/[dep]`), botones Walmart y La Torre, 4 tiendas destacadas | Apilado | 2 columnas | A-21 |
| 10 | **Kits escolares 2027** | 3 `KitCard` (si están publicados) | Carrusel | 3 columnas | A-21 |
| 11 | **Historia** | 4 hitos verificados + enlace "Conoce nuestra historia" | Línea vertical | Línea horizontal | A-50 trazo de línea |
| 12 | **Preguntas frecuentes** | 6 preguntas (scope `home`) en acordeón | — | Centrado 860 px | A-35 acordeón |
| 13 | **CTA final** | "¿Compras por mayor?" + Cotizar + WhatsApp | — | — | — |

**Eventos:** `hero_chapter_view`, `hero_cta_click`, `solution_click`, `category_click`, `search_open`, `spotlight_click` (Ver ficha del producto estrella), `retailer_click`, `quote_open`.

### 3.2 `/productos` Catálogo
**Busca posicionar:** "útiles escolares Bolik", "catálogo Bolik".
**Render:** estático, filtros en cliente · **JSON-LD:** `CollectionPage` + `ItemList` + `BreadcrumbList`.

1. Encabezado: breadcrumbs, `h1` "Catálogo Bolik", bajada, buscador.
2. Barra de filtros sticky bajo el header: **Línea** (Escritura, Escolar, Arte, Oficina), **Uso** (Escolar, Oficina, Manualidades), **Color** (cuando aplica). En móvil, botón "Filtros" que abre un sheet con contador de resultados en vivo.
3. Resultados: grilla de `ProductCard` (foto 1:1 sobre blanco, línea con su punto de color, nombre, colores disponibles como puntos con su resumen —«3 colores»—, «Ver producto» con la flecha en un círculo y, si no es Bolik, la marca del grupo sobre la foto; en la página de categoría no se repite la línea; efecto A-37 y A-38, BD-019). Contador "12 productos".
4. Estado vacío amable: "No hay productos con esos filtros" + botón "Quitar filtros".
5. Bloque SEO al final: texto corto sobre la marca y enlaces a cada categoría.

Los filtros se reflejan en la URL (`?linea=escolar&uso=oficina`) con `history.replaceState` para poder compartir, pero la URL **canónica** es siempre `/productos` (sin parámetros). Animación: A-22 reordenar grilla, A-32 sheet de filtros.

### 3.3 `/productos/[categoria]` Categoría
**Busca posicionar:** "marcadores de pizarra Guatemala", "lápices de colores Guatemala", etc.
**Render:** estático con `generateStaticParams` · **JSON-LD:** `CollectionPage`, `ItemList`, `BreadcrumbList`, `FAQPage` (si hay FAQs).

1. Breadcrumbs · `h1` con el nombre de la categoría + palabra clave ("Marcadores para pizarra") · bajada (`Category.shortText`).
2. Productos de la categoría (grilla).
3. "Datos clave" de la categoría (3–5 viñetas, útiles para IA).
4. Texto introductorio SEO (`Category.intro`, 150–300 palabras).
5. FAQs de la categoría.
6. CTA: Cotizar esta línea por mayor · Dónde comprar.

### 3.4 `/productos/[categoria]/[producto]` Ficha de producto
**Busca posicionar:** "Bolik Ultra", "bolígrafo Bolik Ultra azul", "PT00058".
**Render:** estático · **JSON-LD:** `Product` (con `gtin12`, `sku`, `color`, `brand`, `manufacturer`, `additionalProperty` para especificaciones; **sin** `offers` ni reseñas), `BreadcrumbList`, `FAQPage`.
**Variantes:** una sola URL por producto; el color se elige en la página y se refleja en `?color=rojo` (canónica sin parámetro).

```text
┌ Breadcrumbs ─────────────────────────────────────────────┐
├──────────────────────────────┬───────────────────────────┤
│ Galería (sticky en desktop)  │ Chip de línea             │
│  imagen principal 1:1        │ h1 Bolik Ultra            │
│  miniaturas: principal,      │ Tagline + descripción     │
│  punta, trazo, blister,      │ Selector de color (SKU)   │
│  cajilla                     │ Selector de presentación  │
│                              │ Cantidad + total unidades │
│                              │ [Agregar a mi cotización] │
│                              │ [Dónde comprar] [Walmart↗]│
│                              │ WhatsApp con contexto     │
├──────────────────────────────┴───────────────────────────┤
│ Datos clave (5 viñetas con respuesta directa)            │
│ Beneficios con íconos · Usos (chips)                      │
│ Tabs: Especificaciones · Medidas · Para distribuidores ·  │
│       Seguridad                                           │
│ Presentaciones (tarjetas) + tabla de códigos por color    │
│ Descargar ficha técnica PDF (por color)                   │
│ Preguntas frecuentes                                      │
│ Completa tu estuche (relacionados)                        │
│ CTA final                                                 │
└──────────────────────────────────────────────────────────┘
```

- **Medidas:** diagrama SVG del bolígrafo con cotas; al tocar una parte se resalta y muestra su valor (A-33). Accesible: tabla equivalente debajo.
- **Para distribuidores:** códigos de barras, medidas y peso de cajilla, caja master (100 cajillas), unidades por empaque. Botón "Cotizar por mayor".
- **Seguridad:** advertencia completa de la ficha técnica.
- En móvil, la barra inferior cambia a: "Agregar a cotización" + WhatsApp.
- **Eventos:** `product_view`, `color_select`, `pack_select`, `quote_add`, `retailer_click`, `whatsapp_open`, `pdf_download`, `dimension_open`.

### 3.5 `/p/[codigo]` Acceso por QR
En `proxy.ts` (BD-065): busca la variante por `sku` o `barcode` (normalizados: sin espacios ni guiones, en mayúsculas) y responde **301** a `/productos/{categoria}/{producto}?color={colorKey}&utm_source=qr&utm_medium=empaque`. Si no existe, la **404 amigable** con estado 404 (decisión del usuario; la 404 suma el buscador con BD-066).

### 3.6 `/buscar`
**noindex, follow.** Campo grande enfocado, resultados en vivo (Fuse.js con índice de `/api/search-index`), búsqueda por nombre, sinónimo ("lapicero" = "bolígrafo"), código SKU o código de barras. Si hay coincidencia exacta de código, muestra la tarjeta destacada "¿Buscas el Bolik Ultra Azul (PT00058)?". Sugerencias cuando no hay resultados. Atajo de teclado `/` abre el buscador en desktop.

### 3.7 `/donde-comprar`
**Busca posicionar:** "dónde comprar lapiceros Bolik", "librerías Guatemala útiles escolares".
**Render:** estático · **JSON-LD:** `ItemList` de `Store` (BD-080: municipio, departamento y país de todas; la calle y `geo` solo si `isVerified`; teléfono solo de Guatemala).

1. `h1` "Encuentra Bolik cerca de ti" + bajada.
2. Franja **Compra en línea**: Walmart Guatemala ↗, La Torre ↗ (`ev:retailer_click`).
3. Filtros: Departamento (select), buscar tienda por nombre, "Usar mi ubicación" (pide permiso; si se acepta, ordena por distancia; si se niega, mensaje amable).
4. Dos columnas en desktop: lista (cadenas primero, luego librerías) + **mapa Leaflet** que se carga solo al entrar en pantalla (A-34 pines). En móvil, lista y botón "Ver mapa" que abre el mapa a pantalla completa.
5. Cada tienda: nombre, tipo, municipio, dirección (si verificada), botones "Cómo llegar" (Google Maps) y "Comprar en línea" si aplica.
6. Enlaces a cada departamento (SEO local).
7. CTA: "¿Tienes una librería? Vende Bolik" → `/mayoreo#distribuidor`.

**Implementado (BD-080, 26 nov 2026).**
- **Título:** el `h1` es el de doc 17, «Dónde comprar Bolik».
- **Lista:** llega completa en el HTML, agrupada por departamento: un `h2` por departamento, en el orden de la base. Dentro de cada uno van primero las cadenas, luego las librerías y los distribuidores, y después por nombre.
- **Filtros:** una isla que solo oculta y muestra.
  - Departamento: su estado es el hash `#slug` y registra `store_filter`. Solo un hash que es un departamento (o ninguno) lo cambia: «Volver arriba» (`#top`) no quita el filtro. Un departamento sin tiendas deja la lista completa con el aviso `stores.noneInDepartment`.
  - Búsqueda por nombre, sin tildes.
- **Sin JavaScript:** se ve todo y el selector es un formulario GET. `/donde-comprar?departamento={slug}` (también el de la home, BD-053) da un **308** a `/donde-comprar/{slug}` (BD-082; con BD-080 era un 307 a `#slug`), con `Cache-Control` de 1 h porque el destino depende de los datos; la página es estática y no lee la query. Un departamento sin tiendas no tiene página: un **307** a `/donde-comprar#{slug}`, la lista completa con su aviso (y un 307 a su página si la lista en memoria no cargó).
- **Enlaces por departamento:** a sus páginas (BD-082). Un enlace viejo a `#slug` sigue filtrando.

**Implementado (BD-081, 27 nov 2026).**
- **Mapa:** Leaflet con los mapas de OpenStreetMap (su atribución abajo). Ninguna tienda tiene todavía coordenadas verificadas, así que hay un pin por departamento con tiendas, en su centro, con el número de tiendas; una tienda verificada con coordenadas tendrá el suyo. Tocar un pin (o Enter y Espacio con el teclado) elige su departamento, como el selector; el pin elegido queda marcado (`aria-pressed`).
- **Escritorio** (desde `lg`, solo con JS): la lista y el mapa en dos columnas; el mapa queda fijo al bajar. Se descarga cuando ya cargó la página y su lugar entra en pantalla.
- **Móvil:** «Ver mapa» abre una hoja casi a pantalla completa («Mapa de tiendas»). Tocar un pin cierra la hoja con la lista filtrada y el foco vuelve al botón.
- **«Usar mi ubicación»:** elige el departamento con tiendas más cercano (a 150 km o menos, medido a su centro o a su tienda verificada más cercana) y ordena por distancia sus tiendas verificadas. Si se niega el permiso, falla o queda lejos, avisa y pasa el foco al selector. La posición nunca sale del navegador.
- **Sin JavaScript:** ni mapa ni ubicación: la lista ocupa todo el ancho.

### 3.8 `/donde-comprar/[departamento]`
**Busca posicionar:** "útiles escolares en Quetzaltenango", "lapiceros Bolik Huehuetenango".
Una página por departamento con tiendas (se generan solo los departamentos con al menos una tienda publicada; el resto no se indexa). Estructura: `h1` "Dónde comprar Bolik en {Departamento}" · texto local (`Department.intro`) · lista y mapa centrado en el departamento · departamentos cercanos · CTA de distribuidor ("¿No hay tienda cerca? Sé distribuidor Bolik").

**Implementado (BD-082, 27 nov 2026).**
- **Indexación (docs/10 §9):** con `noindex` y fuera del sitemap mientras no tenga su texto local (`Department.intro`, varios párrafos separados por una línea en blanco); se indexa sola cuando Mercadeo lo escriba (BD-120).
- **Render:** estático (`generateStaticParams`, solo departamentos con tiendas). Con Cache Components no hay `dynamicParams`: `proxy.ts` responde un **404** real a los demás con la lista en memoria (`server/seo/catalog-routes.ts`, que ahora también tiene los departamentos con tiendas). **JSON-LD:** `ItemList` de `Store` y `BreadcrumbList`.
- **Título y `h1`:** «Dónde comprar Bolik en {Departamento}»; el de Guatemala, «…en el departamento de Guatemala», para no repetir el de `/donde-comprar`. Migas: Inicio › Dónde comprar Bolik › el título.
- **Contenido:** el texto local solo si existe; el conteo; sus tiendas (cadenas primero) con el mapa de BD-081 a zoom 9, centrado en él y con sus vecinos (otro pin lleva a su página; el suyo queda debajo de sus tiendas); los 3 departamentos con tiendas más cercanos (de centro a centro: no hay datos de vecindad); «Ver todas las tiendas» y el aviso a distribuidores.
- **Sin JavaScript:** sus tiendas en tres columnas, sin mapa.

### 3.9 `/escuelas` Bolik en tu escuela (estilo infantil)
**Busca posicionar:** "talleres de escritura para escuelas Guatemala", "actividades escolares Bolik".
Toda la página usa la sub-paleta kids y Baloo 2 en títulos.

1. Hero amarillo con garabatos SVG animados (A-41) y `h1` "¡Aprender a escribir es una aventura!".
2. Cifras grandes (escuelas visitadas, niños, útiles donados).
3. Actividades (tarjetas de color inclinadas, A-40).
4. Galería de fotos (con permisos), `loading="lazy"`.
5. Cómo funciona una visita (4 pasos numerados reales: solicitas, coordinamos fecha, visitamos, entregamos material).
6. **Formulario "Lleva Bolik a tu escuela"**: colegio, nivel, número aproximado de alumnos, departamento, municipio, nombre, teléfono o correo, mes preferido. Éxito con diálogo festivo (A-60 confeti ligero). **Implementado (BD-076):** `components/schools/school-visit-form.tsx` con `submitSchoolVisit` (folio `ESC`); teléfono y correo son dos campos, al menos uno; alumnos y mes, opcionales. La página lo monta con BD-105; mientras tanto se ve en `/styleguide/formularios`.
7. Kits escolares (enlace) y FAQ de escuelas.

**Implementado (BD-105, 28 nov 2026).** Estática, en el orden de esta lista; envuelta en `baloo.variable` (Baloo 2 en los títulos con `font-kids`, la tercera familia, solo aquí y sin precarga: con `preload: true`, Next la precargaba en todas las páginas).
- **Hero** sobre `sun`: migas, `h1`, garabato coral que se dibuja al cargar (`KidsScribble`, `.ink-draw`, A-41), la intro y «Lleva Bolik a tu escuela», que baja al formulario (`#solicitud`). Desde `lg`, cuatro figuras que flotan a la derecha del texto (`KidsFigures`, A-41, `.kids-float`, `--dur-float`), decorativas; con movimiento reducido, quietas.
- **Cifras:** las de `SCHOOL_STAT_KEYS` publicadas (A-20). Por ahora, tres de ejemplo (`sample`, pedido del usuario): no llegan a producción, donde la sección no sale hasta que Mercadeo publique las reales.
- **Cómo funciona:** los 4 pasos de doc 17 (validados por el usuario el 27 nov 2026).
- **Actividades:** las de `SchoolActivity` (A-40, `components/schools/activity-cards.tsx`, compartida con la home); las de la demo son `sample`: en producción no salen hasta tener las reales.
- **Galería:** espera fotos con permiso; no hay sección.
- **Formulario** de BD-076, **diferido** (`school-form-loader.tsx`): se descarga cuando falta poco para verlo o al tocar el botón del hero, con su alto reservado (React Hook Form, la validación y el cliente de Server Actions pasaban la página de 165 KB). Si no llega, el aviso de error del sistema con «Intentar de nuevo» y WhatsApp. El aviso sin JavaScript de doc 17 §5 (`FormNoScript`, compartido con `/cotizacion`). La vitrina de `/styleguide/formularios` sigue como ejemplo.
- **Kits escolares:** la sección de la home (`KitsSection`, título en Baloo 2) con los kits activos (`kits_enabled`). Por ahora, los 3 kits de ejemplo (pedido del usuario). Su botón y «Familias» del pie llevan a `/kits-escolares`, que llega con BD-108 (como el capítulo «Aula» del hero).
- **Preguntas frecuentes:** las de alcance `escuelas`, en acordeón con su `FAQPage`: «¿La visita tiene costo?» (No, validada por el usuario) y tres de ejemplo (`sample`). «¿Bolik visita escuelas?» se queda en la home: marcarla en dos páginas repite el `FAQPage`.

### 3.10 `/mayoreo` Librerías y distribuidores
**Busca posicionar:** "lapiceros por mayor Guatemala", "distribuidor de útiles escolares Guatemala".

**Implementado (BD-106):** `app/(site)/mayoreo/page.tsx`, estática, textos en `content/wholesale.ts`. Hero con «Cotizar por mayor» (`/cotizacion?tipo=libreria`: «Librería o tienda» ya elegido) y «Ser distribuidor» (`#distribuidor`). Después de los beneficios, **un ejecutivo por zona** (ajuste `sales_executives`; por ahora, 5 de ejemplo). Los productos salen del ajuste `wholesale_products` (por ahora, 6 de ejemplo); «Agregar a mi cotización» agrega **una cajilla de 12 del color por defecto** (o una unidad si el producto no tiene cajilla), y la tarjeta lleva a la ficha para otro color o presentación. Sin valores, esas dos secciones no salen. Formulario diferido (`DistributorFormLoader`, sobre `DeferredForm`, compartido con `/escuelas`) con el aviso sin JavaScript. FAQ: la real «¿Cómo me hago distribuidor de Bolik?» y la compra mínima de ejemplo; «¿Puedo comprar directo de fábrica?» se queda en la home (un solo `FAQPage` por pregunta).
1. `h1` "Compra Bolik por mayor, directo de fábrica".
2. Beneficios (precio por cajilla y fardo, ejecutivo por zona, preventa escolar, cotización por WhatsApp).
3. Cómo cotizar en 3 pasos (agrega productos → envía datos → recibe precio).
4. Presentaciones explicadas (blister, cajilla 12, fardo 100 cajillas).
5. Productos más pedidos por librerías (6 tarjetas con "Agregar a mi cotización").
6. `#distribuidor` **Formulario "Quiero ser distribuidor"**. **Implementado (BD-076):** `components/forms/distributor-form.tsx` con `submitDistributor` (folio `DIS`): negocio, tipo (Librería, Tienda, Distribuidor, Otro), NIT opcional, departamento, municipio, nombre y teléfono o correo (doc 17 §4). Lo monta BD-106.
7. FAQ de mayoreo.

### 3.11 `/empresas` Empresas y universidades
**Busca posicionar:** "lapiceros personalizados Guatemala", "bolígrafos con logo Guatemala".
1. `h1` "Bolígrafos personalizados con el logo de tu empresa".
2. Usos (eventos, ferias, kits de bienvenida, universidades).
3. Productos personalizables (tarjetas).
4. Proceso en 4 pasos (cotizas, envías logo, apruebas muestra digital, producimos).
5. Pedido mínimo (desde `SiteSetting`).
6. Formulario de cotización con tipo "Empresa" preseleccionado y campo "¿Tienes el logo listo?".
7. FAQ.

**Implementado (BD-107):** `app/(site)/empresas/page.tsx`, estática, textos en `content/companies.ts`. Hero con «Cotizar personalizados» (`/cotizacion?tipo=empresa`). Usos: solo los cuatro títulos (sin descripciones: doc 17 no las tiene). Productos personalizables: los publicados de «Artículos publicitarios» (por ahora, 3 de ejemplo); «Agregar a mi cotización» agrega **el pedido mínimo en unidades** del color por defecto (`quickAddItem`, compartido con `/mayoreo`). «Cómo funciona», los 4 pasos, y debajo «Pedido mínimo: {n} unidades» (ajuste `min_custom_order`; por ahora, 500 de ejemplo) con el botón de cotizar; sin ajuste, no sale. El formulario es el de `/cotizacion` (necesita productos): con «Empresa» o «Colegio o universidad» elegido aparece **«¿Tienes tu logo listo?»** (opcional; Sí, en vector · Sí, en imagen · Todavía no), que se guarda en `QuoteRequest.logoReady` y llega al correo de Ventas y a SAP. FAQ de empresas con `{pedidoMinimo}` lleno (`fillFaqPlaceholders`; sin el ajuste, la pregunta no sale). Al final, enlace a `/mayoreo` (docs/10 §7), y `/mayoreo` enlaza aquí.

### 3.12 `/kits-escolares`
Kits por nivel (Preprimaria, Primaria, Básicos y diversificado) con contenido, precio sugerido si `priceVisible`, librerías donde está disponible y botón "Cotizar para mi colegio". Si no hay kits publicados, la página muestra "Próximamente" y queda `noindex`.

**Implementado (BD-108):** `app/(site)/kits-escolares/page.tsx`, estática, textos en `content/kits.ts` (niveles y contenido, los de la home). Un `h2` por nivel con kits y un `h3` por kit: descripción, contenido, «Precio sugerido: Q125.00» solo con `priceVisible`, «Disponible en:» con sus librerías (`KitStore`, enlazadas a su tarjeta en `/donde-comprar/{departamento}#tienda-{slug}`) y **«Cotizar para mi colegio»**, que agrega 1 kit (línea tipo kit) y abre `/cotizacion?tipo=colegio` (decisión del usuario). Sin kits publicados o con `kits_enabled` apagado: «**Próximamente.** Estamos preparando los kits del ciclo 2027.», `noindex` y fuera del sitemap (así está hoy en producción). Al final, enlace a `/escuelas` (docs/10 §7).

### 3.13 `/nuestra-historia`
`h1` "60 años escribiendo con Guatemala" · línea de tiempo completa (solo hitos verificados, A-50) · "Hecho en Guatemala": la planta y el proceso (4 pasos del hero en versión ampliada) · franja de marca (BD-059) · CTA. **JSON-LD:** `AboutPage` + `Organization` con `foundingDate: "1966-06"`.

**Implementado (BD-109):** `app/(site)/nuestra-historia/page.tsx`, estática, textos en `content/history.ts`. Hero con migas, `h1` e intro de doc 17. Línea de tiempo (`components/history/timeline.tsx`, compartida con la home) con solo los hitos verificados, **revelados uno por uno sin CLS** (cada hito es su propio `data-reveal`, escalonado con `--i`; solo `opacity` y `transform`). «Hecho en Guatemala»: el texto del capítulo Planta (`HeroChapter`) con su póster si lo hay, y los pasos de fabricación del ajuste `process_steps` (por ahora, 4 de ejemplo que no llegan a producción; sin ajuste, solo el texto). Franja de marca: la de la home (BD-059), siempre en blanco. CTA «Ver productos». JSON-LD `AboutPage` con `about` hacia el `@id` de la organización.

### 3.14 `/preguntas-frecuentes`
Todas las FAQs agrupadas por tema (Productos, Dónde comprar, Mayoreo, Escuelas, Empresas) con buscador interno y anclas por pregunta. **JSON-LD:** `FAQPage`.

**Implementado (BD-110):** `app/(site)/preguntas-frecuentes/page.tsx`, estática, textos en `content/faq.ts`. Hero con migas, `h1` y la descripción de doc 17 §6; índice de temas con anclas (`#productos`…) y un grupo por tema (`Faq.topic`, la columna «Grupo» de doc 17 §7) en el orden Productos · Dónde comprar · Mayoreo · Empresas · Escuelas · **General** (decisión del usuario: General al final). Cada grupo es un `h2` con el acordeón nativo: las respuestas están en el HTML aunque estén cerradas. Cada pregunta tiene su ancla `#faq-{clave}`, que la abre al llegar o al cambiar el hash. Buscador (`components/faq/faq-search.tsx`, solo con JS): filtra pregunta y respuesta sin tildes, oculta los grupos vacíos y, sin coincidencias, avisa inline. Solo las FAQs publicadas que se ven (sin las de un producto o categoría oculta) y con los marcadores llenos (`listFaqGroups`). Cierre «¿No encontraste tu respuesta?» con Armar mi cotización y WhatsApp (si hay número). JSON-LD: `BreadcrumbList` y un solo `FAQPage` con todas las preguntas que se ven.

### 3.15 `/contacto`
Datos NAP, horario, mapa estático de la planta (imagen, no iframe), formulario de contacto (asunto, nombre, correo o teléfono, mensaje), accesos rápidos: "¿Quieres cotizar?" → cotización, "¿Eres un colegio?" → escuelas. **Formulario implementado (BD-076):** `components/forms/contact-form.tsx` con `submitContact` (sin folio ni acuse; el correo va a `MAIL_SALES_TO`). Lo monta BD-111.

**Implementado (BD-111):** `app/(site)/contacto/page.tsx`, estática, textos en `content/contact.ts`. Hero con migas, `h1` «Hablemos», la descripción de doc 17 §6 y los accesos rápidos (Armar cotización y Bolik en tu escuela). «**Escríbenos**»: el formulario de BD-076, **directo** (no diferido: va justo debajo del hero y se descargaría al cargar de todos modos; así llega en el HTML, sin hueco ni CLS) y su aviso sin JS. «**Visítanos**»: razón social, dirección, teléfono (`tel:`), horario y WhatsApp (si hay número) de los ajustes, los mismos del pie (NAP idéntico, docs/10 §11), y «Cómo llegar», que abre Google Maps con la razón social y la dirección (`maps_click`). Mapa estático: la imagen del ajuste `contact_map_image` (decisión del usuario: sin imagen no hay mapa ni hueco; hoy no la hay), con `getImageProps` + `<img>`, sin librerías de mapa ni iframe. JSON-LD: `BreadcrumbList` y `ContactPage` hacia la organización.

### 3.16 `/cotizacion` Mi cotización
**noindex.** Página completa equivalente al drawer:
1. Lista de líneas (producto, color, presentación, cantidad editable con stepper, quitar con "Deshacer" A-36).
2. Agregar más: buscador rápido de productos por nombre o código.
3. Formulario: tipo de cliente, institución, nombre, teléfono o correo (uno obligatorio), departamento, municipio, notas.
4. Botón "Enviar cotización" (estado de carga) → diálogo de éxito con folio (A-60) → redirige a `/cotizacion/enviada/[folio]`.
5. Estado vacío: ilustración, "Tu cotización está vacía" y accesos a Catálogo, Más pedidos por librerías, Kits.

### 3.17 `/cotizacion/enviada/[folio]`
**noindex, dinámica.** Confirmación con folio, resumen, qué sigue ("Un ejecutivo de {departamento} te contactará en un día hábil"), botón "Escribir por WhatsApp con mi folio", "Seguir viendo productos". Solo muestra datos si el folio coincide con la cookie de la sesión que lo creó; si no, mensaje genérico (no expone datos de otros). **Implementado (BD-075):** `submitQuote` deja el folio en `bolik_cotizacion` (cifrada con iron-session y `SESSION_SECRET`, `httpOnly`, `path=/cotizacion`, 7 días, los últimos 5; `server/quote-receipts.ts`). El resumen son las líneas tal como se guardaron (descripción, cantidad y unidad), sin datos de contacto. La ruta espera a la petición (`export const instant = false`, sin `<Suspense>`): se pinta completa en el servidor cada vez, se ve sin JavaScript y no guarda una versión por folio. Con otro folio: «Consulta tu cotización» sin datos y el WhatsApp general; el `<title>` repite el h1 de cada caso.

### 3.18 `/legal/[slug]`
Privacidad y términos en Markdown (`src/content/legal`). Indexables, enlazadas en el pie y en formularios.

**Implementado (BD-112):** `app/(site)/legal/[slug]/page.tsx`, estática, para `privacidad`, `terminos` y `cookies` (otro slug: 404 real desde `proxy.ts`). Los textos siguen en Markdown en el repo, no en la base (decisión del usuario, aunque el ticket decía «desde BD»): `src/content/legal/{slug}.md` con cabecera (título, descripción, fecha y estado), convertidos por `lib/markdown.ts` (`##`, `###`, párrafos, listas, negritas y enlaces seguros; sin HTML crudo) y pintados por `components/legal/legal-text.tsx` (0 KB de JS). Migas, `h1`, «Actualizado el {fecha}» y el texto. Hoy los tres son **borradores** que el equipo redactó para que Legal los revise, solo con lo que el sitio hace: en desarrollo y staging se ven con el aviso «Borrador en revisión por Legal.»; en producción dicen «Próximamente.», con `noindex` y fuera del sitemap, hasta pasar a `status: aprobado`. El pie enlaza las tres (suma «Cookies») y los cuatro formularios llevan «Al enviar aceptas la Política de privacidad.» bajo el botón.

### 3.19 `404` y `500`
- **404** (BD-046): ilustración amable (lapicero sin tinta), textos de doc 17, enlaces a Inicio, Catálogo y Dónde comprar, y las líneas de producto. Estática; registra la ruta en `NotFoundLog` con un aviso desde el navegador. El buscador se agrega con BD-066. Las URLs con redirección nunca llegan aquí (`proxy.ts`, 301).
- **500 / error** (BD-046): "Algo salió mal de nuestro lado", botón "Intentar de nuevo", WhatsApp (si hay número) y teléfono, que el layout deja en `data-contact-*` del contenedor de la página. En `global-error` (sin layout), solo reintentar.

### 3.20 `/styleguide`
**noindex.** Ver `docs/08-styleguide.md#vista-styleguide`.

## 4. Admin (`/admin`)

**Dinámico, sin caché, `noindex`, fuera del sitemap.** Layout: menú lateral colapsable (desktop), menú inferior (móvil), encabezado con usuario y "Ver sitio". Todas las tablas con búsqueda, filtros, paginación y estados vacíos. Toda acción muestra toast y, si es destructiva, confirmación. **Excepción a «visible sin JavaScript»:** el admin lee la cookie de sesión, así que con Cache Components sus páginas van dentro de un `<Suspense>` y llegan ocultas hasta que corre el JS (BD-114). Es una herramienta interna; las páginas públicas siguen la regla.

| Vista | Ruta | Roles | Contenido |
|---|---|---|---|
| Login | `/admin/login` | — | Correo, contraseña, mensaje de demasiados intentos (5 por cuenta o 10 por IP, BD-077) |
| Dashboard | `/admin` | todos | Cotizaciones nuevas, pendientes de ERP, solicitudes de escuelas y distribuidores, clics a tiendas y WhatsApp (7/30 días), última sincronización, accesos rápidos |
| Productos | `/admin/productos` | admin, editor | Tabla con estado (publicado, borrador, inactivo en SAP), filtros por categoría |
| Editar producto | `/admin/productos/[id]` | admin, editor | Tabs: General · Variantes (SKU y código de barras de SAP en solo lectura) · Especificaciones · Medidas · Empaques · Imágenes (subir, ordenar con arrastre, alt obligatorio) · Beneficios y usos · Relacionados · Preguntas · SEO (vista previa de Google) · Publicar |
| Categorías | `/admin/categorias` | admin, editor | Textos SEO, imagen, orden |
| Tiendas | `/admin/tiendas` | admin, editor, ventas | CRUD, marcar verificada, elegir ubicación en mapa |
| Kits | `/admin/kits` | admin, editor | Contenido, precio, visibilidad, tiendas |
| Cotizaciones | `/admin/cotizaciones` | admin, ventas | Tabla por estado, asignar, cambiar estado, notas internas, reintentar envío a SAP, exportar CSV |
| Escuelas / Distribuidores / Mensajes | `/admin/escuelas` … | admin, ventas | Bandejas con estados y exportación |
| Contenido | `/admin/contenido/*` | admin, editor | Hero (capítulos, videos, pósters), cifras, historia, actividades, FAQs |
| Apariencia | `/admin/apariencia` | admin, editor | Fondo por sección con vista previa en vivo |
| Ajustes | `/admin/ajustes` | admin | WhatsApp, teléfono, redes, correos de notificación, splash on/off, pedido mínimo de personalizados |
| Redirecciones | `/admin/redirecciones` | admin | CRUD + lista de 404 más frecuentes con botón "Crear redirección" |
| Sincronización | `/admin/sincronizacion` | admin | Historial de `SyncRun`, botón "Sincronizar ahora" |
| Usuarios | `/admin/usuarios` | admin | CRUD, roles, desbloquear |
| Auditoría | `/admin/auditoria` | admin | Bitácora filtrable |

**Vista previa:** cada formulario de contenido tiene "Ver en el sitio" (abre la página en una pestaña nueva tras guardar).
