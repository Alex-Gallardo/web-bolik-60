# 03 · Arquitectura

Los diagramas están en **Mermaid**: GitHub, GitLab, VS Code (extensión Markdown Preview Mermaid) y Claude Code los entienden.

## 1. Contexto del sistema

Quién usa el sistema y con qué se conecta.

```mermaid
flowchart LR
  subgraph Personas
    V[Visitantes<br/>padres · docentes · librerías<br/>empresas · distribuidores]
    M[Mercadeo]
    S[Ventas]
  end

  subgraph BD_Sys[Bolik Digital]
    WEB[Sitio público<br/>www.bolik66.com]
    ADM[Panel /admin]
  end

  V -->|navega, busca, cotiza| WEB
  M -->|edita contenido y productos| ADM
  S -->|atiende solicitudes| ADM

  WEB -->|clic saliente| RET[Walmart · La Torre<br/>tiendas en línea]
  WEB -->|mensaje prellenado| WA[WhatsApp]
  BD_Sys -->|artículos / prospectos| SK[SMART-K66 API]
  SK --> SAP[(SAP Business One<br/>HANA)]
  BD_Sys -->|notificaciones| SMTP[Correo Office 365]
  WEB -->|eventos| GA[GA4 · Clarity]
  BD_Sys -->|sitemaps · IndexNow| SE[Google · Bing<br/>buscadores con IA]
```

## 2. Contenedores y despliegue

```mermaid
flowchart TB
  U[Navegador] -->|HTTPS 443| IIS

  subgraph SRV[Servidor Windows interno]
    IIS[IIS 10<br/>TLS · HTTP/2 · URL Rewrite + ARR]
    MEDIA["D:\bolik\media<br/>imágenes y videos"]
    subgraph NODE[Servicio Windows: bolik-web]
      NEXT[Next.js standalone<br/>node server.js :3000]
      CACHE[(Caché ISR en disco<br/>.next/cache)]
    end
    TASK[Tarea programada<br/>sync:catalog cada 6 h]
  end

  IIS -->|/media/*  archivos estáticos<br/>Cache-Control 1 año| MEDIA
  IIS -->|todo lo demás<br/>proxy a localhost:3000| NEXT
  NEXT --- CACHE
  NEXT -->|Prisma| DB[(SQL Server<br/>BD BolikDigital)]
  NEXT -->|HTTPS + API key| SK[SMART-K66 API]
  TASK --> SK
  TASK --> DB
  NEXT -->|SMTP 587| MAIL[Office 365]
  NEXT -->|escribe al subir| MEDIA
```

**Por qué así:** IIS ya es la plataforma de la empresa; hace TLS, compresión y sirve los medios como archivos estáticos (lo más rápido posible). Node solo genera HTML y responde acciones.

## 3. Capas de la aplicación

```mermaid
flowchart TB
  subgraph Presentación
    P1["app/(site) · Server Components"]
    P2[Componentes cliente pequeños<br/>drawer, selector de color, buscador]
    P3["app/(admin) · formularios admin"]
  end
  subgraph Dominio
    F1[features/catalog]
    F2[features/quote]
    F3[features/stores]
    F4[features/schools · distributors · contact]
    F5[features/content]
    F6[features/seo]
  end
  subgraph Servidor
    D1[server/data<br/>consultas con caché y tags]
    D2["server/erp<br/>ErpGateway: smartk66 | noop"]
    D3[server/mail]
    D4[server/auth]
    D5[server/media<br/>sharp]
  end
  DB[(SQL Server)]

  P1 --> F1 & F3 & F5 & F6
  P2 --> F2
  P3 --> F1 & F5
  F1 & F3 & F5 & F6 --> D1
  F2 & F4 --> D1 & D2 & D3
  P3 --> D4 & D5
  D1 --> DB
```

### Fuente de datos (`DATA_SOURCE`)

Las páginas leen solo de `server/data` (funciones con `'use cache'` y tags) y reciben **tipos de vista** (`ProductView`, `StoreView`…), nunca modelos de Prisma. Detrás hay una fuente intercambiable, igual que `ERP_MODE` y `SMTP_MODE`:

| `DATA_SOURCE` | De dónde lee | Cuándo |
|---|---|---|
| `fixtures` (por defecto) | `prisma/seed/*.json`, validados con Zod | Desarrollo, CI y staging mientras no haya base (BD-037) |
| `db` | SQL Server con Prisma (BD-032) | Producción (obligatorio) y staging con base |

Las dos fuentes cumplen la misma batería de contrato (`server/data/contract.ts`; la de `db` corre contra `BolikDigital_Test` en `tests/integration/data-source.test.ts`, que además compara ambas fuentes vista por vista), así que cambiar la variable no toca ninguna página. Cada fuente se importa solo cuando se elige. El adaptador de SQL Server (`@prisma/adapter-mssql`) va en `serverExternalPackages`: Turbopack no empaqueta su cadena (`mssql`, `tedious`…), el standalone la copia de `node_modules` y el servidor la importa al elegir `db`. Producción no arranca con `fixtures`. Cambiar `DATA_SOURCE` exige un **build nuevo**: las páginas se prerenderizan con los datos de la fuente que había al construir.

Regla de dependencias: `app → features → server → prisma`. `lib/` (funciones puras) puede usarse en cualquier capa. **`components/` nunca importa de `server/`.**

## 4. Estrategia de renderizado por ruta

| Ruta | Render | Revalidación | Index |
|---|---|---|---|
| `/` | Estático | tags `content:home`, `products`, `stores` | Sí |
| `/productos` | Estático (filtros en cliente) | `products` | Sí |
| `/productos/[categoria]` | Estático (`generateStaticParams`) | `category:{slug}`, `products` | Sí |
| `/productos/[categoria]/[producto]` | Estático | `product:{slug}` | Sí |
| `/p/[codigo]` | Redirección 301 | — | No |
| `/donde-comprar` y `/donde-comprar/[departamento]` | Estático | `stores` | Sí |
| `/escuelas`, `/mayoreo`, `/empresas`, `/kits-escolares`, `/nuestra-historia`, `/preguntas-frecuentes`, `/contacto`, `/legal/*` | Estático | tags de contenido | Sí |
| `/buscar` | Estático + búsqueda en cliente | — | **No** |
| `/cotizacion` | Estático + estado en cliente | — | **No** |
| `/cotizacion/enviada/[folio]` | Dinámico | — | **No** |
| `/styleguide` | Estático | — | **No** |
| `/admin/**` | Dinámico, sin caché, con sesión | — | **No** (y bloqueado en robots) |
| `/api/**` | Route handlers | según endpoint | No |
| `/sitemap.xml`, `/robots.txt`, `/llms.txt`, `/llms-full.txt` | Generados | tags | — |

**Caché con Cache Components (Next.js 16):** se activa `cacheComponents: true` en `next.config.ts`. Cada consulta pública en `server/data` es una función con la directiva `'use cache'`, `cacheLife('max')` y `cacheTag(...)`:

```ts
// src/server/data/catalog.ts (resumen): la función cacheada delega en la fuente elegida
// (fixtures | db), que devuelve un tipo de vista (ProductView), nunca un modelo de Prisma.
import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { TAGS } from "@/lib/cache-tags";
import { dataSource } from "./source";

async function cachedGetProduct(categorySlug: string, slug: string) {
  "use cache";
  cacheLife("max");
  cacheTag(TAGS.product(slug), TAGS.category(categorySlug), TAGS.products, TAGS.categories);
  return (await dataSource()).getProduct(categorySlug, slug);
}
```

Cuando el admin guarda un producto, la Server Action llama `updateTag(TAGS.product(slug))` y `updateTag(TAGS.products)` (el editor ve el cambio de inmediato). Desde procesos externos (sync del catálogo vía route handler) se usa `revalidateTag(tag, "max")`. Las páginas con parámetros dinámicos exportan `generateStaticParams` para prerenderizarse en el build.

**Reglas que evitan errores de build con Cache Components:**
- Nada que lea `cookies()`, `headers()` o `searchParams` puede estar dentro de `'use cache'`. Léelo afuera y pásalo como argumento.
- Lo que dependa de la petición (sesión del admin, folio en `/cotizacion/enviada/[folio]`) va dentro de `<Suspense>` o en rutas que llaman `await connection()`.
- La caché vive en memoria del proceso Node (autohospedado). Se pierde al reiniciar o desplegar, y se vuelve a llenar en el build y con la primera visita: es normal.

