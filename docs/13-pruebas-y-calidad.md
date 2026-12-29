# 13 · Pruebas y calidad

Regla: **ningún ticket se cierra sin su prueba** (ver "Definición de terminado" en `CLAUDE.md`). Las pruebas corren en local y en CI; un PR con pruebas en rojo no se fusiona.

## 1. Pirámide de pruebas

```mermaid
flowchart TB
  M["Manual / QA exploratorio<br/>(antes de cada release)"]
  L["Lighthouse CI + axe<br/>(rendimiento, SEO, accesibilidad)"]
  E["E2E con Playwright<br/>(flujos críticos, móvil y escritorio)"]
  I["Integración con Vitest<br/>(server actions, data layer, BD de prueba)"]
  U["Unitarias con Vitest<br/>(utilidades, esquemas Zod, store, SEO)"]
  M --- L --- E --- I --- U
```

| Nivel | Herramienta | Dónde | Cuándo corre | Meta |
|---|---|---|---|---|
| Estático | `tsc --noEmit`, ESLint, Prettier | todo | pre-commit + CI | 0 errores |
| Unitarias | Vitest 5 + Testing Library | `src/**/*.test.ts(x)` | pre-push + CI | ≥ 80 % de líneas en `src/lib`, `src/features/*/schema.ts`, `src/features/seo` |
| Integración | Vitest + SQL Server de prueba (Docker) | `tests/integration` | CI | Todas las server actions de formularios |
| E2E | Playwright 1.64 | `tests/e2e` | CI (contra `pnpm build && pnpm start`) | 100 % de los flujos críticos |
| Accesibilidad | `@axe-core/playwright` | dentro de E2E | CI | 0 violaciones serias/críticas |
| Rendimiento/SEO | Lighthouse CI 0.15 | `lighthouse.config.cjs` | CI + nocturno | Doc 12 §1 y §2 |
| Visual | Playwright `toHaveScreenshot` sobre `/styleguide` | `tests/visual` | CI | 0 diferencias no aprobadas |
| Enlaces y redirecciones | `scripts/check-redirects.mts` (BD-094), `scripts/check-links.ts` | — | CI (la E2E `redirecciones.spec.ts`) + antes del corte contra staging y producción | 0 rotos |

## 2. Configuración

### Vitest (`vitest.config.mts`)

```ts
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: {
    tsconfigPaths: true, // alias @/ nativo de Vite (sin vite-tsconfig-paths)
    alias: { "server-only": fileURLToPath(new URL("./tests/stubs/server-only.ts", import.meta.url)) },
  },
  test: {
    environment: "jsdom", // las pruebas puras declaran // @vitest-environment node (más rápidas)
    setupFiles: ["./tests/setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
    coverage: {
      provider: "v8",
      include: ["src/lib/**/*.{ts,tsx}", "src/features/*/{schema,schemas}.ts", "src/features/seo/**/*.{ts,tsx}"],
      exclude: ["**/*.test.{ts,tsx}"],
      thresholds: { lines: 80 },
    },
  },
});
```

`.mts` para que Node la cargue como ESM. El umbral se aplica en `pnpm test:coverage`, que corre en el `pre-push` y en CI. El `pre-push` la corre con `--maxWorkers=2`: por defecto Vitest abre un proceso por núcleo menos uno, y con poca memoria libre esos procesos no alcanzan a arrancar y el hook falla aunque el código esté bien (la CI no cambia).

Integración en un proyecto aparte (`vitest.integration.config.mts`, `environment: "node"`, `include: ["tests/integration/**/*.test.ts"]`) con `TEST_DATABASE_URL` apuntando a la base `BolikDigital_Test`, a la que `tests/integration/global-setup.ts` aplica las migraciones pendientes (`prisma migrate deploy`, nunca borra) antes de la suite; cada prueba limpia los datos que crea. Para dejarla en cero, una persona corre `pnpm db:reset:test` (se niega si la base no termina en `_Test`); Prisma bloquea `migrate reset` cuando lo lanza un agente de IA. Ojo: con `NODE_ENV=test`, `@next/env` no carga `.env.local`; la configuración de integración debe leer `TEST_DATABASE_URL` de forma explícita (por ejemplo, cargando `.env.local` con `loadEnvConfig` y pasando esa URL como `DATABASE_URL` a la suite).

