# 05 · Base de datos

Base nueva **`BolikDigital`** en SQL Server, accedida con **Prisma 7**. El esquema completo y validado está en `starter/prisma/schema.prisma`.

## 1. Diagrama entidad-relación

### Catálogo

```mermaid
erDiagram
  Category ||--o{ Product : contiene
  Product ||--|{ ProductVariant : "tiene colores"
  Product ||--o{ ProductSpec : especifica
  Product ||--o{ ProductDimension : mide
  Product ||--o{ Packaging : "se empaca en"
  Product ||--o{ ProductImage : muestra
  ProductVariant |o--o{ ProductImage : "imagen por color"
  MediaAsset ||--o{ ProductImage : archivo
  Product ||--o{ ProductBenefit : ofrece
  Product ||--o{ ProductUse : "se usa en"
  UseTag ||--o{ ProductUse : etiqueta
  Product ||--o{ ProductRelation : "relacionado con"
  Product ||--o{ Faq : pregunta
  Category ||--o{ Faq : pregunta

  Category { int id PK
    string slug UK
    string name
    string lineGroup
    bool published }
  Product { int id PK
    string slug UK
    string name
    int categoryId FK
    string keyFacts
    bool published }
  ProductVariant { int id PK
    int productId FK
    string sku UK "PT00058"
    string barcode "UPC/EAN"
    string colorKey
    string colorHex }
  Packaging { int id PK
    int productId FK
    string code "cajilla12"
    int unitsPerPack
    int innerPacks }
```

### Tiendas, kits y solicitudes

```mermaid
erDiagram
  Department ||--o{ Store : tiene
  Kit ||--|{ KitItem : incluye
  ProductVariant |o--o{ KitItem : referencia
  Kit ||--o{ KitStore : "disponible en"
  Store ||--o{ KitStore : vende

  QuoteRequest ||--|{ QuoteItem : contiene
  ProductVariant |o--o{ QuoteItem : pide
  Kit |o--o{ QuoteItem : pide
  Category |o--o{ QuoteItem : pide
  QuoteRequest ||--o{ QuoteNote : notas
  AdminUser |o--o{ QuoteRequest : atiende
  Department |o--o{ QuoteRequest : origen
  Department |o--o{ SchoolVisitRequest : origen
  Department |o--o{ DistributorApplication : origen

  QuoteRequest { int id PK
    string folio UK "COT-2027-000123"
    string status
    string customerType
    string logoReady
    string erpStatus }
  QuoteItem { int id PK
    int quoteId FK
    string itemType
    string description
    int quantity
    string unitLabel }
  Store { int id PK
    string slug UK
    string type
    int departmentId FK
    decimal lat
    decimal lng }
```

### Contenido, SEO y procesos

```mermaid
erDiagram
  AdminUser ||--o{ AuditLog : registra
  AdminUser ||--o{ MediaAsset : sube
  MediaAsset |o--o{ HistoryMilestone : ilustra
  MediaAsset |o--o{ SchoolActivity : ilustra
  ProductVariant |o--o{ OutboundClick : origen
  Store |o--o{ OutboundClick : destino
  Department |o--o{ OutboundClick : departamento

  HeroChapter { int id PK
    string key UK
    string videoDesktop
    string posterKey }
  SectionAppearance { string sectionKey PK
    string backgroundPreset
    string tone }
  SiteSetting { string key PK
    string value }
  Redirect { int id PK
    string fromPath UK
    string toPath
    int statusCode }
  FolioSequence { string prefix PK
    int year PK
    int lastValue }
```

Tablas independientes (sin relaciones): `SiteStat`, `SiteSetting`, `SectionAppearance`, `Redirect`, `NotFoundLog`, `SyncRun`, `IndexNowSubmission`, `ContactMessage`, `FolioSequence`.

## 2. Diccionario de datos (resumen)