## 5. Flujo de una cotización

```mermaid
sequenceDiagram
  autonumber
  actor C as Cliente
  participant UI as Navegador (Zustand)
  participant SA as Server Action submitQuote
  participant DB as SQL Server
  participant ERP as ErpGateway (SMART-K66)
  participant M as Correo

  C->>UI: Agrega productos a "Mi cotización"
  UI-->>C: Toast "Agregado" + contador
  C->>UI: Llena datos y envía
  UI->>SA: líneas + datos (FormData)
  SA->>SA: Zod + honeypot + tiempo mínimo + límite por IP
  SA->>DB: Transacción: folio COT-2027-000123, QuoteRequest + QuoteItems
  SA-->>UI: { ok, folio }
  UI-->>C: Diálogo de éxito con folio, vacía la cotización
  SA-)M: Correo a Ventas + confirmación al cliente (sin bloquear)
  SA-)ERP: createLead(quote) (sin bloquear)
  ERP--)DB: erpStatus = enviada | omitida | pendiente | error
  Note over DB,ERP: Un job reintenta las que quedaron pendientes
```

Puntos clave:
- El folio se genera **dentro de la transacción** con la tabla `FolioSequence` (ver doc 05).
- El usuario recibe respuesta en cuanto se guarda en la BD; correo y ERP van después (`after()` de Next o promesa no esperada con registro de errores).
- Si la BD falla, el diálogo de error ofrece reintentar y un enlace de WhatsApp con el contenido de la cotización.
- **`erpStatus`** (BD-035, `server/erp/send-quote.ts`): `enviada` (SAP la recibió; `erpRef` = referencia), `omitida` (ERP apagado), `pendiente` (SMART-K66 caído o lento: el gateway ya reintentó 3 veces con backoff y la tarea `retry:erp` la vuelve a mandar) o `error` (rechazo 4xx, clave no aceptada o respuesta fuera del contrato: reintentar no lo arregla, la revisa una persona). Cada envío suma 1 a `erpAttempts` (aunque por dentro sean hasta 4 peticiones) y deja el motivo en `erpLastError`, sin datos personales. Antes de mandar, la cotización se reclama: dos procesos nunca la mandan a la vez y nada baja a una `enviada`.

## 6. Sincronización del catálogo con SAP

```mermaid
flowchart LR
  T[Tarea programada<br/>cada 6 h o botón en admin] --> J[scripts/sync-catalog.ts]
  J -->|"GET /api/articulos"| SK[SMART-K66]
  SK --> SAP[(SAP B1)]
  J --> UP{¿Existe la variante<br/>por código SKU?}
  UP -->|Sí| U1[Actualiza nombre ERP,<br/>código de barras, activo, empaques]
  UP -->|No| U2[Crea variante en borrador<br/>published = false]
  U1 & U2 --> L[Registra SyncRun]
  L --> R[revalidateTag products]
```

**Qué manda SAP y qué manda la web:**

| Dato | Dueño |
|---|---|
| Código (SKU), código de barras, nombre ERP, activo/inactivo, empaques y unidades | SAP (solo lectura en el admin) |
| Nombre comercial, descripción, especificaciones, medidas, imágenes, beneficios, usos, SEO, publicación | Web (admin) |

## 7. Modelo de caché y medios

```mermaid
flowchart LR
  A[Admin sube imagen] --> S[server/media: sharp]
  S --> F1[media/products/bolik-ultra-azul-main-320.webp … -1920.webp]
  S --> B[blurDataURL + ancho/alto]
  B --> DB[(MediaAsset)]
  P[Página] -->|next/image con loader propio| L["src=/media/…-ANCHO.webp"]
  L --> IIS[IIS sirve archivo<br/>Cache-Control: public, max-age=31536000, immutable]
```

Los nombres de archivo llevan un hash corto del contenido y de los parámetros (`-a1b2c3d4`) para que la caché de un año sea segura.