SQL Server local para desarrollo y pruebas (BD-017): **SQL Server 2022 Express** instalado con `scripts/dev/sqlserver-local.ps1`, que se corre una vez en PowerShell como administrador. Crea `BolikDigital_Dev`, `BolikDigital_Shadow` y `BolikDigital_Test` con el login `bolik_app` y escribe `DATABASE_URL`, `SHADOW_DATABASE_URL` y `TEST_DATABASE_URL` en `.env.local`. Intercalación: la del Windows donde se instala (en español, `Modern_Spanish_CI_AS`: sin distinguir mayúsculas y con orden correcto de ñ y tildes); al conectar la base real, confirmar con TI que use la misma. Cuando exista la base real, solo cambia `DATABASE_URL`.

```powershell
powershell -ExecutionPolicy Bypass -File scripts\dev\sqlserver-local.ps1
```

En la CI (BD-014) se usa un contenedor de SQL Server 2022 Express con la misma intercalación (`scripts/ci/sqlserver.sh`): crea `BolikDigital_Test` y el login `bolik_app` con contraseñas aleatorias en cada corrida, ocultas del log; el repo no guarda ningún secreto. Cada intento de conexión tiene su límite (`timeout 15` en `docker exec`, `-l 5` en `sqlcmd`; el resto de las llamadas, 180 s, porque crear la primera base en un servidor recién arrancado tarda) y la espera total, 120 s (`SQLSERVER_WAIT_SECONDS`); si el contenedor se detiene, falla en el acto. En todos los casos muestra el log del contenedor, y el paso tiene `timeout-minutes: 5` como red de seguridad.

### CI (`.github/workflows/ci.yml`)

Corre en cada PR y cada push a `develop` y `master`, en máquinas de GitHub (gratis en repo público). Un push nuevo al mismo PR cancela la corrida anterior; en `develop` y `master` cada corrida termina. Cada noche (03:00 en Guatemala) corren solo Build y Lighthouse sobre `develop` (artefacto de 7 días). La caché de navegadores de Playwright queda pendiente (hoy se descargan en cada corrida, ~1 min). Seis trabajos, todos obligatorios para fusionar (protección de ramas):

| Trabajo | Qué hace |
|---|---|
| **Calidad** | `pnpm typecheck`, `pnpm lint`, `pnpm test:coverage` |
| **Integración** | SQL Server en contenedor + `pnpm test:int` (aplica migraciones con `migrate deploy`); después `pnpm db:seed --profile e2e`, `pnpm build` con `DATA_SOURCE=db` y `scripts/ci/smoke-db-build.sh`, que sirve ese build con la base desconectada (las páginas no la consultan por petición, BD-032) |
| **Build** | Instala con `--config.node-linker=hoisted` (`node_modules` plano, sin los enlaces de pnpm), `pnpm build` y el paquete de docs/15 §5 (`scripts/ci/package.sh`), publicado como artefacto `bolik-standalone` (tar.gz, 90 días) |
| **Artefacto en Windows** | En una máquina Windows extrae el paquete con `tar` y lo arranca con `node server.js`: el servidor de producción es Windows |
| **Lighthouse** | Corre `pnpm lhci` contra el artefacto y comenta el resumen en el PR (§7) |
| **E2E** | Descarga el artefacto, lo arranca con `node server.js` en `127.0.0.1:3100` (`scripts/ci/serve-artifact.sh`) y corre `pnpm test:e2e` contra él; el reporte de Playwright queda como artefacto |

Las variables son valores de prueba en el propio workflow (`APP_ENV=development`), sin `SKIP_ENV_VALIDATION`: la validación real también se prueba. Las acciones van fijadas por SHA.

### Playwright (`playwright.config.ts`)

Implementado en BD-013. Puntos clave del archivo de la raíz:

- Proyectos `movil` (Pixel 7, primero: el sitio es mobile first), `escritorio` (Desktop Chrome) e `iphone` (iPhone 14, WebKit), este último solo con las pruebas marcadas `@critico`.
- Navegadores, una vez por máquina: `pnpm exec playwright install chromium webkit` (en la CI, con `--with-deps`).
- Corre contra el **build de producción**: local, `pnpm build` y luego `pnpm test:e2e`; Playwright levanta siempre un `pnpm start:local` nuevo en `127.0.0.1:3100` (el puerto debe estar libre; no usa el 3000 para no confundirse con `pnpm dev`). `start:local` carga los `.env*` del proyecto, como lo haría el servicio en IIS, pero Playwright fuerza `ERP_MODE=noop` y `SMTP_MODE=file`. Ojo: `APP_ENV` sigue siendo el de tu `.env.local` (`development`), así que lo que dependa de él (analítica) no se comporta como en producción; `robots.txt` sí: development sale igual que producción (BD-092).
- Con `E2E_BASE_URL` no se levanta servidor: la CI (BD-014) arranca el artefacto con `node server.js` y prueba contra esa dirección.
- En CI: `retries: 2`, `forbidOnly` y traza en el primer reintento.

Helpers en `tests/e2e/helpers.ts` (las specs importan `test` y `expect` de ahí, no de `@playwright/test`):

- `test`: salta el splash en todas las pruebas; la del splash usa `test.use({ showSplash: true })`.
- `expectNoA11yViolations(page)`: axe con WCAG 2.0/2.1 A y AA; adjunta el resultado y falla con violaciones serias o críticas.
- `collectConsoleErrors(page)`: errores de consola y excepciones, sin los avisos conocidos de `KNOWN_CONSOLE_ERRORS` (cada uno dice en qué ticket se quita).

Datos E2E: `pnpm db:seed --profile e2e` carga lo mismo que `dev`: todos los JSON de `prisma/seed`, con los ejemplos, que son los datos que ven las E2E con `DATA_SOURCE=fixtures` (BD-031). `ERP_MODE=noop` y `SMTP_MODE=file` (los correos se escriben en `tmp/mails/*.eml` para poder verificarlos).

El splash se desactiva en E2E con `sessionStorage.setItem("bolik_splash","1")` en un `addInitScript` (fixture `page` de `tests/e2e/helpers.ts`), salvo en su prueba específica.

## 3. Pruebas unitarias (qué probar)

| Módulo | Casos |
|---|---|
| `features/quote/store.ts` | agregar línea; sumar cantidad si se repite SKU + empaque; quitar; cambiar cantidad (mín. 1, máx. 9999); persistencia y migración de versión; vaciar tras enviar |
| `features/quote/schema.ts` (Zod) | teléfono GT (8 dígitos, acepta `+502`, espacios y guiones); NIT opcional con formato válido o "CF"; correo; al menos 1 línea; máximo 50 líneas; honeypot vacío |
| `features/seo/jsonld.tsx` | `productLd` incluye `hasVariant` con `sku` y `gtin12` solo si el código es válido; sin `offers`; `storesLd` omite `geo` si no está verificada |
| `features/seo/metadata.ts` | canonical absoluto; título con plantilla; `noindex` respetado; descripción ≤ 160 caracteres |
| `features/seo/legacy-redirects.ts` + `proxy.ts` (BD-094) | cada URL de la tabla del doc 10 §6 → destino esperado; cada URL de `scripts/data/joomla-urls.txt` tiene respuesta; el último destino de cada entrada es una página fija (nunca una categoría); cada alias, menú e id rastreados están en el mapa; ignora `Itemid`, mayúsculas, barra final y variantes de orden (`/by,…/dirDesc`); decodifica acentos (NFC y NFD); la ficha publicada gana y, si no, su categoría y, si no, `/productos` (sin la lista del catálogo, 302 sin caché al último destino); conserva `utm_*`; imágenes 410; lo desconocido sigue a la tabla `Redirect`. `features/seo/legacy-check.ts`: 301 en un salto, mismo origen, al primer destino del mapa que existe (falla si uno anterior responde 200), con 200, o 410 |
| `lib/format.ts` · `lib/slug.ts` | números y fechas `es-GT` (hora de Guatemala); teléfonos GT (`normalizeGtPhone`, `formatPhone`); `slugify` con tildes y ñ |
| `lib/whatsapp.ts` | mensaje prellenado con producto, SKU, empaque y URL; codificación correcta |
| `lib/image-loader.ts` | elige el ancho generado más cercano hacia arriba; nunca un ancho inexistente |
| `server/data/fixtures/*` | los JSON de `prisma/seed` pasan su esquema (slugs y SKU únicos, relaciones válidas, ejemplos con `EJ-…`); batería de contrato de datos |
| `content/feedback.ts` | todas las funciones devuelven título y texto no vacíos (prueba de humo) |
| `components/motion/count-up.tsx` | con `prefers-reduced-motion` muestra el valor final sin animar |