| Tabla | Para qué | Columnas clave | Notas |
|---|---|---|---|
| `AdminUser` | Usuarios del admin | `email` UK, `passwordHash`, `role` (admin/editor/ventas), `failedLogins`, `lockedUntil` | bcrypt coste 12 |
| `AuditLog` | Bitácora de cambios del admin | `action`, `entity`, `entityId`, `diff` (JSON) | Se escribe en cada mutación |
| `MediaAsset` | Archivo subido | `key` UK, `width`, `height`, `blurDataUrl` | Los anchos generados se derivan de `key` |
| `Category` | Línea de producto | `slug` UK, `lineGroup`, `intro` (SEO) | Bolígrafos, Lápices, Marcadores… |
| `Product` | Producto comercial | `slug` UK, `brand`, `keyFacts` (JSON array), `safetyWarning`, `isSample` | Contenido editorial; `brand` = marca del grupo (`bolik` por defecto; Fabik, Coloreto, EcoBol, K-Pen, BD-038); `isSample` = producto de ejemplo (`EJ-…`), nunca en producción |
| `ProductVariant` | Color/SKU de SAP | `sku` UK, `barcode` (índice), `colorKey`, `colorHex`, `erpActive` | `@@unique([productId, colorKey])` |
| `ProductSpec` | Especificación clave/valor | `groupName`, `label`, `value` | Flexible para cualquier categoría; única por producto + grupo + etiqueta |
| `ProductDimension` | Medidas para el diagrama | `partKey`, `valueMm`, `tolerance` | body 145.83, cap 60.15… |
| `Packaging` | Presentaciones | `code`, `name`, `unitsPerPack`, `innerPacks`, medidas, peso | blister1/3/5, cajilla12, fardo; desde BD-038, genéricas del catálogo (caja, caja máster, bandeja, six pack, estuche, tubo, bolsa, bote, blíster, unidad): la cantidad va en `unitsPerPack` y el texto en `name` («Caja de 24») |
| `ProductImage` | Imagen de producto | `variantId?`, `kind`, `alt` | `alt` obligatorio |
| `ProductBenefit` | Beneficio con ícono | `iconKey`, `title` | Tapa ventilada, baja viscosidad… |
| `UseTag` / `ProductUse` | Usos (Escolar, Oficina, Manualidades) | — | Filtro en catálogo |
| `ProductRelation` | Productos relacionados | `fromId`, `toId` | "Completa tu estuche" |
| `Faq` | Preguntas frecuentes | `key` UK, `scope`, `topic`, `categoryId?`, `productId?` | Alimenta FAQPage y `llms.txt`. `scope` dice dónde aparece (home, ficha, `/mayoreo`…); `topic` (BD-110, `FAQ_TOPICS`: productos · donde-comprar · mayoreo · empresas · escuelas · general), de qué trata: su grupo en `/preguntas-frecuentes` |
| `Department` | Departamentos de GT (+ El Salvador) | `slug` UK, `lat`, `lng`, `intro` | 22 + SV |
| `Store` | Punto de venta | `type`, `departmentId`, `lat/lng`, `onlineShopUrl`, `isVerified` | Lista validada por Ventas |
| `Kit` / `KitItem` / `KitStore` | Kits escolares | `season`, `suggestedPrice`, `priceVisible`, `isSample` | Precio solo si se aprueba. `KitStore` (BD-108): las librerías donde está cada kit (`stores` en `kits.json`); `/kits-escolares` muestra las publicadas |
| `QuoteRequest` | Cotización | `folio` UK, `status`, `customerType`, UTM, `erpStatus`, `erpAttempts` | Corazón comercial. BD-107: `logoReady` (`vector`, `imagen` o `no`, `LOGO_READY`), la respuesta a «¿Tienes tu logo listo?», solo con «Empresa» o «Colegio o universidad»; a SAP va en la primera línea de `notas` («Logo: Sí, en vector») |
| `QuoteItem` | Línea de cotización | `itemType`, `description` (copia), `quantity`, `unitLabel` | La copia de texto conserva lo pedido aunque cambie el catálogo. BD-108: `itemType` «kit» con `kitId` (sin variante ni presentación, en «kits»); la copia guarda lo que contenía al cotizarlo («Kit Primaria Completa · Kit escolar 2027: 4 × Bolik Ultra, …», recortada a 250; `kitDescription`), así Ventas y SAP saben qué vio el colegio aunque el kit cambie. A SAP va con `itemCode: null` y esa descripción |
| `QuoteNote` | Notas internas de Ventas | `authorId`, `text` | — |
| `SchoolVisitRequest` | Solicitud de visita escolar | `folio` UK, `schoolName`, `level`, `municipality` | — |
| `DistributorApplication` | Solicitud de distribuidor | `folio` UK, `businessType`, `nit` (opcional, BD-076), `branches` y `monthlyVolume` (opcionales desde BD-076: el formulario de doc 17 no los pregunta) | — |
| `ContactMessage` | Mensaje de contacto | `subject`, `message` | — |
| `FolioSequence` | Correlativos por prefijo y año | PK (`prefix`, `year`), `lastValue` | Ver §4 |
| `HeroChapter` | Capítulos del hero | `key`, textos, CTA, videos, póster | 4 registros |
| `SiteStat` | Cifras de la empresa | `value`, `suffix`, `label`, `sourceNote` | `sourceNote` documenta de dónde sale. Las claves `SCHOOL_STAT_KEYS` (`escuelas_visitadas`, `ninos_en_talleres`, `utiles_donados`; BD-105) van en `/escuelas`; `productos` completa el texto del catálogo destacado. Desde BD-059 la franja de la home no las muestra |
| `HistoryMilestone` | Línea de tiempo | `key` UK, `year`, `title`, `isVerified` | Solo se publican verificados en producción |
| `SchoolActivity` | Actividades de escuelas | `key` UK, `colorKey`, `iconKey`, `isSample` | — |
| `SectionAppearance` | Fondo por sección | `sectionKey` PK, `backgroundPreset`, `tone` | Fondos configurables |
| `SiteSetting` | Ajustes clave/valor | `key` PK, `value` | WhatsApp, teléfono, redes, correo de ventas, splash; desde BD-106, los productos de `/mayoreo` (`wholesale_products`, slugs separados por comas) y un ejecutivo por zona (`sales_executives`, JSON validado con `salesExecutivesSchema`); desde BD-107, el pedido mínimo de los personalizados de `/empresas` (`min_custom_order`, unidades de 1 a 9999: lo que cabe en una línea de cotización); desde BD-109, los pasos de «Hecho en Guatemala» de `/nuestra-historia` (`process_steps`, JSON de 2 a 6 pasos validado con `processStepsSchema`); desde BD-111, la imagen del mapa estático de `/contacto` (`contact_map_image`, la clave de una imagen de `MediaAsset`; sin ella no hay mapa) |
| `Redirect` | Redirecciones 301 | `fromPath` UK, `toPath`, `hits` | Incluye mapa de Joomla |
| `NotFoundLog` | Rutas que dieron 404 | `path` UK, `hits` | Para crear redirecciones |
| `OutboundClick` | Clics a WhatsApp, tiendas, mapas, PDF | `kind`, `target`, `variantId?`, `storeId?`, `departmentId?` (BD-083), `path` (sin query), `deviceType`; índices en `[kind, createdAt]`, `variantId`, `storeId` y `departmentId` | KPI independiente de GA4. Sin datos personales: ni IP ni query |
| `SyncRun` | Ejecuciones de sincronización | `kind`, `status`, contadores, `errors` | Visible en admin |
| `IndexNowSubmission` | Cola de URLs a notificar | `url`, `status` | Ver doc 11 |