Implementado en BD-034: `server/media/process-image.ts` (sharp) genera los 6 anchos de `lib/image-loader.ts` sin agrandar, endereza por EXIF, convierte a sRGB y no copia metadatos (ni la ubicación GPS); no acepta HEIC, SVG, GIF ni animaciones; `server/data/media.ts` registra `MediaAsset`; `pnpm import:media` carga fotos en lote. En el servidor, IIS sirve `/media` desde `D:\bolik\media`; donde no hay IIS (desarrollo, `start:local`, CI), lo sirve `app/media/[...path]/route.ts` desde `MEDIA_DIR`, con las mismas cabeceras.

**Fotos de producto (BD-062):** cuadradas, de al menos 2000 × 2000 px, en sRGB y sobre fondo blanco puro, una serie por color con el mismo encuadre (la galería las cambia con un fundido). La lista completa para Mercadeo está en el documento «Fotos de producto para bolik66.com». Las finales de Mercadeo (carpeta «imgs_bolik», BD-068, BD-069, BD-078 y BD-085: 117 fotos de 21 productos) van como reales en `media.json` y reemplazaron a las provisionales de BD-062; las procesa `pnpm media:samples` en el `MEDIA_DIR` de cada entorno. Una foto de 1600 px o más se puede ampliar en la ficha.

## 8. Seguridad

| Capa | Medida |
|---|---|
| Transporte | HTTPS obligatorio, HSTS, redirección http→https y sin-www→www en IIS |
| Cabeceras | CSP, `X-Content-Type-Options`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `frame-ancestors 'none'` (ver doc 15) |
| Formularios | Zod en servidor, honeypot, tiempo mínimo 3 s, límite 5 envíos/10 min por IP (hash), tamaño máximo. Compartido (BD-077): `lib/form-guard.ts` (trampa y tiempo) y `server/rate-limit.ts` (límite en memoria, con la cuenta de la base como respaldo; IPv6 por su prefijo /64). Campo trampa lleno: la cotización responde «no se pudo» y no guarda; el resto de formularios, éxito falso (BD-076) |
| Admin | iron-session (cookie `bolik_admin` cifrada, `httpOnly`, `secure`, `sameSite=lax`), contraseñas con bcryptjs (coste 12), sesión de 8 h, roles, bloqueo tras 5 intentos por cuenta y límite de 10 intentos fallidos en 15 min por IP (BD-077, antes de bcrypt; solo con la IP real del visitante), `/admin` fuera de robots y sitemap |
| BD | Usuario SQL con permisos mínimos (sin `db_owner` en producción); migraciones con otro usuario |
| ERP | API key en variable de entorno, solo desde servidor, timeout 8 s, reintentos con backoff |
| Datos personales | Solo lo necesario; IP guardada como hash; retención de solicitudes 24 meses; página de privacidad |
| Subidas | Solo imágenes (jpg, png, webp, avif) ≤ 10 MB, validación por contenido real con sharp, nombre generado por el servidor |

## 9. Variables de entorno

```bash
# Sitio
NEXT_PUBLIC_SITE_URL=https://www.bolik66.com
NEXT_PUBLIC_GA_ID=G-XXXXXXX
NEXT_PUBLIC_CLARITY_ID=xxxxxxx
APP_ENV=production            # development | staging | production

# Datos: fixtures (ejemplo, sin base) | db (SQL Server). Producción solo db.
DATA_SOURCE=db

# Base de datos (obligatoria con DATA_SOURCE=db)
DATABASE_URL="sqlserver://HOST:1433;database=BolikDigital;user=bolik_app;password=***;encrypt=true;trustServerCertificate=true"

# Sesión del admin (iron-session)
SESSION_SECRET=***            # mínimo 32 caracteres: openssl rand -base64 32

# ERP (SMART-K66)
ERP_MODE=noop                 # noop | smartk66
ERP_BASE_URL=https://smartk66.interno/api
ERP_API_KEY=***

# Correo
SMTP_HOST=smtp.office365.com
SMTP_PORT=587
SMTP_USER=web@bolik66.com
SMTP_PASSWORD=***
MAIL_SALES_TO=ventas@bolik66.com

# Medios
MEDIA_DIR=D:\bolik\media
MEDIA_PUBLIC_PATH=/media

# SEO / IA
INDEXNOW_KEY=***              # 32 caracteres hex; se publica en /{key}.txt
```

Todas se validan al arrancar en `src/env.ts` con Zod; si falta una, el build falla con un mensaje claro.