## 4. Pruebas de integración

| Server action / módulo | Casos |
|---|---|
| `submitQuote` | crea `QuoteRequest` + `QuoteItem`; folio `COT-2026-000001` y consecutivo; dos envíos simultáneos no duplican folio (`Promise.all` de 20); envía correo interno y acuse; con `ERP_MODE=smartk66` y API caída deja `erpStatus = "pendiente"` sin fallar al usuario |
| `sendQuoteToErp` (BD-035) | con SMART-K66 simulado con MSW: caída → `pendiente` con intento y motivo; 201 → `enviada` con `erpRef` y no se reenvía; 4xx → `error`; `noop` → `omitida` (`tests/integration/erp.test.ts`). El cliente: reintentos, timeout, 4xx sin reintento, respuestas fuera del contrato (`src/server/erp/smartk66.test.ts`) |
| `submitSchoolVisit`, `submitDistributor`, `submitContact` | validación servidor; folio `ESC`/`DIS` consecutivo; límite de 5 envíos por IP en 10 min (también tras reiniciar el límite en memoria y en una ráfaga sin él); campo trampa: éxito falso sin guardar; correos en modo prueba (`tests/integration/forms.test.ts`; lo común en `src/server/form-submit.test.ts`) |
| `server/folio.ts` (BD-033) | 20 transacciones en paralelo que retienen el bloqueo quedan en fila y dan 20 folios distintos y consecutivos; el tope de 999 999 no avanza el contador; el 1 de enero en hora de Guatemala reinicia (el 31 de diciembre a las 23:59 sigue en el año que termina); cada prefijo lleva su consecutivo; si la solicitud falla, el número no se gasta (`tests/integration/folio.test.ts`; lo puro en `src/lib/folio.test.ts`) |
| `server/data/*` | la batería de contrato (`server/data/contract.ts`) contra Prisma sobre la base sembrada: la misma que pasa la fuente de ejemplo en las unitarias (BD-037); solo `published = true`; orden; relaciones |
| Acciones del admin | sin sesión → error; rol `ventas` no edita productos; guarda `AuditLog`; llama `updateTag` (mock) y `enqueueIndexNow` |
| `scripts/sync-catalog.ts` | con API simulada (MSW): crea, actualiza, desactiva variantes; registra `SyncRun`; no pisa campos editoriales |
| Subida de medios | genera 6 anchos + blur; rechaza > 10 MB y tipos no permitidos |

## 5. Pruebas E2E (flujos críticos)

Etiqueta `@critico` = corre también en iPhone y bloquea el release.