### Valores permitidos (reemplazan a los `enum`)

Defínelos en `src/lib/constants.ts` y valida con Zod (`z.enum(QUOTE_STATUS)`):

```ts
export const ROLES = ["admin", "editor", "ventas"] as const;
export const LINE_GROUPS = ["escritura", "escolar", "arte", "oficina"] as const;
export const STORE_TYPES = ["cadena", "libreria", "distribuidor"] as const;
export const CUSTOMER_TYPES = ["libreria", "distribuidor", "colegio", "universidad", "empresa", "otro"] as const;
export const QUOTE_STATUS = ["nueva", "en_proceso", "cotizada", "ganada", "perdida", "spam"] as const;
export const ERP_STATUS = ["pendiente", "enviada", "error", "omitida"] as const;
export const QUOTE_ITEM_TYPES = ["variante", "kit", "categoria", "personalizado"] as const;
export const PACKAGING_CODES = ["blister1", "blister3", "blister5", "cajilla12", "fardo", "caja", "cajamaster", "bandeja", "sixpack", "estuche", "tubo", "bolsa", "bote", "blister", "unidad"] as const;
export const BRANDS = ["bolik", "fabik", "coloreto", "ecobol", "kpen"] as const;
export const BACKGROUND_PRESETS = ["paper", "soft", "dots", "grid", "lines", "ink", "brand", "navy", "sun"] as const;
export const FAQ_SCOPES = ["global", "home", "category", "product", "mayoreo", "escuelas", "empresas", "tiendas"] as const;
export const CLICK_KINDS = ["whatsapp", "retailer", "maps", "phone", "pdf"] as const;
```