| Archivo | Flujo | Verificaciones clave |
|---|---|---|
| `home.spec.ts` @critico | Abrir `/` | H1 visible; hero con póster; capítulos navegables con teclado; CTA "Cotizar" abre drawer; sin errores de consola |
| `splash.spec.ts` | Primera visita a `/` | `html[data-splash="on"]` y desaparece en ≤ 2.3 s sin CLS; segunda visita sin splash; `Escape` y un clic lo saltan; en otra ruta nunca aparece; con UA `Googlebot` nunca aparece; con movimiento reducido dura ≤ 0.7 s; sin JavaScript no aparece; **relevo con el hero de bienvenida (BD-057): bajo el splash, el logo del hero tiene el mismo centro y ancho que el del splash (±1 px) y lo demás espera oculto; al quitarse, el logo crece y los botones se ven**. Las reglas finas (bots, ajuste apagado, rueda, storage bloqueado) están en `src/app/head-script.test.ts` |
| `hero.spec.ts` (BD-056, BD-057) | Hero de bienvenida y video por capítulos | un solo `h1` (sin animación: es el LCP), sus CTA, ninguna imagen precargada, fuentes, axe; el logo aterriza (`welcome-land`), las decoraciones entran (`pop-in`) y orbitan; con movimiento reducido, solo opacidad y sin bucles; header transparente y blanco arriba, de vuelta al bajar y normal en otras páginas; el hero empieza en el borde de la pantalla; **los efectos del puntero no se piden al abrir: con el mouse (escritorio) aparecen el cursor propio y el `<canvas>` y se pide un archivo más; en táctil, nada**; sin JS, logo, chip y CTA visibles |
| `home-secciones.spec.ts` (BD-051 a BD-053, BD-059, BD-049, BD-079, BD-087) | Secciones de la home | soluciones y catálogo destacado, franja de marca y producto estrella, escuelas, mayoreo, dónde comprar e historia, con axe; **trazos de la franja (A-39):** sin dibujar debajo del hero; al entrar, `crayon-draw` una vez y quedan completos; completos con movimiento reducido y sin JS; **la franja se escribe sola (A-24):** la secuencia en pausa, recorrida a mano: orden, menos de 2 s, una vez, estado final completo, punta del crayón sobre el final del trazo; con mouse cada ícono reacciona sin repetir la entrada (A-25); al volver con «Atrás» sigue completa; con movimiento reducido nada se borra al revelarse; **franja en movimiento (A-26, A-27):** los colores siguen en bucle después de la entrada, en sentidos opuestos; con mouse la punta del crayón va donde apunta el mouse en toda la franja y deja una línea que se borra sola, los colores se aceleran y el ícono crece sobre su garabato, y al salir todo vuelve; quieta con movimiento reducido; **las frases se turnan (A-28):** con el reloj de la página adelantado, cada tanda aparece y vuelve sin que dos frases se encimen ni cambie la altura; el botón (también con teclado) y el mouse sobre una frase la detienen; sigue al volver con «Atrás»; las seis a la vista con movimiento reducido, sin JS y al imprimir; espacio de 64 y 96 px (108 abajo en móvil, por el botón); sin corte recto (24 px de solape con las vecinas) y sin tapar el indicador de bajar; de 320 a 1920 px, apilada, en fila desde 768 y en una línea desde 1024, sin salirse |
| `catalogo.spec.ts` | `/productos` → filtro → categoría → ficha | filtros sin recarga; URL con `?uso=`; breadcrumbs; JSON-LD presente; tarjeta: trazo con mouse y con teclado, un toque abre la ficha (BD-019) |
| `ficha.spec.ts` @critico | Ficha Bolik Ultra y fichas con fotos reales (BD-068, BD-069, BD-078, BD-085) | cambiar color cambia imagen y SKU visible; elegir empaque; agregar a cotización muestra toast y badge; WhatsApp abre con mensaje correcto; Hot Color con cinco colores, sus fotos y `gtin12`; lápiz, colores, crayones y marcadores con su foto; zoom según el tamaño de la foto |
| `cotizacion.spec.ts` @critico | Agregar 2 productos → `/cotizacion` → enviar | validaciones amigables; diálogo de éxito con folio; `/cotizacion/enviada`; carrito vacío; correo en `tmp/mails` |
| `cotizacion-error.spec.ts` | Servidor responde 500 (route intercept) | diálogo de error amigable; datos del formulario se conservan; botón reintentar |
| `buscador.spec.ts` | Abrir con `/` o ícono; buscar "ultra", "pt00058", "759364663092", "crayon" (sin tilde) | resultados correctos; vacío muestra sugerencias |
| `donde-comprar-departamento.spec.ts` @critico | Página de un departamento (BD-082) | título y `h1`, migas, sus tiendas, la de ejemplo con dirección y «Cómo llegar» a sus coordenadas, JSON-LD con su `geo`, `noindex` y fuera del sitemap sin texto local, axe; cercanos, todas las tiendas y distribuidores; 404 sin tiendas o inexistente; mapa centrado (otro pin lleva a su página) y la hoja en móvil sin errores; sin JS, tres columnas |
| `clics-salientes.spec.ts` @critico | Clics a una tienda en línea y a «Cómo llegar» (BD-083) | el aviso a `/api/beacon` con su evento, tienda, departamento y la ruta sin query, y 204 (WebKit no expone el cuerpo de un `sendBeacon`: ahí solo el 204); un enlace del sitio no manda nada; más de 2 KB, 413. La fila la prueba `tests/integration/beacon.test.ts` |
| `donde-comprar.spec.ts` @critico | Elegir departamento; buscar por nombre; enlaces por departamento; sin JavaScript (BD-080). Mapa en escritorio y en móvil; "Usar mi ubicación" con geolocalización simulada, con y sin permiso (BD-081) | lista filtrada con `store_filter`; 308 de `?departamento=` a la página del departamento (sin tiendas: 307 a `#slug`, BD-082); `maps_click` y `retailer_click` marcados; lista completa sin JS; Leaflet fuera del HTML y pedido después de `load` (escritorio) o al tocar «Ver mapa» (móvil); un pin filtra; con permiso, el departamento más cercano; denegado, aviso y foco en el selector. Los mapas de OpenStreetMap se responden con un PNG (sin red externa) |
| `qr.spec.ts` | `/p/PT00058` | 301 a la ficha con `?color=azul` |
| `redirecciones.spec.ts` (BD-094) | Las 430 URLs rastreadas del sitio Joomla | la misma comprobación que `pnpm check:redirects` contra el build: 301 en un salto a un destino del mapa con 200, o 410 las imágenes; la ficha publicada gana a su categoría, una categoría sin publicar cede al catálogo, conserva `utm_*`; una URL vieja desconocida, 404 |
| `escuelas.spec.ts` @critico (BD-105) | `/escuelas` | un `h1` en Baloo 2, migas, las 3 cifras y los 3 kits de ejemplo, 4 pasos, actividades, 4 preguntas con `FAQPage`, axe; el hero baja al formulario; envío con folio `ESC`; con movimiento reducido las figuras no flotan; enlace desde la home; 360 px; sin JS, el aviso del formulario |
| `historia.spec.ts` @critico (BD-109) | `/nuestra-historia` | un `h1`, migas, los 2 hitos verificados (sin los demás), «Hecho en Guatemala» con 4 pasos, franja de marca, «Ver productos», `AboutPage` hacia la organización, axe; **revelado por hito sin CLS** (`PerformanceObserver` de `layout-shift` al bajar: 0); con movimiento reducido todo visible; 360 px; sin JS se ve todo |
| `legal.spec.ts` (BD-112) | `/legal/{privacidad,terminos,cookies}` | `h1`, migas, «Actualizado el…», aviso de borrador (la E2E corre en desarrollo), texto y axe en las tres; **el pie las enlaza y los cuatro formularios llevan la Política de privacidad bajo el botón**; otro slug, 404; 360 px; sin JS se lee todo |
| `contacto.spec.ts` @critico (BD-111) | `/contacto` | un `h1`, migas, accesos rápidos, «Visítanos» con el NAP idéntico al del pie, teléfono, «Cómo llegar» y WhatsApp, `ContactPage`, axe; **sin librerías de mapa** (ni peticiones de librerías o teselas, ni iframe, ni contenedor de Leaflet); el formulario llega en el HTML del servidor y envía «Mensaje enviado»; 360 px; sin JS, el aviso y los datos |
| `preguntas-frecuentes.spec.ts` @critico (BD-110) | `/preguntas-frecuentes` | un `h1`, migas, índice de temas y un grupo por tema en orden, el marcador lleno, un solo `FAQPage` con todas las preguntas, cierre, axe; **las respuestas están en el HTML con el acordeón cerrado**; `#faq-{clave}` abre su pregunta; el buscador filtra sin tildes, oculta grupos y avisa sin resultados; 360 px; sin JS, sin buscador y todo se lee |
| `iconos-botones.spec.ts` (BD-029) | Cada página del sitemap, `/cotizacion`, `/buscar`, la 404, `/styleguide` y `/admin/login`; la barra de la ficha, el drawer, los diálogos amables, la hoja de WhatsApp y el menú móvil (360 px) | todo lo que se ve como botón (clase `btn`) lleva un `svg[aria-hidden]` y texto, el de la acción al inicio y la flecha de «ver más» al final; ningún ícono sin `aria-hidden`. Solo en escritorio (revisa el HTML). «Salir» de `/admin` queda fuera: no hay usuario de prueba |
| `kits.spec.ts` @critico (BD-108) | `/kits-escolares` | un `h1`, migas, un `h2` por nivel, 3 kits con contenido y librerías enlazadas a su departamento, sin precio (no aprobado), `index`, axe; «Cotizar para mi colegio» agrega el kit y abre `/cotizacion?tipo=colegio` con «Colegio o universidad» elegido; envío con folio `COT` y el kit en el correo a Ventas; enlaces `/kits-escolares` ↔ `/escuelas`; 360 px; sin JS se ve todo. «Próximamente» y `noindex` sin kits: `page.test.tsx` |
| `empresas.spec.ts` @critico (BD-107) | `/empresas` | un `h1`, migas, 4 usos, 3 productos con su botón, 4 pasos, «Pedido mínimo: 500 unidades», la pregunta con `{pedidoMinimo}` lleno (en la página y en `FAQPage`), axe; agregar desde una tarjeta deja 500 unidades; «Cotizar personalizados» llega con «Empresa» elegido y «¿Tienes tu logo listo?», que también sale con «Colegio o universidad», se oculta con otro tipo y el borrador recuerda; envío como empresa con folio `COT` y su correo a Ventas; enlaces `/empresas` ↔ `/mayoreo`; 360 px; sin JS se ve todo |
| `mayoreo.spec.ts` @critico (BD-106) | `/mayoreo` | un `h1`, migas, 4 beneficios, 5 ejecutivos de ejemplo, 3 pasos, 3 presentaciones, 6 productos con su botón, 2 preguntas con `FAQPage`, axe; «Cotizar por mayor» llega con «Librería o tienda» elegido; agregar desde una tarjeta (toast, contador, cajilla o unidad); «Ser distribuidor» baja al formulario; formulario diferido; envío con folio `DIS`; enlace del pie; 360 px; sin JS, el aviso |
| `contacto.spec.ts` | Envío de formularios | diálogo de éxito y registro en BD |
| `admin.spec.ts` | Login, crear producto, publicar, ver en sitio; cambiar estado de cotización | sesión; la ficha aparece sin redeploy (caché invalidada) |
| `seo.spec.ts` | Cada ruta pública | `<title>` y `description` únicos; canonical; `robots` correcto; `sitemap.xml` y `robots.txt` (BD-090, BD-092); JSON-LD (BD-091); migas, 3 clics y textos de enlace (BD-093); imágenes (BD-097); **un solo H1, que va primero, y sin saltos de nivel en cada página del sitemap y en las de utilidad (`/buscar`, `/buscar?q=ultra` con resultados, `/cotizacion`, cotización enviada sin su cookie y la 404), BD-095**. `llms.txt` responde 200: lo suma BD-100 |
| `sin-js.spec.ts` (BD-095) | `javaScriptEnabled: false`, cada página del sitemap, en móvil y escritorio | un solo `h1`, que se ve; el overlay del splash no se ve; ningún texto de `<main>` escondido por una animación (opacidad 0 o `visibility: hidden`; no cuentan un `<details>` cerrado, `[hidden]`, `[aria-hidden]`, `<noscript>` ni `.js-only`); **nada llega por streaming** (un `<div hidden id="S:…">` de Suspense con texto: sin JS no se vería nunca). Una página nueva entra sola por el sitemap. Los formularios de `/cotizacion`, `/escuelas`, `/mayoreo` y `/contacto` muestran el aviso «activa JavaScript o escríbenos por WhatsApp» con su enlace |

Ejemplo:

```ts
// tests/e2e/cotizacion.spec.ts
import { expect, expectNoA11yViolations, test } from "./helpers";

test("@critico enviar cotización desde la ficha", async ({ page }) => {
  await page.goto("/productos/boligrafos/bolik-ultra");
  await page.getByRole("radio", { name: "Negro" }).check();
  await page.getByRole("radio", { name: /Cajilla de 12/ }).check();
  await page.getByRole("button", { name: "Agregar a cotización" }).click();
  await expect(page.getByRole("status")).toContainText("Agregado");
  await expect(page.getByTestId("quote-badge")).toHaveText("1");

  await page.goto("/cotizacion");
  await page.getByLabel("Nombre").fill("Ana Pérez");
  await page.getByLabel("Teléfono").fill("5555 1234");
  await page.getByLabel("Correo").fill("ana@example.com");
  await page.getByLabel("Departamento").selectOption("guatemala");
  await page.getByRole("button", { name: "Enviar cotización" }).click();

  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText(/COT-\d{4}-\d{6}/);
  await expectNoA11yViolations(page);
});
```

## 6. Accesibilidad

- axe en cada spec E2E (helper `expectNoA11yViolations(page)`).
- Manual, antes de cada release: navegar home → ficha → cotización **solo con teclado**; probar con lector de pantalla (NVDA en Windows, VoiceOver en iPhone) los diálogos, toasts (`aria-live`) y el hero.
- Contraste ≥ 4.5:1 en texto (los tokens del doc 02 ya cumplen; no inventar colores).
- Zoom 200 % sin scroll horizontal; objetivos táctiles ≥ 44 × 44 px.
- `prefers-reduced-motion`: sin splash animado, sin video automático, reveals instantáneos.