## 3. Configuración de Prisma 7 con SQL Server

En Prisma 7 la URL ya **no va en `schema.prisma`**. Va en `prisma.config.ts` (para migraciones) y el cliente se crea con el adaptador `@prisma/adapter-mssql`.

```bash
pnpm add @prisma/client @prisma/adapter-mssql
pnpm add -D prisma dotenv
```

```ts
// prisma.config.ts
import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" }, // el seed corre con pnpm db:seed (§6)
  datasource: { url: env("DATABASE_URL") },
});
```

```ts
// src/server/db.ts
import "server-only";
import { PrismaMssql } from "@prisma/adapter-mssql";
import { PrismaClient } from "@/generated/prisma/client";
import { env } from "@/env";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createClient() {
  const adapter = new PrismaMssql(env.DATABASE_URL);
  return new PrismaClient({ adapter, log: env.APP_ENV === "development" ? ["warn", "error"] : ["error"] });
}

export const db = globalForPrisma.prisma ?? createClient();
if (env.APP_ENV !== "production") globalForPrisma.prisma = db;
```

> `PrismaMssql` acepta la cadena de conexión (`sqlserver://host:1433;database=…;user=…;password=…;encrypt=true;trustServerCertificate=true`) o un objeto de configuración del driver `mssql` (`server`, `port`, `database`, `user`, `password`, `options`). Con certificados internos autofirmados usa `trustServerCertificate=true`.

## 4. Folios correlativos

Formato: `COT-2027-000123` (cotizaciones), `ESC-2027-000045` (escuelas), `DIS-2027-000012` (distribuidores). Se reinician cada 1 de enero **en hora de Guatemala** (no la del servidor: el 31 de diciembre desde las 18:00 ya es 1 de enero en UTC). Se generan **dentro de la misma transacción** que crea la solicitud: si la solicitud falla, el número se revierte con ella y no quedan huecos.

Implementado en BD-033: `src/server/folio.ts` (`nextFolio(tx, prefijo)`, con un `MERGE FolioSequence WITH (HOLDLOCK)` que crea el contador del año o lo incrementa en una sola sentencia y devuelve el valor nuevo) y `src/lib/folio.ts` (lo puro: `formatFolio`, `FOLIO_REGEX`, `FOLIO_PREFIXES`, `folioYear`). Probado con 20 transacciones en paralelo que retienen el bloqueo (hasta 10 a la vez, el pool de mssql): quedan en fila y dan 20 folios distintos y consecutivos. El bloqueo de la fila dura hasta el commit de la solicitud: el folio se pide justo antes del `create` y nada lento (correo, ERP) va dentro de la transacción.