## 7. Lighthouse CI

Implementado en BD-015 con `lighthouse.config.cjs` (raíz): preset móvil, 3 corridas por URL, puntajes y presupuestos del doc 12 (§1 y §2) como aserciones. Hoy solo se mide `/`; **cada ticket que publica una página agrega su URL** (la ficha necesita su propia entrada de 155 KB en `assertMatrix`).

- Local: `pnpm build` y `pnpm lhci` (levanta `start:local` en `127.0.0.1:3100`, como Playwright; usa el Chrome instalado).
- CI: trabajo **Lighthouse** contra el artefacto (`LHCI_BASE_URL`), obligatorio para fusionar. Las aserciones toman la mejor de las 3 corridas (default de LHCI): los tiempos varían entre corridas iguales (LCP de la home sin cambios: 1.9–2.7 s) y la mediana fallaría al azar; los tamaños no varían. El comentario del PR muestra la corrida mediana, así que puede verse un tiempo por encima del límite con el check en verde. Los reportes HTML quedan en el artefacto `lighthouse` y un comentario en el PR (uno solo, se actualiza en cada push) resume puntajes, métricas y presupuestos que fallan (`scripts/ci/lhci-report.mjs`). Corre también cada noche sobre `develop`.
- Cualquier presupuesto en rojo (SEO < 100, rendimiento < 90 en home o < 95 en el resto, JS, CSS, fuentes, peticiones, LCP, CLS, TBT) bloquea el PR. La home tolera LCP 2.5 s hasta BD-050, que lo baja a 2.0 s.
- Con datos de seed cuando BD-031 suba la BD a los trabajos Build y E2E.