Uso:

```ts
const quote = await db.$transaction(async (tx) => {
  const folio = await nextFolio(tx, "COT");
  return tx.quoteRequest.create({ data: { folio, ...datos, items: { create: lineas } } });
});
```

## 5. Índices y rendimiento

- Ya definidos en el esquema: búsquedas por `status + createdAt`, `erpStatus`, `departmentId + published`, `categoryId + published + sortOrder`, `barcode`, `kind + createdAt` (clics).
- El sitio público casi no consulta la BD en tiempo real: las páginas se prerenderizan y quedan en caché. La BD trabaja en el build, al revalidar y en el admin.
- `OutboundClick` crece rápido: conservar 18 meses y archivar/borrar con una tarea mensual.

## 6. Datos iniciales (seeds)

`prisma/seed/` contiene JSON por entidad, validados con `prisma/seed/schema.ts` (Zod, incluido el dígito verificador de cada código de barras), y `pnpm db:seed` (`scripts/db-seed.mts` → `prisma/seed/seed.ts`, BD-031) los inserta de forma **idempotente** (`upsert` por `slug`/`sku`/`key`). Los mismos archivos son la fuente de datos de ejemplo de la web (`DATA_SOURCE=fixtures`, BD-037; doc 03 §3). El orden de cada arreglo es el `sortOrder`. Lo marcado `"sample": true` (productos de ejemplo con códigos `EJ-…`, tomados de la demo) no existe en el catálogo real y **nunca se carga en producción**; los textos que no vienen de doc 17 quedan marcados `sample`, `isVerified = false` o `published = false` hasta que los valide su área, salvo textos auxiliares publicados que la tabla anota (el `hint`/`eyebrow` del hero y las descripciones de los hitos, por validar en BD-050 y en `/nuestra-historia`):

| Archivo | Contenido inicial | Fuente |
|---|---|---|
| `departments.json` | 22 departamentos de Guatemala + El Salvador con lat/lng; `intro` (texto local de su página, BD-082) vacío hasta que Mercadeo lo escriba | Dato público |
| `categories.json` | Bolígrafos, Lápices y lápices de colores, Crayones de cera, Marcadores, Pegamentos y silicón, Borradores y sacapuntas, Tijeras/reglas/geometría, Tablas con clip y estuches (sin publicar hasta tener productos, BD-038), Artículos publicitarios | Catálogo actual de bolik66.com; catálogo 2026-2027 |
| `products.json` | **Bolik Ultra** con 3 variantes reales: PT00058 azul (UPC 759364663092), PT00059 negro (UPC 759364663108), PT00060 rojo (UPC 759364663115, del catálogo 2026-2027: la ficha técnica repetía el del negro). Especificaciones, medidas y empaques de la ficha técnica | Fichas técnicas de Mercadeo; catálogo 2026-2027 |
| `stores.json` | Walmart, La Torre, Unimarck, Econosuper, La Barata, Librerías Progreso, Fátima, Platino, Marlon, Paper Distribuciones, almacenes Ariana, Baluc, Gala (Guatemala); Tulán, San Bartolomé, Victoria, Nueva Esperanza, San Miguel (Quetzaltenango); Cano Recinos (Huehuetenango); Milita (Chiquimula); Xocomil, Rayo de Luz (Sololá); A y M, Tulán (Mazatenango); Cervantes (San Salvador). `isVerified = false` hasta que Ventas valide direcciones. Para la demo (BD-082, pedido del usuario): 6 tiendas `sample` con «(ejemplo)» en el nombre, verificadas, con «Dirección de ejemplo (demo)» y la ubicación del parque central de su municipio (zona 1 y Mixco, Xela, Huehuetenango, Antigua y Escuintla); el perfil `prod` no las carga | Página "Dónde comprar" actual; las de ejemplo, de la demo |
| `content.json` | Capítulos del hero, cifras (con `sourceNote`; BD-105: las 3 de escuelas de `SCHOOL_STAT_KEYS` son de ejemplo, `sample`), hitos (1966 y 2026 verificados; intermedios `isVerified = false`), actividades escolares, apariencia por sección | `docs/17-copys.md`; de la demo (`docs/referencia/demo`, por validar): `hint` y `eyebrow` del hero, la descripción de los hitos, los hitos intermedios y las actividades (`sample`) |
| `media.json` | Claves y medidas de las imágenes ya procesadas que usa el contenido de ejemplo: los 4 pósters del hero (`sample`) y las 117 fotos de producto reales de Mercadeo (BD-068, BD-069, BD-078, BD-085; reemplazaron a las 17 provisionales de BD-062). `originalName` es la ruta del archivo dentro de su carpeta de origen. Los archivos no van al repo: los pone `pnpm media:samples` en `MEDIA_DIR`. El seed registra la fila de `MediaAsset` y las `ProductImage` de cada producto (`products.json` → `images`: clave, toma y color); el perfil `prod` omite las imágenes `sample` y las de los productos de ejemplo (conserva las reales del Bolik Ultra), y quita póster y videos de los capítulos con `sampleMedia` (BD-050) | Demo |
| `kits.json` | 3 kits 2027 (`sample` hasta que Mercadeo defina su contenido; sin precios). Desde BD-105 (pedido del usuario) van publicados y `settings.json` trae `sample_kits_enabled`: en dev, e2e y fixtures los kits se ven activos; `prod` no los carga ni activa. BD-108 (decisión del usuario): cada kit lleva `stores`, solo tiendas de ejemplo (`ejemplo-…`, `sample`); el seed rechaza una tienda que no existe, repetida o de ejemplo en un kit real | Demo (`docs/referencia/demo`); doc 17 no los define |
| `faqs.json` · `settings.json` | FAQs con respuesta de doc 17 §7 (las **(validar)** no se cargan; BD-105: «¿La visita tiene costo?», validada por el usuario, y tres de escuelas de ejemplo, `sample`, mientras llegan las propias; BD-106: «¿Cuál es la compra mínima por mayor?» de ejemplo, `sample`; BD-107: «¿Hacen lapiceros personalizados con logo?» publicada, con `{pedidoMinimo}`, que la página llena con el ajuste y omite si no hay; BD-110: cada una con su `topic`, la columna «Grupo» de doc 17 §7. La migración `faq_tema` deja «general» en las filas que ya existían y el perfil `prod`, que no actualiza filas, rellena solo las que siguen en «general») y ajustes de `SiteSetting` (teléfono, dirección, horario, interruptores; sin WhatsApp real hasta tener el número: `sample_whatsapp_number` es el de prueba de dev, e2e y fixtures, y `prod` no lo lleva, BD-062; BD-106, pedido del usuario: `sample_wholesale_products` y `sample_sales_executives`, 6 productos y 5 ejecutivos con nombres inventados que cubren los 22 departamentos, mientras Ventas define los reales: dev los usa si no hay valor real y `prod` no los carga; BD-107, decisión del usuario: `sample_min_custom_order` = 500, igual; BD-109, decisión del usuario: `sample_process_steps`, 4 pasos de fabricación de ejemplo, igual) | `docs/17-copys.md`, doc 16 |
| — | Usuario admin inicial: `SEED_ADMIN_EMAIL` y `SEED_ADMIN_PASSWORD` (≥ 12 caracteres, bcrypt coste 12). Se crea una sola vez; volver a sembrar no cambia su contraseña. Sin la variable, el seed lo omite | Variables de entorno (nunca en el repo) |

### Perfiles