## 8. Regresión visual

`tests/visual/styleguide.spec.ts` toma capturas de cada sección de `/styleguide` (botones, tarjetas, formularios, diálogos, toasts, fondos) en móvil y escritorio, con animaciones desactivadas (`animations: "disabled"`). Si un cambio es intencional: `pnpm test:visual --update-snapshots` y el PR lo explica.

## 9. QA manual (antes de cada release)

Dispositivos mínimos: Android de gama media (Chrome), iPhone (Safari), Windows (Edge y Chrome), una tablet. Red: "Fast 4G" y "Slow 4G" en DevTools.

- [ ] Splash: aparece una vez, dura 2 s, se puede saltar, no aparece al recargar en la misma sesión.
- [ ] Hero: póster inmediato, video suave, capítulos cambian sin saltos, pausa al salir de pantalla.
- [ ] Todas las acciones dan un mensaje amigable (matriz del doc 08): agregar, quitar, enviar, error, sin conexión, copiar, ubicación denegada.
- [ ] Formularios: errores claros en español, sin perder datos, teclado numérico en teléfono.
- [ ] Imágenes nítidas en pantallas retina y sin saltos de diseño.
- [ ] Textos: sin "lorem", sin datos inventados, tildes correctas.
- [ ] Enlaces externos (Walmart, La Torre, Maps, WhatsApp, Facebook) abren en pestaña nueva y funcionan.
- [ ] Admin: los cambios aparecen en el sitio en menos de 1 minuto.
- [ ] 404 amigable con buscador; 500 amigable con WhatsApp.

## 10. Checklist de release

- [ ] CI en verde (tipos, lint, unit, integración, E2E, axe, Lighthouse, visual).
- [ ] `pnpm check:redirects` y `pnpm check:links` sin errores contra el entorno de staging.
- [ ] Migraciones probadas en una copia de la BD de producción.
- [ ] Respaldo de BD y de `D:\bolik\media` antes de desplegar.
- [ ] Variables de entorno de producción revisadas (`APP_ENV=production`, `ERP_MODE`, SMTP, `INDEXNOW_KEY`, `SESSION_SECRET`).
- [ ] QA manual completo y firmado en el ticket del release.
- [ ] Plan de reversión listo (doc 15 §8).