| Perfil | Dónde | Qué carga | Si la fila ya existe |
|---|---|---|---|
| `dev` (por defecto) | Base local | Todo, incluidos los ejemplos (`isSample = 1`) | **Sincroniza**: la actualiza con el JSON y quita las partes (especificaciones, medidas, empaques, beneficios, usos, relaciones, líneas de kit) que ya no están; nunca borra variantes |
| `e2e` | CI con `DATA_SOURCE=db` (BD-032) | Lo mismo que `dev` (lo que ven las E2E con `fixtures`) | Sincroniza |
| `prod` | Staging con base y producción | Sin ejemplos ni relaciones, FAQs o líneas de kit hacia ellos; una categoría sin productos reales publicados se crea sin publicar (BD-038) | **Solo crea lo que falta**: no toca lo que existe ni sus partes, así no pisa lo editado en el admin; nunca borra |

`dev` y `e2e` solo siembran bases `…_Dev` o `…_Test` (lo comprueba con `DB_NAME()`) y se niegan a correr con `APP_ENV` `staging` o `production`. En sync, los ejemplos (`isSample`) y las variantes que salen del JSON quedan despublicados, no borrados. En `prod`, un producto cuyo SKU ya pertenece a otro (renombrado en el admin o creado por la sincronización con SAP) se omite con un aviso.

`prod` vuelve a crear lo que se **borró** en el admin y duplica lo que se renombró con otro slug: por eso el admin despublica en lugar de borrar. El seed no revalida la caché: en staging y producción corre después de migrar y **antes** del build (doc 15 §12). Cada tabla con datos del seed tiene clave natural única (`key` en `Faq`, `HistoryMilestone` y `SchoolActivity`; `[productId, groupName, label]` en `ProductSpec`; `[productId, iconKey]` en `ProductBenefit`; `[kitId, description]` en `KitItem`; `[productId, mediaId]` en `ProductImage`).

### Datos técnicos del Bolik Ultra (de las fichas)

| Campo | Valor |
|---|---|
| Descripción | Bolígrafo fabricado con tintas elásticas para un deslizamiento suave en el papel. Punta de níquel que permite a la bola de carburo de tungsteno un mejor rodamiento. |
| Tipo de punta | Mediana 1.0 mm |
| Tinta | Viscosidad baja; resistente al agua y a la luz |
| Materiales | Punta de níquel, cuerpo de resina plástica |
| Forma | Hexagonal |
| Origen | Fabricado y empacado por Industrias Bolik, S.A., Guatemala |
| Medidas | Cuerpo 145.83 mm · tapa 60.15 mm · largo de punta 4.35 mm · diámetro de punta 2.69 mm · marca de 8.27 mm (±1 mm) |
| Cajilla | 12 unidades · 161.52 × 67.70 × 21.98 mm · 90 g |
| Caja master | 100 cajillas · 354 × 225 × 340 mm |
| Beneficios | Puntas de última generación · tapa ventilada · baja viscosidad · resistente al agua y a la luz |
| Usos | Escolar · Oficina · Manualidades |
| Advertencia | Uso bajo supervisión de un adulto con niños menores de 3 años. Contiene partes pequeñas que pueden ser ingeridas o inhaladas. Evitar temperaturas superiores a 45 °C y exposición directa a los rayos solares. Almacenar en un lugar seco y ventilado. |

## 7. Migraciones

1. Desarrollo: `pnpm db:migrate --name <cambio>` genera SQL en `prisma/migrations`. **Revisa el SQL** antes de hacer commit.
2. Staging y producción: `pnpm db:deploy` (aplica migraciones pendientes) en el pipeline, **antes** de reiniciar el servicio.
3. Cambios destructivos (borrar o renombrar columnas) se hacen en dos despliegues: primero agregar y migrar datos, después borrar.
4. Índices filtrados o columnas especiales que Prisma no expresa se agregan editando el SQL de la migración.

## 8. Mapeo con SAP (vía SMART-K66)

Contrato propuesto para que el equipo de SMART-K66 lo implemente. `pnpm erp:articles <archivo.json> [--marca …]` (BD-038) baja los artículos de cada marca del grupo (`BRAND_ERP_NAMES` en `lib/constants.ts`: `BOLIK`, `FABIK`, `COLORETO`, `ECOBOL`, `K-PEN`, por confirmar cómo las nombra SAP) a un archivo fuera del repo, para emparejar el catálogo por código de barras; usa `ERP_BASE_URL` y `ERP_API_KEY` y nunca las imprime.

```http
GET /api/web/articulos?marca=BOLIK&desde=2026-10-01T00:00:00Z
Authorization: ApiKey ***

200 OK
[
  {
    "itemCode": "PT00058",
    "itemName": "BOLIGRAFO BOLIK ULTRA AZUL CAJILLA 12",
    "barcode": "759364663092",
    "active": true,
    "salesUnit": "CAJILLA",
    "unitsPerSalesUnit": 12,
    "updatedAt": "2026-10-20T15:02:11Z"
  }
]
```

```http
POST /api/web/prospectos
Authorization: ApiKey ***
Content-Type: application/json
Idempotency-Key: COT-2027-000123

{
  "folio": "COT-2027-000123",
  "tipoCliente": "libreria",
  "organizacion": "Librería El Estudiante",
  "contacto": "Ana López",
  "telefono": "5555-0000",
  "correo": "ana@ejemplo.com",
  "departamento": "Quetzaltenango",
  "lineas": [
    { "itemCode": "PT00058", "presentacion": "cajilla12", "cantidad": 20, "descripcion": "Bolik Ultra Azul · Cajilla de 12" }
  ],
  "notas": "Preventa escolar"
}

201 Created
{ "referencia": "OPP-45812" }
```

| Campo SAP (SMART-K66) | Campo en BolikDigital |
|---|---|
| `itemCode` | `ProductVariant.sku` |
| `itemName` | `ProductVariant.erpName` |
| `barcode` | `ProductVariant.barcode` |
| `active` | `ProductVariant.erpActive` (si es `false`, la variante se oculta) |
| `referencia` (respuesta) | `QuoteRequest.erpRef` |

Con «Empresa» (BD-107), la respuesta a «¿Tienes tu logo listo?» va en la primera línea de `notas`: `"Logo: Sí, en vector
Preventa escolar"` (`erpNotes`, sin pasar de 2,000 caracteres).

Reglas del cliente (BD-035, `server/erp/smartk66.ts`): cada intento espera como mucho 8 s; un fallo pasajero (red, timeout, 5xx, 429) se reintenta 3 veces con espera exponencial; un 4xx no se reintenta. Por los reintentos, **SMART-K66 debe tratar `Idempotency-Key` (el folio) como único**: si ya creó el prospecto con ese folio, responde la misma `referencia` en lugar de crear otro (pedirlo a TI en BD-128).

**Presentaciones (BD-038):** el campo `presentacion` de cada línea del prospecto toma los valores de `PACKAGING_CODES`: además de `blister1`, `blister3`, `blister5`, `cajilla12` y `fardo`, ahora `caja`, `cajamaster`, `bandeja`, `sixpack`, `estuche`, `tubo`, `bolsa`, `bote`, `blister` y `unidad`. Un código genérico no dice la cantidad (una «caja» puede ser de 12 o de 24): antes de cargar el catálogo (BD-039) hay que decidir cómo se identifica la presentación (código con cantidad o `code` + `unitsPerPack`) y avisarlo a SMART-K66 (BD-128).

## 9. Retención y respaldos

| Dato | Retención |
|---|---|
| Solicitudes (cotizaciones, escuelas, distribuidores, contacto) | 24 meses; después se anonimizan (se borran nombre, teléfono y correo) |
| `OutboundClick` | 18 meses |
| `AuditLog` | 24 meses |
| `NotFoundLog` | Se limpia cada 6 meses |

Respaldo completo diario y de log de transacciones cada hora (política del DBA). Prueba de restauración trimestral (ticket BD-143).
