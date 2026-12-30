# 14 · Plan de acción

Plan para construir el MVP en **tickets pequeños**, cada uno con pasos, criterios de aceptación, dependencias y estimación. Es solo trabajo de **desarrollo**: los textos, fotos, videos, datos de tiendas y aprobaciones los entregan otras áreas y aquí solo aparecen como *dependencias externas*.

- Inicio: **miércoles 28 de octubre de 2026** · Lanzamiento: **lunes 11 de enero de 2027**.
- Los tickets también están en `tickets.csv` (para importarlos a GitHub Projects, Jira, Azure Boards o Trello).
- La numeración deja huecos por épica para insertar tickets nuevos sin renumerar.

> **Decisiones del equipo (28 oct 2026)**
> - Se implementa el **alcance completo** (los 117 tickets y los nuevos que surjan). La tabla del §7 ("núcleo") queda solo como referencia; no se pospone nada a una fase posterior y la fecha se ajusta al alcance, no al revés.
> - Equipo: un desarrollador trabajando con Claude Code.
> - Ramas `master` (producción, tags SemVer) y `develop` (integración); detalle en `CLAUDE.md` § Ramas, releases y tickets.
> - En GitHub (`Alex-Gallardo/web-bolik-60`) hay un milestone por sprint, y solo los tickets del sprint en curso se abren como Issues. Este documento y `tickets.csv` son el backlog maestro.

## 1. Cómo leer un ticket

| Campo | Significado |
|---|---|
| **ID** | `BD-NNN`. Úsalo en la rama (`feat/BD-062-ficha-variantes`) y en el commit (`feat(ficha): selector de color [BD-062]`). |
| **Sprint** | Semana(s) en que se hace. |
| **Días** | Días ideales de un desarrollador junior **trabajando con Claude Code** (incluye pruebas). 0.25 = 2 h. |
| **Prioridad** | MoSCoW: **Must** (sin esto no se lanza), **Should** (importante, se puede mover una semana), **Could** (si sobra tiempo). |
| **Depende de** | Tickets que deben estar terminados antes. |
| **Docs** | Documentos de esta guía que hay que leer (y pasarle a Claude Code). |
| **Pista** | **A** = sitio público / frontend · **B** = datos, admin, integraciones e infraestructura. |

### Definición de listo para empezar (DoR)
- Las dependencias están terminadas (o hay un *mock* acordado).
- Los docs citados están leídos y no hay preguntas abiertas que bloqueen.
- Si necesita datos de otra área (textos, fotos), ya existen o se usa el seed marcado como provisional.

### Definición de terminado (DoD)
- Cumple **todos** los criterios de aceptación.
- `pnpm typecheck`, `pnpm lint`, `pnpm test` y las E2E afectadas en verde; Lighthouse CI sin regresiones.
- Probado en móvil (390 px) y escritorio; con teclado; con movimiento reducido.
- Toda acción del usuario muestra su mensaje de `feedback.ts`.
- PR revisado y fusionado a `develop`; desplegado en staging.
- Si cambió algo de la guía (decisión, ruta, tabla), el doc correspondiente se actualizó en el mismo PR.

## 2. Equipo y capacidad

La suma de todos los tickets es **105.75 días-persona** (Must 87.5 · Should 17 · Could 1.25). Entre el 28 de octubre y el 8 de enero hay **50 días hábiles** por persona (descontando feriados de fin de año).

| Escenario | Viable para el 11 de enero | Cómo |
|---|---|---|
| **Recomendado: 2 desarrolladores** (pista A y pista B) + apoyo puntual de TI (servidor, DNS, BD) | **Sí**, con margen para imprevistos | Cada sprint tiene ~20 días de capacidad (2 × 10). Ver tabla §3. |
| **1 desarrollador** | **No** con este alcance | Aun recortando al **núcleo** (§7, ~74 días) el lanzamiento realista sería alrededor del **10 de febrero de 2027**. |

Si solo hay una persona, la decisión (de Gerencia, no del desarrollador) es: sumar un segundo desarrollador desde S1, o mover la fecha y lanzar el núcleo. **No** se recortan pruebas ni rendimiento para ganar tiempo: es mejor lanzar con menos páginas que con un sitio lento o con errores.

## 3. Calendario de sprints

| Sprint | Fechas | Objetivo | Días (A / B) |
|---|---|---|---|
| **S0** | mié 28 oct – vie 6 nov 2026 | Fundaciones, CI y staging | 9.75 (4.25 / 5.5) |
| **S1** | lun 9 nov – vie 20 nov | Sistema de diseño, datos, estructura global | 16.25 (9.25 / 7) |
| **S2** | lun 23 nov – vie 4 dic | Home, catálogo, ficha, cotización, SEO base | 23 (13 / 10) |
| **S3** | lun 7 dic – vie 18 dic | Dónde comprar, páginas por público, admin, IA · **congelamiento de funcionalidades** | 28 (15 / 13) |
| **S4** | lun 21 dic – vie 8 ene 2027 | Estabilización, pruebas, contenido, producción · feriados 24-25 dic y 31 dic-1 ene · **código congelado el 6 ene** | 25.75 (13 / 12.75) |
| **S5** | lun 11 ene – vie 22 ene 2027 | **Lanzamiento** e hipercuidado | 3 (1 / 2) |

### Hitos

| Fecha | Hito | Se verifica con |
|---|---|---|
| vie 6 nov | Repositorio, CI y staging funcionando | Despliegue de BD-016 visible en staging |
| vie 20 nov | `/styleguide`, layout global, splash y datos con seed | Revisión de `/styleguide` en staging |
| vie 4 dic | Sitio navegable: home, catálogo, ficha, cotización de punta a punta | Demo interna en staging; Lighthouse móvil ≥ 90 |
| vie 18 dic | **Funcionalidades completas** (no entra nada nuevo) | Todos los Must de S0–S3 cerrados |
| mié 6 ene | **Código congelado**, versión candidata en staging | Ensayo del corte (BD-151) + QA (BD-135) firmados |
| lun 11 ene | **Lanzamiento** | Runbook del doc 16 |
| vie 22 ene | Fin del hipercuidado | Reporte de cierre (BD-153) |

**Estado (23 nov 2026, release v0.3.0):** los hitos del 20 nov y del 4 dic están cumplidos en `develop` y en `master` (v0.2.0 y v0.3.0), con Lighthouse móvil ≥ 90 en CI. Las verificaciones «en staging» siguen pendientes: staging (BD-016) espera a TI (servidor, DNS, certificado y base `BolikDigital_Stg`).

## 4. Mapa del plan

```mermaid
gantt
  title Bolik Digital MVP
  dateFormat YYYY-MM-DD
  axisFormat %d %b
  excludes weekends
  section Base
  E0 Fundaciones           :e0, 2026-10-28, 2026-11-06
  E2 Datos y medios        :e2, 2026-11-02, 2026-11-20
  section Sitio publico
  E1 Sistema de diseno     :e1, 2026-11-09, 2026-11-20
  E3 Estructura y splash   :e3, 2026-11-09, 2026-11-27
  E4 Inicio                :e4, 2026-11-23, 2026-12-04
  E5 Catalogo y fichas     :e5, 2026-11-23, 2026-12-04
  E6 Cotizacion            :e6, 2026-11-23, 2026-12-18
  E7 Donde comprar         :e7, 2026-12-07, 2026-12-18
  E10 Paginas por publico  :e10, 2026-12-07, 2026-12-30
  section SEO e IA
  E8 SEO tecnico           :e8, 2026-11-23, 2026-12-18
  E9 IA e IndexNow         :e9, 2026-12-07, 2026-12-23
  section Admin e integraciones
  E11 Admin                :e11, 2026-11-23, 2026-12-30
  E12 Analitica y SAP      :e12, 2026-12-07, 2027-01-06
  section Salida
  E13 Calidad              :e13, 2026-12-14, 2027-01-08
  E14 Despliegue           :e14, 2026-12-07, 2027-01-06
  Funcionalidades completas :milestone, 2026-12-18, 0d
  Codigo congelado          :milestone, 2027-01-06, 0d
  E15 Lanzamiento          :e15, 2027-01-11, 2027-01-22
```

### Ruta crítica
`BD-001 → BD-010 → BD-030 → BD-031 → BD-032 → BD-062 → BD-070 → BD-071 → BD-072 → BD-073 → BD-075 → BD-131 → BD-135 → BD-151 → BD-152`

Si algo de esta cadena se atrasa más de 2 días, se avisa el mismo día y se recorta primero lo **Could**, luego lo **Should**.

### Dependencias externas (no son tickets de desarrollo, pero bloquean)

| Qué | Quién lo entrega | Necesario para | Fecha límite |
|---|---|---|---|
| Servidor Windows de staging y producción, Node LTS, IIS con ARR/URL Rewrite | TI | BD-016, BD-140 | 4 nov / 7 dic |
| Bases `BolikDigital_Stg` y `BolikDigital` + usuarios SQL | DBA | BD-016, BD-140 | 4 nov / 7 dic |
| Cuenta SMTP `web@bolik66.com` | TI | BD-074 | 27 nov |
| Endpoints de SMART-K66 (`/api/web/articulos`, `/api/web/prospectos`) | TI / SMART-K66 | BD-036, BD-128 | 18 dic (si no, modo `noop`) |
| Textos, fotos, videos del hero, tiendas verificadas, datos de kits | Otras áreas | BD-150 (mientras tanto: seed provisional) | 18 dic |
| Acceso a Search Console, GA4, DNS de bolik66.com | TI / dueño de la cuenta | BD-096, BD-125, BD-152 | 18 dic |
| Exportación de URLs con tráfico del sitio actual | Dueño de Search Console | BD-094 | 4 dic |
| Exportación de artículos de SAP (código PT, descripción, código de barras), o `ERP_BASE_URL` y `ERP_API_KEY` para `pnpm erp:articles` | Sistemas | BD-039 | 7 dic |

## 5. Resumen por épica

| Épica | Nombre | Tickets | Días |
|---|---|---|---|
| E0 | Fundaciones del repositorio | 18 | 9.5 |
| E1 | Sistema de diseño y /styleguide | 11 | 8 |
| E2 | Datos, medios e integración base | 10 | 11 |
| E3 | Estructura global, splash y movimiento | 10 | 5.5 |
| E4 | Inicio | 14 | 12.5 |
| E5 | Catálogo, fichas y búsqueda | 12 | 10 |
| E6 | Cotización y formularios | 8 | 7 |
| E7 | Dónde comprar | 4 | 3 |
| E8 | SEO técnico | 8 | 4.25 |
| E9 | IA y automatización de indexación | 5 | 2.25 |
| E10 | Páginas por público e institucionales | 8 | 4.75 |
| E11 | Panel administrativo | 11 | 11 |
| E12 | Analítica e integración SAP | 4 | 2.25 |
| E13 | Calidad y pruebas | 6 | 6.5 |
| E14 | Despliegue y operación | 6 | 4 |
| E15 | Lanzamiento e hipercuidado | 5 | 4.25 |
| | **Total** | **140** | **105.75** |

## 6. Tickets

### E0 · Fundaciones del repositorio

#### BD-001 · Crear el proyecto Next.js 16 y el repositorio

**Sprint** S0 · **Días** 0.5 · **Prioridad** Must · **Pista** A · **Depende de** — · **Docs** 01, 04

Proyecto base con TypeScript, Tailwind v4, App Router, carpeta src y pnpm.

**Pasos**

1. `pnpm create next-app@latest bolik-digital --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-pnpm`
2. Agregar `.nvmrc` (Node LTS ≥ 20.9) y `.npmrc` con `save-exact=true`.
3. Copiar `CLAUDE.md` a la raíz y `docs/` a `/docs`.
4. Primer commit en la rama `master`; crear la rama `develop`.

**Criterios de aceptación**

- [ ] `pnpm dev` abre la página por defecto.
- [ ] `pnpm build` termina sin errores.
- [ ] `CLAUDE.md` y `docs/` están en el repo.

#### BD-002 · TypeScript estricto, ESLint y Prettier

**Sprint** S0 · **Días** 0.5 · **Prioridad** Must · **Pista** A · **Depende de** BD-001 · **Docs** 04

Reglas de calidad que Claude Code y el junior deben respetar desde el primer día.

**Pasos**

1. `tsconfig.json`: `strict`, `noUncheckedIndexedAccess`, `noImplicitOverride`.
2. `eslint.config.mjs`: `next/core-web-vitals`, `next/typescript`, regla `no-restricted-imports` que prohíbe `framer-motion` y `motion/react` fuera de `src/components/motion`.
3. Prettier + `prettier-plugin-tailwindcss`.
4. Scripts `lint`, `typecheck` del doc 04 §5.

**Criterios de aceptación**

- [ ] `pnpm lint` y `pnpm typecheck` pasan.
- [ ] Importar `motion/react` en una página da error de lint.

#### BD-003 · Ganchos de git: Husky, lint-staged y commits convencionales

**Sprint** S0 · **Días** 0.25 · **Prioridad** Should · **Pista** A · **Depende de** BD-002 · **Docs** 18

Evita subir código sin formato o con errores de tipos.

**Pasos**

1. Instalar `husky`, `lint-staged`, `@commitlint/cli`, `@commitlint/config-conventional`.
2. pre-commit: lint-staged (eslint --fix + prettier en archivos cambiados).
3. pre-push: `pnpm typecheck && pnpm test:coverage` (aplica el umbral de cobertura).

**Criterios de aceptación**

- [ ] Un commit con mensaje `cambios` es rechazado; `feat(home): hero` se acepta.

#### BD-004 · next.config.ts base

**Sprint** S0 · **Días** 0.5 · **Prioridad** Must · **Pista** A · **Depende de** BD-001 · **Docs** 03, 15

Configuración de producción: Cache Components, salida standalone, loader de imágenes y cabeceras.

**Pasos**

1. Copiar `starter/next.config.ts`.
2. Verificar `cacheComponents: true`, `output: "standalone"`, `images.loader: "custom"`, `poweredByHeader: false`, `typedRoutes: true`.
3. Dejar las cabeceras de seguridad en modo report-only hasta BD-142.

**Criterios de aceptación**

- [ ] `pnpm build` genera `.next/standalone/server.js`.
- [ ] La respuesta no incluye `X-Powered-By`.

#### BD-005 · Variables de entorno tipadas

**Sprint** S0 · **Días** 0.5 · **Prioridad** Must · **Pista** B · **Depende de** BD-001 · **Docs** 03 §9

Si falta una variable, la app falla al arrancar con un mensaje claro.

**Pasos**

1. Copiar `starter/src/env.ts` y `starter/.env.example`.
2. Crear `.env.local` (no se sube a git).
3. Prohibir `process.env` fuera de `src/env.ts` (regla de lint).

**Criterios de aceptación**

- [ ] Quitar `DATABASE_URL` hace fallar `pnpm dev` con el nombre de la variable.
- [ ] `.env.local` está en `.gitignore`.

#### BD-006 · Estructura de carpetas

**Sprint** S0 · **Días** 0.25 · **Prioridad** Must · **Pista** A · **Depende de** BD-001 · **Docs** 04 §1

Crear el árbol de carpetas acordado para que todo tenga un lugar.

**Pasos**

1. Crear las carpetas del doc 04 §1 con un `README.md` corto en `features/`, `server/` y `components/`.
2. Crear los grupos de rutas `(site)` y `(admin)`.

**Criterios de aceptación**

- [ ] El árbol coincide con el doc 04.
- [ ] `pnpm build` sigue pasando.

#### BD-007 · Tokens CSS, movimiento y fondos

**Sprint** S0 · **Días** 0.5 · **Prioridad** Must · **Pista** A · **Depende de** BD-006 · **Docs** 02, 08, 09

Base visual: colores, tipos, espacios, duraciones, curvas y fondos.

**Pasos**

1. Copiar `starter/src/styles/*` y `starter/src/app/globals.css`.
2. Comprobar que las clases `bg-blue`, `text-ink`, `rounded-lg`, `shadow-md` funcionan.
3. No crear colores fuera de los tokens.

**Criterios de aceptación**

- [ ] Una página de prueba usa los tokens y se ve igual que la demo HTML.
- [ ] No hay variables CSS que se refieran a sí mismas.

#### BD-008 · Fuentes con next/font

**Sprint** S0 · **Días** 0.25 · **Prioridad** Must · **Pista** A · **Depende de** BD-007 · **Docs** 02, 12

Bricolage Grotesque y DM Sans en todo el sitio; Baloo 2 solo en `/escuelas`.

**Pasos**

1. `src/app/fonts.ts` con `next/font/google`, `display: "swap"`, `subsets: ["latin"]`, variables `--font-bricolage`, `--font-dm-sans`, `--font-baloo`.
2. Aplicar Baloo 2 solo en el layout de escuelas.

**Criterios de aceptación**

- [ ] La home descarga como máximo 4 archivos woff2.
- [ ] Sin peticiones a fonts.googleapis.com en el navegador.

#### BD-009 · Utilidades y constantes base

**Sprint** S0 · **Días** 0.5 · **Prioridad** Must · **Pista** A · **Depende de** BD-006 · **Docs** 04, 05

Funciones puras reutilizables con sus pruebas.

**Pasos**

1. `lib/cn.ts`, `lib/format.ts` (es-GT), `lib/slug.ts` (`slugify`), `lib/whatsapp.ts`.
2. Copiar `lib/constants.ts` y `lib/cache-tags.ts` del starter.
3. Pruebas unitarias de cada función (doc 13 §3).

**Criterios de aceptación**

- [ ] `pnpm test` pasa con cobertura ≥ 80 % en `src/lib`.

#### BD-010 · Prisma 7 con SQL Server

**Sprint** S0 · **Días** 1 · **Prioridad** Must · **Pista** B · **Depende de** BD-005 · **Docs** 05 §4

Conexión a la BD con el adaptador oficial y el primer esquema.

**Pasos**

1. Levantar SQL Server local con Docker (doc 13 §2).
2. Instalar `prisma`, `@prisma/client`, `@prisma/adapter-mssql`.
3. Copiar `prisma.config.ts`, `prisma/schema.prisma` y `src/server/db.ts` del doc 05/starter.
4. `pnpm db:migrate --name init` y `pnpm prisma generate`.

**Criterios de aceptación**

- [ ] Existe la migración inicial en `prisma/migrations`.
- [ ] `pnpm db:status` dice que la base está al día y una prueba de integración lee y escribe. *(Prisma Studio 7 no soporta SQL Server: se verifica con `pnpm db:status` y la prueba de integración; para explorar la base, SSMS o la extensión SQL Server de VS Code.)*
- [ ] `db` solo se importa desde `src/server/**` (`import "server-only"`).

#### BD-011 · Logs y manejo de errores

**Sprint** S0 · **Días** 0.5 · **Prioridad** Must · **Pista** B · **Depende de** BD-005 · **Docs** 03, 15

Errores con contexto en el servidor y pantallas amigables para el visitante.

**Pasos**

1. `server/log.ts` con `pino` (JSON en producción, legible en desarrollo).
2. `app/(site)/error.tsx`, `app/global-error.tsx` con el texto de `feedback.system`.
3. Cada server action registra errores con un `requestId` que también se muestra al usuario.

**Criterios de aceptación**

- [ ] Un error forzado muestra la pantalla amigable y deja una línea de log con `requestId`.

#### BD-012 · Configurar Vitest

**Sprint** S0 · **Días** 0.5 · **Prioridad** Must · **Pista** A · **Depende de** BD-002 · **Docs** 13 §2

Pruebas unitarias e integración listas para usar.

**Pasos**

1. Instalar `vitest`, `@vitest/coverage-v8`, `@vitejs/plugin-react`, `jsdom`, `@testing-library/react` (los alias de tsconfig son nativos de Vite: `resolve.tsconfigPaths`).
2. Crear `vitest.config.mts` y `vitest.integration.config.mts` del doc 13.

**Criterios de aceptación**

- [ ] `pnpm test` y `pnpm test:int` corren (aunque sea con una prueba de ejemplo).

#### BD-013 · Configurar Playwright y axe

**Sprint** S0 · **Días** 0.5 · **Prioridad** Must · **Pista** A · **Depende de** BD-001 · **Docs** 13 §2

Pruebas de punta a punta en móvil y escritorio.

**Pasos**

1. `pnpm create playwright` y `@axe-core/playwright`.
2. Copiar `playwright.config.ts` del doc 13.
3. Helper `tests/e2e/helpers.ts` con `expectNoA11yViolations` y `skipSplash`.

**Criterios de aceptación**

- [ ] `pnpm test:e2e` corre una prueba de humo en los 2 proyectos.

#### BD-014 · Integración continua

**Sprint** S0 · **Días** 1 · **Prioridad** Must · **Pista** B · **Depende de** BD-012, BD-013 · **Docs** 13, 15

Cada PR se valida solo.

**Pasos**

1. Pipeline (GitHub Actions o Azure DevOps): install con caché de pnpm → typecheck → lint → test → build → test:e2e → lhci.
2. Servicio SQL Server en el pipeline para integración/E2E.
3. Publicar el `.next/standalone` como artefacto.
4. Protección de rama: PR obligatorio + CI en verde.

**Criterios de aceptación**

- [ ] Un PR con un error de tipos queda en rojo.
- [ ] El artefacto descargado arranca con `node server.js`.

#### BD-015 · Lighthouse CI con presupuestos

**Sprint** S0 · **Días** 0.5 · **Prioridad** Must · **Pista** B · **Depende de** BD-014 · **Docs** 12, 13 §7

Rendimiento y SEO vigilados en cada PR.

**Pasos**

1. Copiar `starter/tests/lighthouserc.json` (hecho como `lighthouse.config.cjs` en la raíz).
2. Agregar el paso `pnpm lhci` al pipeline.

**Criterios de aceptación**

- [ ] Un PR que agrega 200 KB de JS a la home falla.
- [ ] El reporte queda adjunto al PR.

#### BD-016 · Entorno de staging en IIS

**Sprint** S0 · **Días** 1 · **Prioridad** Must · **Pista** B · **Depende de** BD-004, BD-014 · **Docs** 15

Un lugar real donde probar desde la primera semana (con apoyo de TI).

**Pasos**

1. Sitio IIS `staging-bolik` (solo red interna o con IP permitida) con ARR + URL Rewrite hacia `localhost:3100`.
2. Servicio Windows `BolikDigital-Staging` (NSSM o PM2) ejecutando `node server.js`.
3. BD `BolikDigital_Stg`; carpeta `D:\bolik-stg\media`.
4. Build en el agente interno (o a mano) con las variables de staging, armado según doc 15 §5, y despliegue manual. El artefacto de la CI (BD-014) no sirve: lleva `NEXT_PUBLIC_SITE_URL=http://localhost:3100` fijo.
5. Revisión previa de solo lectura del servidor (`staging-preflight.ps1`), que comparte máquina con SQL Server y SMART-K66.

**Criterios de aceptación**

- [ ] `https://staging.bolik66.com` (o la URL interna) muestra la app con HTTPS.
- [ ] `X-Robots-Tag: noindex` presente en staging.

**Avance (10 nov 2026)**

El código está listo. Los criterios se cumplen al ejecutarlo en `K66-APPS`, que hace TI. El Issue se cierra con el resultado del `curl` de doc 15 §12.

- Cuatro scripts en `scripts/deploy/`:
  - `staging-preflight.ps1`: solo lectura y sin credenciales.
  - `staging-setup.ps1`, que ahora acepta `-AllowedIps`.
  - `staging-build.ps1`: migra, siembra, construye y empaca con el `staging.env` del servicio.
  - `staging-deploy.ps1`: release nuevo, prueba de humo en Node y en IIS, y vuelta atrás automática.
  El procedimiento está en doc 15 §12.
- **Datos de ejemplo en staging hasta BD-039:** `pnpm db:seed --profile dev --allow-sample-data`. Solo corre con `APP_ENV=staging` y la base `BolikDigital_Stg` (no otra `…_Stg`, porque el SQL Server se comparte con SMART-K66); nunca en producción ni con los perfiles `e2e` o `prod`.
  - Este perfil sincroniza con los JSON y pisa lo editado en el admin de staging.
  - Al llegar el catálogo real, el DBA recrea `BolikDigital_Stg` y se siembra con `--profile prod`.
- **Servidor compartido.** ARR se configura para todo el servidor (`responseBufferLimit=0`, `preserveHostHeader`). El preflight lista los sitios que ya hacen proxy, como la API de SMART-K66, para confirmarlo con TI antes del setup.
- **DNS.** `bolik66.com` tiene un comodín público: `staging.bolik66.com` ya resuelve al hosting actual (10 nov 2026). Hace falta un registro propio, interno o público, hacia `K66-APPS`.
- **Fuera de esta PC.** Desde aquí no se llega a `K66-APPS` (ni DNS ni el puerto 1433). El paquete se construye en el propio servidor.

#### BD-017 · Base de datos local de desarrollo (SQL Server 2022 Express)

**Sprint** S0 · **Días** 0.5 · **Prioridad** Must · **Pista** B · **Depende de** — · **Docs** 05, 13 · *Ticket nuevo (1 nov 2026)*

La conexión a la base real llega casi al final del proyecto y BD-010/BD-030 están en la ruta crítica: una base local con el mismo motor evita retrabajo (al final solo cambia `DATABASE_URL`).

**Pasos**

1. `scripts/dev/sqlserver-local.ps1` (PowerShell como administrador, una vez, idempotente): descarga e instala SQL Server 2022 Express Core firmado por Microsoft, autenticación mixta, TCP 1433 (sin abrir el firewall).
2. Crea `BolikDigital_Dev`, `BolikDigital_Shadow` y `BolikDigital_Test`, el login `bolik_app` (db_owner) y desactiva `sa`.
3. Escribe las tres cadenas en `.env.local` con una contraseña generada que no se muestra.

**Criterios de aceptación**

- [ ] El script se puede correr de nuevo sin romper nada.
- [ ] Ningún secreto en el repo.
- [ ] Sin privilegios, `localhost:1433` responde y `bolik_app` se conecta a las tres bases.

#### BD-018 · Actualizar Next.js por avisos de seguridad

**Sprint** S2 · **Días** 0.25 · **Prioridad** Must · **Pista** B · **Depende de** — · **Docs** 03, 15 · *Ticket nuevo (19 nov 2026)*

`next build` con 16.4.3 se detenía al primer intento con `SecurityFatalError` (versión con vulnerabilidades conocidas). `pnpm audit`: GHSA-vc7v-qv4w-wrv8 y GHSA-mfr8-8qww-v76h (moderadas, `'use cache'`), corregidas en 16.4.5 junto con otras de Cache Components y de apps autohospedadas.

**Pasos**

1. Subir `next`, `@next/env` y `eslint-config-next` al último parche de 16.x, sin cambiar de versión mayor.
2. Revisar las notas de las versiones intermedias y probar lo que toquen.

**Criterios de aceptación**

- [x] `pnpm build` pasa al primer intento, sin aviso de seguridad.
- [x] `pnpm audit --prod` sin avisos de `next`.

**Implementado (BD-018)**

- 16.4.3 → **16.4.6** (`next`, `@next/env`, `eslint-config-next`).
- **Cambio de comportamiento (16.4.5/16.4.6):** las respuestas de los route handlers salen sin `Content-Length` (Next lo quita por GHSA-pc58-hwjq-p385) y las comprimibles van con gzip (`/api/search-index` ahora se comprime). `/media` (solo sin IIS: desarrollo, CI y `start:local`) responde los rangos de video como `206` con `Content-Range` y cuerpo `chunked`: el video carga en WebKit y Chromium (probado). En el servidor, IIS sirve `/media` y no pasa por Node.
- **Medido con 16.4.6** (Lighthouse CI, JS transferido / peticiones): home 162.2 KB / 17, /productos 166.9 / 21, categoría 166.9 / 24, ficha 169.1 / 26, /cotizacion 182.5 / 21, /buscar 169.0 / 20; entre 0.1 y 0.2 KB menos que con 16.4.3.

### E1 · Sistema de diseño y /styleguide

#### BD-019 · ProductCard renovada

**Sprint** S3 · **Días** 0.75 · **Prioridad** Must · **Pista** A · **Depende de** BD-023, BD-029 · **Docs** 06 §3.2, 08 §2, 09 §2 · *Ticket nuevo (18 dic 2026, pedido del usuario). E1 ya no tenía números libres (BD-020 a BD-029): usa el hueco anterior.*

Rediseñar la tarjeta de producto y darle un efecto propio de la marca al pasar el mouse y al hacer clic.

**Pasos**

1. `ProductCard` y su skeleton con el diseño nuevo.
2. Efecto de hover, foco y clic solo con CSS, y su versión con movimiento reducido.
3. Pruebas y revisión a 360, 768 y 1280 px donde se usa: catálogo, categorías, relacionados, `/mayoreo`, `/empresas` y `/styleguide`.

**Criterios de aceptación**

- [x] Foto sobre blanco, línea con su punto de color, nombre, colores y «Ver producto» con la flecha; sin espacio vacío entre el nombre y los colores.
- [x] Al pasar el mouse, al enfocar con el teclado y al presionar hay un efecto con los colores de la marca; con movimiento reducido nada se desplaza.
- [x] Sigue siendo un solo enlace y un Server Component, sin JS nuevo.
- [x] A 360 px no se corta ni se sale nada.

**Implementado (BD-019)**

- **Diseño** (elegido por el usuario entre prototipos): el chip pasa a una etiqueta con punto de color, los colores se resumen («3 colores»; a 360 px, solo los puntos) y el lector de pantalla oye la lista completa. Sin descripción. La marca del grupo, si no es Bolik, va sobre la foto.
- **Alturas:** el nombre ya no reserva dos líneas. En una fila con nombres de distinto largo, el espacio que sobra queda encima de «Ver producto». A 360 px el nombre usa hasta 3 líneas, para que los marcadores permanentes se distingan.
- **`showCategory={false}`** en la página de categoría: la línea ya está en el título.
- **Efecto (A-37 y A-38):** trazo de crayón al pasar el mouse o enfocar y mancha de tinta del color de la línea al presionar, en `motion.css`.
- **Color del borde:** lo pone `.product-card` y no `border-line`, porque la utilidad de Tailwind le ganaría al color del hover.

#### BD-020 · Componente Section con fondos configurables

**Sprint** S1 · **Días** 0.5 · **Prioridad** Must · **Pista** A · **Depende de** BD-007 · **Docs** 08 §3

Toda sección del sitio usa `Section` con fondo y tono elegibles.

**Pasos**

1. `components/layout/section.tsx` y `container.tsx` (código en doc 08).
2. Props: `bg` (9 presets), `tone`, `spacing`, `id`, `as`.
3. Leer la apariencia por sección desde `SectionAppearance` cuando exista `appearanceKey`.

**Criterios de aceptación**

- [ ] Los 9 fondos se ven en `/styleguide`.
- [ ] Cambiar el fondo en BD cambia la sección sin tocar código.

#### BD-021 · Botones

**Sprint** S1 · **Días** 0.5 · **Prioridad** Must · **Pista** A · **Depende de** BD-007 · **Docs** 08 §2

Botón único con variantes para todo el sitio.

**Pasos**

1. `components/ui/button.tsx` con `cva` y las variantes de doc 08 §2 (primary, accent, dark, outline, ghost-light, whatsapp, link) más `danger` para el admin; tamaños sm, md, lg; `block`; íconos; `loading`; `asChild`.
2. Clase `.press` (A-03) y foco visible.

**Criterios de aceptación**

- [ ] Contraste AA en todas las variantes.
- [ ] `loading` deshabilita y anuncia "Enviando…" a lectores de pantalla.

#### BD-022 · Controles de formulario

**Sprint** S1 · **Días** 1 · **Prioridad** Must · **Pista** A · **Depende de** BD-021 · **Docs** 08 §2

Patrón único de formularios con React Hook Form y Zod.

**Pasos**

1. `Field` (label, ayuda, error con `aria-describedby`), `Input`, `Textarea`, `Select`, `RadioCards`, `Checkbox`, `PhoneInput` (+502, teclado numérico), `QuantityStepper`.
2. Error con animación `.shake` (A-04) y foco al primer error.

**Criterios de aceptación**

- [ ] Navegable solo con teclado.
- [ ] Errores en español desde `feedback.forms`.

#### BD-023 · Tarjetas, badges, chips y skeletons

**Sprint** S1 · **Días** 1 · **Prioridad** Must · **Pista** A · **Depende de** BD-021 · **Docs** 08 §2

Piezas de catálogo y listas.

**Pasos**

1. `ProductCard`, `CategoryCard`, `AudienceCard`, `StoreCard`, `Badge`, `Chip`, `Skeleton`.
2. Imágenes con proporción fija y `sizes` correctos.

**Criterios de aceptación**

- [ ] CLS 0 al cargar una grilla de 12 tarjetas.
- [ ] Efecto `.lift` solo con hover real (`@media (hover:hover)`).

#### BD-024 · Alertas amigables: Toaster y FriendlyDialog

**Sprint** S1 · **Días** 1 · **Prioridad** Must · **Pista** A · **Depende de** BD-021 · **Docs** 08 §4

Toda acción del usuario tiene un mensaje claro y amable.

**Pasos**

1. `components/feedback/toaster.tsx` (sonner, abajo-centro en móvil).
2. `FriendlyDialog` (Radix Dialog) con ilustración, título, texto, acción principal y secundaria.
3. Hook `useFeedback()` que toma los textos de `content/feedback.ts`.
4. Aviso de "sin conexión" y "conexión recuperada".

**Criterios de aceptación**

- [ ] Cada fila de la matriz del doc 08 §4 tiene un ejemplo en `/styleguide`.

**Notas de BD-027**

- `components/brand/illustration.tsx` tiene éxito, error/404 (lapicero), vacío, sin resultados y sin conexión. Doc 08 §4 pide además para `FriendlyDialog` una nube con gota roja (error) y un signo de pregunta amarillo (confirmación): agregarlas aquí si el diálogo las usa.
- [ ] Toasts anunciados con `aria-live`.

#### BD-025 · Overlays: Sheet, Dialog, Tabs, Accordion

**Sprint** S1 · **Días** 0.5 · **Prioridad** Must · **Pista** A · **Depende de** BD-021 · **Docs** 08, 09

Componentes de Radix/shadcn con nuestras animaciones.

**Pasos**

1. Dialog, Sheet y Popover sobre Radix, con la estructura de shadcn escrita a mano (sin `tailwind-merge`).
2. Tabs propio y Accordion con `<details>`: contenido en el HTML y visible sin JS (docs/11 §1). Decisión aprobada en BD-025.
3. Animaciones con los presets del doc 09.

**Criterios de aceptación**

- [ ] Escape cierra; el foco vuelve al disparador.
- [ ] Con `prefers-reduced-motion` aparecen sin desplazamiento.

#### BD-026 · Vista /styleguide

**Sprint** S1 · **Días** 1 · **Prioridad** Must · **Pista** A · **Depende de** BD-020, BD-021, BD-022, BD-023, BD-024, BD-025 · **Docs** 08 §6

Vitrina interna con todos los componentes reales.

**Pasos**

1. `app/(site)/styleguide/page.tsx` con las 13 secciones del doc 08 §6.
2. `noindex`, fuera del sitemap, bloqueada en robots.
3. En producción solo visible con sesión de admin.

**Criterios de aceptación**

- [ ] Todas las secciones renderizan sin errores de consola.
- [ ] En producción sin sesión responde 404.

#### BD-027 · Logo e ilustraciones

**Sprint** S1 · **Días** 0.5 · **Prioridad** Must · **Pista** A · **Depende de** BD-007 · **Docs** 02

Logo como componente SVG y las ilustraciones de los diálogos.

**Pasos**

1. `components/brand/logo.tsx` con el logo oficial de Mercadeo: variantes `full`, `inverse` y `wordmark` (BOLIK® en un color; el logo no tiene isotipo, así que no hay `mark`). Archivos optimizados con SVGO en `public/brand`.
2. Ilustraciones SVG en línea (éxito, error, vacío, sin resultados, sin conexión).

**Criterios de aceptación**

- [ ] Cada ilustración y el wordmark pesan < 4 KB; el archivo del logo completo, ≤ 25 KB (7 KB gzip: el trazo de crayón oficial no baja más sin perder detalle).
- [ ] El logo tiene `aria-label="Bolik"`.

#### BD-028 · Favicon e íconos de Bolik

**Sprint** S3 · **Días** 0.25 · **Prioridad** Must · **Pista** A · **Depende de** BD-027 · **Docs** 02 · *Ticket nuevo (12 nov 2026, de BD-055)*

El sitio usa todavía el favicon por defecto de Next.js (la «N»).

**Pasos**

1. Pedir a Mercadeo la versión cuadrada para el ícono: el logo no tiene isotipo (BD-027), así que la define Mercadeo (por ejemplo, la «B» del wordmark).
2. `src/app/favicon.ico` con cuadros PNG de 16, 32 y 48 px; `icon.svg` y `apple-icon.png` (180 px) en `src/app`.

**Criterios de aceptación**

- [x] Ningún ícono de Next.js en el sitio.
- [x] `favicon.ico` ≤ 4 KB (se pide con prioridad alta en cada página; prueba en `src/app/favicon.test.ts`).

**Implementado (con BD-090, 19 nov 2026)**

- Mercadeo entregó el ícono cuadrado: el wordmark BOLIK® en blanco sobre negro (200 px). `src/app/favicon.ico` (1.3 KB) lleva cuadros PNG RGBA de 32 y 16 px (sin el de 48: BD-055 lo quitó por peso) y `src/app/apple-icon.png` es de 180 px. El styleguide los muestra en «Marca».
- Pendiente: `icon.svg` espera la versión vectorial del ícono.

#### BD-029 · Ícono representativo en todos los botones

**Sprint** S3 · **Días** 1 · **Prioridad** Must · **Pista** A · **Depende de** BD-021 · **Docs** 08 §2 y §5 · *Ticket nuevo (7 dic 2026, pedido del usuario)*

Todo botón del sitio y del admin lleva un ícono que representa su acción, con el set de Lucide de docs/08 §5.

**Pasos**

1. `Icon` (`src/components/icons/icon.tsx`): dibuja los trazos del paquete `lucide` sin JS de cliente.
2. Un ícono por acción (`action-icons.ts`) e `iconForHref()` (`route-icon.ts`) para los botones cuyo destino viene de datos.
3. Aplicarlo en cada `Button` y en cada enlace o `<button>` con `buttonVariants`; también la pantalla de error y la 404.
4. `/styleguide`: botones con ícono y la lista de íconos por acción.

**Criterios de aceptación**

- [x] Todo lo que se ve como botón lleva ícono a la izquierda («ver más» y «ver ficha», la flecha a la derecha); el nombre accesible sigue siendo el texto (ícono `aria-hidden`).
- [x] La misma acción usa el mismo ícono en todo el sitio.
- [x] Sin JS nuevo en los Server Components; el presupuesto de cada página se mantiene.
- [x] Prueba E2E que recorre cada página del sitemap, las de utilidad, la 404 y el admin.

**Implementado (BD-029)**

- **Íconos:** `lucide` (solo los trazos) y no `lucide-react`: su componente base es `"use client"`, y en un Server Component llevaría su JS a todas las páginas. `Icon` es un SVG de 20 px, trazo 2, `aria-hidden`; el botón lo ajusta (16 px en `sm`).
- **Mapa por acción** (docs/08 §5): reexportaciones de `lucide` (con `export const`, Turbopack juntaba todos los íconos en los chunks compartidos), para que un componente cliente se lleve solo los trazos que usa. WhatsApp usa el trazo propio del botón flotante, que ahora comparten los flotantes, el menú móvil y la ficha.
- **Posición:** al inicio el de la acción (`startIcon` o primer hijo del enlace); en la navegación genérica («ver más», «ver ficha»), en cualquier variante, la flecha al final. Teléfono, cómo llegar y comprar en una tienda (variante `link` de la tarjeta de tienda) llevan el suyo al inicio.
- **Hero de video:** el servidor (`VideoHero`) elige el ícono de cada CTA por su destino y lo pasa como dato: el mapa de rutas no llega al navegador.
- **`/cotizacion`:** sus íconos (ver productos, kits, enviar y quitar) se dibujan en el servidor y llegan a la isla como props; aun así queda en 178.1 KB de JS, porque la pantalla de error lleva los suyos en sus dos chunks (`error` y `global-error`, que se cargan en todas las páginas). El tope de Lighthouse pasa de 178 a 180 KB (decisión del usuario, 8 dic 2026; docs/12 §2).
- **Fuera del alcance:** controles que ya son un ícono o no son botones de acción (cerrar ×, menú, lupa y contador del header, `+`/`−` de cantidad, chips de filtro, pestañas, cantidades sugeridas).
- **Marca `btn`:** clase sin estilo en la base de `buttonVariants` (y en los botones propios de la pantalla de error y la 404) para que la prueba encuentre todo lo que se ve como botón.

### E2 · Datos, medios e integración base

#### BD-030 · Esquema completo y migraciones

**Sprint** S0 · **Días** 0.5 · **Prioridad** Must · **Pista** B · **Depende de** BD-010 · **Docs** 05

Todas las tablas del MVP.

**Pasos**

1. Usar `starter/prisma/schema.prisma` completo.
2. `pnpm db:migrate --name schema_mvp`.
3. Revisar índices del doc 05 §6.

**Criterios de aceptación**

- [ ] `prisma validate` OK.
- [ ] La migración se aplica en una BD vacía y en staging.

#### BD-031 · Seeds con datos reales

**Sprint** S1 · **Días** 1.5 · **Prioridad** Must · **Pista** B · **Depende de** BD-030, BD-037 · **Docs** 05 §6, 17

Datos reales para desarrollar y probar (nada de lorem).

**Pasos**

1. Cargar en la base los `prisma/seed/*.json` de BD-037 (categorías, productos, variantes y empaques, tiendas, departamentos, FAQs, contenido de la home) más el admin inicial. Lo marcado `sample` no se carga en producción.
2. Perfiles `--profile dev` y `--profile e2e` (cargan también lo `sample`) y `--profile prod` (staging con base y producción: sin lo `sample` ni relaciones hacia ello).
3. CI: levantar `scripts/ci/sqlserver.sh` también en los trabajos Build y E2E, con `migrate deploy` y `pnpm db:seed --profile e2e`, cuando la CI construya con `DATA_SOURCE=db` (con Cache Components el build prerenderiza leyendo la BD; con la fuente de ejemplo de BD-037 no la necesita). *Pasó a BD-032, que es cuando la CI construye con `db`; aquí el seed se prueba en el trabajo Integración.*
4. El seed es idempotente (`upsert`).

**Cómo quedó (6 nov 2026)**

- `pnpm db:seed [--profile dev|e2e|prod]` (`scripts/db-seed.mts`): `dev` y `e2e` cargan todo y **sincronizan** con los JSON (actualizan, quitan las partes que ya no están y despublican los ejemplos y variantes que salieron; nunca borran variantes); `prod` **solo crea lo que falta**, sin ejemplos ni relaciones, FAQs o líneas de kit hacia ellos, no pisa lo editado en el admin y omite (con aviso) un producto cuyo SKU ya pertenece a otro. `dev`/`e2e` solo siembran bases `…_Dev` o `…_Test` y nunca con `APP_ENV` `staging` o `production`. La única excepción es staging hasta el catálogo real: `--profile dev --allow-sample-data` funciona con `APP_ENV=staging` y la base `BolikDigital_Stg` (BD-016).
- `prod` vuelve a crear lo que se **borró** en el admin (y duplica lo renombrado con slug nuevo): el admin despublica en lugar de borrar (BD-116 a BD-118, BD-121).
- `e2e` carga lo mismo que `dev` (lo que ya prueban las E2E con `fixtures`), no un subconjunto.
- Admin inicial desde `SEED_ADMIN_EMAIL` y `SEED_ADMIN_PASSWORD` (≥ 12 caracteres, bcrypt coste 12), sin `admin.json`; se crea una sola vez y volver a sembrar no cambia su contraseña.
- Migración `seed_claves_naturales`: claves únicas en `ProductSpec`, `ProductBenefit`, `ProductImage` (`productId` + `mediaId`), `KitItem` (`kitId` + `description`) y `key` en `Faq`, `HistoryMilestone` y `SchoolActivity`; `isSample` en `Product`, `Kit` y `SchoolActivity`.
- El esquema de los seeds valida el dígito verificador de cada código de barras (`src/lib/gtin.ts`). El UPC del PT00060 sale del catálogo 2026-2027: 759364663115.

**Notas de la revisión de BD-030**

- Sin clave natural única (no admiten `upsert`): `ProductSpec`, `ProductBenefit`, `ProductImage`, `KitItem`, `Faq`, `HistoryMilestone`, `SchoolActivity`. Agregar en este ticket una migración con, por ejemplo, `@@unique([productId, groupName, label])`, `@@unique([productId, iconKey])` y una columna `key` única en `Faq`, `HistoryMilestone` y `SchoolActivity`; si no, volver a sembrar duplica filas o pisa lo editado en el admin.
- Columna `sample` (o `isSample`, `Boolean @default(false)`) en `Product`, `SchoolActivity` y `Kit`, igual que en los JSON de BD-037: el perfil de producción no carga lo marcado y omite las relaciones (`ProductRelation`, `related`) hacia productos de ejemplo. Sin ella, la fuente `db` no puede distinguir los ejemplos.

**Criterios de aceptación**

- [ ] `pnpm db:seed` dos veces seguidas no duplica datos.
- [ ] El Bolik Ultra tiene PT00058/59/60 con sus códigos de barras.

#### BD-032 · Capa de datos con Cache Components

**Sprint** S1 · **Días** 1.5 · **Prioridad** Must · **Pista** B · **Depende de** BD-031, BD-037 · **Docs** 03 §5

Consultas de lectura cacheadas con tags.

**Pasos**

1. La interfaz, los tipos de vista y las funciones cacheadas de `server/data/` ya existen (BD-037): este ticket agrega la fuente `db` con Prisma y las funciones que falten (`sitemap`, `llms`, `search`).
2. Cada función con `'use cache'`, `cacheLife('max')` y `cacheTag` de `lib/cache-tags.ts`.
3. Devolver tipos de vista (`ProductView`, `StoreView`) en lugar de modelos de Prisma.
4. La batería de contrato de BD-037 pasa contra `BolikDigital_Test`.
5. CI (paso 3 de BD-031): el trabajo Integración siembra la base de pruebas, construye con `DATA_SOURCE=db` y sirve ese build con la base desconectada.

**Cómo quedó (6 nov 2026)**

- `server/data/db/source.ts` con las reglas de la fuente de ejemplo; pasa la batería de contrato contra `BolikDigital_Test` y da exactamente las mismas vistas que `fixtures` con los mismos datos. `settings-view.ts` comparte el mapeo de ajustes (un ajuste obligatorio que falte da un error claro).
- Nuevas: `listSitemapEntries()` (fechas reales: la ficha toma la más reciente entre producto y variantes, la categoría la de sus productos; sin fechas con `fixtures`; solo departamentos con tiendas), `getLlmsData()` (con `listPublishedFaqs()`: nunca FAQs de un producto o categoría oculta) y `getSearchIndex()`, con sus tags.
- Un ajuste opcional guardado vacío cuenta como ausente (no tumba el sitio).
- `serverExternalPackages: ["@prisma/adapter-mssql"]`: Turbopack no puede empaquetar la cadena del driver. «Artefacto en Windows» comprueba que el adaptador (con `mssql` y `tedious`) carga desde el paquete.
- CI (paso 5): en lugar de Build y E2E (el trabajo E2E corre dentro del contenedor de Playwright, sin Docker), el trabajo **Integración** siembra la base de pruebas, hace `pnpm build` con `DATA_SOURCE=db` y sirve ese build con la base desconectada (`scripts/ci/smoke-db-build.sh`). Build, E2E y Lighthouse siguen con `fixtures`: las dos fuentes cumplen el mismo contrato.

**Criterios de aceptación**

- [ ] El build prerenderiza las páginas públicas sin consultar la BD en cada petición.
- [ ] Pruebas de integración de las funciones.

#### BD-033 · Folios consecutivos

**Sprint** S1 · **Días** 0.5 · **Prioridad** Must · **Pista** B · **Depende de** BD-030 · **Docs** 05 §4

COT/ESC/DIS-AAAA-NNNNNN sin duplicados.

**Pasos**

1. Copiar `starter/src/server/folio.ts`. *(Versión vigente: `src/server/folio.ts`; la del starter toma el año del reloj del servidor.)*
2. Prueba de concurrencia: 20 envíos simultáneos.

**Criterios de aceptación**

- [ ] 20 folios distintos y consecutivos.
- [ ] El 1 de enero reinicia el consecutivo.

**Cómo quedó (8 nov 2026)**

- `src/server/folio.ts` (`nextFolio(tx, prefijo)`, MERGE con HOLDLOCK dentro de la transacción de la solicitud) y `src/lib/folio.ts` (formato, regex, prefijos y año). Cambios frente al starter: el año sale de la **hora de Guatemala** (`folioYear`), no del reloj del servidor; se valida el prefijo y el tope de 999 999 por año.
- Integración: 20 en paralelo (hasta 10 a la vez, el pool de mssql) que retienen el bloqueo 100 ms tras el MERGE: quedan en fila, sin interbloqueos (*deadlocks*) y con 20 folios distintos y consecutivos; cambio de año, prefijos independientes, sin huecos cuando la solicitud falla y el tope de 999 999 sin avanzar el contador.

#### BD-034 · Procesamiento de imágenes

**Sprint** S1 · **Días** 1.5 · **Prioridad** Must · **Pista** B · **Depende de** BD-030 · **Docs** 03 §7

Imágenes rápidas: se procesan una sola vez al subir.

**Pasos**

1. `server/media/process-image.ts`: sharp → WebP en 320/480/640/960/1280/1920 + `blurDataURL` + hash.
2. Guardar en `MEDIA_DIR` y registrar `MediaAsset`.
3. `lib/image-loader.ts` (starter) y `images.loaderFile` en `next.config.ts`.
4. Script `scripts/import-media.mts` para cargar en lote las fotos actuales.

**Criterios de aceptación**

- [ ] Una foto de 4 MB genera 6 archivos y la de 640 pesa < 60 KB.
- [ ] `next/image` pide el ancho correcto según `sizes`.

**Cómo quedó (9 nov 2026)**

- `src/server/media/process-image.ts` (sharp 0.35.5): decodifica el original una sola vez y de ese maestro saca 6 WebP calidad 75 sin agrandar (si la foto es más chica, los anchos mayores quedan del tamaño original), `blurDataURL`, medidas enderezadas por EXIF y color dominante (sobre blanco, para los PNG transparentes); convierte a sRGB; sin metadatos en la salida (ni GPS). Clave con hash de 8 dígitos del contenido y de los parámetros (`products/bolik-ultra-azul-a1b2c3d4`): si cambian la calidad o los anchos, cambia la clave. Si los 6 archivos ya existen no los reescribe; cada archivo se escribe con otro nombre y se renombra, y si algo falla borra lo que creó. Rechaza con `MediaError` lo que no es imagen o está dañado (JPEG cortado), HEIC, SVG, GIF y animaciones, más de 25 MB y más de 50 MP. `src/server/data/media.ts` registra `MediaAsset` (idempotente; no pisa el alt editado).
- `pnpm import:media <carpeta> [--folder products] [--remoto]` (`scripts/import-media.mts`): por defecto solo corre contra una base `…_Dev` o `…_Test` con `APP_ENV=development`; para staging o producción se corre en ese servidor (con su `MEDIA_DIR`) y con `--remoto`, para que archivos y filas queden en el mismo entorno.
- sharp en el paquete: Next lo copia al standalone, pero con el binario de la máquina que construye. `supportedArchitectures` (pnpm) instala también el de Windows y `outputFileTracingIncludes` lo mete al paquete; el trabajo «Artefacto en Windows» genera un WebP con sharp desde el paquete.
- `src/app/media/[...path]/route.ts`: sirve `/media` desde `MEDIA_DIR` donde no hay IIS (desarrollo, `start:local`, CI), solo los WebP que genera el procesador (`…-{ancho}.webp`, en minúsculas), sin salir de la carpeta ni seguir enlaces simbólicos, y en *streaming*; en el servidor lo sirve IIS. `start:local` resuelve un `MEDIA_DIR` relativo antes de cambiar de carpeta.
- Criterios: una foto de ~4 MB da 6 archivos y la de 640 pesa < 60 KB (prueba con sharp); `next/image` pide el ancho correcto (prueba con `getImageProps` y, en Chromium, 360 px DPR 2 → 960 y 1280 px → 640).
- Las fotos de ejemplo (del catálogo 2026-2027) se importan solo a `./.media` y a la base local: nunca al repo.

**Nota de BD-031:** `ProductImage` es única por `[productId, mediaId]`: una misma foto no se repite dentro de un producto (para varias variantes, una fila por foto con `variantId` nulo). Fotos de ejemplo: las del catálogo 2026-2027, solo en `MEDIA_DIR` local, nunca en el repo.

#### BD-035 · Gateway del ERP

**Sprint** S1 · **Días** 1 · **Prioridad** Must · **Pista** B · **Depende de** BD-030 · **Docs** 03 §5, 05 §8

La web nunca depende de que SAP o SMART-K66 estén arriba.

**Pasos**

1. `server/erp/gateway.ts` (interfaz), `noop.ts`, `smartk66.ts` (fetch con timeout 8 s y 3 reintentos con backoff).
2. Seleccionar por `ERP_MODE`.
3. Mocks con MSW para pruebas.

**Criterios de aceptación**

- [ ] Con `ERP_MODE=noop` todo funciona.
- [ ] Con la API simulada caída, la cotización se guarda con `erpStatus = pendiente`.

**Cómo quedó (7 nov 2026)**

- `server/erp/types.ts` (interfaz: `createLead`, `listArticles`; devuelven resultado y nunca lanzan), `noop.ts`, `smartk66.ts` y `gateway.ts` (`getErpGateway()` por `ERP_MODE`). El cliente: timeout de 8 s por intento (encabezados y cuerpo), 3 reintentos con backoff exponencial y azar solo para lo pasajero (red caída, timeout, corte a media respuesta, 5xx, 429, 408 y 409); 401/403 es `unauthorized` (clave vencida: aviso a operación), otro 4xx es `rejected`, y un JSON mal formado `invalid-response`, sin reintento; `Idempotency-Key` con el folio; sin seguir redirecciones; respuestas validadas con Zod; mensajes fijos, sin datos personales ni la clave. `ERP_BASE_URL` solo admite `http`/`https`.
- `server/erp/send-quote.ts` → `sendQuoteToErp(quoteId)`: lee la cotización (`server/data/quote-erp.ts`), la manda y guarda el resultado. `erpStatus`: `enviada` (con `erpRef`), `omitida` (noop), **`pendiente`** (fallo pasajero: la reintenta la tarea) o **`error`** (rechazo o respuesta fuera del contrato: la revisa una persona). Antes de llamar, la cotización se **reclama** (compare-and-set sobre `erpAttempts`): dos procesos nunca la mandan a la vez, y nada baja a una `enviada`. `erpAttempts` cuenta envíos, no peticiones HTTP (un envío son hasta 4).
- Pruebas con MSW (`msw@3.0.3`): unitarias del cliente y de integración de `sendQuoteToErp` contra `BolikDigital_Test`.

#### BD-036 · Sincronización del catálogo con SAP

**Sprint** S4 · **Días** 1 · **Prioridad** Should · **Pista** B · **Depende de** BD-035, BD-032 · **Docs** 03 §6

Códigos, nombres, códigos de barras y estado activo vienen de SAP.

**Pasos**

1. `scripts/sync-catalog.ts`: lee `/api/web/articulos`, actualiza `ProductVariant`, nunca pisa campos editoriales.
2. Registra `SyncRun` con conteos.
3. Llama `revalidateTag(tag, 'max')` en lo que cambió.

*Nota de BD-038:* la sincronización recorre todas las marcas del grupo (`BRAND_ERP_NAMES` en `lib/constants.ts`, `listArticles(since, brand)`), no solo `BOLIK`.

**Criterios de aceptación**

- [ ] Un artículo inactivo en SAP se marca `inactivo` y sale del sitio.
- [ ] El resultado aparece en `/admin/sincronizacion`.

#### BD-037 · Fuente de datos de ejemplo

**Sprint** S1 · **Días** 1 · **Prioridad** Must · **Pista** B · **Depende de** BD-030 · **Docs** 03, 05 §6, 17 · *Ticket nuevo (3 nov 2026)*

El frontend avanza sin esperar la base: las páginas leen de `src/server/data`, que hoy sirve datos de ejemplo y después SQL Server, sin cambiar ninguna página.

**Pasos**

1. `DATA_SOURCE=fixtures|db` en `src/env.schema.ts` y `.env.example`: `fixtures` por defecto; `db` exige `DATABASE_URL`; en producción solo se permite `db`.
2. Tipos de vista en `src/server/data/types.ts` (`ProductView`, `ProductCardView`, `CategoryView`, `StoreView`, `DepartmentView`, `FaqView`, contenido de la home y ajustes), nunca modelos de Prisma.
3. Datos en `prisma/seed/*.json` con el formato del seed (BD-031), validados con Zod: el Bolik Ultra completo (doc 05 §6 y doc 17), categorías, departamentos, tiendas, FAQs, hero, cifras, historia, actividades, kits y ajustes. Lo que no está en doc 17 sale de la demo (`docs/referencia/demo`) y queda marcado `sample` o `isVerified = false`.
4. Funciones de lectura en `src/server/data/` con `'use cache'`, `cacheLife('max')` y `cacheTag` de `lib/cache-tags.ts`, que delegan en la fuente elegida.
5. Pruebas de contrato: la misma batería corre contra la fuente de ejemplo (unitarias) y, en BD-032, contra Prisma (integración).

**Criterios de aceptación**

- [ ] Con `DATA_SOURCE=fixtures`, `pnpm build` y las páginas funcionan sin SQL Server.
- [ ] `APP_ENV=production` con `DATA_SOURCE=fixtures` no arranca.
- [ ] La batería de contrato pasa con la fuente de ejemplo.

#### BD-038 · Catálogo real 2026-2027

**Sprint** S2 · **Días** 1.5 · **Prioridad** Must · **Pista** B · **Depende de** BD-031 · **Docs** 05 §6, 17 · *Ticket nuevo (6 nov 2026)*

Los productos reales del catálogo impreso 2026-2027 reemplazan a los 24 productos de ejemplo de la demo.

**Pasos**

1. Transcribir del catálogo (PDF de Mercadeo, fuera del repo) los ~50 productos y ~140 variantes de color: nombre, línea, colores, códigos de barras y unidades de empaque. Cada código pasa la validación del dígito verificador.
2. Emparejar cada variante con su código SAP (PT…) usando el código de barras como puente, con la exportación de artículos de SAP. Sin código SAP no se carga como real: no se inventa.
3. Ampliar `PACKAGING_CODES` con las presentaciones del catálogo (estuche, bolsa, bote, tubo, blíster de 4, six pack…) y revisar las categorías contra las líneas del catálogo.
4. Decidir cómo se muestran las marcas del grupo (Fabik, Coloreto, EcoBol, K-Pen).
5. Quitar los productos de ejemplo que el catálogo real ya cubre (el seed `dev` los despublica en las bases que ya los tienen).
6. Con el perfil `prod`, una categoría sin productos reales no debe quedar publicada (página vacía en el sitemap).

**Criterios de aceptación**

- [ ] ~~Cada producto del catálogo con su código SAP está en `products.json` sin `sample`~~: pasó a BD-039 (decisión del usuario, 13 nov 2026): `.env.local` no tiene `ERP_BASE_URL` ni `ERP_API_KEY` y sin código SAP no se carga nada como real.
- [ ] Todos los códigos de barras pasan la validación y `pnpm db:seed` dos veces no duplica datos.

**Implementado (BD-038)**

Decisiones del usuario: códigos SAP desde la API de SMART-K66; marcas del grupo como campo con chip; sin códigos SAP disponibles, este PR cierra la estructura y la carga va en BD-039.

- **Fuente:** Mercadeo pasó el catálogo transcrito en Excel (69 productos, 122 códigos de barras, todos válidos y sin repetir). Se cotejaron 9 códigos con el PDF (Ultra 0.7 y marcadores) y coinciden.
- **SMART-K66:** `listArticles(since, brand)` pide cualquier marca (antes, solo `BOLIK`). `pnpm erp:articles <archivo.json>` baja los artículos de las 5 marcas a un archivo fuera del repo (se niega a escribir dentro) y nunca imprime la clave. No se pudo correr: faltan `ERP_BASE_URL` y `ERP_API_KEY` en `.env.local`.
- **Marca:** migración `producto_marca` (`Product.brand`, `bolik` por defecto), `BRANDS` y `BRAND_LABELS` en `lib/constants.ts`, en el seed, las dos fuentes y `ProductCardView`. `ProductCard` muestra el chip de la marca cuando no es Bolik.
- **Presentaciones:** `PACKAGING_CODES` suma las genéricas del catálogo (caja, caja máster, bandeja, six pack, estuche, tubo, bolsa, bote, blíster, unidad) con sus etiquetas; las del MVP siguen.
- **Categorías:** «Tablas con clip y estuches» (`tablas-y-estuches`, sin publicar hasta tener productos). El mapeo de las 16 categorías del catálogo a las del sitio está en BD-039.
- **Perfil `prod`:** una categoría sin productos reales publicados se crea sin publicar (prueba en `profiles.test.ts`). Hoy solo Bolígrafos tiene uno (el Ultra).

#### BD-039 · Productos reales del catálogo con su código SAP

**Sprint** S3 · **Días** 1 · **Prioridad** Must · **Pista** B · **Depende de** BD-038 · **Docs** 05 §6 y §8 · *Ticket nuevo (13 nov 2026, de BD-038)*

Cargar como reales los productos del catálogo 2026-2027 cuando haya códigos SAP.

**Pasos**

1. Fuente: el Excel «Catalogo_BOLIK_editable» de Mercadeo (hojas «Productos» y «Códigos»: 69 productos y 122 códigos de barras, todos con dígito verificador válido; una muestra se cotejó con el PDF en BD-038). Ni el Excel, ni el PDF, ni sus imágenes van al repo. El .xlsx es un zip de XML: se puede leer sin dependencias nuevas (hojas en `xl/worksheets`, con el prefijo `x:`, y textos en `xl/sharedStrings.xml`).
2. Códigos SAP: `pnpm erp:articles <archivo fuera del repo>` con `ERP_BASE_URL` y `ERP_API_KEY` en `.env.local` (o una exportación de artículos de SAP). Emparejar por código de barras; sin código SAP no se carga como real.
3. `products.json`: los productos con su marca (`brand`), categoría, colores, códigos y presentaciones (`PACKAGING_CODES` genéricos con `unitsPerPack` y `name`; «Caja» de 12 = `cajilla12`). Textos solo del catálogo; lo que falte, anotado para Mercadeo (BD-150).
4. Categorías del catálogo → del sitio: Bolígrafos → `boligrafos`; Lápices de grafito, Lápices de colores y Lápices → `lapices-y-lapices-de-colores`; Crayones de cera → `crayones-de-cera`; Marcadores, Resaltadores y Tintas → `marcadores`; Pegamentos → `pegamentos-y-silicon`; Borradores y Sacapuntas → `borradores-y-sacapuntas`; Geometría, Reglas y Tijeras → `tijeras-reglas-y-geometria`; Tablas con clip y Estuches → `tablas-y-estuches` (publicarla).
5. Quitar los productos de ejemplo que el catálogo real cubre (el seed `dev` los despublica en las bases que ya los tienen) y ajustar las E2E que cuentan categorías o productos.
6. Los 11 productos del Excel sin código de barras (casi todos de «Productos nuevos») y los nombres repetidos («Ultra», «Lápices BOLIK»): confirmar con Mercadeo antes de cargarlos.
7. **Presentaciones:** `Packaging` tiene `@@unique([productId, code])` y los códigos genéricos no dicen la cantidad, así que un producto no puede tener «Estuche de 12» y «Estuche de 24». Decidir antes de cargar: códigos con la cantidad (`estuche12`) o unicidad por `code` + `unitsPerPack` (migración), y qué identificador va en `presentacion` a SMART-K66 (BD-128, doc 05 §8).
8. El `shortText` de `tablas-y-estuches` no viene de doc 17: validarlo con Mercadeo (BD-150) antes de publicarla.
9. *Nota de BD-094:* `features/seo/legacy-redirects.ts` manda los productos del sitio Joomla a fichas del catálogo de ejemplo (`bolik-ultra`, `goma-escolar`…). Con los slugs reales, ajustar esas fichas y sumar las que ahora solo van a su categoría; correr `pnpm check:redirects` y la E2E `redirecciones.spec.ts`. Las tablas de Joomla van a `tablas-y-estuches` (paso 4), aunque el ejemplo tiene «Tabla para escritura» en `tijeras-reglas-y-geometria`: al cargar el catálogo real, que coincidan.

10. *Nota de BD-068 y BD-069:* 13 productos del catálogo ya están como ejemplo (`EJ-0038` a `EJ-0062` y el crayón Jumbo, `EJ-0007`) con sus códigos de barras, presentaciones y fotos reales, igual que el Ultra Fino: al tener los códigos SAP, cambiar el `sku` y quitar `sample`. En los juegos de lápices de colores y en los crayones, la unidad de venta es la caja, el estuche o el tubo (el fardo de 144 son 144 cajas): confirmarlo con el maestro de SAP. Falta modelar el blíster de 5 del Hot Color (uno por color), que hoy no es una presentación del producto. *BD-078:* los dos marcadores recargables (`EJ-0063` a `EJ-0070`) están igual, pero les faltan los códigos de barras. *BD-085:* los marcadores de punta fina, el metalizado y los dos estuches de lavables (`EJ-0071` a `EJ-0078`) también; los códigos de barras del metalizado (`4000…`) son de ejemplo: reemplazarlos. Confirmar el del estuche lavable de punta fina.

**Criterios de aceptación**

- [ ] Cada producto del catálogo con su código SAP está en `products.json` sin `sample` (criterio que venía de BD-038).
- [ ] `pnpm db:seed` dos veces no duplica datos.

### E3 · Estructura global, splash y movimiento

#### BD-040 · Layout raíz del sitio

**Sprint** S1 · **Días** 0.5 · **Prioridad** Must · **Pista** A · **Depende de** BD-008, BD-024 · **Docs** 06 §2

HTML base, metadatos raíz y proveedores mínimos.

**Pasos**

1. `app/layout.tsx`: `<html lang="es-GT">`, fuentes, `rootMetadata`, enlace "Saltar al contenido".
2. `app/(site)/layout.tsx`: Header, `<main id="contenido">`, Footer, Toaster, RevealObserver.
3. Script del splash en `<head>`.

**Criterios de aceptación**

- [ ] Una sola etiqueta `<main>` por página.
- [ ] JS inicial dentro del presupuesto de docs/12 §2 (home ≤ 165 KB, resto ≤ 150 KB; lo vigila Lighthouse CI). El criterio original de 90 KB compartidos no es alcanzable con Next 16 + React 19 (~132 KB de runtime); BD-040 no suma JS: 140.6 KB compartidos antes y después.

#### BD-041 · Header y menú móvil

**Sprint** S1 · **Días** 1 · **Prioridad** Must · **Pista** A · **Depende de** BD-040, BD-025 · **Docs** 06 §2

Navegación principal con acceso a buscar y a la cotización.

**Pasos**

1. Header fijo que se compacta al bajar (A-07). Nunca se oculta (docs/06 §2: la cotización siempre a mano; decisión de BD-041).
2. Badge de cotización con `badge-pop` (A-05).
3. Menú móvil en `Sheet` con enlaces grandes y CTA de WhatsApp.

**Criterios de aceptación**

- [ ] Sin CLS al compactarse.
- [ ] El menú se cierra al navegar y devuelve el foco.

#### BD-042 · Footer y botones flotantes

**Sprint** S1 · **Días** 0.5 · **Prioridad** Must · **Pista** A · **Depende de** BD-040 · **Docs** 06 §2

Pie con datos de la empresa y flotantes de WhatsApp y volver arriba.

**Pasos**

1. Footer con dirección, teléfono, redes, enlaces legales, razón social desde `SiteSetting` (Server Component, sin JS; el NAP completo del doc 06 en `settings.json`, el mismo de `/contacto` y el JSON-LD).
2. Botón WhatsApp flotante (escritorio) y barra de acciones abajo (móvil: WhatsApp y Cotizar), con el mensaje general prellenado. Se ocultan con CSS cuando el drawer o el teclado están abiertos. «Cotizar» de la barra es fijo: el contador ya está en el header (decisión de BD-042, por presupuesto de JS).
3. «Volver arriba»: enlace en el pie y flotante pasada una pantalla (`data-scrolled-far` de `header-scroll.tsx`).

**Criterios de aceptación**

- [ ] Teléfono con `tel:` y WhatsApp con mensaje prellenado.
- [ ] Los flotantes no tapan el CTA principal en móvil.

#### BD-043 · Splash de 2 segundos

**Sprint** S1 · **Días** 0.5 · **Prioridad** Must · **Pista** A · **Depende de** BD-040 · **Docs** 09 §splash

Animación del logo antes del hero, sin afectar SEO ni LCP.

**Pasos**

1. Adaptar `starter/src/components/layout/splash.tsx` a la marca: wordmark oficial y trazo amarillo, sin el «cuadro azul» ni texto (decisión de BD-043; docs/09 §3).
2. Inyectar el script en `<head>` (`app/head-script.ts`, junto a la clase `js`) y el SVG al inicio del `<body>`. Se salta con toque, clic, tecla o rueda; no bloquea el scroll.
3. Leer `splash_enabled` de `SiteSetting` en `data-splash-enabled`.

**Criterios de aceptación**

- [ ] Prueba E2E `splash.spec.ts` en verde.
- [ ] Lighthouse no cambia el LCP con splash activo vs. inactivo (± 100 ms).

#### BD-044 · Revelado al hacer scroll, cifras y transiciones

**Sprint** S1 · **Días** 0.5 · **Prioridad** Must · **Pista** A · **Depende de** BD-040 · **Docs** 09

Movimiento suave hecho con CSS.

**Pasos**

1. `reveal-observer.tsx` y `count-up.tsx` desde el starter, con las mejoras de BD-044 (docs/09 §6): ocultar solo con `data-reveal-ready`, `MutationObserver`, sin la red de 2.5 s; cifra sin CLS.
2. Transición de entrada de página con `.page-enter`: `PageEnter` en `(site)/layout.tsx` al cambiar de ruta, sin animar la primera carga (docs/09 §4; no `template.tsx`).

**Criterios de aceptación**

- [ ] Sin JS el contenido se ve completo.
- [ ] Con movimiento reducido no hay animaciones.

#### BD-045 · MotionProvider diferido

**Sprint** S1 · **Días** 0.25 · **Prioridad** Must · **Pista** A · **Depende de** BD-040 · **Docs** 09

Motion solo donde CSS no alcanza.

**Pasos**

1. `components/motion/motion-provider.tsx` con `LazyMotion strict` + `domAnimation` (o `domMax` con `layout`) por `import()`, `MotionConfig reducedMotion` y presets en `lib/motion.ts` con los tokens de `motion.css` (Motion 14.6.0, BD-045).
2. Solo `m.*` en componentes, desde `components/motion/m.ts` (regla de ESLint). Guardián E2E: la home no descarga Motion.

**Criterios de aceptación**

- [ ] Motion no aparece en el JS inicial de la home (bundle analyzer).

#### BD-046 · Páginas 404 y 500

**Sprint** S2 · **Días** 0.5 · **Prioridad** Must · **Pista** B · **Depende de** BD-040, BD-037 · **Docs** 06 §3.19, 10 §6

Errores amables que ayudan a seguir navegando.

**Pasos**

1. `not-found.tsx`: busca redirección en BD (tabla `Redirect`); si no hay, registra `NotFoundLog` y muestra buscador + categorías. Conserva su `<MainContent>` (BD-040: queda fuera de los layouts de grupo) y revisa que no salga el `<title>` de Next en inglés.
2. `error.tsx` con WhatsApp y "Reintentar".

**Criterios de aceptación**

- [ ] Una URL vieja registrada en `Redirect` responde 301.
- [ ] Las demás registran el 404 con contador.

**Cómo quedó (7 nov 2026)**

- Redirecciones en `proxy.ts` con **301** (o el estado guardado) en un solo salto: el mapa vive en memoria (`server/seo/redirects.ts`), se recarga cada 60 s sin bloquear peticiones (tras arrancar, las peticiones esperan juntas la primera carga, como mucho 5 s), resuelve cadenas y descarta ciclos, destinos externos y claves repetidas. `permanentRedirect()` en la 404 daba 308 y la volvía dinámica. Rutas normalizadas en `lib/redirect-path.ts`: minúsculas, sin barra final, acentos codificados siempre igual, query ordenada y sin parámetros de seguimiento (`utm_*`, `gclid`, `fbclid`…) ni `_rsc`; si la query no está en la tabla, se busca la ruta sola. La barra final la quita el proxy después de la tabla (`skipTrailingSlashRedirect`): `/viejo/` va al destino en un salto. El proxy lee `Redirect` con su propio cliente de Prisma (`server/data/proxy-db.ts`): se compila en otro bundle y no comparte el de la app; los errores de Prisma se distinguen por `code`, nunca por `instanceof`.
- 404 estática: leer la petición en ella volvía «prerender parcial» **todas** las rutas (la 404 forma parte del árbol de cada una). Por eso registra con un script mínimo (`app/not-found-beacon.ts`) que avisa a `/api/not-found`; los 404 y los usos de cada redirección se cuentan en memoria y se escriben en lote cada 30 s (`server/seo/hit-log.ts`, tope de 500 rutas por lote; la limpieza de `NotFoundLog` va con BD-145). `/api/not-found` solo cuenta avisos del mismo sitio (`Sec-Fetch-Site`), con cuerpo de hasta 4 KB, y del referer guarda solo origen y ruta. Una navegación en el cliente (`<Link>`) a una ruta inexistente no ejecuta el script: esos 404 internos no se cuentan.
- 404 con enlaces a Inicio, Catálogo, Dónde comprar y las líneas de producto; el buscador queda para BD-066. Un solo `<meta name="robots">` (el de Next).
- 500 con reintentar, WhatsApp (si hay número) y teléfono (`data-contact-*` del layout de `(site)`); sin número, el texto no promete WhatsApp. La 404 dice «Revisa el catálogo…» hasta que BD-066 traiga el buscador (doc 17).

#### BD-047 · Aligerar el JS común del layout

**Sprint** S3 · **Días** 1 · **Prioridad** Should · **Pista** A · **Depende de** BD-040, BD-041, BD-042 · **Docs** 12 §2 · *Ticket nuevo (14 nov 2026, de BD-060)*

La parte común del sitio (Next, React y el layout) ocupa ~160 KB en cualquier página; el presupuesto del resto subió a 170 KB y este ticket busca bajarlo.

**Pasos**

1. `pnpm analyze` del layout: qué islas de cliente cargan en todas las páginas (header, contador de cotización, flotantes, avisos, revelado, entrada de página) y cuánto pesa cada una.
2. Diferir lo que no hace falta en el primer pintado (`dynamic()` al interactuar o en ocioso), sin romper el funcionamiento sin JS ni los avisos de feedback.
3. Medir de nuevo el 404 (sin código propio) y `/productos`; bajar `resource-summary:script:size` del resto en `lighthouse.config.cjs` y en docs/12 §2 y CLAUDE.md a lo que se logre.
4. Devolver los topes que siguen subidos (ficha 26 → 25 peticiones, BD-071; `/cotizacion` 186 → 170 KB, BD-072). Los de JS de home y ficha ya volvieron a 165 y 170 KB con BD-073 (mensajes del sistema fuera del JS común). Parte del exceso es el mapa de `import()` que Turbopack separa en otro archivo al crecer el chunk común: con un layout más liviano vuelve a ir dentro (docs/12 §2).

**Criterios de aceptación**

- [ ] El 404 baja de ~151 KB de JS y el tope del resto baja de 170 KB.
- [ ] Rendimiento ≥ 0.95 en las páginas que no son la home (hoy ≥ 0.90; `/productos` da 0.94).
- [ ] Sin cambios visibles ni de accesibilidad; E2E en verde.

*Nota de BD-114:* una isla cliente en el admin (la primera llega con BD-115) hace que Turbopack parta el chunk común de las páginas públicas en dos (+~1.5 KB transferidos y una petición más en cada página; medido con el login de BD-114, que por eso quedó sin isla). Este ticket debe dejar margen para ese costo antes de BD-115.

**Implementado (BD-047)**

- **Medición:** en `/productos`, Next y React son ~134 KB comprimidos en 6 archivos y el layout entero, un archivo de 9.5 KB (3.5 de ellos son `next/link`, que cualquier página con enlaces necesita). Lo que más sumaba eran las cabeceras: ~1.7 KB por archivo, porque Next mandaba la CSP y las demás cabeceras de documento también en cada `.js`.
- **Cabeceras solo en documentos** (`next.config.ts`): la CSP, `Permissions-Policy`, `X-Frame-Options` y COOP ya no van en `/_next/static/*` ni `/media/*`; `nosniff` y `Referrer-Policy`, en todo. En producción IIS sirve esas rutas sin pasar por Next (docs/15 §4), así que la CI mide ahora lo mismo que recibe el visitante. `humo.spec.ts` comprueba las cabeceras de páginas, 404, un `.js` y una foto.
- **Islas del header:** importan sus textos de `content/header.ts` (`ui.header` y `ui.lines` siguen existiendo para el servidor) y el contador no usa `cx`: −1 KB en el archivo del layout.
- **Resultado (Lighthouse, transferido):** home 162.2 → 153.9 KB; `/productos` y categoría 166.9 → 158.3; ficha 169.1 → 161.0 (26 peticiones); `/buscar` 169.1 → 160.6; `/cotizacion` 182.6 → 173.6; 404 ~140 KB. **Topes nuevos:** home 160 KB, resto y ficha 165 KB, `/cotizacion` 178 KB (docs/12 §2, CLAUDE.md, `lighthouse.config.cjs`).
- **Desvíos de los criterios (aceptados por el usuario, 23 nov 2026):** `/cotizacion` no llega a 170 KB (queda en 178 con margen); la ficha sigue en 26 peticiones (el mapa de `import()` del layout no volvió al chunk común); rendimiento ≥ 0.95 en `/productos` (0.98), categoría y `/buscar` (0.95), pero no en `/cotizacion` (0.94) ni la ficha (0.93): el tope sigue en 0.90.
- **Margen para BD-115** (medido con una isla temporal, no subida): una isla del admin sin Server Actions no cambia el JS público. Una que llama a una Server Action desde el cliente (`useActionState`) saca el cliente de Flight de React (~7.6 KB del framework) a un archivo compartido: +0.3 KB y una petición más en cada página pública. Los topes de KB lo absorben; el de peticiones de la ficha (26) no. *Actualizado en BD-076:* los formularios públicos ya provocaron esa separación y la ficha admite 27 peticiones (decisión del usuario); para BD-115 no suma nada más.

#### BD-048 · Header sin desborde entre 1024 y 1280 px

**Sprint** S2 · **Días** 0.25 · **Prioridad** Must · **Pista** A · **Depende de** BD-041 · **Docs** 06 §2 · *Ticket nuevo (14 nov 2026, de BD-061)*

Con barra de desplazamiento, a 1024 px el header salía de la página: 11 px con una barra de 17 px (Windows), 9 px con una de 15 px.

**Pasos**

1. Medir: con 1007 px útiles (1024 − 17 de la barra), el contenido del header (logo 112 + menú 646 + acciones 220 + separaciones 16 = 994 px) más 48 px de márgenes no cabía.
2. Compactar solo entre `lg` y `xl` (1024–1279 px): logo sin margen extra, separaciones de 4 px y «Cotizar» con 16 px de padding (alto de 50 px). Desde `xl` y en móvil, igual que antes.

**Criterios de aceptación**

- [x] A 1024 px con barra de desplazamiento, nada desborda: el contenido del header ocupa 954 px y cabe en 1024 − 17 − 48 = 959 (E2E en `header.spec.ts`).
- [x] Sin cambios desde 1280 px ni en móvil; «Cotizar» sigue ≥ 44 px de alto.

#### BD-049 · La franja de marca se escribe sola

**Sprint** S4 · **Días** 0.5 · **Prioridad** Should · **Pista** A · **Depende de** BD-059, BD-044 · **Docs** 06 §3.1, 09 · *Ticket nuevo (21 dic 2026, pedido del usuario). E4 ya no tenía números libres.*

Al llegar a la franja de marca, un crayón dibuja el trazo de arriba y la franja se escribe sola; con mouse, cada ícono reacciona.

**Pasos**

1. Entrada A-24 solo con CSS: crayón, íconos línea por línea, textos y trazo de abajo.
2. Reacción A-25 al pasar el mouse: corazón, «60» y personas.
3. Pruebas y docs 06, 09, 13 y 14.

**Criterios de aceptación**

- [x] La secuencia corre una vez, en orden y en menos de 2 s; la punta del crayón va sobre el trazo de 360 a 1920 px.
- [x] Todo se ve completo sin JS, con movimiento reducido y si la franja ya estaba a la vista al cargar.
- [x] Con mouse, cada ícono reacciona sin parecer un enlace y sin repetir la entrada.
- [x] Sin componentes de cliente nuevos, sin CLS y sin desborde horizontal.

**Implementado (BD-049)**

- **Marco:** `StatsBand` envuelve la sección en `.stats-band-frame`, que lleva el solape con las vecinas; el crayón (`band-crayon.tsx`) es hermano de la sección porque su máscara ondulada lo recortaría.
- **Sincronía:** crayón y trazo avanzan lineales sobre el ancho de la forma (al menos 60 rem). Los tramos de la onda son curvas iguales a `ease-in-out`, así que `translateY` con sus mismos puntos la sigue exacta. Donde la forma es más ancha que la pantalla, la vuelta dura más y el crayón sale por la derecha.
- **Sin repetir la entrada:** entrada y reacción son dos animaciones en la misma lista (variables `--band-draw` y `--band-react`): quitar el mouse no reinicia la primera. Llevan keyframes con nombres distintos: con el mismo, Safari repite la entrada.
- **Una sola vez:** Next guarda ocultas las páginas visitadas y al volver sus animaciones CSS arrancan otra vez. `RevealObserver` marca la franja como completa al terminar (`data-reveal-last`, un oyente de `animationend`).

### E4 · Inicio

#### BD-050 · Hero con video por capítulos

**Sprint** S2 · **Días** 1.5 · **Prioridad** Must · **Pista** A · **Depende de** BD-037, BD-034, BD-044 · **Docs** 06 §3.1, 09

El hero de la demo, llevado a producción.

**Pasos**

1. Copiar `starter/src/components/hero/video-hero.tsx`.
2. Datos desde `HeroChapter` (título, texto, CTA, póster, video).
3. Póster del capítulo 1 con `priority` (es el LCP).
4. Video solo tras `load`, en ocioso y sin Save-Data/2g/3g/movimiento reducido.

**Notas de BD-037**

- Doc 17 §2 define un CTA secundario por capítulo («Nuestra historia», «Bolik en tu escuela»…) que ni `HeroChapter` ni `HeroChapterView` tienen: agregar el campo en el modelo, en `content.json` y en la vista en este ticket. Los `hint` y `eyebrow` de `content.json` vienen de la demo y están por validar.

**Criterios de aceptación**

- [ ] ~~LCP de la home ≤ 2.0 s en Lighthouse móvil~~: **pasó a BD-055** (decisión del 10 nov 2026). Con el póster del hero como LCP, la CI midió 3.06 s (mejor de 3); el límite de la home queda en **3.2 s temporal** en `lighthouse.config.cjs`.
- [ ] Lighthouse no simula `navigator.connection`: confirmar que el video no se pide durante la medición (contaría en `resource-summary:total:count ≤ 25` y en los bytes).
- [ ] Capítulos navegables con flechas del teclado.
- [ ] El video se pausa fuera de pantalla.

**Cómo quedó (10 nov 2026)**

- **Componentes.** `components/hero/video-hero.tsx` (servidor) arma el chip, el único h1 con el subrayado A-11 y los atributos de cada póster con `getImageProps`. El póster 1 lleva `<link rel="preload" fetchpriority="high">` (`preload` de react-dom) e `<img loading="eager" fetchpriority="high">`: el `preload` de `next/image` en Next 16 no pone prioridad y Chrome lo pedía como *Low*. `hero-player.tsx` (cliente) maneja capas, video, texto y pestañas. Detalle en doc 09 §5.
- **Video.** Llega tras `load` y en tiempo ocioso; nunca con movimiento reducido, Save-Data ni 2g/3g (`video-policy.ts`). En móvil solo hay video si el capítulo trae el vertical; sin él, solo el póster. Hay un solo `<video>`, el del capítulo actual. Un video que falla deja el póster. Botón de pausa solo cuando el capítulo tiene video, absoluto (no mueve el diseño). Pausa fuera de pantalla. Si se activa el movimiento reducido con la página abierta, el video se va. El corte entre móvil y escritorio es `md` (48rem), el mismo del diseño.
- **Pestañas.** Patrón ARIA con flechas, Inicio y Fin, contadas desde la pestaña que tiene el foco. Los cuatro paneles (texto y CTA) están en el HTML: sin JS se ven todos; con JS, solo el activo (`.js .hero-chapter`). Con el foco dentro del hero, el video no avanza solo, así el foco no se pierde (WCAG 2.4.3). Sin `aria-live`: con el avance automático anunciaría cada capítulo.
- **CTA secundario.** Migración `hero_cta_secundario`: `secondaryCtaLabel` y `secondaryCtaHref`, siempre un enlace interno, en el seed, en las dos fuentes y en `HeroChapterView`. El CTA de cotización enlaza a `/cotizacion?tipo=…` hasta el drawer (BD-071). Los CTA llevan `data-event="hero_cta_click"` y las pestañas `hero_chapter_view`, para conectarlos con la analítica.
- **Medios de ejemplo.** Las ilustraciones y videos de la demo no van al repo.
  - `prisma/seed/media.json` guarda solo claves y medidas. El seed (`dev` y `e2e`) registra MediaAsset; `prod` quita póster y videos marcados `sampleMedia`.
  - `pnpm media:samples <carpeta>` pone los archivos en `MEDIA_DIR`.
  - `scripts/ci/sample-media.mjs` deja reemplazos con la misma clave en la CI (`serve-artifact.sh`) y en `start:local`.
  - La ruta `/media` de Node sirve también `video/*.mp4` con `Range` (`lib/http-range.ts`); en el servidor los sirve IIS.
- **JS de la home: 163.7 KB** (presupuesto de 165). Para caber, los pósters no usan el componente `Image` (que pesa en el navegador) y el hero usa `buttonVariants` sin `Button asChild`; las variantes pasaron a `ui/button-variants.ts`.
- **LCP** (Lighthouse móvil, mejor de 3):
  - CI: 3.06 s. En local: 3.1 s; la home de `develop` (marcador de texto), 2.33 s.
  - Sin splash da lo mismo (3.16–3.21 s): el splash no es la causa.
  - En un navegador real sin limitar la red, el póster se pinta a los 0.36–0.39 s.
  - El resto es de la simulación (Lantern): la descarga compartida con 164 KB de JS y dos fuentes precargadas, y el JS que corre antes del primer pintado.
  - Decisión: límite temporal de 3.2 s; el objetivo de 2.0 s pasa a BD-055, con el hero nuevo (BD-056).

#### BD-051 · Soluciones por público y categorías

**Sprint** S2 · **Días** 0.5 · **Prioridad** Must · **Pista** A · **Depende de** BD-023, BD-037 · **Docs** 06 §3.1

Accesos rápidos a lo que busca cada visitante.

**Pasos**

1. "Un Bolik para cada etapa": 5 tarjetas (Colegios, Universidades, Empresas, Librerías, Distribuidores) y 8 categorías con buscador grande (doc 06 §3.1, secciones 3–4).
2. Eventos `solution_click` y `category_click`.

**Criterios de aceptación**

- [ ] Las tarjetas enlazan a rutas reales. *(Los enlaces apuntan a las rutas definitivas, pero las páginas llegan con su ticket y hasta entonces dan 404: `/productos`, `/productos/[categoria]` y `?linea=` en BD-060 y BD-061, `/buscar` en BD-066 y `/escuelas`, `/empresas` y `/mayoreo` con las páginas por público de E10. Se marca cuando existan.)*
- [ ] Revelado escalonado (A-21) y elevación al pasar el mouse (A-30). *(Decía «A-30»; en doc 09 el escalonado es A-21 y A-30 la elevación: doc 06 pide los dos.)*

**Cómo quedó (11 nov 2026)**

- `components/home/solutions-section.tsx`: «Un Bolik para cada etapa». Un h2 y las 5 `AudienceCard` (h3) con sus rutas de doc 17. En móvil es un carrusel con `scroll-snap` que no desborda la página; desde `lg`, 3 columnas, y desde `xl`, 5 (a 1024 px «Universidades» no cabía).
- `components/home/catalog-section.tsx`: «Encuentra lo que necesitas».
  - Buscador grande: `<form role="search" action="/buscar" method="get">` con `<label>` real, `name="q"` y el placeholder de doc 17. Funciona sin JS; `/buscar` llega con BD-066.
  - Chips de las líneas que tienen categorías, enlazados a `/productos?linea=…` (filtro de BD-060).
  - Las 8 `CategoryCard`: 2 columnas en móvil, 4 desde `lg`.
  - «Ver todo el catálogo».
- **«Más de 150 útiles»** solo aparece cuando Mercadeo publica la cifra `productos` (SiteStat). Mientras tanto: «Útiles para la escuela, la oficina y la casa.».
- **Animación y eventos:**
  - Revelado A-21 en cada `<li>` y elevación A-30 en las tarjetas.
  - En el carrusel de móvil, el revelado no es escalonado: la tarjeta que entra al deslizar no espera su turno. Es escalonado desde `lg`.
  - `data-event` (`solution_click`, `category_click`, `search_open`) queda listo para la analítica, con claves estables (`data-audience="colegios"`). `AudienceCard` y `CategoryCard` aceptan `data-*`.
- **Validación del buscador:** la búsqueda vacía o corta la resuelve `/buscar` (BD-066) con su propio mensaje; el formulario no usa la validación nativa del navegador.
- **Fondos editables desde el admin:** `home.solutions` (paper) y `home.catalog` (soft).
- **Sin JS nuevo:** todo son Server Components y un formulario HTML.
- **Orden provisional:** hero, soluciones y catálogo. Se ajusta en BD-056.

#### BD-052 · Producto estrella y cifras

**Sprint** S2 · **Días** 0.5 · **Prioridad** Must · **Pista** A · **Depende de** BD-051 · **Docs** 06 §3.1

Bolik Ultra destacado y cifras de la empresa.

**Pasos**

1. Bloque del Ultra con colores, empaques y CTA «Ver ficha» / «Dónde comprar» (doc 17; decía «Cotizar»).
2. Cifras desde `SiteStat` con `CountUp`.

**Notas de BD-037**

- Los beneficios del Ultra en `products.json` siguen doc 05 §6; doc 17 §2 lista otros (incluye «Cuerpo hexagonal que no rueda»). Conciliar con Mercadeo antes de mostrarlos en la home.

**Criterios de aceptación**

- [ ] El servidor renderiza los números finales (SEO).
- [ ] Solo se muestran cifras validadas: `SiteStat.published = true`. *(Decía `isVerified`, que `SiteStat` no tiene: su validación es `published`, y las «(validar)» de doc 17 están en `false`.)*

**Cómo quedó (11 nov 2026)**

- **`components/home/stats-band.tsx`: franja de cifras** sobre el azul de marca, justo después del hero (orden de doc 06).
  - Muestra las cifras publicadas con `CountUp` (A-20); el número final va en el HTML.
  - Con menos de 4 quedan centradas: hoy solo «60 años escribiendo con Guatemala». Sin ninguna, no hay franja.
- **`components/home/product-spotlight.tsx`: el producto `featured` (Bolik Ultra)** después del catálogo destacado.
  - Eyebrow «Nuestro bolígrafo estrella»: «El favorito de Guatemala» está por validar.
  - Chips de color con su código («Azul · PT00058»), fijos: el cambio de color A-31 va en la ficha (BD-062), cuando haya fotos.
  - Presentaciones y CTA «Ver ficha» y «Dónde comprar» (doc 17).
  - Los beneficios son los 3 en que coinciden `products.json` y doc 17. El cuarto («Baja viscosidad» o «Cuerpo hexagonal que no rueda») espera a Mercadeo; se agrega en `spotlight.benefitKeys`.
  - Sin foto, una ilustración SVG con los colores de las variantes. Cuando haya foto, `<img>` con `getImageProps`, sin JS de `Image`.
- **JS de la home: 164.3 KB** (`CountUp` sumó 0.4 KB). Queda menos de 1 KB de margen para BD-053 y BD-054.
- **Orden de la home:** hero, cifras, soluciones, catálogo y Ultra. Se ajusta en BD-056.

#### BD-053 · Dónde comprar, escuelas e historia en la home

> **Nota de BD-052:** la home está en 164.3 KB de JS (presupuesto de 165). Este ticket va con Server Components y sin JS nuevo; medir con `pnpm lhci` antes del PR.

**Sprint** S2 · **Días** 0.5 · **Prioridad** Must · **Pista** A · **Depende de** BD-051 · **Docs** 06 §3.1

Resúmenes que llevan a las páginas internas.

**Pasos**

1. Resumen de puntos de venta con cadenas y compra en línea.
2. Bloque de escuelas con estilo infantil.
3. Bloque de historia (1966 → hoy).

**Criterios de aceptación**

- [ ] Los enlaces externos llevan `rel="noopener"` y registran `retailer_click`.

**Cómo quedó (12 nov 2026)**

Las cuatro secciones son Server Components sin JS nuevo: la home sigue en 164.3 KB y el LCP local da 3.11 s.

- **`components/home/schools-section.tsx` · «Bolik en tu escuela»** (sección 6).
  - Fondo `sun`, texto y botón de doc 17, y botón a `/escuelas`.
  - Actividades en tarjetas inclinadas ±1.5° que se enderezan al pasar el mouse (A-40, `.kids-tilt`; sin rotación con movimiento reducido), con texto AA por color.
  - Un garabato que se dibuja al entrar en pantalla (A-41, `.scribble`). doc 09 pide 1.2 s; se usa `--dur-slower` (700 ms), el token más cercano.
  - Sobre `sun` el anillo de foco es de tinta (`--focus` en `backgrounds.css`): el amarillo no se veía.
  - Sin Baloo 2: la home ya usa dos familias (CLAUDE.md), así que Baloo queda para `/escuelas`.
  - Sin las «3 cifras» de doc 06: no hay datos.
  - Las actividades de la demo son `sample`: en producción el bloque queda con texto y botón.
- **`components/home/wholesale-section.tsx` · «Mayoreo y empresas»** (sección 7, que no estaba en ningún ticket y se sumó aquí). Dos tarjetas con los textos de doc 17 y CTA a `/mayoreo` y `/empresas` (`solution_click` con `data-audience`, como las tarjetas de público).
- **Pendiente aparte (resuelto en BD-054):** varias secciones de BD-051 a BD-053 fijaban colores de texto (`text-ink`, `text-blue`) que no se adaptaban si el admin elegía un fondo oscuro en `SectionAppearance`. BD-054 los cambió por tokens que siguen el tono.
- **`components/home/where-to-buy-section.tsx` · «Bolik está cerca de ti»** (sección 8).
  - Selector de departamento: formulario GET a `/donde-comprar?departamento=…` (sin JS).
  - «Comprar en Walmart» y «Comprar en La Torre», con la URL de los datos de las tiendas (solo `https://`): `target="_blank"`, `rel="noopener noreferrer"`, aviso para lector de pantalla y `data-event="retailer_click"` con `data-retailer` (doc 12 §4). El clic se marca; registrarlo es trabajo del beacon de analítica (BD-083 y E12).
  - «Ver todas las tiendas».
  - Sin las «4 tiendas destacadas»: no hay campo para marcarlas. Va en un ticket de datos cuando Ventas las elija.
- **`components/home/history-section.tsx` · «60 años escribiendo con Guatemala»** (sección 10).
  - Solo los hitos verificados (hoy 1966 y 2026).
  - Línea de tiempo vertical en móvil y horizontal desde `md` (como mucho 3 columnas en `md`), trazada al revelarse (A-50, `.timeline-line`; completa sin JS o con movimiento reducido).
  - El año va dentro del h3 del hito.
  - Botón «Conoce nuestra historia».

#### BD-054 · FAQ, CTA final y apariencia por sección

> **Nota de BD-052:** la home está en 164.3 KB de JS (presupuesto de 165). El acordeón de las FAQ es `<details>` nativo (sin JS); medir con `pnpm lhci` antes del PR.

**Sprint** S2 · **Días** 0.5 · **Prioridad** Must · **Pista** A · **Depende de** BD-051, BD-020 · **Docs** 06 §3.1

Cierre de la home y fondos editables.

**Pasos**

1. Bloque de kits escolares (solo si hay kits publicados).
2. 6 FAQs (scope `home`) con `FAQPage`.
3. CTA final a cotización y WhatsApp.
4. Cada sección lee su fondo desde `SectionAppearance`.

**Criterios de aceptación**

- [ ] Cambiar el fondo en el admin se refleja en la home tras guardar.

**Implementado (BD-054)**

Las tres secciones nuevas son Server Components sin JS: la home sigue en 164.3 KB y el LCP local da entre 3.06 y 3.14 s (límite temporal 3.2 s).

- **`components/home/kits-section.tsx` · «Kits escolares 2027»** (sección 9, entre dónde comprar e historia).
  - Solo si `kits_enabled` está activo (el mismo ajuste que decide «Familias» en el pie) y hay kits publicados. Hoy `kits_enabled = false`: no sale.
  - Tres tarjetas con nivel, descripción y contenido, sin precio (lo muestra `/kits-escolares` si Mercadeo lo aprueba). Carrusel en móvil y 3 columnas desde `md`. Botón «Ver kits escolares».
- **`components/home/faq-section.tsx` · «Preguntas frecuentes»** (sección 11).
  - Las 6 de scope `home` en el acordeón `<details>` (abre de a una), centrado a 860 px, y «Ver todas las preguntas».
  - JSON-LD `FAQPage` con el mismo texto. `features/seo/jsonld.tsx` nace aquí con `JsonLd` (escapa `<`) y `faqPageJsonLd`; BD-091 lo amplía.
- **`components/home/final-cta-section.tsx` · «¿Compras por mayor?»** (sección 12), sobre `brand`.
  - «Armar mi cotización» a `/cotizacion` (`quote_open`; el parámetro `lines` de docs/12 lo pone BD-127 desde el store de la cotización) y «Escribir por WhatsApp» (`whatsapp_open`, `context=general`, mensaje general del sitio hasta BD-067).
  - Sin número válido en los ajustes no hay botón de WhatsApp, como en el header.
- **Fondos editables.** Las 11 secciones de la home después del hero tienen `appearanceKey` (nuevas: `home.kits`, `home.faq`, `home.final-cta`).
  - Tokens por tono en `tokens.css`: `--heading` (títulos y etiquetas) y `--accent-text` (eyebrows, años, íconos). En `data-tone="dark"` pasan a blanco y amarillo.
  - `data-tone="light"` dentro de una sección oscura restaura los valores claros (`--text-light`, `--muted-light`, `--line-light`): lo usan las tarjetas blancas (categoría, kit, tienda). Las reglas de títulos y enlaces del tono oscuro usan `var(--heading)`, así que la tarjeta clara también los recupera.
  - Sobre `brand`, `--muted` es `--on-dark`: `--on-dark-muted` sobre azul da 3.97:1.
  - Se quitaron los colores fijos de BD-051 a BD-053 (`text-ink`, `text-blue`). El botón `outline` y el `link` siguen el tono.
  - E2E: con todas las secciones en navy y en brand, la home pasa axe y el título de una tarjeta blanca no toma el color de su fondo (axe deja un contraste de 1:1 como «incompleto», por eso se compara aparte).
- **Criterio «cambiar el fondo en el admin»:** el editor llega con BD-121 (y el login con BD-115). Aquí se prueba la lectura: una prueba de integración guarda un `SectionAppearance` en la base de pruebas y la fuente lo devuelve; la sección lo pinta con su tono (unitaria). Se cierra en BD-121.

#### BD-055 · Ajuste de rendimiento de la home

**Sprint** S2 · **Días** 0.5 · **Prioridad** Must · **Pista** A · **Depende de** BD-050, BD-054, BD-056 · **Docs** 12

La home cumple los presupuestos.

**Pasos**

1. Bundle analyzer; mover a carga diferida lo que no se ve arriba.
2. Lighthouse móvil 3 corridas.

**Criterios de aceptación**

- [ ] JS inicial ≤ 165 KB transferidos (docs/12 §2; el runtime de Next 16 ya ocupa ~146 KB).
- [ ] Rendimiento ≥ 90, SEO 100, CLS ≤ 0.05.
- [ ] ~~LCP de la home ≤ 2.0 s en Lighthouse móvil (viene de BD-050): bajar `largest-contentful-paint` de la home de 3200 (temporal) a 2000 en `lighthouse.config.cjs`~~: pasó a medición de campo en BD-126 (decisión del usuario, 12 nov 2026); en Lighthouse la home tiene una guardia de 3.2 s (docs/12 §1).
- [ ] LCP de la home ≤ 3.2 s en Lighthouse móvil como guardia de regresión.

**Nota de BD-050:** tras el hero, la home queda en **163.7 KB** de JS: solo hay 1.3 KB de margen para BD-051 a 054. El LCP (el póster del capítulo 1) medido en local con Lantern sale de 2.9 s (2.3 s con el marcador de texto de `develop`). Ese tiempo no viene del póster, que se pide primero con prioridad alta y pesa ~13 KB en móvil:
- la descarga compite con ~160 KB de JS y dos fuentes precargadas (~78 KB);
- y el JS que corre antes del primer pintado alarga el render.
Puntos a revisar: `preload` de las fuentes (¿solo la del h1?) y qué JS de la home puede cargarse después. El splash no influye: sin él el LCP medido es el mismo. La CI midió 3.06 s (mejor de 3) con el póster del hero de video como LCP; con el hero nuevo (BD-056), ese póster deja de ser el LCP.

**Nota de BD-056:** el LCP ya es el texto del h1 del hero principal y no hay imagen precargada. Aun así, Lantern da unos 3.04 s, contra un LCP observado de 0.49 s (igual al FCP): el 84 % es «render delay» (2.57 s), porque todo lo que se pide antes del LCP observado (JS de la página y las dos fuentes precargadas, ~240 KB) comparte el ancho de banda simulado. Lo que mueve el número es pedir menos antes del primer pintado: precargar solo la fuente del h1 (o ninguna, el h1 pinta con la de reserva por `display: swap`) y diferir el JS que no hace falta arriba.

**Implementado (BD-055)**

Decisión del usuario: la home cierra con una guardia de 3.2 s en Lighthouse y la meta de 2.0 s se mide en campo (BD-126).

- JS de la home: 164.4 KB (≤ 165). Rendimiento 0.91–0.92, SEO 100, CLS 0.
- **LCP:** ningún ajuste lo bajó de ~2.9 s en Lighthouse móvil (tabla en docs/12 §1). El navegador pinta el h1 a los ~0.5 s; la simulación de Lantern le carga lo que se pide antes del primer pintado (~146 KB de Next/React, el JS de la página y las fuentes).
  - Se queda: el favicon de 15 KB a 1.4 KB (los mismos píxeles de los cuadros de 16 y 32 px, en PNG; se quitó el de 48 px).
  - Se descartaron:
    - precargar solo la fuente de títulos: en la CI el texto cambió de fuente después del splash (CLS 0.002) y el LCP quedó dentro de la variación;
    - ninguna fuente precargada (CLS 0.023);
    - fuentes estáticas por peso, throttling aplicado (2.2–5.3 s) y diferir el JS propio (3.8 KB).
  - Riesgo: la home queda a 0.6 KB del tope de 165 KB de JS. La analítica (BD-125 a 127) debe cargarse diferida.
  - `lighthouse.config.cjs`: el LCP de la home queda en 3200 como guardia de regresión, ya no «temporal».
- **Pendiente aparte:** el favicon es todavía el de Next.js (la «N»). Uno de Bolik necesita el archivo de marca: ticket BD-028 (hecho con BD-090).

#### BD-056 · Hero principal nuevo

**Sprint** S2 · **Días** 1.5 · **Prioridad** Must · **Pista** A · **Depende de** BD-050 · **Docs** 06 §3.1, 09, 12 · *Ticket nuevo (10 nov 2026)*

Un hero visualmente atractivo e impactante abre la home; el hero de video por capítulos (BD-050) pasa a ser una sección más abajo.

**Pasos**

1. Definir con el usuario el diseño del hero nuevo (lo detalla al empezar el ticket).
2. El hero nuevo lleva el único h1 de la home y el elemento LCP.
3. El hero de video pasa a ser la sección 3 o 4 (por definir):
   - su título baja a h2;
   - sus pósters dejan de precargarse y de pedirse con prioridad alta (`loading="lazy"`);
   - el video sigue llegando después de `load` y solo cuando la sección está cerca de la pantalla.
4. Actualizar doc 06 §3.1 (orden de las secciones) y doc 09 §5.

**Criterios de aceptación**

- [ ] Un solo h1 en la home, en el hero nuevo.
- [ ] La sección de video no pide pósters ni video en la carga inicial.
- [ ] ~~LCP de la home ≤ 2.0 s en Lighthouse móvil, junto con BD-055~~: pasó a medición de campo en BD-126 (decisión del usuario, 12 nov 2026); en Lighthouse la home tiene una guardia de 3.2 s (docs/12 §1).
- [ ] Visible sin JavaScript y con movimiento reducido respetado.

**Implementado (BD-056)**

Diseño elegido con el usuario: tipográfico con ilustración, el video como sección 3 y el mismo h1.

- **`components/home/main-hero.tsx` · hero principal** (sección 1). Server Component sin JS, sobre `brand` (`home.hero`) y a pantalla completa menos el header.
  - Chip, el único h1 con el subrayado de tinta (A-11), el texto de marca (primera frase de la descripción de la home) y los CTA «Ver productos» y «Cotizar por mayor» (`hero_cta_click` con `data-cta`).
  - El Bolik Ultra ilustrado (`UltraIllustration`, los colores de sus variantes), decorativo. Entra con fade-up solo con JS (`.js .hero-art`); con movimiento reducido, solo opacidad.
  - El LCP es el texto del h1: no se precarga ninguna imagen.
- **`components/hero/video-hero.tsx` · «Así nace un Bolik»** (sección 3, después de las cifras).
  - El título es un h2; el chip y el subrayado pasaron al hero principal. Sin capítulos publicados, la sección no se dibuja.
  - Pósters con `loading="lazy"`, sin `fetchpriority` ni `preload`.
  - `hero-player.tsx` monta póster y video solo después de `load` y cuando la sección entra en pantalla (`IntersectionObserver` sin margen). Con 300 px de margen la sección ya estaba «cerca» al abrir, porque empieza justo debajo del pliegue. E2E: sin desplazarse no se pide nada de `/media/hero/` ni `/media/video/`; al llegar a la sección, sí.
  - Sin JS, la sección queda sobre navy, sin póster, con los cuatro capítulos y sus CTA.
- **LCP:** Lighthouse móvil da 3.04 a 3.34 s (representativo 3.04 s); en el navegador real es de 0.49 s, igual al FCP. Lantern lo estima alto por el «render delay» (2.57 s): el h1 comparte el ancho de banda con unos 164 KB de JS y las dos fuentes precargadas. El límite temporal de 3.2 s sigue; el criterio de 2.0 s se cierra en BD-055.

**Nota de BD-057:** `MainHero` (y su prueba) salió: lo reemplaza el hero de bienvenida. La sección de video sigue igual.

#### BD-057 · Hero de bienvenida, la continuación del splash

**Sprint** S3 · **Días** 1.5 · **Prioridad** Should · **Pista** A · **Depende de** BD-043, BD-056 · **Docs** 06 §3.1, 09 §2–3, 12, 17 §2 · *Ticket nuevo (1 dic 2026, pedido del usuario)*

Un hero nuevo, limpio, minimalista e impactante, que sea la continuación del splash: al terminar el splash el logo se queda en el centro y aterriza, con decoraciones en bucle alrededor, efectos del cursor y un cursor propio.

**Pasos**

1. El hero (`components/home/welcome-hero.tsx`) con el logo en la pose del splash, el chip, el h1 y los CTA; las decoraciones (`hero-decorations.tsx`).
2. La coreografía en CSS (`motion.css`): relevo con el splash, entrada, bucles, pausa fuera de pantalla y movimiento reducido.
3. El header transparente sobre el hero hasta bajar 80 px.
4. El cursor propio y los efectos del puntero, cargados con el primer movimiento del mouse.
5. Pruebas, Lighthouse y docs 06, 09, 12, 13 y 17.

**Criterios de aceptación**

- [x] Al terminar el splash el logo del hero está donde estaba el del splash (±1 px) y crece a su tamaño final; sin CLS.
- [x] Un solo h1, que es el LCP y nunca se anima; visible y completo sin JavaScript.
- [x] Decoraciones en bucle solo con `transform`, `opacity` y trazos, con tokens; quietas con movimiento reducido.
- [x] Cursor propio y efectos del puntero solo con mouse o trackpad y sin movimiento reducido, fuera de la carga inicial.
- [x] La home dentro de su presupuesto de JS (160 KB) y de su guardia de LCP (3.2 s).

*Decisiones del usuario (1 dic 2026):* sin el texto de una línea (chip, h1 y dos botones); header transparente sobre el hero; cursor propio solo en el hero; fondo navy fijo (sin `SectionAppearance`, el relevo con el splash necesita el mismo color); los cuatro efectos del puntero; en táctil, solo los bucles.

**Implementado (BD-057)**

- **`components/home/welcome-hero.tsx`** (sección 1, Server Component): navy fijo (`data-bg="navy"`), a pantalla completa y debajo del header (margen negativo de `--header-h`). El wordmark BOLIK® a 240 px con el trazo de tinta del splash, centrado en `(50 %, --welcome-mark-y)` (36svh en móvil, 40svh desde md) y escalado a `--welcome-mark-scale` (1.15 → 2). Debajo, el chip, el h1 (la segunda parte en amarillo) y los CTA en su capa magnética (`hero_cta_click` con `data-cta`, como antes). Un indicador de bajar desde md. Todo lo que no es texto es `aria-hidden`.
- **Relevo con el splash (A-15):** el `.splash__inner` se centra en el mismo punto que el logo del hero. Mientras está `data-splash`, el hero espera en esa pose (logo a 240 px, lo demás con opacidad 0); al quitarse, el logo crece con `--ease-spring` y entran chip, botones (`fade-up`) y decoraciones (`pop-in`), escalonados. Sin splash, la misma entrada al cargar. Sin JS, todo en su estado final. Con movimiento reducido, solo opacidad (bajo el splash, el logo espera oculto).
- **Decoraciones (A-16, `hero-decorations.tsx`):** garabato, destellos, punta de bolígrafo, puntos, onda, anillo y una órbita elíptica de tres puntos alrededor del logo, en SVG con colores de los tokens. Dos capas: la de afuera entra y se mueve con el cursor según su profundidad (`translate`); la de adentro hace su bucle. Tokens nuevos: `--dur-twinkle`, `--dur-scribble`, `--dur-drift` y `--dur-orbit`. En móvil solo 3 y la órbita; se pausan pasada una pantalla.
- **Header:** los controles usan `--header-fg` y `--header-hover` (antes `text-ink` y `hover:bg-soft`) y «Cotizar», `--header-cta*`. Sobre el hero (`html.js[data-welcome]:not([data-scrolled])`), fondo con opacidad 0, controles blancos y «Cotizar» amarillo; al bajar 80 px, vuelve el fondo blanco. `data-welcome` lo pone el script de `<head>` en `/` (primer cuadro) y lo mantiene la isla del hero, que lo quita al ocultarse: con Cache Components, Next no desmonta la home al navegar (la oculta con `<Activity>`), así que `html:has(.welcome-hero)` dejaba el header blanco sobre blanco en la página siguiente. Sin JS, el header de siempre (sin `data-scrolled` quedaría transparente sobre lo claro). En las demás páginas, igual que antes.
- **Cursor y efectos (A-17):** `public/brand/cursor-pluma.svg` y `cursor-pluma-activo.svg` (solo con `hover: hover` y `pointer: fine`). `hero-pointer.tsx` (isla de menos de 1 KB) espera el primer movimiento del mouse y carga `hero-pointer-effects.ts` (JS puro): rastro de tinta en `<canvas>`, luz radial, profundidad e inclinación del logo, botones magnéticos. Un solo `requestAnimationFrame` que se detiene con el cursor quieto, fuera de pantalla o con la pestaña oculta; las posiciones se leen al empezar, al cambiar de tamaño y tras un desplazamiento, nunca en cada cuadro. Las duraciones salen de `motion.css`.
- **Fuera:** `main-hero.tsx` y su prueba, las reglas `.hero-art` y el texto de una línea de `content/home.ts`. `UltraIllustration` sigue en «Producto estrella».
- **Medido (Lighthouse móvil local, 5 corridas, 1 dic 2026):** la home con 154.3 KB de JS (10 archivos, 17 peticiones; antes 154.0), LCP 2.87–3.05 s, TBT 62–84 ms, rendimiento 0.94–0.95, CLS 0. Los efectos del puntero no entran en la carga.

#### BD-058 · Fondo de colores en bucle en la franja de cifras

> **Reemplazado por BD-059 (20 dic 2026):** el bucle de colores y el conteo salieron de la franja.

**Sprint** S3 · **Días** 0.5 · **Prioridad** Should · **Pista** A · **Depende de** BD-052, BD-044 · **Docs** 06 §3.1, 09 · *Ticket nuevo (2 dic 2026, pedido del usuario; rehecho el 4 dic)*

La franja de cifras (`StatsBand`) cambia de color de fondo en bucle con los colores de marca del styleguide, con cambios bruscos (sin fundidos ni degradados): el bucle empieza rápido y se va volviendo más lento.

**Pasos**

1. Tres capas de color (rojo, verde y navy) encima del azul de la sección, cuya `opacity` salta de 0 a 1 (`step-end`), en `stats-band.tsx` y `motion.css` (A-23).
2. Un ciclo de 16 tramos que se alargan (de 200 ms a 2.4 s) y se repite; arranque al entrar en pantalla con `RevealObserver` (A-21); token `--dur-colors-cycle`.
3. Etiquetas en `--heading` (blanco) para AA sobre los cuatro colores; movimiento reducido y sin JS.
4. Pruebas y docs 06, 09, 13 y 14.

**Criterios de aceptación**

- [x] El fondo pasa por azul, rojo, verde y navy en bucle con cambios bruscos, sin fundido, solo con `opacity` y tokens.
- [x] Cada ciclo empieza rápido y se va volviendo más lento; como mucho 1 destello por segundo (WCAG 2.3.1 pide ≤ 3).
- [x] Texto con contraste AA sobre cada color; axe sin errores.
- [x] Con movimiento reducido, el azul fijo; sin JS, las cifras se ven y el bucle corre.
- [x] Sin JS nuevo en la home ni CLS.

*Decisiones del usuario:* (2 dic 2026) sin amarillo (el blanco sobre amarillo da 1.6:1); en la home y en `/nuestra-historia` (el mismo componente); si el admin elige otro fondo para `home.stats`, no hay bucle. (4 dic 2026) La primera versión (una vuelta rápida de 1.6 s con fundidos y después un bucle lento de 20 s) no era lo pedido: cambios bruscos, sin transiciones, y un bucle que empieza rápido y se va frenando; el ciclo completo se repite (al terminar vuelve a empezar rápido), de 0.20 s a 2.40 s en 4 vueltas. En el mismo PR.

**Implementado (BD-058)**

- **`stats-band.tsx`:** la sección va sin contenedor (`contained={false}`, clase `stats-band`) para que las capas cubran todo el ancho; el contenido, en su `Container`. Las capas (`.stats-colors`, `aria-hidden`) llevan `data-reveal` solo para saber cuándo entran en pantalla: `motion.css` anula el ocultar y subir del reveal para ellas. Las etiquetas pasan de `text-text` (`--on-dark`, 3.97:1 sobre rojo y 4.09:1 sobre verde) a `text-heading` (blanco: 5.06:1 y 5.22:1; 7.91:1 sobre azul y 18.07:1 sobre navy). Sin fundidos no hay mezclas intermedias.
- **A-23 (`motion.css`):** 16 tramos (rojo, verde, navy y azul, cuatro veces), cada uno 18 % más largo que el anterior: 0.20, 0.24, 0.28, 0.33 · 0.39, 0.46, 0.54, 0.64 · 0.75, 0.89, 1.05, 1.24 · 1.46, 1.72, 2.03 y 2.40 s; el ciclo, `--dur-colors-cycle` (14 589 ms), se repite. `stats-red`, `stats-green` y `stats-navy` ponen su capa en 1 en sus tramos y en 0 en los demás, con `step-end`: la opacidad salta, nunca queda a medias, y en cada tramo se ve una sola capa o ninguna (el azul). Los porcentajes salen de esos tramos (comentario en `motion.css`). Con JS (`.js`), quietas hasta entrar en pantalla, así el ciclo arranca rápido cuando la franja ya se ve; sin JS, desde la carga. **Destellos (WCAG 2.3.1):** El segundo más rápido tiene 4 cambios (0, 200, 436 y 714 ms); solo la oscilación entre navy y rojo o verde supera el 10 % de luminancia (ΔL ≈ 0.15), una vez por vuelta: como mucho 1 destello por segundo (WCAG 2.3.1 pide ≤ 3; la franja, a todo el ancho, supera el área mínima, así que la frecuencia es lo que la protege). El rojo de marca no es «rojo saturado» (R/(R+G+B) = 0.74 < 0.8). La E2E exige que el primer tramo dure 190–210 ms y el ciclo 14.5–14.7 s: bajar `--dur-colors-cycle` sin recalcular haría tramos de menos de 200 ms. El bucle no se pausa fuera de pantalla: son 16 cambios de `opacity` cada 14.6 s; con movimiento reducido no hay bucle. Con otro fondo que el de marca (`SectionAppearance`) o con movimiento reducido (y su espejo `[data-reduced-motion]`), sin capas.
- **Medido (Lighthouse móvil local):** la home sigue en 154.3 KB de JS y 17 peticiones (sin JS nuevo), LCP 2.89–2.91 s, TBT 39–77 ms, rendimiento 0.90–0.95, CLS 0; `/nuestra-historia`, 156.0 KB, LCP 2.94–2.97 s, CLS 0 (5 corridas, 4 dic 2026).

#### BD-059 · Franja de marca con trazos de crayón

**Sprint** S4 · **Días** 0.5 · **Prioridad** Should · **Pista** A · **Depende de** BD-019, BD-058 · **Docs** 06 §3.1, 09 · *Ticket nuevo (20 dic 2026, pedido del usuario)*

Rediseñar `StatsBand` por completo: tres textos cortos con ícono sobre blanco, entre dos bordes de colores como el trazo de `ProductCard`.

**Pasos**

1. Trazo de crayón compartido en `motion.css` (`ProductCard` y `StatsBand`) y retirar el bucle de colores (A-23).
2. `stats-band.tsx` nuevo, con los textos de `content/home.ts`, en la home y en `/nuestra-historia`.
3. Pruebas y docs 05, 06, 08, 09, 12, 13, 14 y 17.

**Criterios de aceptación**

- [x] Tres textos con su ícono y un trazo de colores arriba y otro abajo, de lado a lado.
- [x] No se nota un corte recto entre la franja y las secciones vecinas.
- [x] Se ve bien de 320 a 1920 px: apilada, en fila desde 768 px y en una línea desde 1024.
- [x] Los trazos se dibujan al entrar en pantalla, solo con CSS; completos sin JS y con movimiento reducido.
- [x] `ProductCard` conserva su trazo; axe sin errores.

*Decisiones del usuario (20 dic 2026):* los tres textos (doc 17), sin el bucle de colores ni el conteo, y textos fijos: las cifras de `SiteStat` ya no salen en la franja, tampoco cuando se publiquen.

**Implementado (BD-059)**

- **`stats-band.tsx`:** Server Component sin datos de cifras; solo lee el fondo de `home.stats` (en `/nuestra-historia`, siempre blanco). Sobre un fondo oscuro, los íconos van en el color de acento y el trazo empieza en blanco. El «60» (`sixty-mark.tsx`) es un SVG decorativo.
- **Trazo compartido:** la pintura y la máscara son una sola regla; cada uso pone `--crayon-shape`. La de la franja mide al menos 60 rem de ancho: en móvil se ve solo una parte, para que las ondas no se aprieten.
- **Sin corte recto** (observación del usuario en el PR, 20 dic 2026): la franja se monta 24 px sobre cada vecina y su borde es una onda (`mask` de la sección, así sirve con cualquier fondo del admin) con el trazo encima de la unión. Onda y trazo salen de las mismas curvas. El indicador de bajar del hero y el botón de pausa del video se separan del borde.
- **A-39:** `data-reveal` solo avisa cuándo entra la franja; la animación corre una vez y nada cambia de tamaño (CLS 0).
- **Medido (Lighthouse móvil local, 20 dic 2026):** home, 155.0 KB de JS y 17 peticiones; `/nuestra-historia`, 155.0 KB y 20; CLS 0 en las dos. La máquina estaba cargada (el TBT subió también en `/productos`, que no usa la franja): los tiempos que cuentan son los de la CI del PR.

#### BD-079 · Franja de marca en movimiento

**Sprint** S4 · **Días** 0.5 · **Prioridad** Should · **Pista** A · **Depende de** BD-059, BD-049, BD-057 · **Docs** 06 §3.1, 09 · *Ticket nuevo (22 dic 2026, observaciones del usuario a la franja). E3 y E4 ya no tenían números libres.*

Los colores de los bordes no dejan de moverse, la franja respira más y responde al mouse.

**Pasos**

1. Bucle de los colores por los dos trazos (A-26), solo con `transform`.
2. Más espacio arriba y abajo de los textos.
3. Efectos de mouse (A-27): el crayón es el cursor y deja una línea que se difumina, los colores se aceleran y cada ícono crece sobre un garabato.
4. Pruebas y docs 06, 08, 09, 12, 13 y 14.

**Criterios de aceptación**

- [x] Después de la entrada, los colores corren sin parar y sin que se note dónde vuelve a empezar el ciclo.
- [x] Quedan 4 em libres entre cada trazo y los textos desde 768 px; en móvil, 4 em contando el trazo.
- [x] Con mouse, la punta del crayón va donde apunta el mouse en toda la franja y su línea se difumina detrás de los textos; las frases siguen sin parecer un enlace.
- [x] Con movimiento reducido todo está quieto; sin JS se ve completa; en táctil no se descargan los efectos.
- [x] Sin CLS ni desborde de 360 a 1280 px y dentro del presupuesto de JS.

**Implementado (BD-079)**

- **Bucle:** la forma del trazo (`mask`) se queda quieta y la pintura pasó a `::before`, con dos vueltas iguales del degradado que empieza y termina en el mismo color. `crayon-flow` avanza una vuelta y repite. El `clip-path` de la entrada sigue en `.crayon-edge`: no cambió. `ProductCard` conserva su trazo quieto.
- **Espacio:** 96 px arriba y abajo desde 768 px (32 son del trazo) y 64 px en móvil, donde los textos van apilados. El usuario pidió «tipo 4em» y aprobó esta medida.
- **Mouse:** `BandFrame` es la única isla de cliente y espera el primer movimiento para cargar `band-pointer-effects.ts`, como el hero (BD-057). Espera a que la franja termine de escribirse.
- **El crayón es el cursor** (observación del usuario, 22 dic 2026; antes seguía al mouse solo por la onda de arriba): la punta va donde apunta el mouse, sin retraso, y el cursor del sistema se oculta en la franja. La línea va en un `<canvas>` dentro de la sección, con `z-index: -1`: queda detrás de los textos y la máscara la recorta con la onda. Tres hebras con los colores de los trazos y un grano que les quita puntos para que parezca cera. Las cuentas compartidas con el hero están en `pointer-math.ts`.
- **Sin botón de pausa:** el movimiento es decorativo, lento y no lleva información; se detiene con movimiento reducido. El usuario lo aprobó en el plan.
- **Medido (Lighthouse móvil local, 22 dic 2026):** home, 155.3 KB de JS y 17 peticiones (Rendimiento 0.93–0.94); `/nuestra-historia`, 156.5 KB y 21 (0.94–0.97); CLS 0 en las dos.

#### BD-084 · Video 3D de la fabricación del lapicero

**Sprint** S4 · **Días** 3 · **Prioridad** Should · **Pista** A · **Depende de** BD-050, BD-056 · **Docs** 06 §3.1, 09 §5 · *Ticket nuevo (22 dic 2026, pedido del usuario). E4 ya no tenía números libres.*

El capítulo «Planta» de `VideoHero` muestra en 3D cómo se fabrica un lapicero Bolik, de la materia prima al producto terminado.

**Pasos**

1. Modelar en Blender el Bolik Ultra azul y sus piezas a partir de las fotos de producto; visto bueno del usuario.
2. Animar la fábrica en una sola toma: bodega, mezcla, inyectado, decorado, ensamble de la mina, ensamble del lapicero y resultado; visto bueno del borrador.
3. Render final 16:9 y vertical 4:5, con su póster.
4. Reemplazar los medios del capítulo «Planta», ampliar `pnpm media:samples`, pruebas y docs 02, 06, 09 y 14 (el doc 17 no cambia: el texto del capítulo es el mismo).

**Criterios de aceptación**

- [x] El video muestra el proceso completo sin cortes, con el lapicero como protagonista.
- [x] H.264 sin audio ni texto incrustado: ≤ 6 MB en 16:9 y ≤ 3 MB en 4:5; hasta 36 s solo en este capítulo.
- [x] El texto y las pestañas conservan contraste AA sobre cualquier cuadro.
- [x] Con movimiento reducido, ahorro de datos o conexión lenta queda el póster.
- [x] Sin JS nuevo en la home, sin CLS y dentro de los presupuestos de docs/12.

**Implementado:** una toma continua de 36 s a 30 cps (bodega, tubo neumático, mezcla, inyección, decorado, tinta y punta, ensamble, empaque y primer trazo), generada con Blender desde `scripts/blender/`. 1920×1080 de 5.7 MB y 1080×1350 de 2.8 MB, H.264 sin audio; el póster es el último cuadro (54 KB a 1920 px) y también se ve en `/nuestra-historia`. En móvil, la capa oscura del hero se hizo más densa a la altura del texto y más clara arriba: con la anterior, el rótulo amarillo bajaba a 3.6:1 sobre la mezcladora; ahora el mínimo medido es 6.6:1 (de 360 a 1280 px, un cuadro cada 1.2 s). Los medios siguen como `sampleMedia`, así que el perfil `prod` no los publica: para usarlos en producción hay que copiarlos a `MEDIA_DIR` del servidor y cargarlos en el capítulo.

**Ajustes tras la primera entrega (28 dic 2026, observaciones del usuario):** el título cambia con el capítulo: cada panel lleva su `h2` con el texto corto de su pestaña (`hint`), y el rótulo amarillo dice el lugar («En el aula»). Los textos están en docs/17 §2. En móvil la capa oscura sube hasta el 78 % de la altura, porque el rótulo va ahora encima del título: el mínimo medido es 6.1:1 sobre fondo blanco, de 320 a 1280 px. Sin cambios de esquema. En una base ya sembrada, `pnpm db:seed` actualiza los textos con los perfiles `dev` y `e2e`; el perfil `prod` solo crea lo que falta, así que ahí hay que cambiar a mano `hint` y `eyebrow` de los cuatro capítulos.

#### BD-086 · Notas adhesivas por público

**Sprint** S4 · **Días** 0.5 · **Prioridad** Should · **Pista** A · **Depende de** BD-023, BD-051 · **Docs** 06 §3.1, 08, 09 · *Ticket nuevo (28 dic 2026, pedido del usuario). E1 y E4 ya no tenían números libres.*

Las tarjetas de «Un Bolik para cada etapa» pasan a ser notas adhesivas, con los mismos colores.

**Pasos**

1. Hoja cuadrada con el color de cada público, algo torcida, con franja de pegamento, esquina doblada y sombra de papel; dibujo y raya a mano.
2. Entrada (A-42), hover, foco y presionar (A-43), solo con `transform`, `opacity` y `stroke-dashoffset`.
3. Pruebas, `/styleguide` y docs 06, 08, 09 y 14.

**Criterios de aceptación**

- [x] Las cinco notas conservan su color, su texto y su enlace, con contraste AA.
- [x] Toda la nota es un solo enlace; el foco se ve y el área del clic no se mueve con el efecto.
- [x] Con movimiento reducido quedan quietas; sin JS se ven completas; en táctil responden al presionar.
- [x] Sin CLS ni desborde de 360 a 1920 px y sin JS nuevo.

#### BD-087 · Las frases de la franja de marca se turnan

**Sprint** S4 · **Días** 0.5 · **Prioridad** Should · **Pista** A · **Depende de** BD-049, BD-079 · **Docs** 06 §3.1, 08, 09, 17 §2 · *Ticket nuevo (29 dic 2026, observaciones del usuario a la franja). E3 y E4 ya no tenían números libres.*

Las frases de la franja se turnan sin fin: se ven 4 segundos, se borran y se pinta otra con su ícono. Se suman tres frases nuevas.

**Pasos**

1. Tres frases nuevas con su ícono en `content/home.ts`: dos por lugar, la más larga primero.
2. Turnos (A-28): el ícono se borra y se pinta línea por línea y el texto se desvanece, con movimientos suaves.
3. Botón de pausa; espera con el mouse sobre una frase y fuera de pantalla.
4. Reacción al mouse de los íconos nuevos (A-25), pruebas y docs 06, 08, 09, 13, 14 y 17.

**Criterios de aceptación**

- [x] Cada frase se ve completa 4 segundos y el ciclo no termina; el ícono conserva su animación de pintado en cada cambio.
- [x] En un lugar nunca se ven dos frases a la vez y la franja no cambia de tamaño, de 320 a 1920 px.
- [x] Se puede detener con un botón de 44 px, con mouse, táctil o teclado (WCAG 2.2.2).
- [x] Sin JS, con movimiento reducido y al imprimir se ven las seis frases.
- [x] Sin CLS y dentro del presupuesto de JS.

**Implementado (BD-087)**

- **Reloj en JS, movimiento en CSS:** `band-rotation.ts` solo cambia `data-set` en el marco; las transiciones salen de `--band-shown`. Así la pausa detiene el reloj y no la animación: ninguna frase queda a medio borrar. El tiempo de cambio se lee de los tokens de `motion.css`. Si el mouse o la pausa llegan durante el cambio, los 4 s se cuentan desde que la frase termina de pintarse.
- **Firefox:** `stroke-dashoffset` con un `calc()` sin unidad se ignora y los dos íconos quedaban encimados; va en px (lo vigila `motion-css.test.ts`, porque las E2E no corren en Firefox). Revisado a mano en Firefox, Chromium y WebKit.
- **JS de las demás páginas:** Next junta `BandFrame` y el video de la home en un archivo que llevan todas las páginas. Con el reloj ahí, `/donde-comprar` pasó su tope de 165 KB por 294 bytes en el CI; por eso el reloj se carga aparte, solo donde está la franja.
- **Sin saltos:** las dos frases de cada lugar van en la misma celda, que mide lo que la más larga. Las seis están siempre en el HTML (buscadores y lector de pantalla).
- **Botón de pausa:** BD-079 no lo necesitaba porque solo se movían colores; ahora cambia texto que hay que leer. En móvil la franja crece 44 px. `PlayPauseIcon` es el mismo dibujo del video de la home.
- **Reciclaje:** «Planta de reciclaje propia» y «Productos 100% reciclables» son datos del usuario (29 dic 2026); no estaban en ningún documento.

### E5 · Catálogo, fichas y búsqueda

#### BD-060 · Catálogo /productos

**Sprint** S2 · **Días** 1 · **Prioridad** Must · **Pista** A · **Depende de** BD-023, BD-037 · **Docs** 06 §3.2

Todos los productos con filtros por uso.

**Pasos**

1. Server Component con la grilla completa.
2. Isla cliente para filtros (uso, línea, color) que actualiza la URL (`?uso=oficina`) sin recargar.
3. Estado vacío amigable.

**Criterios de aceptación**

- [ ] Filtrar no hace peticiones al servidor.
- [ ] La URL con filtros se puede compartir.

**Implementado (BD-060)**

Decisiones del usuario (14 nov 2026): JS del resto de páginas a 170 KB con un ticket para aligerar el layout (BD-047); LCP con guardia de 3.2 s en Lighthouse en todas las páginas (la meta de 2.0 s es de campo, BD-126); y rendimiento ≥ 0.90 en todas las páginas, como la home (cae por el mismo LCP simulado). CLAUDE.md y docs/12 lo dicen.

- `app/(site)/productos/page.tsx`: estática, con migas (Inicio › Catálogo Bolik), h1, intro y buscador de doc 17 (GET a `/buscar`), la grilla completa de `ProductCard` (h2) y, al final, las categorías publicadas. Canónica `/productos` aunque la URL lleve filtros. JSON-LD `CollectionPage` con su `ItemList` y `BreadcrumbList` (helpers nuevos en `features/seo/jsonld.tsx`).
- **Filtros** (`components/catalog/catalog-filters.tsx`): línea, uso y color, una opción por grupo y combinados con «y» (`features/catalog/filters.ts`). Solo ocultan y muestran los `<li>` de la grilla (atributo `hidden`): no vuelven a pintar tarjetas ni piden nada al servidor (E2E). Viven en la URL (`?linea=…&uso=…&color=…`, `replaceState`, leída con `useSyncExternalStore`); un valor desconocido se ignora. Contador «N productos» con `aria-live`; estado vacío con «Quitar filtros» (`feedback.catalog.filtersEmpty`).
- **Sin JS** la barra no se muestra (`.js-only`, regla nueva en `globals.css`) y se ven todos los productos.
- **Móvil:** «Filtros» abre un Sheet que se descarga al primer toque (como el menú móvil) y cuenta en vivo («Ver N productos»). En escritorio, barra fija bajo el header.
- **A-22:** las tarjetas que vuelven a aparecer entran con fade (CSS, `[data-filtered]`); la primera carga no se anima.
- `ProductCardView.useSlugs` en las dos fuentes. `ProductCard` usa `getImageProps` en lugar del componente `Image`: −6.5 KB en `/productos` y −1.4 KB en la home.
- **Router:** `replaceState(null, …)` para que Next sincronice su estado, y un `useSearchParams` en su propio `Suspense` avisa cuando un `<Link>` cambia la URL (estando filtrado, «Ver todo el catálogo» limpia la grilla; E2E). La página sigue estática.
- **Sin CLS con un enlace filtrado** (`?linea=…` desde la home o compartido): un script en línea después de la grilla (`features/catalog/prepaint-script.ts`) oculta lo que no va antes del primer pintado, con los `data-*` de cada `<li>`; E2E de CLS a 360 px.
- **Accesibilidad:** la barra es fija solo en móvil (una fila) para no tapar el foco, con `scroll-padding` que la suma; «Quitar filtros» (también en la barra de escritorio) deja el foco en el contador; el sheet anuncia el conteo en su propia región viva. La isla empareja por slug (`data-product`).
- `CatalogSearchForm` compartido con la home. `ProductCard` sin placeholder blur (lo quitaba el JS de `Image`).
- Medido: `/productos` 167.6 KB de JS, rendimiento 0.94, CLS 0, LCP ~3.05 s (observado ~0.4 s).
- **Pendiente:** el «texto corto sobre la marca» del bloque SEO (docs/06 §3.2 punto 5) no tiene copy en doc 17: hoy el bloque solo enlaza las categorías. Pedirlo a Mercadeo (BD-150).

#### BD-061 · Página de categoría

**Sprint** S2 · **Días** 0.5 · **Prioridad** Must · **Pista** A · **Depende de** BD-060 · **Docs** 06 §3.3, 10

Página optimizada para búsquedas como "crayones de cera Guatemala".

**Pasos**

1. Intro SEO desde `Category`, grilla, FAQs de la categoría, enlaces a categorías hermanas.
2. `generateStaticParams` para las 8 categorías.

**Criterios de aceptación**

- [x] Título y descripción únicos.
- [x] BreadcrumbList válido.

**Implementado (BD-061)**

- `app/(site)/productos/[categoria]/page.tsx`: estática con `generateStaticParams` (categorías publicadas). Migas (Inicio › Catálogo Bolik › categoría) con `BreadcrumbList`, h1 con el nombre, bajada (`shortText`), sus productos con `CollectionPage`/`ItemList`, la intro SEO, «Cotizar esta línea por mayor» (`/mayoreo`) y «Dónde comprar», sus preguntas (solo si hay, con `FAQPage`) y las otras categorías como enlaces internos.
- **Title y description únicos:** `Category.seoTitle`/`seoDescription` ahora están en el seed, `CategoryView` y las dos fuentes (con los textos de docs/10 §1 y docs/17 §6 donde existen). Sin ellos, `features/catalog/category-meta.ts` arma la descripción con la plantilla de docs/10 §1: «{nombre} Bolik: {texto corto} Encuentra dónde comprar o cotiza por mayor con Bolik, hecho en Guatemala.» (sin el nombre si pasa de 160). Prueba: únicos en todo el seed, title ≤ 60 con « | Bolik» y descripción de 140–160; el seed limita `seoTitle` a 52 y `seoDescription` a 140–160.
- **404 real (decisión del usuario):** con Cache Components, `notFound()` llega con el layout ya enviado y la respuesta sería 200 con `noindex` («soft 404»). `proxy.ts` consulta `server/seo/catalog-routes.ts` (slugs publicados en memoria, recarga cada 60 s, como las redirecciones; lee la fuente directa porque `'use cache'` no corre en el proxy) y reescribe un slug desconocido a la 404 de Next con estado 404. Como las redirecciones: lee con el cliente de Prisma del proxy (`server/data/catalog-routes.ts`, no `dataSource()`), espera la primera carga una sola vez (máximo 5 s; sin lista deja pasar todo), tiene `invalidate()` en `globalThis` para el admin de categorías, y una URL mal codificada es 404, no 500. E2E: `/productos/no-existe` y la categoría sin publicar dan 404.
- Las tarjetas de categoría (home y `/productos`) ya precargan su página.
- **Desviaciones de docs/06 §3.3:** el h1 es el nombre de la categoría (sin la palabra clave extra: el title de docs/10 §1 ya la lleva); los botones van después de las preguntas, como pide el doc. Una categoría publicada sin productos no muestra lista ni `ItemList`.
- **Pendiente:** los «Datos clave» de la categoría (docs/06 §3.3, 3–5 viñetas) no tienen campo ni texto: van con el contenido de Mercadeo (BD-150) y un campo en `Category`. Hoy ninguna categoría tiene FAQs en el seed.

#### BD-062 · Ficha de producto: información y variantes

**Sprint** S2 · **Días** 2 · **Prioridad** Must · **Pista** A · **Depende de** BD-061, BD-034 · **Docs** 06 §3.4

La página más importante para SEO y cotización.

**Pasos**

1. Galería (A-31 al cambiar de color) con zoom en escritorio y deslizamiento en móvil.
2. Selector de color → cambia imagen, SKU, código de barras y URL (`?color=`).
3. Selector de empaque (las presentaciones de cada producto: blíster, cajilla, estuche, fardo…).
4. Datos clave, especificaciones, beneficios, usos.
5. Botones: Agregar a cotización, WhatsApp, Dónde comprar.

*Nota de BD-038:* `ProductCardView.brand` trae la marca del grupo (Bolik, Fabik, Coloreto, EcoBol, K-Pen): la ficha la muestra como chip cuando no es Bolik. Las presentaciones del catálogo usan códigos genéricos (`caja`, `estuche`…) con el texto completo en `Packaging.name`.

*Nota de BD-061:* sumar los slugs de producto a `server/seo/catalog-routes.ts` (hoy solo valida categorías), para que una ficha inexistente responda 404 real y no 200 con `noindex`.

*Nota de BD-067:* el botón de WhatsApp usa `whatsappMessage({ context: "product", item, url })` (nombre con color, SKU, presentación y cantidad elegidas, URL con `?color=`) y `whatsappEventData("product", sku)`. Aquí va también el `WhatsAppSheet` de docs/08 (vista previa del mensaje, «Copiar» con `feedback.whatsapp.copied`/`copyFailed`, «Abrir WhatsApp»).

**Criterios de aceptación**

- [x] Todo el contenido está en el HTML del servidor.
- [x] Cambiar color no recarga la página.
- [x] JSON-LD `ProductGroup` con variantes válido.

**Implementado (BD-062)**

Decisiones del usuario (16 nov 2026): usar desde ya las fotos que hay (carpeta «recursos web bolik») mientras Mercadeo manda las demás; número de WhatsApp de prueba; «Ver cotización» y «Dónde comprar» con sus rutas finales. El paso 1 decía A-40 (tarjetas infantiles): la animación de la ficha es A-31.

- `app/(site)/productos/[categoria]/[producto]/page.tsx`: estática con `generateStaticParams` (fichas publicadas). Migas (Inicio › Catálogo Bolik › categoría › producto) con `BreadcrumbList`; chip de línea y de marca si no es Bolik (BD-038); el único h1; tagline y descripción; color con su código y código de barras; compra; «Datos clave del {producto}» (`<section>` con h2 y `<ul>`, docs/11 §4); beneficios y usos; pestañas (Especificaciones · Medidas y empaque · Para distribuidores con «Cotizar por mayor» · Seguridad), solo las que tienen datos; presentaciones en tarjetas y la tabla de códigos por color; preguntas (con `FAQPage`) y el cierre «¿Compras por mayor?» de la home (docs/17 §2). Lee sus params fuera de un `Suspense`, a propósito, con `export const instant = false`: con un `Suspense` (lo que sugiere Next 16 para Partial Prefetching) el HTML prerenderizado trae un esqueleto y el contenido oculto hasta que un script lo cambia, y sin JS no se ve. La categoría (BD-061) lleva lo mismo: Next la marcaba en desarrollo al llegar desde las migas de la ficha. Una ficha sin colores publicados es 404 (página y proxy).
- **Title y description:** `ProductView` suma `seoTitle`, `seoDescription` y `updatedAt` (las dos fuentes). `features/catalog/product-meta.ts` los arma si faltan: title con la plantilla de docs/10 §2 («{nombre}, {tagline o categoría}», hasta 52) y description con la de docs/10 §1 (`{nombre}: {tagline}. {dato clave}. {cierre}`, el primer dato clave que cabe en 160; si no, sin él, con la descripción corta o recortada en una palabra). El Bolik Ultra lleva el title de docs/10 §1 y la description de docs/17 §6 (137 caracteres: el esquema de producto admite desde 120). Prueba: únicos en todo el seed. Canónica sin `?color=`.
- **Color sin JS y sin recargar:** radios nativos sin controlar (isla `components/product/product-purchase.tsx`); un `<style>` de la página (`features/catalog/variant-color.ts`) muestra con `:has()` el conjunto de fotos y la línea de código del color marcado (`[data-variant]`, motion.css). Sin JS también cambia. La isla escribe `?color=` (`replaceState(null, …)`) y lo anuncia en una región viva (`feedback.catalog.colorChanged`). Un script después de los radios marca el de `?color=` antes del primer pintado (QR de BD-065, enlaces compartidos): sin CLS (E2E a 360 px).
- **Galería** (`product-gallery.tsx` + isla sin dibujo): un conjunto por color (sus fotos y las generales), tira con scroll-snap que se desliza en móvil, miniaturas que son enlaces a cada foto (sin JS) y que la isla convierte en desplazamiento suave con `aria-current`. Zoom con mouse hacia el puntero (solo `transform`), adaptado a la resolución de la foto (`lib/zoom.ts`: su ancho real entre el ancho en pantalla, hasta 2x; menos de 1.15x no amplía): ~1.3x con las fotos de 750 px del Bolik Ultra y 2x con las grandes (desde BD-068, las del Ultra son de 2000 px: 2x); al ampliar se pide el archivo del `srcset` que haga falta. El código del zoom (`components/product/gallery-zoom.ts`) se descarga al primer movimiento del mouse sobre la galería: en móvil no se baja y la ficha sigue en su tope de JS (medido: 169.94 KB). Solo con mouse (un dedo en una pantalla táctil desliza, no amplía). Con movimiento reducido amplía desde el centro, sin seguir al puntero. El archivo más grande se pide solo con la foto ya cargada (no compite con la LCP). (Corrección del 17 nov 2026, decisión del usuario: antes solo ampliaba fotos de 1600 px o más y el Ultra no tenía zoom.) A-31: el conjunto nuevo entra con opacidad (`data-color-changed`, nunca en el primer pintado) y el anillo del color crece. La primera foto del color por defecto es la LCP (`fetchpriority="high"`); las primeras de los demás colores se piden después de hidratar (y con `?color=` el script previo al pintado le da prioridad a la del color elegido), para que el cambio no quede en blanco. Sin fotos, el cuadro muestra el color.
- **Fotos provisionales:** las 9 del Bolik Ultra (principal, punta y cajilla por color; 750 px y en CMYK) y 8 del Ultra Fino (3125 px; falta la cajilla negra). `ProductImage` en el seed: `products.json` → `images` (clave de `media.json`, toma de `PRODUCT_IMAGE_KINDS` y color), validado contra el manifiesto y los colores. Van como `sample`: el perfil `prod` las quita, también al producto real (*hasta BD-068:* las finales son reales y `prod` conserva las del Bolik Ultra). `pnpm media:samples` acepta varias carpetas (la de la demo y la de fotos), toma el nombre de la clave y salta (avisando) lo que no encuentra. La tarjeta del catálogo y el producto estrella de la home ya muestran la foto (fondo blanco en la tarjeta). Hot Colors (14 fotos) espera que el producto exista en el catálogo (BD-039). *Actualización (BD-068):* las fotos finales reemplazaron a las provisionales y el Hot Color ya tiene ficha. Lo que falta lo pide el documento «Fotos de producto para bolik66.com» (Mercadeo, BD-150).
- **Presentación y cantidad:** `PackSelector` con `Packaging.name` y sus unidades; empieza en la primera presentación por mayor. «¿Cuántas cajillas de 12 necesitas?» (docs/17 §3; «Cuántos» con blísteres, fardos, estuches…), `QuantityStepper`, sugeridas 5, 10, 20 y 50 en las de mayoreo (docs/07 §3) y «Total: N unidades». Sin presentaciones, en unidades.
- **Agregar a mi cotización:** zustand, el store y `feedback.ts` se descargan al primer clic (`components/product/add-to-quote.ts`). Toast `quote.added` con «Ver cotización» (lleva a `/cotizacion`, BD-072; BD-071 lo cambia por el drawer); con 50 líneas, `quote.limit`. El contador hace «pop» también cuando la línea ya estaba (`merged: true`): evento `QUOTE_POP_EVENT` en `storage-keys.ts`, que escucha `useQuoteCount` (el header no cambió).
- **WhatsApp:** sin JS, el botón abre `wa.me` con el color por defecto. Con JS abre el `WhatsAppSheet` (`components/whatsapp/whatsapp-sheet.tsx`, se descarga al primer toque) con el mensaje `product` (nombre con color, SKU, presentación, cantidad y URL con `?color=`): «Copiar» (`whatsapp.copied`, o `copyFailed` con el texto ya seleccionado) y «Abrir WhatsApp» con `whatsapp_open` y `data-sku`. Textos del sheet en `content/whatsapp.ts`.
- **Número de prueba:** `settings.json` → `sample_whatsapp_number` (55551234, el ejemplo de docs/17 §5). `settingsForProfile` lo usa como `whatsapp_number` en dev, e2e, la fuente fixtures y staging con `-SampleData`; `prod` nunca lo lleva y no pisa uno real. Con él se ven los botones de WhatsApp de todo el sitio (flotante, barra, menú, cierre, 500).
- **Barra móvil:** con JS, «Agregar a cotización» + WhatsApp reemplazan a la del sitio (`.product-bar`, motion.css); sin JS queda la del sitio.
- **404 real:** `server/seo/catalog-routes.ts` también valida `/productos/{categoría}/{ficha}` (publicada y en su categoría); lo más hondo (el PDF de BD-064) pasa. E2E: `/productos/boligrafos/no-existe` y `/productos/marcadores/bolik-ultra` dan 404.
- **JSON-LD:** `productGroupJsonLd` (`features/seo/jsonld.tsx`): `ProductGroup` con `productGroupID`, marca, fabricante (razón social de SiteSetting con el `@id` de Organization de BD-091), `countryOfOrigin`, imágenes, `variesBy` si hay más de un color, `additionalProperty` desde las especificaciones y `hasVariant` con `sku`, `color`, imagen, URL con `?color=` y `gtin12` solo con 12 dígitos y verificador correcto. Sin `offers` ni reseñas.
- **Precarga y presupuesto:** con la precarga, el JS de la ficha contaba en el de `/productos` y la categoría (174.5 KB, tope 170), así que las tarjetas siguen sin precargar; las migas de la ficha tampoco (el JS del catálogo contaba en la ficha). «Ver ficha» del producto estrella sí precarga (está bajo el pliegue de la home). La ficha entra en Lighthouse CI con el tope de 170 KB (medido: 169.9 KB, rendimiento 0.92, CLS 0). Su LCP es la foto y da 3.39 s simulado: guardia de **3.5 s** para las fichas (decisión del usuario del 16 nov 2026; docs/12 y CLAUDE.md). Las primeras fotos de los otros colores las pide la isla después de hidratar, para no competir con la LCP. En /styleguide, ColorSwatches, PackSelector y WhatsAppSheet enlazan a la ficha.
- **Scripts previos al pintado (corrección del 17 nov 2026):** el de `?color=` (ficha) y el de los filtros (catálogo, BD-060) los dibuja su isla con `components/ui/prepaint-script.tsx`: solo en el HTML del servidor y al hidratar. En una navegación del sitio React no ejecuta un `<script>` que crea y en desarrollo avisaba en consola («Encountered a script tag…»); ahí la isla lee la URL al montar. Sin JS nuevo en la página. E2E: catálogo → ficha → catálogo por enlaces, sin errores.
- **Pendiente:** los beneficios usan todos el mismo check; los íconos por `iconKey` («Beneficios con íconos», docs/06 §3.4) esperan el set de íconos (pendiente en /styleguide).
- **Fuera de este ticket:** diagrama de medidas, relacionados y «Dónde comprar este producto» con las cadenas (BD-063); PDF (BD-064); «Actualizado el {fecha}» y anclas de las preguntas (BD-103); imágenes en el sitemap (BD-093, los datos ya están en `ProductView.images`); registrar los `data-event` (BD-127).

#### BD-063 · Ficha: medidas, relacionados y dónde comprar

**Sprint** S2 · **Días** 1 · **Prioridad** Should · **Pista** A · **Depende de** BD-062 · **Docs** 06 §3.4

Información de apoyo para decidir.

**Pasos**

1. Diagrama de medidas desde `ProductDimension` (evento `dimension_open`).
2. Productos relacionados (`ProductRelation`).
3. Bloque "Dónde comprar este producto" (cadenas + enlace al localizador).

**Criterios de aceptación**

- [x] El diagrama es accesible (tabla alternativa).

**Implementado (BD-063)**

Decisión del usuario (16 nov 2026): el bloque «Dónde comprar este producto» muestra las cadenas por nombre, sin decir que cada una tiene este producto (no hay datos de surtido por tienda).

- **Sin JS nuevo:** la ficha está en 169.9 KB de 170 (docs/12 §2), así que todo es de servidor y la interacción va con radios y CSS, como el color.
- **Diagrama de medidas** (`components/product/dimension-diagram.tsx`, en la pestaña «Medidas y empaque»): el bolígrafo con el tapón separado, dibujado a escala desde `ProductDimension` (3.4 px por mm), con una cota por parte: cuerpo, tapa, largo y diámetro de la punta, y largo de la marca (`PEN_PARTS`). Solo sale si el producto tiene el largo del cuerpo; los demás muestran solo la tabla. La punta se dibuja con un mínimo (no a escala) para que se vea a 360 px; las etiquetas dicen la medida real y en móvil son más grandes. Una parte que falta (o vale 0) no se dibuja ni se ofrece. Las partes son radios nativos («Largo del cuerpo 145.83 mm»), más «Todas» (al inicio), que vuelve a mostrar todas las cotas: al elegir una, CSS (`:has`, motion.css) atenúa las demás, dibuja su línea en azul con `stroke-dashoffset` y su etiqueta entra con opacidad (A-33, token nuevo `--dur-cota`: 320 ms de docs/09). Sin JS funciona igual. Cada radio lleva `data-event="dimension_open"` y `data-part` (docs/12 §4). El SVG es `role="img"` con nombre y la tabla de medidas queda debajo como alternativa (criterio).
- **«Dónde comprar este producto»** (`product-where-to-buy.tsx`): el texto de «Dónde comprar» de docs/17 §2, las cadenas con productos Bolik (`stores.json`, tipo `cadena`), «Compra en línea» (Walmart y La Torre, otra pestaña, solo `https`, con `retailer_click`, `data-retailer` y `data-sku` del color por defecto) y «Ver todas las tiendas» (/donde-comprar, BD-080). Una tienda en línea por URL: con la base, cada sucursal es un punto de venta.
- **«También te puede servir»** (docs/17 §3, `product-related.tsx`): hasta 4 relacionados de `ProductRelation` (ya filtrados por la fuente) con `ProductCard`, sin precarga (el JS de otra ficha contaría en esta).
- /styleguide muestra el `DimensionDiagram` con las medidas del Bolik Ultra leídas del seed (no de la base, docs/08 §6).
- Medido: la ficha sigue en 169.9 KB de JS, rendimiento 0.93, LCP 3.23 s (guardia de 3.5 s).
- Pruebas: unitarias de la geometría y del componente; E2E del diagrama con axe, la parte elegida resaltada, todas las cotas sin JS, los relacionados y los enlaces de las tiendas.
- **Pendiente:** el surtido por tienda («este producto está en…») necesita datos de Ventas; los clics salientes se registran con BD-083.

#### BD-064 · PDF de ficha técnica

**Sprint** S4 · **Días** 1 · **Prioridad** Could · **Pista** A · **Depende de** BD-062 · **Docs** 06 §3.4

Descarga de la ficha técnica generada desde la BD.

**Pasos**

1. Route handler `/productos/[categoria]/[producto]/ficha.pdf` con `@react-pdf/renderer`.
2. Cacheado con el tag del producto.

**Criterios de aceptación**

- [ ] El PDF refleja los datos actuales.
- [ ] Evento `pdf_download`.

#### BD-065 · Acceso por QR /p/[codigo]

> **Nota de BD-062:** la ficha ya pinta el color de `?color=` antes del primer pintado (sin CLS); el 301 solo tiene que llevar a esa URL.

**Sprint** S2 · **Días** 0.25 · **Prioridad** Must · **Pista** B · **Depende de** BD-062 · **Docs** 06 §3.5

El QR del empaque abre la ficha correcta.

**Pasos**

1. `/p/[codigo]` busca la variante por SKU o código de barras y responde 301 a la ficha con `?color=`.

**Criterios de aceptación**

- [x] `/p/PT00058` → ficha del Ultra azul.
- [x] Código inexistente → 404 amigable.

**Implementado (BD-065)**

Decisión del usuario (16 nov 2026): un código que no existe va a la 404 amigable, como pide el ticket, y no a `/buscar` con 302 (docs/06 §3.5 decía eso; `/buscar` llega con BD-066 y la 404 ya tiene salidas).

- **En el proxy, no en un route handler:** así hay 301 exacto y, si el código no existe, la 404 real de Next con estado 404 (un route handler no puede mostrar esa página). `proxy.ts` atiende `/p/{codigo}` después de las redirecciones de la tabla (una fila sobre `/p/…` gana) y antes de quitar la barra final (`/p/PT00058/` da un solo salto).
- **La misma lista en memoria que las rutas del catálogo** (`server/seo/catalog-routes.ts`, BD-061): `listPublishedCatalogRoutes` también trae los SKU y códigos de barras de las variantes publicadas de las fichas visibles, con su ruta y su color. `resolveCode` normaliza lo que llega como la búsqueda por código (`normalizeCode`: sin espacios ni guiones, en mayúsculas; `PT-00058`, `pt00058`), descarta lo que no tiene forma de código o está mal codificado. Van primero todos los SKU y después los códigos de barras, y gana el primero: un SKU nunca queda tapado por un código de barras repetido de otra ficha. Misma recarga cada 60 s y misma espera única al arrancar. Sin lista (base caída) no se sabe si el código existe: un **302** temporal a `/productos`, nunca la 404.
- **301** a `/productos/{categoria}/{producto}?color={color}&utm_source=qr&utm_medium=empaque` (docs/06 §3.5), con la URL pública del sitio y las demás `utm_*` que traiga el QR (`utm_campaign`). Lleva `Cache-Control: public, max-age=3600`: un 301 sin cabeceras queda en el navegador para siempre, y un código puede cambiar de ficha. La ficha pinta ese color antes del primer pintado (BD-062).
- **Pendiente (decisión de negocio):** el QR de un color despublicado de una ficha visible da 404; podría llevar a la ficha sin color.
- Pruebas: unitarias de la lista (SKU, código de barras, formas escritas a mano, repetidos, sin lista) y del proxy (301 con sus parámetros, 404, `/p` sin código); E2E: `/p/PT00058`, `/p/759364663108` y `/p/pt-00060` dan 301 a su color, la ficha abre en azul y un código inexistente da 404 con la página amigable.

#### BD-066 · Buscador

**Sprint** S2 · **Días** 1.5 · **Prioridad** Must · **Pista** B · **Depende de** BD-032, BD-025 · **Docs** 06 §3.6, 07

Búsqueda instantánea por nombre, código o código de barras.

**Pasos**

1. `/api/search-index` (JSON cacheado con tags).
2. Overlay con atajo `/` y `Ctrl+K`; Fuse.js se carga al enfocar.
3. Normalizar tildes; sinónimos (lapicero = bolígrafo).
4. Página `/buscar?q=` (noindex) como respaldo sin JS.

*Nota de BD-038:* el índice incluye la marca del grupo (`brand`, `BRAND_LABELS`): buscar «Fabik» encuentra sus productos.

**Criterios de aceptación**

- [x] "ultra", "pt00058", "759364663092" y "crayon" encuentran resultados.
- [x] Sin resultados: sugerencias + WhatsApp.

**Nota de BD-046:** agregar el buscador a la página 404 (`app/not-found.tsx`), sin volverla dinámica.

**Implementado (BD-066)**

- **Índice** (`server/data/search.ts`, `/api/search-index`): un producto visible por entrada con nombre, categoría, **marca** (nota de BD-038), colores, SKU, códigos de barras y cada color con sus códigos (`variants`, para la coincidencia exacta). La ruta sale de `getSearchIndex` (`'use cache'` con los tags de productos y categorías), con `Cache-Control` de 5 min.
- **Motor** (`lib/search.ts`, el mismo en el servidor y en el navegador): Fuse.js 7.5.0 (`ignoreDiacritics`) en nombre, marca, categoría, colores, códigos y descripción; sin tildes ni mayúsculas; sinónimos de `content/search.ts` (lapicero = bolígrafo, docs/02; se suman los que pidan las búsquedas sin resultado); un SKU o código de barras exacto da la tarjeta «¿Buscas el Bolik Ultra Azul (PT00058)?» que lleva a la ficha con su color, y un código que no existe no trae parecidos. Menos de 2 letras: «Escribe al menos 2 letras».
- **/buscar sin JS:** con Cache Components, lo que lee `?q=` dentro de Suspense llega en un bloque oculto que solo el JS muestra. Por eso `proxy.ts` reescribe `/buscar?q=…` a `/buscar/-{q}` (la URL del visitante no cambia; el prefijo `-` evita que «.» o «..» se vuelvan segmentos de ruta; la consulta se corta en 100 caracteres sin partir emojis, `lib/search-query.ts`). Esa página se pinta completa en el servidor. Medido con el standalone: la primera vez se genera y la segunda sale de la caché en memoria de Next (`x-nextjs-cache: HIT`), que es LRU con tope (50 MB por defecto): no se escribe nada en disco y las consultas viejas salen solas. Next entrega el parámetro todavía codificado (se decodifica una vez). `/buscar` sin consulta es estática. Las dos, `noindex` con canónica `/buscar`.
- **Panel** (`components/search/search-panel.tsx`): formulario GET que funciona sin JS (campos con `maxLength` 100); con JS, Fuse y el índice se descargan al enfocar o acercar el puntero y los resultados cambian mientras se escribe. Mientras carga dice «Cargando el buscador…» (nunca muestra los resultados de otra consulta; la última consulta se resuelve al terminar de cargar) y, si no carga, lo avisa (`feedback.search.loadFailed`) y el botón sigue llevando a /buscar. En la página, la URL sigue a lo que se escribe con `replaceState` a los 300 ms; en el diálogo, Enter lleva a /buscar?q=… y un resultado cierra el diálogo. Región `role="status"` que se actualiza a los 500 ms (no en cada tecla). Se cuentan como código solo un SKU (dos letras y 4–6 dígitos) o un código de barras de 8, 12, 13 o 14 dígitos: «1966» se busca como texto.
- **Buscador instantáneo** (`components/layout/search-link.tsx` en el header): el ícono sigue siendo un enlace a /buscar (sin JS o con Ctrl+clic); con JS abre un diálogo con el panel (`search-dialog.tsx`, descargado al primer uso), también con «/» (fuera de un campo) y Ctrl+K / Cmd+K. Al cerrar, el foco vuelve a lo que lo abrió (el atajo con el diálogo abierto solo enfoca su campo; se ignoran teclas repetidas y la composición de un IME); un resultado cierra el diálogo al navegar. En /buscar, el atajo enfoca el campo de la página. `aria-keyshortcuts="/ Control+K Meta+K"`.
- **Sin resultados:** sugerencias de doc 17 (con JS las escribe el panel; sin JS, enlaces a /buscar?q=…), WhatsApp si hay número y «Ver todo el catálogo».
- **404** con el buscador (formulario GET, sin JS: sigue estática) y el texto de doc 17 («Busca un producto o vuelve al inicio»).
- **Analítica:** `data-event` `search_open` (formularios e ícono), `search` (con `data-query` y `data-results`) y `search_no_results` (docs/12 §4), para BD-127. *Para BD-127:* `data-query` es texto libre del visitante (puede traer un nombre o un teléfono): tratarlo como posible dato personal antes de mandarlo a GA4.
- `/api/search-index` se guarda 5 min en el navegador y puede usarse hasta un día viejo mientras se renueva (`stale-while-revalidate`): un cambio del admin puede tardar en verse en el buscador instantáneo; /buscar sin JS siempre usa el índice al día.
- **Pruebas:** unitarias del motor contra el índice real (los cuatro del criterio, sinónimos, código exacto, tildes) e índice con marca y variantes; E2E (`tests/e2e/buscar.spec.ts`): los cuatro del criterio sin JS, resultados mientras se escribe, sin resultados con sugerencias y WhatsApp, menos de 2 letras, diálogo con «/», Ctrl+K y el ícono (foco de vuelta), «/» dentro de un campo, 404 con buscador y axe. Lighthouse CI mide `/buscar?q=ultra` (170 KB, sin la categoría SEO: es `noindex`).

#### BD-067 · WhatsApp contextual

**Sprint** S2 · **Días** 0.25 · **Prioridad** Must · **Pista** A · **Depende de** BD-009 · **Docs** 07

Mensajes prellenados según dónde esté el visitante.

**Pasos**

1. `lib/whatsapp.ts` con plantillas (producto, cotización, general) y número desde `SiteSetting`.

**Criterios de aceptación**

- [x] El mensaje incluye producto, SKU, empaque y URL.
- [x] Evento `whatsapp_open`.

**Implementado (BD-067)**

- Textos en `content/whatsapp.ts` (docs/17 §10); `lib/whatsapp.ts` los arma con `whatsappMessage({ context })`: `general`; `product` (nombre con color, SKU, presentación, cantidad y URL absoluta de la ficha); `quote` (una línea por producto, hasta 10 y «y N productos más»); `sent` (folio). Sin presentación, la cantidad dice «20 unidades»; sin cantidad, no aparece. Una cotización sin productos da el mensaje general. Nunca datos personales.
- `whatsappEventData(contexto, sku?)` (en `lib/whatsapp-event.ts`, sin textos: lo usan islas de cliente) da `data-event="whatsapp_open"`, `data-context` y, en la ficha, `data-sku` (docs/12 §4; los registra BD-127). Lo llevan el flotante, la barra móvil, el menú móvil, el cierre de la home y la pantalla de error, con la plantilla general.
- `floatingText.whatsappMessage` salió de `content/footer.ts`: el mensaje general vive en `content/whatsapp.ts`.
- El `WhatsAppSheet` de docs/08 (vista previa, copiar, abrir) va con la ficha (BD-062), donde se usa por primera vez.

#### BD-068 · Fotos reales del catálogo y productos nuevos

**Sprint** S3 · **Días** 1 · **Prioridad** Must · **Pista** B · **Depende de** BD-062, BD-038 · **Docs** 03 §7, 05 §6 · *Ticket nuevo (5 dic 2026, pedido del usuario)*

Cargar las fotos finales de producto que mandó Mercadeo (carpeta «imgs_bolik», 57 fotos) y los productos del catálogo 2026-2027 que aparecen en ellas y no estaban en el sitio.

**Pasos**

1. Agrupar las fotos por producto, color y toma, y cruzarlas con el Excel del catálogo (ficha, códigos de barras, presentaciones y fardos). Ni las fotos ni el Excel van al repo.
2. `media.json`: las 57 fotos como reales (sin `sample`), con su clave desde el slug, medidas y texto alternativo; fuera las 17 provisionales (BD-062) que reemplazan.
3. `pnpm media:samples` procesa también las fotos reales del manifiesto.
4. `products.json`: los productos nuevos, las fotos del Bolik Ultra y del Ultra Fino, y fuera los ejemplos que el catálogo cubre.
5. Redirecciones de Joomla a las fichas nuevas, ajustes de `/mayoreo` y pruebas.

**Criterios de aceptación**

- [x] Cada foto está en la ficha de su producto, por color y toma, con un texto alternativo que describe lo que se ve.
- [x] Los productos del catálogo que tienen foto existen en el sitio, cada cantidad (12 y 24) como producto propio.
- [x] Sin códigos SAP inventados: los productos nuevos son de ejemplo (`EJ-`) con los códigos de barras del catálogo.

*Decisiones del usuario (5 dic 2026):* los productos nuevos van como ejemplo con los datos del catálogo hasta tener los códigos SAP (BD-039); las fotos van como reales; los productos de 12 y de 24 son productos distintos; los textos de las fichas los escribe Claude con el Bolik Ultra como guía (Mercadeo los valida en BD-150). Grupos: «caja 24 Bolik largo» y el lápiz navy son los Largos de 24 (F26); el lápiz amarillo corto y el estuche triangular con sacapuntas, los Cortos de 12 (F27); el tubo y el lápiz rojo, los Triangulares de 12 (F28); el estuche de cera y el crayón verde, los de cera Estándar (F29).

**Implementado (BD-068)**

- **Fotos (`media.json`):** 57 reales, `products/{slug}-{color}-{toma}-{hash}`: Bolik Ultra (9: principal, punta y cajilla por color, a 2000 px; reemplazan las de 750 px en CMYK), Ultra Fino (9, con la cajilla negra que faltaba), Ultra Hot Color (15: cuerpo, punta y bandeja de 12 en cinco colores), Bolik 284, Comfort 284, Triangular y Eco Triangular (lápiz y caja), lápices de colores Largos x24, Cortos x12 y Triangulares x12, crayones de cera Triangulares x12 (producto y empaque) y los marcadores permanentes de punta biselada y redonda (una por color). Van como reales: el perfil `prod` conserva las del Bolik Ultra; las de los productos de ejemplo quedan registradas sin uso hasta BD-039. Los nombres de archivo de Mercadeo no siempre dicen lo que muestran («ultra fino azul 2000 copia» es la punta azul; «caja ultra real», la cajilla negra): se asignaron por lo que se ve.
- **`pnpm media:samples`:** procesa todas las imágenes del manifiesto, reales o de ejemplo (antes, solo las de ejemplo). Se corre con la carpeta «imgs_bolik»; en staging y producción, en ese servidor y con su `MEDIA_DIR`. La CI sigue con los reemplazos de `scripts/ci/sample-media.mjs`.
- **Productos (`products.json`):** 11 nuevos de ejemplo (`EJ-0038` a `EJ-0058`) con los códigos de barras, presentaciones y fardos del catálogo (fichas F05, F07–F12, F26–F29): `bolik-ultra-hot-color`, `bolik-284`, `bolik-comfort-284`, `bolik-triangular`, `bolik-eco-triangular`, `lapices-de-colores-largos-24`, `lapices-de-colores-cortos-12`, `lapices-de-colores-triangulares-12`, `crayones-de-cera-triangulares-12`, `marcador-permanente-bolik-punta-biselada` y `…-punta-redonda`. El Ultra Fino suma sus códigos de barras (F04), presentaciones y textos. Salen los ejemplos que el catálogo cubre: «Lápiz de grafito triangular», «Lápices de colores x12 y x24» y «Crayones x12» (el seed `dev` los despublica); «Crayones x24» queda como producto aparte del de 12. Los sets de colores se venden por unidad (la caja, el estuche o el tubo) y el fardo los cuenta. Los colores del Hot Color salen de las fotos. Textos escritos con el Bolik Ultra como guía, para que Mercadeo los valide (BD-150).
- **Redirecciones de Joomla:** `ultra-hot-color`, `lápiz-triangular`, `bolik-284`, `confort-284`, `bolik-24-colores`, `bolik-corto`, `bolik-triangular` (de colores) y `bolik-cera` van a su ficha (si no está publicada, a la categoría).
- **Pruebas:** seed (las 57 fotos reales, cada una usada por un solo producto; fotos por color; productos nuevos de ejemplo con códigos de barras del catálogo), perfil `prod` (conserva las 9 del Bolik Ultra) y E2E de las fichas nuevas (Hot Color con cinco colores, sus fotos y `gtin12`; lápiz, colores, crayones y marcadores con su foto). El zoom de la ficha se prueba con la principal de 2000 px (2x) y la cajilla de 979 px del Ultra Fino (menos de 2x).
- **Lighthouse CI:** `/productos` sube a 32 peticiones, sobre el tope de 25 (cada tarjeta trae su foto: WebP de 480 px, ~5 KB, ~80 KB las 13; el JS no cambia). Decisión del usuario (5 dic 2026): tope propio de 34 en `lighthouse.config.cjs` y docs/12 §2. Son lazy: con el catálogo completo (BD-039), Chrome solo descarga las que están cerca del viewport.
- **Para Mercadeo (BD-150):** fuera de la guía de fotos (cuadradas, ≥ 2000 px): los marcadores, dos de lápices de colores y dos de crayones (2000 × 2200), la cajilla negra del Ultra Fino (1215 × 2125) y las cajillas azul y roja (PNG de 979 × 1606 con fondo transparente). La galería las muestra centradas sobre blanco.

#### BD-069 · Cajas de marcadores y crayones Jumbo

**Sprint** S3 · **Días** 0.5 · **Prioridad** Must · **Pista** B · **Depende de** BD-068 · **Docs** 03 §7, 05 §6 · *Ticket nuevo (16 dic 2026, pedido del usuario)*

Sumar al catálogo las fotos que Mercadeo agregó a «imgs_bolik» (4 carpetas, 14 archivos).

**Pasos**

1. Agrupar las fotos por producto y color según lo que se ve, y cruzarlas con las fichas del catálogo (F14 y F30).
2. `media.json` y `products.json`: las fotos en su ficha, el marcador de pizarra Bolik como producto nuevo y los datos del crayón Jumbo.
3. Redirección de Joomla, relacionados y pruebas.

**Criterios de aceptación**

- [x] Cada foto está en la ficha de su producto y color, con un texto alternativo que describe lo que se ve.
- [x] El marcador de pizarra Bolik existe en el sitio y el crayón Jumbo tiene fotos, código de barras y presentaciones.
- [x] Sin códigos SAP inventados: siguen de ejemplo (`EJ-`) hasta BD-039.

**Implementado (BD-069)**

- **Fotos:** 13 nuevas (70 en total). Cajas de 12 de los marcadores permanentes de punta biselada (negro, azul, rojo y verde) y redonda (negro, azul y rojo), como segunda foto de cada color (`pack`); crayón Jumbo (amarillo) y su caja; y las cuatro cajas del marcador de pizarra.
- **Foto que falta:** la caja verde de la carpeta de punta redonda es el mismo archivo que la biselada (dice el código 759364663634 y muestra la punta biselada): solo se usa ahí. El verde de punta redonda queda con la foto del marcador hasta que Mercadeo mande su caja (BD-150).
- **`marcador-de-pizarra-bolik` (`EJ-0059` a `EJ-0062`):** ficha F14, con sus códigos de barras, caja de 12 y fardo de 48 cajas. Su foto principal es la caja, porque no hay foto del marcador solo: cuando llegue, la caja pasa a `pack`. `fabik-pizarra` es otro producto del catálogo (F45) y se queda.
- **`crayon-de-cera-jumbo` (`EJ-0007`):** ficha F30; pasa a llamarse «Crayones de cera Bolik Jumbo x12» con la misma URL, código 759364663832 y fardo de 72 cajas. La unidad de venta es la caja, como en los demás juegos de colores.
- **Textos:** de lo que dicen las cajas y el catálogo; Mercadeo los valida en BD-150. Los tres marcadores Bolik suman la advertencia de su caja (fuera del alcance de los niños).
- **Redirección:** `bolik-pizarra` de Joomla va a la ficha nueva; `bolik-pizarra-recargable` sigue en la categoría. *Actualización (BD-078):* va a su ficha.
- **Lighthouse:** `/productos` llega a 34 peticiones, justo su tope (15 tarjetas con foto). El próximo producto con foto puede pasarlo: medirlo y decidir entonces.
- **Para Mercadeo (BD-150):** la caja verde de punta redonda, la foto del marcador de pizarra solo y versiones cuadradas (las 13 miden 2000 × 2200 y la guía pide cuadradas de 2000 px o más).
- **Pruebas:** seed (70 fotos, cada una en un solo producto y con su color en la clave; cajas por color, códigos, fardos y advertencias), redirección y E2E de las fichas.

#### BD-078 · Marcadores recargables

**Sprint** S4 · **Días** 0.5 · **Prioridad** Must · **Pista** B · **Depende de** BD-069 · **Docs** 03 §7, 05 §6, 12 §2 · *Ticket nuevo (21 dic 2026, pedido del usuario). E5 ya no tenía números libres (BD-060 a BD-069): usa el hueco siguiente.*

Sumar al catálogo las fotos de los marcadores recargables que Mercadeo agregó a «imgs_bolik» (2 carpetas, 24 archivos).

**Pasos**

1. Agrupar las fotos por producto, color y toma según lo que se ve, y cruzarlas con las fichas del catálogo (F15 y F16).
2. `media.json` y `products.json`: dos productos nuevos en lugar del ejemplo «Marcador recargable», con sus fotos y presentaciones.
3. Redirecciones de Joomla, relacionados, pruebas y peticiones de `/productos` en Lighthouse.

**Criterios de aceptación**

- [x] Cada foto está en la ficha de su producto y color, con un texto alternativo que describe lo que se ve.
- [x] Los marcadores recargables de pizarra y permanente existen en el sitio, con cuatro colores cada uno.
- [x] Sin códigos SAP ni de barras inventados: de ejemplo (`EJ-`) hasta BD-039.

**Implementado (BD-078)**

- **Fotos:** 23 nuevas (93 en total): marcador, punta y caja de 12 por color. `caja Recargable Permanente Negra[1].jpg` es una copia idéntica y no se usa. Asignadas por lo que se ve: «marcador permanente recargable negro» es la punta negra y «punta recargable permanente», la roja.
- **`marcador-de-pizarra-bolik-recargable` (`EJ-0063` a `EJ-0066`, ficha F16) y `marcador-permanente-bolik-recargable-punta-biselada` (`EJ-0067` a `EJ-0070`, ficha F15):** caja de 12 y fardo de 60 cajas (los no recargables, 48), según las filas F15 y F16 de la hoja «Productos» del Excel del catálogo 2026-2027, leídas en BD-068. «Recargable» va antes de «Bolik» en el nombre para que no se corte en la tarjeta. Reemplazan al ejemplo «Marcador recargable» (los seeds `dev` y `e2e` lo despublican).
- **Códigos de barras vacíos:** están en otra hoja del Excel («Códigos»), que ya no está disponible, y no se ven en las fotos; se completan en BD-039.
- **Textos:** de lo que muestran las fotos, las cajas y el catálogo; Mercadeo los valida en BD-150. «Secado rápido, no tóxico» y la advertencia del permanente se leen en su caja; el costado de la de pizarra no se lee: lleva la misma advertencia que el marcador de pizarra no recargable.
- **Foto que falta:** la caja azul del permanente (BD-150); ese color queda con el marcador y la punta.
- **Redirecciones:** `bolik-pizarra-recargable` y `bolik-permanente-recargable` de Joomla van a su ficha; el menú `marcadores-recargables` sigue en la categoría, porque ahora son dos.
- **Lighthouse:** `/productos` mide 35 peticiones en las 3 corridas (17 tarjetas con foto): el tope sube de 34 a 35 (decisión del usuario, 21 dic 2026: lo medido, hasta 36). Las fichas nuevas dan 28, una sobre su tope de 27, igual que las que ya existían con 4 o 5 colores (permanente biselado, Hot Color): cada color suma la precarga de su foto principal. La CI solo mide la del Bolik Ultra (3 colores, 26).
- **Pruebas:** seed (93 fotos; colores, tomas, empaques y la caja que falta), redirecciones y E2E de las dos fichas.

#### BD-085 · Marcadores de punta fina, metalizados y lavables

**Sprint** S4 · **Días** 0.5 · **Prioridad** Must · **Pista** B · **Depende de** BD-078 · **Docs** 03 §7, 05 §6, 10 §6, 12 §2 · *Ticket nuevo (22 dic 2026, pedido del usuario). E5 ya no tenía números libres: usa el hueco siguiente.*

Sumar al catálogo las fotos de los marcadores que Mercadeo agregó a «imgs_bolik» (3 carpetas, 24 archivos).

**Pasos**

1. Agrupar las fotos por producto, color y toma según lo que se ve, y cruzarlas con las filas F13, F23, F24 y F25 del catálogo.
2. `media.json` y `products.json`: cuatro productos nuevos con sus fotos y presentaciones; con datos de ejemplo lo que falte.
3. Redirecciones de Joomla, relacionados, pruebas y peticiones de `/productos` en Lighthouse.

**Criterios de aceptación**

- [x] Cada foto está en la ficha de su producto y color, con un texto alternativo que describe lo que se ve.
- [x] El permanente de punta fina, el metalizado y los dos estuches de lavables existen en el sitio.
- [x] Los datos de ejemplo se distinguen de los reales y no se le declaran a Google.

**Implementado (BD-085)**

- **Fotos:** 24 nuevas (117 en total): marcador, punta y caja o estuche. Asignadas por lo que se ve: «marcadores lavables fino BOLIK.jpg» es la caja del metalizado dorado.
- **`marcador-permanente-bolik-punta-fina` (`EJ-0071` a `EJ-0074`, ficha F13):** cuatro colores, caja de 12 y fardo de 72 cajas, con los códigos de barras del Excel del catálogo 2026-2027.
- **`marcador-metalizado-bolik` (`EJ-0075` y `EJ-0076`, ficha F25):** dorado y plateado, fardo de 40. El Excel dice «estuche» y la foto muestra una caja de 12: queda como caja.
- **`marcadores-lavables-bolik-punta-fina-12` (`EJ-0077`, ficha F23) y `marcadores-lavables-bolik-plus-12` (`EJ-0078`, ficha F24):** estuche de 12 colores y fardo de 144, con el código de barras que se lee en cada estuche.
- **Datos de ejemplo (decisión del usuario, 22 dic 2026):** los dos códigos de barras del metalizado, que no se ven en las fotos. Son UPC de uso interno (`400000000756` y `400000000763`): no pueden ser de un producto real, y `isInternalUpc` evita declararlos como `gtin12`.
- **Foto por confirmar:** la del estuche lavable de punta fina parece retocada o generada (la letra pequeña está deformada, con un teléfono 506 y `bolik.com`). Se publica por decisión del usuario; su código de barras sale de ahí. Mide 1312 px (las demás, 2000): se amplía algo menos.
- **Textos:** de lo que muestran las fotos, los empaques y el catálogo; Mercadeo los valida en BD-150.
- **Redirecciones:** `piso-de-prueba` y el menú `marcadores-metalizados` van al metalizado; `estuche-bolik` y `estuche-bolik-44`, a cada estuche de lavables. `caja-bolik-lavables-2` (lavable grueso) sigue en la categoría: no hay fotos.
- **Lighthouse:** `/productos` sigue en 35 peticiones en las 3 corridas (21 tarjetas con foto): las nuevas quedan más abajo y son `lazy`, así que el tope no cambia. Las fichas nuevas dan 28 (metalizado, 2 colores) y 29 (punta fina, 4), sobre el tope de 27 que la CI solo mide en la del Bolik Ultra, como ya pasaba con otras fichas de varios colores. Una de 8 corridas de la de punta fina dio CLS 0.291 y no se repitió, ni en 11 cargas más con CPU y red lentas; las demás, 0.
- **Pruebas:** seed, redirecciones, `gtin12` y E2E de las cuatro fichas.

### E6 · Cotización y formularios

#### BD-070 · Estado de la cotización

**Sprint** S2 · **Días** 0.5 · **Prioridad** Must · **Pista** A · **Depende de** BD-024 · **Docs** 07 §2.3

Lista de productos a cotizar que se guarda en el navegador.

**Pasos**

1. Copiar `starter/src/features/quote/store.ts`.
2. Acciones: agregar, quitar, cambiar cantidad, vaciar; badge en el header: `useQuoteCount` (`features/quote/quote-count.ts`) pasa de leer `localStorage` a un selector del store, sin tocar el header (BD-041).

**Criterios de aceptación**

- [x] Recargar la página conserva la lista.
- [x] Pruebas unitarias del doc 13 §3.

**Implementado (BD-070)**

- `features/quote/store.ts` (zustand 5 con `persist`, del starter): líneas por tipo + referencia + presentación (`lineKey`); agregar suma la cantidad si se repite; quitar con «deshacer» (no duplica una línea que se volvió a agregar ni pasa de 50); cantidad entre 1 y 9 999; tope de 50 líneas (`{ ok: false, reason: "limit" }`); vaciar, también con «deshacer» (`undoClear`, para `feedback.quote.cleared`). No muestra mensajes: devuelve el resultado y quien lo usa elige el texto de `feedback.ts`.
- Se guarda en `localStorage` (`bolik_quote`, versión 1, solo `lines`); lo guardado pasa por `sanitizeLines` (tipo y presentación válidos, ruta interna, clave recalculada y sin repetidas; una línea dañada se descarta sin vaciar la lista; recorta a 50). Con `localStorage` bloqueado o lleno, guarda en memoria; en el servidor no guarda nada (nada compartido entre visitantes). Otras pestañas: el evento `storage` vuelve a leer la lista.
- **Contador del header sin el store (desviación del paso 2):** con el store en el header, zustand y `persist` sumaban ~3.3 KB al JS de todas las páginas (home 166.2 KB de 165; resto 170.9 de 170). Lo puro va en `features/quote/lines.ts` (forma de la línea, `lineKey`, `sanitizeLines`), sin zustand, y la clave, el evento y el conteo en `storage-keys.ts` (sin las listas de `constants.ts`); `useQuoteCount` solo importa este último: lee lo guardado y se entera de los cambios por `QUOTE_CHANGE_EVENT` (lo dispara el store al guardar, con el número de líneas) y por `storage` (otras pestañas). Zustand solo carga en las páginas que agregan o editan (ficha, drawer). Medido: home 163.0 KB y `/productos` 167.6 KB, igual que antes de BD-070. 0 en el servidor, sin error de hidratación; el header no cambió.

#### BD-071 · Drawer de cotización

**Sprint** S2 · **Días** 1 · **Prioridad** Must · **Pista** A · **Depende de** BD-070, BD-045 · **Docs** 06, 09

Ver y editar la cotización sin salir de la página.

**Pasos**

1. Sheet lateral (escritorio) / inferior (móvil) cargado al primer uso. Ojo (BD-045): Motion pesa ≈ 50 KB gzip al primer uso; con el criterio de 30 KB, el drawer usa el `Sheet` con CSS (A-08) y Motion queda para A-36, o se revisa el criterio (docs/09 §7).
2. Editar cantidades, quitar con deshacer (toast), ir a enviar.
3. Si el presupuesto de JS lo permite, «Cotizar» de la barra móvil (BD-042) pasa a «Mi cotización (n)» y abre el drawer.

*Nota de BD-070:* el contador del header cuenta líneas: agregar algo que ya está suma la cantidad pero no sube el número ni hace «pop». Si docs/08 pide el pop en cada «Agregar», el drawer o la ficha lo disparan con el resultado de `add` (`merged: true`).

**Criterios de aceptación**

- [x] Abrir el drawer no carga más de 30 KB adicionales.
- [x] Deshacer restaura la línea.

**Implementado (BD-071)**

- `components/quote/quote-drawer.tsx`: `Sheet` con CSS (A-08), abajo en móvil y a la derecha desde md, con la lista, el estado vacío (`quote.empty`) y el pie «Enviar cotización» (a `/cotizacion`, BD-072) con la nota de doc 17 y «Seguir viendo productos». Cada línea (`quote-line-item.tsx`): foto (`getImageProps`), nombre enlazado a la ficha, detalle, presentación, `QuantityStepper` (inline, sin toast: docs/08 §4) y «Quitar». Textos en `content/quote.ts`, fuera del JS común.
- **A-36 en CSS** (decisión del usuario, 17 nov 2026): la línea sale con `.quote-line-leave` (opacidad y `translateX`; con movimiento reducido, solo opacidad) y se quita del store en `animationend` (respaldo de 400 ms). Motion no entra en el drawer (docs/09 §7).
- **«Deshacer» dentro del drawer:** con el Sheet abierto (modal), Radix deja el resto de la página inerte y el toast no se podía pulsar, alcanzar con teclado ni oír. El aviso usa el texto de `quote.removed`, dura 6 s y está en una región `role="status"`; si se cierra el drawer con el aviso a la vista, pasa a un toast. El foco va al «Quitar» que ocupó el lugar (o al catálogo si quedó vacía) y, al deshacer, a la línea restaurada.
- **Abrir:** evento `QUOTE_OPEN_EVENT` (`openQuoteDrawer()` en `storage-keys.ts`). Lo disparan «Mi cotización» del header (sigue siendo un enlace a `/cotizacion`: sin JS o con Ctrl+clic navega) y el «Ver cotización» del toast de la ficha. `QuoteLinkWithDrawer` (header) lo escucha y descarga el drawer con `import()` la primera vez; al cerrar, el foco vuelve a lo que lo abrió.
- **Medido:** abrir el drawer descarga 25.4 KB (su chunk con zustand, el store y los textos, 13.0 KB, y Radix Dialog, 12.7 KB); lo vigila `tests/e2e/cotizacion-drawer.spec.ts`, que lo abre con su evento para que la precarga de feedback (BD-024) no esconda Radix.
- **Presupuesto (desviación del paso 3):** en develop la ficha estaba a 31 bytes de su tope. El anfitrión suma ~0.4 KB al JS común y Turbopack separa el mapa de `import()` en otro archivo (una petición más). Topes ajustados al mínimo: home 165.5 KB, ficha 172.5 KB y 26 peticiones (docs/12 §2); BD-047 los devuelve. Por lo mismo, «Mi cotización (n)» en la barra móvil no se hizo: sigue «Cotizar».

#### BD-072 · Página /cotizacion y formulario

**Sprint** S2 · **Días** 1 · **Prioridad** Must · **Pista** A · **Depende de** BD-071, BD-022 · **Docs** 06 §3.16

Formulario corto para pedir la cotización.

**Pasos**

1. Tipo de cliente (librería, empresa, institución, otro) que ajusta los campos.
2. Borrador del formulario guardado en `sessionStorage`.
3. Esquema Zod compartido cliente/servidor (`features/quote/schema.ts`).

**Notas de BD-022 (peso)**

- Medido en `/styleguide/componentes`: React Hook Form + resolver + Zod completo suman **53 KB gzip** en el navegador (Zod es la mayor parte). Sobre la base de ~146 KB, una página con formulario quedaría cerca de 200 KB, por encima del presupuesto de 150 KB (CLAUDE.md, docs/12 §2). Antes de construir este formulario, decidir y medir con `pnpm lhci`: (a) cargar la isla del formulario con `dynamic()` al interactuar o al hacerse visible, (b) pasar las piezas de `lib/form-schemas.ts` a `zod/mini` en el cliente, o (c) validar en el cliente con las reglas de React Hook Form y dejar Zod solo en el servidor. Aplica igual a BD-076 (escuelas, distribuidores, contacto).

**Criterios de aceptación**

- [x] Formulario completo en ≤ 6 campos obligatorios.
- [x] Teclado numérico en teléfono.

**Implementado (BD-072)**

- `app/(site)/cotizacion/page.tsx`: estática, `noindex`, un `h1`; departamentos y WhatsApp del servidor. La isla (`components/quote/quote-page-island.tsx`) pinta «Cargando…» (solo con JS) hasta hidratar, porque la lista vive en el navegador (BD-070), y luego la lista (las líneas del drawer, con «Deshacer» en toast: aquí no hay modal) con el formulario, o el estado vacío (catálogo y, con los kits activos, kits). Alto reservado para no mover el pie (CLS). Sin JS, el aviso de doc 17 §5 con el WhatsApp.
- **Formulario** (`quote-form.tsx`): 5 obligatorios (tipo, institución salvo «Otro», nombre, teléfono o correo, departamento); municipio y notas opcionales. Valida al salir de cada campo y al enviar; con errores, todos a la vez, foco en el primero y toast `forms.invalid`; «al menos un teléfono o un correo» solo después de enviar. Teléfono con `PhoneInput` (`type="tel"`, `inputMode="tel"`). Mientras se envía, los campos quedan bloqueados (`quote.sending`).
- **Sin React Hook Form** (desviación de CLAUDE.md, Stack, por presupuesto; docs/12 §2): esquema `zod/mini` compartido cliente/servidor en `features/quote/schema.ts` (piezas en `lib/form-schemas-mini.ts`, mismas reglas y mensajes que `lib/form-schemas.ts`); lo que no necesita Zod, en `features/quote/form-fields.ts`. El esquema se descarga al primer uso del formulario. Medidas y tope propio de 186 KB en docs/12 §2 (decisión del usuario, 18 nov 2026).
- **Borrador** en sessionStorage (`features/quote/draft.ts`): se restaura al volver; `?tipo=libreria|empresa` (CTA del hero) gana sobre el borrador; un departamento que ya no existe se descarta.
- **Envío:** `features/quote/actions.ts` → `submitQuote(contacto, líneas)` valida en el servidor con el mismo esquema y devuelve los errores por campo. Guardar, folio, correos y SAP son BD-073: mientras tanto responde `unavailable` y la página muestra `quote.failed` con «Enviar por WhatsApp» (mensaje `quote` de `lib/whatsapp`).
- En `/cotizacion`, «Mi cotización» del header navega en vez de abrir el drawer encima de la misma lista.
- **Pendientes:** el buscador para agregar productos desde la página (docs/06 §3.16, punto 2) espera a BD-066; la ilustración del estado vacío y «Más pedidos por librerías» (punto 5) llegan con las páginas por público (E10). «Recordar mis datos» (docs/07 §2.3) no se hizo.

*Nota para BD-073:* `submitQuote` ya existe con su firma y sus pruebas (`actions.test.ts`): falta honeypot, tiempo mínimo, límite por IP, comprobar que el departamento exista, la transacción con folio y `after()` para correo y ERP. El formulario ya maneja `{ ok: true, data: { folio } }` (diálogo `quote.sent`, vacía la cotización y el borrador). Tras el éxito, el foco vuelve a un botón que ya no existe: al cerrar el diálogo, llevarlo a un lugar estable.

#### BD-073 · Enviar cotización (server action)

**Sprint** S2 · **Días** 1.5 · **Prioridad** Must · **Pista** B · **Depende de** BD-072, BD-033, BD-035 · **Docs** 03 §6

Guardar, notificar y enviar a SAP sin hacer esperar al visitante.

**Pasos**

1. `features/quote/actions.ts` → `submitQuote`: Zod, honeypot, tiempo mínimo, rate limit, folio, transacción.
2. `after()` para correos y ERP (no bloquean la respuesta).
3. Devolver `{ ok, folio }` o errores por campo.

**Notas de la revisión de BD-030**

- Índices para las claves foráneas que crecen: `QuoteItem.quoteId`, `QuoteNote.quoteId`, `QuoteRequest.assignedToId` (SQL Server no las indexa solo).
- Recortar en Zod o en `src/server` lo que llega del navegador antes de insertar: `landingPath` (300), `utmSource`/`utmMedium` (80), `utmCampaign` (120); si no, el INSERT falla con *would be truncated*.
- En SQL directo usar `SYSUTCDATETIME()`: el default `CURRENT_TIMESTAMP` es la hora local del servidor.

**Criterios de aceptación**

- [x] Respuesta en < 800 ms con SMTP y ERP lentos.

- [x] Pruebas de integración del doc 13 §4.

**Nota de BD-033:** el folio se pide dentro de la misma `db.$transaction` que crea la cotización y sus líneas (`nextFolio(tx, "COT")`, `src/server/folio.ts`); la validación de un folio que llega de la URL (`/cotizacion/enviada/[folio]`) pasa el texto a mayúsculas y usa `FOLIO_REGEX` de `src/lib/folio.ts`. El bloqueo del contador dura hasta el commit: pedir el folio justo antes del `create` (después de validar y leer), nada de correo ni ERP dentro de la transacción y `db.$transaction(fn, { maxWait: 5_000, timeout: 10_000 })`; no atrapar los errores de `nextFolio` dentro de la transacción.

**Nota de BD-035:** después de guardar, `after(() => sendQuoteToErp(quote.id))` (`server/erp/send-quote.ts`), solo si el ajuste `erp_enabled` no es `"false"` (interruptor del admin; con él apagado, `erpStatus = omitida`). El gateway solo mira `ERP_MODE`. Una llamada puede tardar hasta ~36 s con SMART-K66 caído (4 intentos de 8 s más esperas): no bloquea al visitante porque va en `after()` y no retiene transacción ni conexión de Prisma.

**Implementado (BD-073)**

- `features/quote/actions.ts` → `submitQuote(contacto, líneas, { website, elapsedMs })`, en este orden:
  1. **Campo trampa** (`website`, fuera de la vista, del tab y del lector): si llega lleno, no guarda y responde `unavailable`. No finge éxito: si fuera una persona (un autocompletado raro), no pierde su cotización creyendo que llegó.
  2. **Tiempo mínimo** de 3 s medido en el navegador (`elapsedMs`; sin número finito, `tooFast`): toast `forms.tooFast`.
  3. **Esquema** de BD-072 en el servidor.
  4. **Límite** de 5 envíos en 10 min por hash de IP: un recuento previo para rechazar rápido y el que vale, dentro de la transacción después del MERGE del folio (ese bloqueo pone en fila a todas: dos envíos simultáneos no ven el mismo recuento; si salta, se revierte y el folio no se gasta). Diálogo `forms.rateLimited` (sin WhatsApp si no hay número: `bodyNoWhatsapp`).
  5. **Departamento** que exista y **líneas** comprobadas contra el catálogo publicado (`server/data/quote-requests.ts`): SKU visible y presentación de ese producto; descripción («Bolik Ultra Azul PT00058 · Cajilla de 12») y unidad salen del catálogo, nunca del navegador. Las que ya no están vuelven como `staleItems` con sus referencias: diálogo `quote.staleItems` que nombra cuáles quitar. Solo líneas «variante»: kits y categorías, con sus tickets.
  6. **Transacción**: `QuoteRequest` + `QuoteItem`, folio con `nextFolio` justo antes del create, `{ maxWait: 5_000, timeout: 10_000 }`. Con «Otro» sin institución, `organization` guarda el nombre (la columna no admite NULL).
  7. **after()**: con el interruptor `erp_enabled` encendido, `sendQuoteToErp`; apagado, `erpStatus = omitida` (la tarea de reintento no la toma). Errores de esa tarea, a `logError`. Los correos llegan con BD-074.
  8. Respuesta `{ ok: true, data: { folio } }`; si la base falla, `unavailable` con código de referencia (`feedback.system.genericError.reference`), sin datos personales en el log (los errores de Prisma se registran solo con tipo, código y `meta`).
- **IP** (`server/request-ip.ts`): la ÚLTIMA de `X-Forwarded-For` (la que agrega ARR; las anteriores las puede escribir el visitante), sin puerto ni prefijo `::ffff:`, guardada como HMAC-SHA256 con `SESSION_SECRET` (sin variable nueva). ARR con `includePortInXForwardedFor=False` (docs/15 §4.2, `staging-setup.ps1`). Sin cabecera, «desconocida» y un aviso en el log.
- **Sin base** (`DATA_SOURCE=fixtures`, desarrollo y CI): se guardan en memoria (tope de 500) con su consecutivo, con el mismo límite por IP; no se programa nada para SAP. Producción exige `db`.
- **Migración** `indices_cotizacion`: índices de `QuoteItem.quoteId`, `QuoteNote.quoteId`, `QuoteRequest.assignedToId` y `QuoteRequest(ipHash, createdAt)` (solo índices).
- **Éxito**: diálogo `quote.sent` con el folio; vacía la cotización y el borrador. Al cerrarlo, el foco va a `#contenido` (FriendlyDialog, si quien lo abrió ya no existe).
- **Pruebas**: unitarias (`actions.test.ts`, `request-ip.test.ts`); integración (`tests/integration/quote.test.ts`: guarda con folio y líneas del catálogo, 20 simultáneos sin repetir folio, 10 simultáneos de una IP → 5, SMART-K66 caído → `pendiente`, < 800 ms con SMART-K66 tardando 5 s y la tarea de después llegando a `enviada`, `erp_enabled=false` → `omitida`, líneas viejas → `staleItems`); E2E (envío con folio y lista vacía, `tooFast`).
- **JS común −3.9 KB:** la pantalla de error (`error-screen.tsx`, `global-error.tsx`), que Next carga en todas las páginas, importaba todo `content/feedback.ts` y cada mensaje nuevo (como `quote.staleItems`) pesaba en el sitio entero. Ahora usa `content/feedback-system.ts` (`feedback.system` sigue igual). Home 161.5 KB y ficha 168.4 KB: sus topes vuelven a 165 y 170 KB (docs/12 §2).
- **Pendientes:** UTM y página de llegada se guardan vacíos (el sitio no los captura; BD-127).

*Nota para BD-075:* el diálogo de éxito usa «Seguir viendo productos» como botón principal porque `/cotizacion/enviada/[folio]` no existe todavía: al crearla, volver a `feedback.quote.sent` completo («Ver resumen» → esa página).

#### BD-074 · Correos de notificación

**Sprint** S2 · **Días** 1 · **Prioridad** Must · **Pista** B · **Depende de** BD-073 · **Docs** 17

Ventas recibe la cotización y el cliente un acuse.

**Pasos**

1. `server/mail/transport.ts` (nodemailer; `SMTP_MODE=file` en desarrollo).
2. Plantillas HTML simples y compatibles con Outlook: interna y acuse.

**Criterios de aceptación**

- [x] El correo interno incluye folio, cliente, líneas y enlace al admin.
- [x] El acuse no contiene datos internos.

**Implementado (BD-074) · en modo prueba (decisión del usuario, 18 nov 2026)**

Todavía no hay cuenta de correo ni conexión a SAP: todo queda en **modo prueba** y listo para presentar; pasar a real es solo configuración, un paso antes de producción (docs/15, «Paso a producción: correo y SAP»).

- `server/mail/transport.ts` (nodemailer 10.3.1): `SMTP_MODE=file` no manda nada a internet; cada correo queda en `MAIL_DIR` (por defecto `tmp/mails`; en staging `D:\bolik-stg\logs\mails`, variable nueva) como `.eml` (se abre con Outlook) y `.json` (bandeja), con tope de 200. `SMTP_MODE=smtp` usa Office 365 (587, STARTTLS). Asunto y direcciones en una sola línea (sin inyección de cabeceras).
- `server/mail/quote-emails.ts` + `content/mail.ts` (doc 17 §8): **interno a Ventas** (asunto `Nueva cotización {folio} · {tipo} · {departamento}`; datos del cliente, tabla producto/color/código/presentación/cantidad, notas, origen —vacío hasta BD-127— y botón «Abrir en el admin» a `/admin/cotizaciones/{id}`; responder le escribe al cliente) y **acuse** (solo si dejó correo; saludo, folio, plazo, líneas y WhatsApp con folio si hay número; nada interno). HTML para Outlook (tablas y estilos en línea, colores de tokens.css copiados con `check-colors-ignore`) y texto plano; todo lo del visitante, escapado.
- `server/mail/send-quote-emails.ts`: lo llama `submitQuote` con `after()` (también sin base); destinatario del ajuste `quote_email_to` o `MAIL_SALES_TO` (sin ajustes, igual salen); marca `QuoteRequest.emailSentAt` solo cuando el interno salió de verdad (`SMTP_MODE=smtp`; en modo prueba queda vacío); nunca lanza (cada fallo a `logError`, aparte el de marcar). **Acuse contra abuso:** como mucho 2 por dirección en 24 h (Ventas recibe todas) y sin nombre en el saludo si parece un enlace.
- **Bandeja de prueba `/styleguide/correos`** (como todo /styleguide: en producción solo con sesión de admin): el modo activo de correo y SAP (leído en cada visita: cambiar la configuración en staging y reiniciar basta), a quién llegan, los dos correos con datos de ejemplo y los últimos 20 que generó el sitio (iframe con `sandbox` vacío). Enlace en el índice del styleguide.
- `nodemailer` en `serverExternalPackages`. Fuera de desarrollo, `SMTP_MODE=file` exige `MAIL_DIR` (env.schema): sin él, staging escribiría en el release y perdería los correos sin aviso.
- HTML: botón «a prueba de Outlook» (color en la celda), `bgcolor` en los contenedores, `<title>`, y la tabla de líneas con `th scope="col"`.
- **Pruebas:** unitarias de plantillas (criterios, escape, asunto) y del transporte (`.eml`/`.json`, inyección de cabeceras); integración (`tests/integration/quote.test.ts`: tras la tarea de después, interno y acuse con el folio y `emailSentAt`); E2E (enviar una cotización y verla en la bandeja).
- **Pendientes:** sin reintento automático de correos (`emailSentAt` vacío los delata); la pantalla del admin a la que apunta el botón llega con su ticket.

#### BD-075 · Confirmación de envío

**Sprint** S3 · **Días** 0.5 · **Prioridad** Must · **Pista** A · **Depende de** BD-073 · **Docs** 06 §3.17

Cierre claro con folio y siguientes pasos.

**Pasos**

1. Diálogo de éxito con folio (ilustración + confeti ligero CSS, A-15).
2. `/cotizacion/enviada/[folio]` (noindex, dinámica) con resumen y botón WhatsApp.

**Criterios de aceptación**

- [x] El carrito queda vacío.
- [x] Evento `quote_submit`.

*Nota de BD-093:* lleva `<Breadcrumbs>` (`components/layout/breadcrumbs.tsx`) con `breadcrumbsText.home` (`content/breadcrumbs.ts`) y el título de la página («Inicio › Mi cotización › Enviada»), con `structuredData={false}` porque es noindex.

**Implementado (BD-075)**

- **Cookie de folios** (`server/quote-receipts.ts`): al guardar, `submitQuote` deja el folio en `bolik_cotizacion`, cifrada con iron-session y `SESSION_SECRET` (`httpOnly`, `sameSite=lax`, `path=/cotizacion`, `secure` fuera de desarrollo, 7 días, los últimos 5). Si no se pudiera escribir, la cotización ya está guardada y el visitante igual recibe su folio (se registra).
- **`/cotizacion/enviada/[folio]`** (noindex, dinámica): migas «Inicio › Mi cotización › Enviada» sin JSON-LD, h1 y texto de doc 17 con el folio y el departamento, las líneas tal como se guardaron (`getQuoteSummary`, sin datos de contacto ni caché) y los botones «Escribir por WhatsApp con mi folio» (mensaje `sent`) y «Seguir viendo productos». Sin islas propias. La ruta espera a la petición (`export const instant = false`, sin `<Suspense>`, opción «[block]» de Cache Components): se pinta completa en el servidor cada vez (ƒ en el build), se ve sin JavaScript y no guarda una versión por cada folio que alguien escriba en la URL; `connection()` porque descifrar la cookie usa la hora. El `<title>` repite el h1 de cada caso. Con un folio que no está en la cookie (otro navegador, otro equipo o inventado): «Consulta tu cotización», sin datos, con el WhatsApp general (texto aprobado por el usuario, doc 17). Textos en `content/quote-sent.ts`, aparte de `quote.ts` (que importa la isla de /cotizacion).
- **Diálogo de éxito:** «Ver resumen» lleva a la confirmación y «Seguir viendo productos» al catálogo, con confeti ligero (decisión del usuario; docs/09 A-60 lo reservaba a escuelas).
- **`quote_submit`** con `lines`, `customer_type` y `department` (slug), sin datos personales. `features/analytics/track.ts` existe en versión mínima (decisión del usuario): deja el evento en `window.dataLayer`, sin scripts ni red; BD-125 conecta GA4.
- **El carrito queda vacío** (ya lo hacía BD-073; la E2E lo comprueba en la confirmación).
- **Cookie:** el sello lleva su tipo (`quote-receipts`): con la misma clave se sella la sesión del admin y un sello no sirve para el otro. Cada envío renueva los 7 días. En una computadora compartida, la siguiente persona podría ver productos y departamento de un envío reciente (nunca datos de contacto). Escribir una cookie en la Server Action hace que Next vuelva a pintar /cotizacion en la misma respuesta (un payload RSC de más por envío; no cambia la isla).
- **Pruebas:** unitarias (la cookie: cifrada, los últimos 5, dañada = vacía, atributos; `track`; `submitQuote` anota el folio y sigue si la cookie falla), integración (la cookie y el resumen contra SQL Server, sin datos de contacto) y E2E (enviar → «Ver resumen» con folio, departamento, líneas, migas, noindex, axe, confeti y el evento; otro folio y otro navegador ven el mensaje sin datos; sin JavaScript, con la cookie, la confirmación se ve completa). Lighthouse CI mide la confirmación sin cookie, con el presupuesto del resto y sin la categoría SEO (noindex).

#### BD-076 · Formularios de escuelas, distribuidores y contacto

**Sprint** S3 · **Días** 1 · **Prioridad** Must · **Pista** B · **Depende de** BD-073 · **Docs** 06

Mismo patrón, distinto destino.

**Pasos**

1. Server actions `submitSchoolVisit`, `submitDistributor`, `submitContact` reutilizando validación y anti-spam.
2. Folios ESC y DIS; correo a la bandeja correspondiente.

**Criterios de aceptación**

- [x] Cada formulario muestra su diálogo de éxito.
- [ ] ~~Registros visibles en el admin.~~ Pasa a BD-120 (decisión del usuario, 24 nov 2026): las bandejas llegan con ese ticket; aquí cada solicitud queda en su tabla (prueba de integración).
- [x] Un bot que llena el campo trampa recibe éxito falso y no se guarda (de BD-077).

*Nota de BD-077:* el antiabuso ya es compartido. En cada acción: `checkFormMeta(meta)` (`lib/form-guard.ts`: `bot` o `tooFast`), `formRateLimiter("school" | "distributor" | "contact").take(ipHash)` (`server/rate-limit.ts`) antes de tocar la base y `release()` si el envío no se guarda, y la cuenta por IP de su tabla (`ipHash`, 5 en 10 min, `FORM_GUARD`) repetida al guardar. Campo trampa lleno: **éxito falso sin guardar** (criterio de BD-077). En contacto no hay folio; escuelas y distribuidores sí lo tienen (ESC, DIS): decidir en este ticket si el éxito falso muestra un folio inventado o se responde «no se pudo», como la cotización (BD-077 explica por qué ahí se eligió lo segundo).

**Implementado (BD-076)**

- **Decisiones del usuario (24 nov 2026):**
  - Campo trampa lleno: éxito falso en los tres, sin guardar ni correos y con un aviso en el log. En escuelas y distribuidores el diálogo muestra un folio inventado con formato válido (`fakeFolio`, sin gastar el consecutivo).
  - Distribuidor según doc 17: NIT opcional (`DistributorApplication.nit`, sin guion), tipos Librería, Tienda, Distribuidor y Otro; `branches` y `monthlyVolume` pasan a opcionales (migración `formularios_solicitudes`, con índices `[ipHash, createdAt]` en las tres tablas).
  - Asuntos de contacto de doc 17 (`CONTACT_SUBJECTS`). Teléfono y correo, al menos uno, en los tres.
  - «Registros visibles en el admin» pasa a BD-120. Textos nuevos aprobados en docs/17 §4, §5 y §8.
- **Servidor:** `submitSchoolVisit`, `submitDistributor` y `submitContact` (`features/<dominio>/actions.ts`) usan `submitGuardedForm` (`server/form-submit.ts`): campo trampa, tiempo mínimo, el esquema de `zod/mini` del formulario, `formRateLimiter` antes de la base (devuelve el cupo si no se guarda) y la cuenta por IP de la base. `server/data/form-requests.ts` guarda en SQL Server (folio ESC o DIS en la misma transacción, y la cuenta de 5 en 10 min dentro de ella) o en memoria con `fixtures`. Contacto no tiene folio que ponga en fila a los envíos: la transacción toma antes de contar un bloqueo de aplicación por hash de IP (`sp_getapplock`, liberado en el commit). Un bloqueo de rango (`UPDLOCK, HOLDLOCK`) acababa en interbloqueos con inserciones simultáneas en la CI. Con `rateLimited` de la base (tras un reinicio) el cupo en memoria no se devuelve: la memoria se pone al día y los siguientes intentos no consultan la base.
- **Correos** (`server/mail/request-emails.ts` y `send-request-emails.ts`, con after()): escuelas a `MAIL_SCHOOLS_TO`, distribuidores a `MAIL_DISTRIBUTORS_TO` (sin ellas, `MAIL_SALES_TO`), contacto a `MAIL_SALES_TO`. Acuse en escuelas y distribuidores con el tope de la cotización (2 por dirección en 24 h); contacto sin acuse. El marco HTML pasó a `server/mail/layout.ts`, compartido con la cotización (sus correos no cambian). El botón «Abrir en el admin» lleva a `/admin/escuelas|distribuidores|mensajes/{id}` (BD-120).
- **Formularios:** `components/forms/use-request-form.ts` es el comportamiento común (el de la cotización, sin borrador): valida al salir de cada campo y al enviar, foco en el primer error, campo trampa y tiempo de llenado, y los avisos `tooFast`, `rateLimited` y `failed`/`contactFailed` con reintento y WhatsApp. El esquema llega al primer uso. Con el campo trampa lleno (un bot con navegador) el éxito falso no manda el evento de conversión. El pie de los correos internos promete «Responder este correo le escribe al cliente» solo si el visitante dejó correo. `school-visit-form.tsx` (diálogo festivo con confeti), `distributor-form.tsx` y `contact-form.tsx` solo pintan sus campos; al enviar, `school_request_submit`, `distributor_submit` y `contact_submit` (docs/12 §4). Se ven en `/styleguide/formularios` hasta que las páginas los monten.
- **Presupuesto (decisión del usuario, 24 nov 2026):** llamar a las Server Actions desde el navegador separa el cliente de Flight de React del chunk común (lo anticipaba BD-047): una petición más en cada página pública con el JS casi igual. La ficha admite 27 peticiones (`lighthouse.config.cjs`, docs/12 §2). Cargar la acción con `import()` al enviar no lo evitaba; los route handlers se descartaron.
- **Fuera de alcance (revisor):** la cotización tiene dos detalles que aquí se corrigieron y allá no: su pie promete responder al cliente aunque no haya dejado correo, y devuelve el cupo en memoria cuando la base dice `rateLimited`. Las bandejas de BD-120 pueden pasar `departmentId` a `form-requests.ts` (hoy el departamento se busca dos veces, como en la cotización).
- **Pruebas:** unitarias de las piezas de `form-schemas-mini.ts`, los tres esquemas, `submitGuardedForm` (trampa, tiempo, límite, cupo), las acciones, los correos y su envío, y la memoria; integración contra SQL Server (`tests/integration/forms.test.ts`: folios consecutivos, NIT, contacto, trampa, el sexto envío tras reiniciar la memoria y ráfagas de 10 escuelas y de 10 mensajes que guardan 5); E2E (`tests/e2e/formularios.spec.ts`: axe, errores, los tres caminos felices con su diálogo y evento, confeti en escuelas, trampa y correos en la bandeja de prueba).

#### BD-077 · Anti-spam compartido

**Sprint** S3 · **Días** 0.5 · **Prioridad** Must · **Pista** B · **Depende de** BD-073 · **Docs** 03 §8

Proteger formularios sin captcha molesto.

**Pasos**

1. `server/rate-limit.ts`: 5 envíos/10 min por hash de IP (memoria + respaldo en BD).
2. Honeypot y tiempo mínimo de 3 s.

**Criterios de aceptación**

- [ ] El sexto envío en 10 min recibe un mensaje amable.
- [ ] ~~Un bot que llena el honeypot recibe éxito falso y no se guarda.~~ En la cotización responde «no se pudo» y no guarda (decisión del usuario, 23 nov 2026); el éxito falso pasa a los criterios de BD-076.

**Implementado (BD-077)**

- **`server/rate-limit.ts`:** `createRateLimiter({ max, windowMs })` cuenta por clave (el hash de la IP) en una ventana deslizante en memoria. `take` revisa y cuenta en el mismo paso, sin `await`, así una ráfaga a la vez no se lo salta; `release` devuelve el cupo si al final no debía contar. Tope de 10 000 claves (olvida las usadas hace más tiempo). `formRateLimiter(form)` da el de cada formulario (5 en 10 min).
- **`lib/form-guard.ts`:** `FORM_GUARD` (3 s, 5 envíos en 10 min) y `checkFormMeta` (campo trampa y tiempo mínimo), antes dentro de `features/quote` (`guard.ts` se borró).
- **Cotización:** `submitQuote` usa los dos. El límite en memoria va antes de la base (un bot que insiste no hace consultas) y cuenta solo envíos guardados; la cuenta de la base sigue valiendo y se repite en la transacción (sobrevive a un reinicio). El sexto envío en 10 min recibe `rateLimited` con su mensaje amable (`feedback.forms.rateLimited`).
- **Campo trampa en la cotización (decisión del usuario, 23 nov 2026):** sigue respondiendo «no se pudo» (`unavailable`) y no éxito falso: si fuera una persona con un autocompletado raro, no pierde su cotización creyendo que llegó. El éxito falso del criterio queda para los formularios de BD-076 (nota en ese ticket).
- **Clave de los límites** (`server/request-ip.ts`, `ipKey`): la IPv4 entera y, en IPv6, el prefijo /64; un acceso residencial recibe un /64 entero y podría estrenar dirección en cada intento. Vale para la cotización y el login.
- **Login del admin (decisión del usuario: 10 intentos fallidos en 15 min por IP):** `authenticate` cuenta el intento por IP antes de buscar el correo y de correr bcrypt; pasado el límite responde `locked`, el mismo aviso que una cuenta bloqueada (la misma clave, sin delatar nada), con el mismo tiempo mínimo de 600 ms. Un acceso correcto devuelve el cupo; un fallo de la base también. Solo en memoria (por proceso: si IIS levantara más de un proceso de Node, cada uno llevaría su cupo): el bloqueo por cuenta ya queda en la base y una fila por intento fallido dejaría a un atacante llenar `AuditLog`. Sin la IP real del visitante (sin X-Forwarded-For, o con la del propio servidor, 127.0.0.1 o ::1: Next pone la del socket) no limita por IP: todos compartirían un cupo y diez fallos de cualquiera dejarían fuera al equipo; queda el bloqueo por cuenta. El aviso en el log sale como mucho una vez por minuto (los rechazos no corren bcrypt).
- **Aviso al visitante:** pasado el límite por IP se muestra `admin.loginLocked`, el mismo aviso que con la cuenta bloqueada. El texto original («Cuenta bloqueada por 15 minutos · Hubo 5 intentos fallidos…») no era exacto en ese caso; el usuario aprobó uno neutro para los dos (23 nov 2026, docs/17 §5): «Demasiados intentos fallidos · Por seguridad, espera 15 minutos antes de volver a intentarlo…». 15 minutos es la espera máxima en ambos.
- **Pruebas:** unitarias del limitador (ventana, ráfaga, `release`, tope de claves), de `checkFormMeta` y de `ipKey`/`isVisitorIp`; `submitQuote` (el sexto envío no consulta la base; un envío que no se guarda, por validación, por el límite de la base o por un error, no gasta cupo); integración de la cotización (tras un reinicio la base sigue rechazando el sexto; sin el límite en memoria, una ráfaga de 10 guarda solo 5); integración del login (el intento 11 desde una IP se rechaza sin correr bcrypt aun con la contraseña correcta, otra IP entra, una ráfaga de 20 corre bcrypt solo 10 veces, con 127.0.0.1 no se limita, la acción vuelve con `?error=locked`). Los criterios de la cotización (sexto envío, campo trampa sin guardar) ya los cubrían `quote.test.ts` y `actions.test.ts`.

*Nota de BD-114 (hecha en BD-077):* el login del admin tiene bloqueo por cuenta (5 intentos, 15 min), pero no límite por IP: al crear `server/rate-limit.ts`, aplicarlo también a la acción `login` (`features/admin/actions.ts`) contra quien prueba muchos correos desde la misma IP. Es prioritario: bcryptjs es JS puro y cada intento ocupa ~230 ms de CPU en el mismo proceso que sirve el sitio público, y sin límite por IP cualquiera puede bloquear las cuentas cuyos correos adivine (5 intentos cada 15 minutos).

### E7 · Dónde comprar

#### BD-080 · Dónde comprar: lista y filtros

> **Nota de BD-053:** el selector de la home es un formulario GET a `/donde-comprar?departamento=<slug>`, para que funcione sin JS. Esta página lleva ese parámetro a `/donde-comprar/<slug>` (BD-082) con un 308, o filtra la lista.

**Sprint** S3 · **Días** 1 · **Prioridad** Must · **Pista** A · **Depende de** BD-037, BD-023 · **Docs** 06 §3.7

Encontrar una tienda cercana en segundos.

**Pasos**

1. Selector de departamento, lista de tiendas, cadenas con compra en línea.
2. "Cómo llegar" abre Maps con coordenadas.

**Criterios de aceptación**

- [x] Funciona sin JS (lista completa).
- [x] Eventos `store_filter`, `maps_click`, `retailer_click`.

**Implementado (BD-080)**

- **Página** (`app/(site)/donde-comprar/page.tsx`, estática): migas, `h1` de doc 17, franja «Compra en línea» (las tiendas con URL https), la lista y los enlaces por departamento con el aviso a distribuidores (`/mayoreo#distribuidor`). Textos en `content/stores.ts` (doc 17 §4).
- **Lista:** completa en el HTML, un grupo por departamento con tiendas, en el orden de la base. Dentro: cadenas, librerías y distribuidores, y por nombre (`features/stores/directory.ts`).
- **Filtros** (`components/stores/store-filters.tsx`): una isla que solo oculta y muestra, como el catálogo.
  - El departamento vive en el hash (`#quetzaltenango`). Un script previo al pintado oculta los demás grupos antes de hidratar (sin CLS).
  - La búsqueda por nombre ignora tildes y solo aparece con JavaScript.
  - Un aviso `role="status"` dice cuántas tiendas quedan; sin resultados, un estado vacío con «Quitar filtros» (`feedback.stores.filtersEmpty`).
  - Solo un hash que es un departamento (o ninguno) cambia el filtro: «Volver arriba» (`#top`) y «Saltar al contenido» no lo quitan. Un departamento sin tiendas (la home ofrece los 23) deja la lista completa con `feedback.stores.noneInDepartment`.
  - Un enlace por departamento baja a su grupo y le pasa el foco a su título.
- **Sin JavaScript** (decisión del usuario, 26 nov 2026): el selector es un formulario GET. `proxy.ts` responde **307** a `/donde-comprar?departamento={slug}` (también el formulario de la home) con `/donde-comprar#{slug}`, conservando los demás parámetros (las `utm_*`); un valor inválido va a la lista completa. Es temporal para que el navegador no guarde un destino que va a cambiar.
- **Eventos:** `store_filter {department}` con `track()` al cambiar el selector (`todos` al quitarlo; los enlaces por departamento no cuentan). «Cómo llegar» lleva `data-event="maps_click"` con `data-store` y `data-department`; «Comprar en línea» y la franja, `retailer_click` con `data-retailer`. Como en la home (BD-053), el clic se marca; registrarlo es trabajo de BD-083 y BD-125.
- **SEO:** `storeListJsonLd` (`ItemList` de `Store`: nombre, municipio, departamento, país, teléfono y tienda en línea; la calle y `geo` solo verificadas), `BreadcrumbList` de las migas y `/donde-comprar` en el sitemap con la fecha del departamento con la tienda más reciente. `seo.spec.ts` revisa la página; su descripción es la aprobada de doc 17 §6 (125 caracteres, como `/productos`).
- **Pruebas:** unitarias de `directory.ts`, el script previo, la isla, el JSON-LD, el sitemap, el 307 y los `data-event` de la tarjeta; E2E `donde-comprar.spec.ts` (con y sin JavaScript) y la de la home. En las E2E el 307 sale con `NEXT_PUBLIC_SITE_URL`, otro servidor: se revisa su `Location` sin seguirlo, como en `qr.spec.ts`.
- **Presupuesto** (Lighthouse local, en `lighthouse.config.cjs` desde este ticket): 160.8 KB de JS y 20 peticiones, accesibilidad, SEO y buenas prácticas en 1, CLS 0. La isla no importa zod ni Motion.
- **Anotado de la revisión, fuera de alcance:**
  - Las tiendas de El Salvador: `toInternationalPhone` antepone 502 y `directionsUrl` termina en «Guatemala» (ya existía, BD-023). En el JSON-LD el teléfono solo sale si el país es GT.
  - Antes de hidratar, con `#departamento`, el script previo oculta los grupos pero el conteo y el selector dicen «todos» hasta hidratar (sin CLS).
  - Con el teclado, algunos navegadores disparan `change` en cada flecha del selector: un `store_filter` por paso.
  - La fecha del sitemap sale de las tiendas publicadas: despublicar la más reciente no la cambia (igual que las FAQ).
  - La comprobación https de la tienda en línea se repite en la tarjeta, la home, la ficha y esta página.

*Nota de BD-091:* el JSON-LD de esta página y de los departamentos (BD-082) va con este ticket: `ItemList` de `Store` (dirección; coordenadas solo si están verificadas) y `BreadcrumbList`, con un helper nuevo en `features/seo/jsonld.tsx`. El `Organization` ya lo pone el layout. Agregar la ruta a `expectedTypes` de `tests/e2e/seo.spec.ts`.

*Nota de BD-092:* `/donde-comprar` entra al sitemap en `STATIC_PAGES` (`src/features/seo/sitemap.ts`); su fecha sale de las tiendas: sumar una fuente `stores` (la más reciente de `entries.departments`) a `buildSitemap`.

*Nota de BD-093:* lleva `<Breadcrumbs>` (`components/layout/breadcrumbs.tsx`) con `breadcrumbsText.home` (`content/breadcrumbs.ts`) y el título de la página. La E2E de `seo.spec.ts` exige migas en cada página del sitemap y que quede a 3 clics o menos de la home. Docs/10 §7: dónde comprar enlaza cada departamento.

#### BD-081 · Mapa y "cerca de mí"

*Nota de BD-080:* la isla `components/stores/store-filters.tsx` ya filtra por departamento (hash) y por nombre. El orden por distancia puede reordenar los `<li data-store-item>` de cada grupo o pintar una lista aparte; si la ubicación se niega, el selector de departamento ya está.

**Sprint** S3 · **Días** 1 · **Prioridad** Should · **Pista** A · **Depende de** BD-080 · **Docs** 06 §3.7

Mapa interactivo que no pesa en la carga inicial.

**Pasos**

1. `react-leaflet` cargado cuando el mapa entra en pantalla.
2. Geolocalización opcional: ordena por distancia; si se niega, mensaje amable.

**Criterios de aceptación**

- [x] El JS del mapa no está en la carga inicial.
- [x] Permiso denegado muestra el selector de departamento.

**Implementado (BD-081)**

Decisiones del usuario (27 nov 2026): un pin por departamento (ninguna tienda tiene coordenadas verificadas); «Usar mi ubicación» elige el departamento con tiendas más cercano y ordena por distancia las verificadas; más de 150 km es «lejos»; mapas de OpenStreetMap; los textos nuevos de doc 17 §4.

- **Mapa** (`components/stores/store-map.tsx`): React-Leaflet con pines propios (`divIcon`, A-34 en `motion.css`), Enter y Espacio en los pines, zoom en español, sin zoom con la rueda y sin animaciones con movimiento reducido. El pin activo se marca con su clase y `aria-pressed` sin cambiar el ícono: Leaflet reemplazaría el elemento y el foco se perdería. Ajustes a `leaflet.css` en `globals.css` fuera de las capas (botones de 44 px, fuente, foco).
- **Carga diferida:** `store-map-slot.tsx` aparta el alto en escritorio y lo pide con `import()` cuando ya cargó la página y su lugar entra en pantalla; en móvil, `store-map-sheet.tsx` (Radix Dialog) se descarga al tocar «Ver mapa». La cercanía (`features/stores/nearby.ts`, `lib/geo.ts`) se descarga al tocar «Usar mi ubicación». `import()` directo y no `next/dynamic`: su código sumaba a la carga inicial. Si el mapa no llega, `feedback.stores.mapFailed`.
- **«Usar mi ubicación»** en la isla de filtros: toasts con un mismo id (Buscando… → resultado), foco al selector si no hay resultado, `store_locate {result, department}` sin la posición. Sus tiendas verificadas se ordenan moviendo los `<li>` de su grupo (orden del DOM = orden visual).
- **CSP:** `img-src` pasa de `*.tile.openstreetmap.org` (subdominios viejos) a `tile.openstreetmap.org`, la dirección que pide hoy OpenStreetMap (doc 15).
- **Pruebas:** unitarias de `geo.ts`, `nearby.ts` y la isla (ubicación con permiso, denegada, error, inválida, lejos y sin soporte; orden por distancia; la hoja y su foco). E2E en `donde-comprar.spec.ts`: Leaflet fuera del HTML y pedido después de `load`, su CSS, un pin que filtra, teclado y axe con el mapa, la hoja en móvil a 360 px, la ubicación con permiso (Xela) y denegada. La matriz de feedback pasa a 29 filas.
- **Presupuesto** (Lighthouse local): 163.0 KB de JS (de 165) y 20 peticiones; el mapa no se pide (móvil, sin «Ver mapa»). El archivo del mapa: 44.8 KB comprimidos (de 60) y 2.7 KB de CSS.
- **Revisor:** sin pendientes bloqueantes. Corregí:
  - al tocar un pin en la hoja de móvil, el zoom animado terminaba sobre el mapa ya cerrado (error en consola): el departamento se elige cuando la hoja ya se fue;
  - el mapa recibía arreglos nuevos en cada render (cada letra de la búsqueda): volvía a encuadrar y perdía la marca del pin elegido;
  - «Usar mi ubicación» podía quedar ocupado para siempre (Firefox no responde si se cierra el aviso del permiso): vigilante de 20 s;
  - el orden por distancia no volvía al cambiar de departamento;
  - coordenadas de tienda sin validar, un centro inválido con tiendas verificadas, una transición de color, tres columnas sin JS, el nombre y el foco del contenedor del mapa, el hover de los botones de zoom y el `store_filter` repetido al tocar el pin ya elegido.
- **Riesgos anotados:**
  - La política de uso de los mapas de OpenStreetMap desanima el tráfico alto. Si el sitio crece, se cambia de proveedor en `store-map.tsx` (`TILES`) y en la CSP.
  - El orden por distancia mueve los `<li>` que pintó el servidor (y los devuelve al cambiar de filtro). Si React volviera a reconciliar la lista (`router.refresh`), partiría de otro orden: hoy no pasa, porque la página es estática y ninguna tienda tiene coordenadas.
  - El escalonado de los pines va en un `style` en línea dentro del ícono: depende de `style-src 'unsafe-inline'` (docs/15 §6), como el resto del sitio.

*Nota para BD-120 (tiendas en el admin):* al marcar una tienda verificada con coordenadas, tendrá su pin y se ordenará por distancia sin cambios en el sitio.

#### BD-082 · Páginas por departamento

*Nota de BD-080:* `proxy.ts` responde hoy **307** a `/donde-comprar?departamento={slug}` con `/donde-comprar#{slug}` (`storesDepartmentRedirect` en `features/stores/directory.ts`). Este ticket lo cambia por un **308** a `/donde-comprar/{slug}`, y los enlaces «Busca por departamento» de `/donde-comprar` pasan de anclas a sus páginas (`DepartmentView.href`). Actualizar las E2E de la home y de `donde-comprar.spec.ts`.

**Sprint** S3 · **Días** 0.5 · **Prioridad** Must · **Pista** A · **Depende de** BD-080 · **Docs** 06 §3.8, 10

Una página por departamento con tiendas (SEO local).

**Pasos**

1. `/donde-comprar/[departamento]` con `generateStaticParams`.
2. JSON-LD `ItemList` de `Store`.

**Criterios de aceptación**

- [x] Solo se generan departamentos con al menos 1 tienda.
- [x] Títulos tipo "Dónde comprar Bolik en Quetzaltenango".

**Implementado (BD-082)**

Decisiones del usuario (27 nov 2026): un departamento sin tiendas no tiene página indexable; los «vecinos» son los 3 con tiendas más cercanos; el mapa de BD-081 en cada página; los textos nuevos de doc 17 §4; y tiendas de ejemplo con ubicación para la demo.

**Decisión del usuario (27 nov 2026), confirmada tras el revisor:** sin texto local (`Department.intro`), la página lleva `noindex` y queda fuera del sitemap, como pide docs/10 §9 (mínimo 120 palabras propias). Hoy ninguna tiene texto: todas quedan así hasta que Mercadeo lo escriba. Se cambia en `generateMetadata` (`noindex`) y en `SitemapEntriesView.departments[].indexable`.

- **Página** (`app/(site)/donde-comprar/[departamento]/page.tsx`): estática con `generateStaticParams` (los departamentos con tiendas: 9 con los datos de ejemplo). Migas, `h1`, texto local (`Department.intro`, nuevo en `DepartmentView` y en el seed; vacío hasta BD-120), conteo, sus tiendas con `StoreCard`, el mapa (`components/stores/department-stores.tsx`, zoom 9), los cercanos (`nearestDepartments` en `features/stores/nearby.ts`), «Ver todas las tiendas» y el aviso a distribuidores. JSON-LD con los helpers compartidos de `features/stores/directory.ts` (`toStoreJsonLd`, `toMapStore`, `storePoint`).
- **Sin tiendas o inexistente:** Cache Components no tiene `dynamicParams`, así que la página con `noindex` del plan no era posible sin generarla. `server/seo/catalog-routes.ts` suma los departamentos con tiendas: `proxy.ts` da 404 real a `/donde-comprar/{otro}`, y el 308 de `?departamento=` lleva uno sin tiendas (Izabal desde la home) a `/donde-comprar#{slug}`, la lista con su aviso (BD-080).
- **308:** `/donde-comprar?departamento={slug}` → `/donde-comprar/{slug}` (con las `utm_*`), con `Cache-Control: public, max-age=3600` (el destino depende de los datos; un 308 sin caché quedaría guardado para siempre). Sin página o sin la lista en memoria, 307. «Busca por departamento» enlaza las páginas. El mapa y su hoja de móvil pasaron a `store-map-layout.tsx`, que comparten las dos páginas.
- **Título del departamento de Guatemala:** «Dónde comprar Bolik en el departamento de Guatemala»: con la plantilla repetía el de `/donde-comprar` (doc 10 §1) y `seo.spec.ts` exige títulos únicos.
- **Pines:** los de departamento van encima de los de tienda (`zIndexOffset`): una tienda en la cabecera cae en el centro del departamento. El del departamento elegido va debajo, así sus tiendas se pueden tocar. El de una tienda es más chico y claro (mismo objetivo de 44 px).
- **Revisor:** sin bloqueantes. Corregí: el 308 sin caché, el pin elegido que tapaba sus tiendas, `noindex` sin texto local (docs/10 §9), el título de Guatemala por slug, comentarios viejos, pruebas de los helpers compartidos, esperas de las E2E, `prefetch={false}` en los enlaces a departamentos y en las migas (la página se pasaba del tope por precargar `/donde-comprar`), el texto local en párrafos y el slug `ejemplo-…` obligatorio para las tiendas de ejemplo. Fuera de alcance: «Cómo llegar» de las tiendas de El Salvador termina en «Guatemala» (ya anotado en BD-080); al navegar con Enter desde un pin, el foco queda en el documento y Next anuncia la ruta.
- **Tiendas de ejemplo** (pedido del usuario): 6 en `stores.json` con `sample: true` y slug `ejemplo-…` (el esquema lo exige: así se reconocen en la base, que no tiene columna `sample`), «(ejemplo)» en el nombre, verificadas, «Dirección de ejemplo (demo)» y la ubicación del parque central de su municipio. Prueban la dirección, «Cómo llegar» con coordenadas, el `geo` del JSON-LD, los pines de tienda y el orden por distancia. Suman Sacatepéquez y Escuintla. El perfil `prod` no las carga (`dataForProfile`).
- **Sitemap:** cada departamento con su fecha (la de su tienda más reciente).
- **Pruebas:** unitarias del 308 (también sin página), la lista en memoria, `nearestDepartments`, el sitemap y el perfil `prod`; E2E `donde-comprar-departamento.spec.ts`, `seo.spec.ts` (metadatos, JSON-LD, migas y profundidad de las 9 páginas) y las de la home y `donde-comprar.spec.ts` con el 308 y los conteos nuevos.
- **Presupuesto** (Lighthouse local, en `lighthouse.config.cjs` con `/donde-comprar/quetzaltenango`): 161.0 KB de JS y 21 peticiones, accesibilidad 1 y CLS 0; `/donde-comprar`, 163.4 KB. Mientras lleve `noindex`, la página va en el bloque de Lighthouse sin SEO ni «se puede indexar» (como `/buscar`); con su texto vuelve al del resto.
- **Riesgo anotado:** varias páginas tienen 1 o 2 tiendas «Datos por confirmar», sin dirección ni texto local: contenido escaso para Google hasta que Ventas verifique y Mercadeo escriba `intro` (BD-120).

*Nota para BD-120 (tiendas en el admin):* al publicar la primera tienda de un departamento, su página no existe hasta el siguiente build (como una categoría nueva) y `catalogRouteStore.invalidate()` debe llamarse para que el proxy la deje pasar. Validar coordenadas con `isValidLatLng`.

*Nota de BD-092:* `listSitemapEntries()` ya devuelve `departments` (solo los que tienen tiendas publicadas, con la fecha de su tienda más reciente), pero `buildSitemap` no los publica porque la página no existe. Este ticket los suma con su ruta y su prueba unitaria.

*Nota de BD-093:* lleva `<Breadcrumbs>` (`components/layout/breadcrumbs.tsx`) con `breadcrumbsText.home` (`content/breadcrumbs.ts`) y el título de la página. La E2E de `seo.spec.ts` exige migas en cada página del sitemap y que quede a 3 clics o menos de la home. Docs/10 §7: cada departamento enlaza a sus departamentos vecinos.

#### BD-083 · Registro de clics salientes

*Nota de BD-080:* en `/donde-comprar` los enlaces salientes ya llevan `data-event`: «Cómo llegar» `maps_click` (`data-store`, `data-department`) y la compra en línea `retailer_click` (`data-retailer`), como la home y la ficha.

**Sprint** S3 · **Días** 0.5 · **Prioridad** Must · **Pista** A · **Depende de** BD-030 · **Docs** 12 §4

Medir cuántas personas van a una tienda o cadena.

**Pasos**

1. `/api/beacon` (POST, `sendBeacon`) → `OutboundClick` con destino, producto, departamento.
2. Sin datos personales; responde 204.

**Notas de la revisión de BD-030**

- El modelo `OutboundClick` no tiene `departmentId`: agregarlo en este ticket (migración) si se va a registrar el departamento. Índices para `OutboundClick.variantId` y `storeId`.

**Criterios de aceptación**

- [x] Un clic a Walmart crea una fila.
- [x] El endpoint rechaza cuerpos > 2 KB.

**Implementado (BD-083)**

Decisiones del usuario (27 nov 2026): script en línea y no una isla; `retailer_click`, `maps_click` y `whatsapp_open`; 413 con más de 2 KB y 204 en todo lo demás, con un límite por IP.

- **Navegador** (`features/analytics/outbound-script.ts`, en línea en `app/(site)/layout.tsx`): escucha `click` y `auxclick` (clic medio) en toda la página; si es un `a[data-event]` saliente (`OUTBOUND_EVENTS` en `features/analytics/outbound.ts`) que sale del sitio, manda con `sendBeacon` (o `fetch` con `keepalive`) `{e, p, r?, s?, d?, k?, c?}`. No suma JS a ninguna página. Se instala una vez.
- **Servidor** (`app/api/beacon/route.ts`): cuerpo con tope (`server/read-body.ts`, compartido con `/api/not-found`): más de 2 KB, **413**. Lo demás, **204**: de otro sitio (`Sec-Fetch-Site`), JSON inválido, esquema estricto de Zod (slugs, SKU, contexto y ruta sin query) o más de 60 por minuto por IP (hash, en memoria) no se guarda. `server/data/outbound-clicks.ts` busca tienda, departamento y variante (null si no existen) y crea la fila; un error se registra y no rompe nada.
- **Base:** migración `clics_salientes`: `OutboundClick.departmentId` con su relación e índices en `variantId`, `storeId` y `departmentId` (revisión de BD-030).
- **Revisor:** sin bloqueantes. Corregí: el folio de la cotización en `path` (ahora la plantilla de la ruta), destinos inventados (un aviso con un slug o SKU que no existe no se guarda), el límite por IP sin la IP del visitante, la ruta con caracteres raros, los contextos de WhatsApp en una constante, un clic en el texto del enlace y la contradicción de docs/12. Anotados en el script: el `<a>` de SVG, `preventDefault` y la llegada desde el admin con `<Link>`.
- **Pruebas:** unitarias del esquema y el mapeo, del script en jsdom (externo sí; del sitio, sin `data-event` o con otro evento, no; clic medio; `fetch` de respaldo; una sola instalación) y de la ruta (413 con y sin Content-Length, otro sitio, inválido, límite, error de la base); integración contra `BolikDigital_Test` (Walmart crea su fila con tienda y variante; «Cómo llegar» con tienda y departamento; desconocidos en null; 413 sin fila); E2E `clics-salientes.spec.ts`.

*Notas para BD-125 y BD-127:*
- Estos tres clics todavía no van al `dataLayer`: el listener que registre los `data-event` en GA4 los suma.
- El enlace del producto destacado de la home lleva `retailer_click` pero va a `/donde-comprar` (interno): no se registra aquí; conviene otro nombre de evento.
- «Llamar» (`phone`) y el PDF (`pdf`) tienen tipo en `OutboundClick` pero no evento en doc 12 §4: se suman con su evento.
- En la ficha, si la hoja de WhatsApp no carga, `window.open` abre WhatsApp sin un enlace marcado: ese clic no se registra (mandar el aviso a mano en ese `catch`).

### E8 · SEO técnico

#### BD-090 · Metadatos en todas las rutas

**Sprint** S2 · **Días** 1 · **Prioridad** Must · **Pista** B · **Depende de** BD-037 · **Docs** 10 §3

Título, descripción, canonical y Open Graph correctos.

**Pasos**

1. Copiar `features/seo/metadata.ts`; `generateMetadata` en cada página.
2. `opengraph-image` por producto y categoría (imagen generada con el nombre y la foto).

**Criterios de aceptación**

- [x] Títulos y descripciones únicos en todo el sitio (prueba `seo.spec.ts`).
- [x] Canonical absoluto con `www`.

**Implementado (BD-090)**

- **Metadatos:** cada página pública ya usaba `buildMetadata` (title, description, canónica relativa a `metadataBase`, Open Graph, Twitter y robots); se revisaron contra docs/10 §1. La home conserva el título de docs/10 §1 (68 caracteres, sin plantilla) y `/productos` la descripción de doc 17 §6 (132): son los textos aprobados. `productMeta` prueba ahora la descripción corta sin el nombre antes de recortarla (el lápiz de grafito pasaba de 59 a 134 caracteres).
- **Imágenes Open Graph** (`server/seo/og-image.tsx`, `next/og`, 1200 × 630): fondo navy, logo blanco, título, subtítulo, dominio y «Hecho en Guatemala desde 1966» (`content/og.ts`). La de la marca (`app/opengraph-image.tsx`, estática, se genera en el build) va en toda página sin una propia (`buildMetadata` la pone por defecto, también en las `noindex`); las categorías (nombre, texto corto y la foto de su primer producto con foto) y las fichas (categoría, nombre, tagline y la foto del color por defecto) tienen la suya, con su `og:image:alt` (con `generateImageMetadata`: la URL lleva el id `og`; sin él, `proxy.ts` tomaría `/productos/{categoría}/opengraph-image` por una ficha que no existe), y piden `image: false` (lo que exporta la página manda sobre el archivo del segmento). Las fotos son WebP y `next/og` no lee WebP: `sharp` convierte la de 960 px a PNG; sin foto (la CI no tiene MEDIA_DIR con fotos) sale solo el texto. Los bytes van en `'use cache'` con los tags de lo que muestran (los de `getProduct` o `getCategory`): cada imagen se dibuja la primera vez que se pide y queda en la caché en memoria (unos 115 KB con foto, 64 KB la de la marca); al editar el producto cambian sus textos o su foto y la próxima petición dibuja otra (la vieja sale al invalidarse sus tags o al llenarse la caché). Sin logo o sin foto (un archivo que falta, una unidad que no responde) se guarda solo unos minutos y lo registra en el log (salvo una foto que no existe). Sin la caché, la ruta sería dinámica. La URL de la imagen de la marca (`/opengraph-image`) no lleva versión: si cambia, las redes que ya la guardaron pueden tardar en verla. Fuente: la de `next/og`; las de la marca llegan en WOFF2 con `next/font` y `next/og` no lee WOFF2 (para usarlas habría que guardar sus TTF en el repo).
- **www:** `env.schema.ts` no arranca en producción si `NEXT_PUBLIC_SITE_URL` no es `https://www.…` (canónicas, Open Graph y, luego, el sitemap salen de ahí; staging usa su subdominio).
- **Favicon** (BD-028, con el archivo que entregó Mercadeo): ver ese ticket.
- **Medido:** el JS y las peticiones de Lighthouse quedan iguales a develop (home 162.3 KB/17, ficha 169.3 KB/26, /cotizacion 182.7 KB/21). *Lección:* usar `next/image` en el styleguide hizo que Turbopack separara su `HeadManagerContext` en un chunk que **todas** las páginas precargaban (+1 petición, +1.5 KB): ahí los íconos van con `<img>`.
- **Pruebas:** `tests/e2e/seo.spec.ts` recorre la home, `/productos`, cada categoría y cada ficha (las que enlaza el catálogo) y comprueba títulos y descripciones únicos, title ≤ 60 (salvo la home), descripción de 140 a 160 (por debajo, solo los textos de doc 17 que quedan cortos, `/productos` y Bolik Ultra, y las fichas de los productos de ejemplo; los de Mercadeo llegan por el admin), robots, canónica absoluta sin barra final y que cada `og:image` responda un PNG de 1200 × 630; `/cotizacion` y `/buscar` siguen `noindex` con la imagen de la marca; favicon e ícono de Apple. Unitarias: `buildMetadata` (imagen por defecto, `image: false`), `productMeta` y la regla de `www`.

#### BD-091 · Datos estructurados JSON-LD

**Sprint** S2 · **Días** 0.5 · **Prioridad** Must · **Pista** B · **Depende de** BD-090 · **Docs** 10 §4

Datos que Google y las IA entienden.

**Pasos**

1. Copiar `features/seo/jsonld.tsx` y usarlo en cada plantilla.
2. Validar con la Prueba de resultados enriquecidos y validator.schema.org.

*Nota de BD-060:* `breadcrumbListJsonLd` y `collectionPageJsonLd` (con su `ItemList`) ya existen y los usa `/productos`.

**Criterios de aceptación**

- [ ] 0 errores en las plantillas: home, categoría, ficha, FAQ, dónde comprar.
- [ ] Capturas de la validación adjuntas al ticket.

*Nota de BD-054:* `features/seo/jsonld.tsx` ya existe con `JsonLd` (escapa `<`) y `faqPageJsonLd` (la home publica su `FAQPage`). Este ticket suma los demás tipos (Organization, WebSite, ProductGroup…) sobre esa base.

*Nota de BD-038:* `brand` del `ProductGroup` sale de `Product.brand` (`BRAND_LABELS`), no fijo en Bolik.

**Implementado (BD-091)**

- **Organization** (`organizationJsonLd`) en el layout del sitio: una vez en cada página pública, en el HTML estático. `@id` estable `{sitio}/#organization` (`ORGANIZATION_ID`), `name` Bolik, `legalName`, dirección (`PostalAddress` con la dirección completa en `streetAddress` y país GT: partirla en municipio y departamento sería inventar), teléfono en formato internacional y `sameAs` con las redes que tenga `SiteSetting` (hoy Facebook), todos los datos del pie; `foundingDate` 1966-06 y el logo SVG de la marca.
- **WebSite** (`webSiteJsonLd`) en la home, con `SearchAction` hacia `/buscar?q={search_term_string}` (el buscador responde en el servidor, también sin JS) y el `publisher` por `@id`. Google retiró el cuadro de búsqueda de sus resultados (nov 2024): no da fragmento enriquecido, pero es válido y describe el sitio para Bing y las IA.
- **ProductGroup** revisado contra docs/10 §4: ya cumplía (variantes con `sku`, `color` y `gtin12` solo con verificador válido; marca del producto; GT; sin precios ni reseñas). El `manufacturer` ahora lleva el mismo `@id` y nombre que el `Organization` (Bolik) y la razón social en `legalName`: una sola entidad.
- **Plantillas de otros tickets:** dónde comprar (`Store`), historia (`AboutPage`) y la página de preguntas frecuentes llevan su JSON-LD con BD-080/082, BD-109 y BD-110 (nota en cada uno); el criterio «0 errores» se revisa con lo que hoy existe: home, catálogo, categoría y ficha (FAQ y dónde comprar quedan con BD-110 y BD-080). `/productos` no muestra preguntas, así que no lleva `FAQPage` (no se inventan); las categorías lo publican cuando tienen.
- **Capturas de la validación** (Prueba de resultados enriquecidos y validator.schema.org): **pendientes**. El JSON-LD de cada plantilla, con las URL de producción, se pega en esas herramientas (no hay staging público todavía) y las capturas se adjuntan al Issue #111 antes de cerrarlo.
- **Logo:** el SVG apaisado de la marca. Google lo acepta; cuando Mercadeo entregue un PNG cuadrado (≥ 112 px, junto con `icon.svg` de BD-028), conviene usarlo.
- **Pruebas:** unitarias de `organizationJsonLd` y `webSiteJsonLd` (campos, sin teléfono ni redes vacías, plantilla de búsqueda, sin precios) y del fabricante; E2E (`tests/e2e/seo.spec.ts`): en cada página indexable, cada bloque es JSON válido con `@context`, un solo `Organization` con el mismo `@id`, los tipos de su plantilla (home: WebSite y FAQPage; catálogo y categorías: CollectionPage y BreadcrumbList; fichas: ProductGroup y BreadcrumbList), el fabricante y el publicador apuntan a la organización y nada de precios, ofertas ni reseñas.

#### BD-092 · sitemap.xml y robots.txt

**Sprint** S2 · **Días** 0.25 · **Prioridad** Must · **Pista** B · **Depende de** BD-032 · **Docs** 10 §5

Mapa del sitio con fechas reales y reglas para bots.

**Pasos**

1. Copiar `app/sitemap.ts` y `app/robots.ts`.
2. `robots.txt` con `Disallow: /styleguide` y `Disallow: /admin`; ninguno de los dos en el sitemap (BD-026).

**Criterios de aceptación**

- [ ] El sitemap solo incluye páginas publicadas e indexables.
- [ ] En staging robots bloquea todo.

**Implementado (BD-092)**

- **`/sitemap.xml`** (`src/app/sitemap.ts`, lógica en `features/seo/sitemap.ts`): home, `/productos`, cada categoría publicada y cada ficha visible (publicada, en categoría publicada y con al menos un color publicado, como `catalog-routes.ts`: si no, respondería 404), con URL absoluta y sin barra final. Solo páginas que ya existen: las del pie que llegan en S3 (dónde comprar, escuelas, mayoreo…) entran con su ticket por `STATIC_PAGES` (nota en BD-080, BD-082 y BD-105 a BD-112); los departamentos, con BD-082; las imágenes, con BD-097. Nunca entran `/buscar`, `/cotizacion`, `/styleguide` ni `/admin`.
- **`lastModified` real:** la de cada categoría y ficha (`listSitemapEntries`); `/productos`, la más reciente del catálogo; la home, la más reciente entre contenido y catálogo. Con la fuente de ejemplo no hay fechas y se omite (no se inventa «ahora»).
- **Caché:** los tags de `SITEMAP_TAGS` lo regeneran al momento; `cacheLife("hours")` es el respaldo de docs/10 §5 (antes `max`).
- **`/robots.txt`** (`src/app/robots.ts`, lógica en `features/seo/robots.ts`), según el `APP_ENV` del build. Producción: `Allow: /` con `Disallow` en `/admin`, `/api/` y `/styleguide`, un grupo explícito para los bots de IA de doc 11 §2 (repite los mismos `Disallow`: un bot con grupo propio ignora el de `*`) y `Sitemap:`. Staging: `Disallow: /` sin sitemap. Desarrollo sale igual que producción: es localhost y así Lighthouse CI y la E2E (con `APP_ENV=development`) revisan las reglas reales; con `Disallow: /` la auditoría «is-crawlable» daba 0 y el SEO caía a 0.69. `/buscar` y `/cotizacion` no se bloquean: llevan `noindex, follow` y Google tiene que poder leerlo (docs/10 §2).
- **Pruebas:** unitarias de robots en los tres entornos (bots de IA y utilidades incluidas) y del armado del sitemap (rutas, fechas, sin fecha, dominio); E2E (`seo.spec.ts`): cada URL del sitemap responde 200, `index, follow` y canónica propia, sin repetidas ni utilidades; toda página indexable que enlaza el catálogo está en el sitemap; robots.txt trae las reglas de producción (Disallow, bots de IA y `Sitemap:`).

#### BD-093 · Migas de pan y enlazado interno

**Sprint** S2 · **Días** 0.5 · **Prioridad** Must · **Pista** B · **Depende de** BD-061 · **Docs** 10 §7

Ayuda a usuarios y buscadores a entender la jerarquía.

**Pasos**

1. Componente `Breadcrumbs` visible + `BreadcrumbList`.
2. Bloques de enlaces relacionados (categorías hermanas, productos relacionados, departamentos).

*Nota de BD-060:* `components/layout/breadcrumbs.tsx` ya existe (migas visibles + `BreadcrumbList`); este ticket lo lleva a todas las páginas.

**Criterios de aceptación**

- [ ] Ninguna página pública queda a más de 3 clics de la home.

**Implementado (BD-093)**

- **Migas en todas las páginas salvo la home:** catálogo, categorías y fichas ya las tenían (BD-060 a BD-062); ahora también `/buscar` y `/cotizacion`, sin JSON-LD porque son noindex (`structuredData={false}`). Los tramos comunes («Inicio», «Catálogo Bolik») y el nombre del `<nav>` viven en `content/breadcrumbs.ts` (antes repetidos en `catalog.ts`, `category.ts` y `product.ts`; `catalog.ts`, que va al navegador con la isla de filtros, ya no los lleva). El styleguide muestra el componente en lugar del pendiente.
- **Enlazado (docs/10 §7):** ya estaba: categoría → sus fichas y «Otras categorías»; ficha → su categoría (migas), relacionados, dónde comprar y «Cotizar por mayor»; el pie enlaza cada categoría. Lo que falta depende de páginas de S3 (departamentos, escuelas ↔ kits, mayoreo ↔ empresas): nota en BD-080, BD-082 y BD-105 a BD-112. Los enlaces del header, del pie y de la ficha a esas páginas responden 404 hasta que cada ticket las cree.
- **Criterio (3 clics):** E2E en `seo.spec.ts` que recorre el sitio desde la home por niveles siguiendo sus enlaces internos y exige que cada URL del sitemap quede a 3 clics o menos (hoy: fichas a 2, home → categoría del pie → ficha). Otras E2E: migas de «Inicio» a la página actual (con `aria-current`) en cada página del sitemap, `/buscar` y `/cotizacion`, y la home sin migas; cada ficha enlaza su categoría desde las migas; cada categoría enlaza todas sus hermanas en «Otras categorías»; ningún enlace dice «clic aquí», «aquí», «ver más», «leer más» ni «más información».

#### BD-094 · Redirecciones desde el sitio Joomla

*Decisión del usuario (27 nov 2026):* se hace después de las páginas de contenido (BD-105 a BD-112), para que cada redirección apunte a una página que ya existe y `check:redirects` quede en verde de verdad. El rastreo del sitio actual responde (Joomla con VirtueMart: `/index.php/{menú}`, `option=com_virtuemart` de categoría y producto, `/component/virtuemart/{producto}`). Para el criterio de tráfico hace falta el export de Search Console (Rendimiento → Páginas, 16 meses).

**Sprint** S3 · **Días** 1 · **Prioridad** Must · **Pista** B · **Depende de** BD-046 · **Docs** 10 §6

No perder el posicionamiento ganado por el sitio actual.

**Pasos**

1. Rastrear el sitio actual (Screaming Frog o script) y exportar URLs con tráfico desde Search Console.
2. Completar `features/seo/legacy-redirects.ts` y la tabla `Redirect`.
3. `scripts/check-redirects.mts`: verifica 301 y destino 200.

**Nota de BD-046:** el mapa estático va en el mismo `proxy.ts`, antes de la consulta a la tabla, con las mismas rutas normalizadas (`lib/redirect-path.ts`). El matcher ya incluye extensiones (imágenes viejas); para las que no tienen equivalente, el proxy puede responder 410. El destino sale de `SITE.url` (`NEXT_PUBLIC_SITE_URL`): en staging debe ser la URL de staging, o `check:redirects` terminaría verificando producción.

**Criterios de aceptación**

- [x] 100 % de las URLs con tráfico redirigen a una página equivalente. *Con el rastreo, por decisión del usuario (1 dic 2026); ver abajo.*
- [x] `pnpm check:redirects` en verde.

*Decisiones del usuario (1 dic 2026):* cerrar con el rastreo, sin el export de Search Console (lo que el rastreo no encontró llega como 404 a `NotFoundLog` y se corrige con la tabla `Redirect` desde el admin, BD-123); los productos viejos van a su ficha si está publicada y si no a su categoría; las imágenes de Joomla responden 410.

**Implementado (BD-094)**

- **Inventario:** rastreo de bolik66.com el 1 dic 2026: 170 páginas (unos 25 menús, 67 productos de VirtueMart con alias, URLs por id y copias de «Visión y misión») y 260 imágenes y archivos, en `scripts/data/joomla-urls.txt` (solo direcciones públicas, sin datos de tráfico). Las variantes de orden de las listas (`/by,…/dirDesc`) se resuelven por regla, sin listarlas.
- **Mapa** (`features/seo/legacy-redirects.ts`, función pura): menús, alias de producto, ids de producto y de categoría de VirtueMart. Cada URL da una lista de destinos (la ficha, su categoría y `/productos`); el último es siempre una página fija, nunca una categoría: el perfil `prod` de la semilla despublica las que no tienen productos reales (lo vigila la prueba). Detalle y tabla en docs/10 §6. Cambios frente a la tabla inicial de docs/10: «Estuche escolar» y las tablas van a `tablas-y-estuches` (sin publicar: mientras tanto, `/productos`); `fabik-productos` a `/productos`; los ids 22 y 30 de VirtueMart eran tablas y fluorescentes; el 42 es Bolik Visor.
- **Proxy:** el paso 0, antes de la tabla `Redirect` (mapa en memoria, sin consultar la base en cada petición): 301 al primer destino publicado (`catalogRouteStore.isPublished`, nuevo), con las `utm_*` y `Cache-Control` de una hora; si la lista del catálogo no cargó (`null`), 302 con `no-store` al último destino; 410 con `noindex` a imágenes y archivos. Lo desconocido sigue a la tabla y a la 404.
- **`pnpm check:redirects [--base <url>]`** (`scripts/check-redirects.mts`, lógica en `features/seo/legacy-check.ts`): cada URL del inventario da 301 en un salto, al mismo sitio, al primer destino del mapa que existe (falla si se saltó uno que responde 200), o 410. La E2E `redirecciones.spec.ts` corre la misma comprobación contra el build en CI.

#### BD-095 · Pruebas automáticas de SEO

**Sprint** S3 · **Días** 0.5 · **Prioridad** Must · **Pista** A · **Depende de** BD-090, BD-013 · **Docs** 13 §5

Que nadie rompa el SEO sin darse cuenta.

**Pasos**

1. `seo.spec.ts` y `sin-js.spec.ts` del doc 13.

**Criterios de aceptación**

- [x] Corren en CI y bloquean el PR si fallan.

**Implementado (BD-095)**

- **`seo.spec.ts`** ya cubría metadatos, sitemap, robots, JSON-LD, migas e imágenes (BD-090 a BD-093, BD-097). Suma **encabezados**: en cada página del sitemap y en las de utilidad (`/buscar`, `/buscar?q=ultra` con resultados, `/cotizacion`, la de cotización enviada sin su cookie y la 404), un solo `h1`, que va primero, y ningún salto de nivel (`h2` → `h4`). Ninguna página de hoy tenía un problema. La variante de cotización enviada con el resumen la cubre `cotizacion.spec.ts`.
- **`sin-js.spec.ts`** (nuevo): con el JS apagado, en móvil y en escritorio, recorre cada página del sitemap: un solo `h1`, que se ve; el overlay del splash no se ve; ningún texto de `<main>` con opacidad 0 o `visibility: hidden` salvo lo que se esconde a propósito (`<details>` cerrado, `[hidden]`, `[aria-hidden]`, `<noscript>`, `.js-only`); y **nada llega por streaming**: con Cache Components, lo que queda en un hueco de Suspense viaja en un `<div hidden id="S:…">` que solo el JS pone en su lugar (por eso categorías, fichas, departamentos y legales leen sus params fuera de Suspense). También comprueba el aviso completo de los cuatro formularios con su enlace a WhatsApp. Los detectores se probaron a mano: con `data-reveal-ready` puesto sin JS, encuentra los hitos escondidos de `/nuestra-historia`; un hueco `S:` simulado con texto, también.
- **Bloqueo en CI:** `E2E` ya es un check obligatorio en `develop` y en `master` (con `Calidad`, `Integración`, `Build`, `Artefacto en Windows` y `Lighthouse`); estas pruebas corren dentro de `E2E`.
- `llms.txt` en `seo.spec.ts`: nota en BD-100.

#### BD-096 · Search Console y Bing Webmaster

**Sprint** S5 · **Días** 0.25 · **Prioridad** Must · **Pista** A · **Depende de** BD-152 · **Docs** 10 §8

Dar de alta y enviar el sitemap el día del lanzamiento.

**Pasos**

1. Verificar la propiedad por DNS (con TI).
2. Enviar `sitemap.xml` en ambos.
3. Cambio de dirección no aplica (mismo dominio).

**Criterios de aceptación**

- [ ] Sitemap procesado sin errores en ambos.
- [ ] Inspección de URL de home y ficha: "La URL está en Google" o en cola.

#### BD-097 · SEO de imágenes

**Sprint** S2 · **Días** 0.25 · **Prioridad** Must · **Pista** B · **Depende de** BD-034 · **Docs** 10 §8

Imágenes que también posicionan.

**Pasos**

1. `alt` obligatorio en `ProductImage` (desde el admin).
2. Nombre de archivo descriptivo (`bolik-ultra-azul-1.webp`).
3. Imágenes de producto en el sitemap.

**Criterios de aceptación**

- [ ] Ninguna `<img>` sin `alt` (axe).

*Nota de BD-092:* `SitemapEntriesView.products[].images` llega vacío en las dos fuentes (`server/data/db/source.ts` y `fixtures/source.ts`). Este ticket lo llena con las URL absolutas de las fotos publicadas y `buildSitemap` las pasa en `images` (sitemap de imágenes de Next).

**Implementado (BD-097)**

- **Imágenes en el sitemap:** cada ficha lleva en `<image:image>` sus fotos visibles, las mismas que la galería (generales o de un color publicado; una variante despublicada se lleva las suyas), con la URL absoluta del WebP de 1920 px, que `process-image` siempre genera. Las dos fuentes llenan `SitemapEntriesView.products[].images` y `buildSitemap` las vuelve absolutas sin repetir. Las categorías no tienen foto propia.
- **`alt` obligatorio:** `imageAltSchema()` (`src/lib/image-names.ts`): 1–200 caracteres que describan la foto (ni nombre de archivo ni «foto 1»). Hoy lo usa el esquema del seed (`media.json`); el editor de productos y la biblioteca de medios lo usan con sus mensajes (notas en BD-116 y BD-122). Si en la base una foto queda con `alt` vacío, la capa de datos usa el `defaultAlt` del medio y, si tampoco hay, el texto de docs/17 §5 «{Producto} {color}, vista {n}» con datos reales del producto (`imageAlt`, `content/product.ts`).
- **Nombres descriptivos:** `pnpm import:media` omite las fotos con nombre de cámara, captura o genérico (`isGenericImageName`) y pide la convención de docs/02 (`producto_color_vista.jpg`); `--permitir-nombres` las importa igual. El esquema del seed exige que la clave de cada foto de producto empiece con el slug de su producto (el más largo que encaja: `bolik-ultra-fino-…` no es del Bolik Ultra).
- **Criterio de axe:** E2E (`seo.spec.ts`) que recorre cada página del sitemap con las reglas de imágenes de axe (`image-alt`, `role-img-alt`, `svg-img-alt`, `input-image-alt`, `area-alt`): 0 violaciones. Las miniaturas de la galería y el póster del hero siguen con `alt=""` a propósito (la miniatura está en un enlace con `aria-label`; el póster es decorativo).
- **Pruebas:** unitarias (sitemap de imágenes, `imageAlt`, nombres genéricos y esquema del `alt`, guardias del seed), de integración (las fotos van al sitemap en el orden de la galería; las de un color despublicado no) y E2E (cada imagen del sitemap responde un WebP; axe en todas las páginas del sitemap).

### E9 · IA y automatización de indexación

#### BD-100 · llms.txt y llms-full.txt

**Sprint** S3 · **Días** 0.5 · **Prioridad** Should · **Pista** B · **Depende de** BD-032 · **Docs** 11 §3

Resumen del sitio para asistentes de IA.

**Pasos**

1. Copiar `app/llms.txt/route.ts`; crear `app/llms-full.txt/route.ts`.
2. Cachear con los mismos tags.

**Criterios de aceptación**

- [ ] Responden 200 con `text/markdown`.
- [ ] Cambiar un producto actualiza el archivo.

**Nota de BD-095:** sumar `/llms.txt` y `/llms-full.txt` (200 y `text/markdown`) a `seo.spec.ts`, como pide doc 13 §5.

#### BD-101 · Catálogo público en JSON

**Sprint** S3 · **Días** 0.5 · **Prioridad** Should · **Pista** B · **Depende de** BD-032 · **Docs** 11 §6

Datos de producto legibles por máquinas.

**Pasos**

1. `/api/public/catalog.json` sin precios ni datos internos.
2. Enlazado desde `llms.txt`.

**Criterios de aceptación**

- [ ] El JSON valida contra el tipo `PublicCatalog`.
- [ ] No expone campos internos (prueba).

#### BD-102 · IndexNow

**Sprint** S3 · **Días** 0.5 · **Prioridad** Should · **Pista** B · **Depende de** BD-030 · **Docs** 11 §7

Avisar a Bing y otros apenas cambie algo.

**Pasos**

1. Archivo de clave en `public/`.
2. `features/seo/indexnow.ts` (starter) y `scripts/flush-indexnow.ts`.
3. Llamar `enqueueIndexNow` desde las acciones del admin.

**Criterios de aceptación**

- [ ] Publicar un producto encola sus URLs.
- [ ] El flush marca `enviada` con respuesta 200/202.

#### BD-103 · Datos clave, anclas de FAQ y fechas visibles

**Sprint** S3 · **Días** 0.5 · **Prioridad** Must · **Pista** A · **Depende de** BD-062 · **Docs** 11 §4–5

Contenido fácil de citar.

**Pasos**

1. Bloque "Datos clave" desde `Product.keyFacts`.
2. Cada FAQ con ancla propia.
3. "Actualizado el …" en fichas y FAQs (desde `updatedAt`).

**Criterios de aceptación**

- [ ] Checklist IA del doc 11 §9 completo en ficha y categoría.

#### BD-104 · Canal de IA en analítica y bots en logs

**Sprint** S4 · **Días** 0.25 · **Prioridad** Could · **Pista** B · **Depende de** BD-125 · **Docs** 11 §8

Medir cuánto tráfico llega desde asistentes.

**Pasos**

1. Grupo de canales "IA" en GA4.
2. Consulta de logs de IIS por user-agent de bots de IA (script).

**Criterios de aceptación**

- [ ] El canal aparece en GA4.
- [ ] El script lista visitas de bots por semana.

### E10 · Páginas por público e institucionales

#### BD-105 · Bolik en tu escuela

**Sprint** S3 · **Días** 1 · **Prioridad** Must · **Pista** A · **Depende de** BD-076, BD-020 · **Docs** 06 §3.9

Página con estilo infantil y formulario de visita.

**Pasos**

1. Layout con Baloo 2 y subpaleta infantil.
2. Actividades desde `SchoolActivity`.
3. Formulario de visita (BD-076).

*Nota de BD-076:* montar `<SchoolVisitForm departments whatsappUrl />` (`components/schools/school-visit-form.tsx`) con `listDepartments()` y el enlace general de WhatsApp, como `/styleguide/formularios`; el aviso sin JavaScript de doc 17 §5 va en la página. Al crearla, quitarlo de la vitrina o dejarlo como ejemplo.

**Criterios de aceptación**

- [x] Animaciones lúdicas (A-50…) solo con transform/opacity.
- [ ] Lighthouse ≥ 95. **Desvío aceptado por el usuario (28 nov 2026):** la CI da 0.93 en rendimiento en las 3 corridas (la tercera familia, Baloo 2, en el `h1`, que es el LCP; precargarla solo aquí no se puede: Next la precargaba en todo el sitio). Queda con el tope del resto, 0.90, como en BD-047. Accesibilidad, SEO y buenas prácticas en 1, CLS 0 y 160.0 KB de JS.

**Implementado (BD-105)**

Decisiones del usuario (27 y 28 nov 2026): publicar «Sin costo para la institución» y el paso 4 (validados); «¿La visita tiene costo?»: «No. La visita no tiene costo para la institución.»; la galería oculta hasta tener fotos; **datos de ejemplo** (`sample`, nunca en producción) mientras llegan los reales: las 3 cifras de escuelas (`SCHOOL_STAT_KEYS` en `lib/constants.ts`, fuera de la franja de la home), los 3 kits publicados y activos (`sample_kits_enabled` en `settings.json`, como el WhatsApp de prueba) y tres preguntas de escuelas; el formulario sigue en `/styleguide/formularios` como ejemplo.

- **Página** (`app/(site)/escuelas/page.tsx`, estática): ver docs/06 §3.9. Textos en `content/schools.ts` (doc 17 §4).
- **Compartido con la home:** `ActivityCards` (A-40) y `KidsScribble` (A-41) en `components/schools`; la sección de la home los usa.
- **Formulario diferido** (`school-form-loader.tsx`): 167.2 → 160.0 KB de JS. `FormNoScript` (`components/forms`, textos en `content/forms.ts`) lo comparten `/escuelas` y `/cotizacion`; BD-106 y BD-111 lo suman.
- **Animación:** `.kids-float` (solo `transform`, token `--dur-float` de 5 s de docs/09) con `animation: none` en los dos bloques de movimiento reducido.
- **SEO:** `/escuelas` en `STATIC_PAGES` (fecha del contenido), migas con el `h1` (BD-093) y `BreadcrumbList`. Notas de BD-092 y BD-093, cumplidas.
- **Pruebas:** E2E `escuelas.spec.ts` (h1 en Baloo 2, migas, pasos, actividades, JSON-LD, axe, botón del hero, formulario diferido, envío con folio `ESC`, movimiento reducido del sistema y del sitio, enlace desde la home, 360 px, sin JS); `sitemap.test.ts`.
- **Revisor:** sin bloqueantes. Corregí: la pregunta duplicada (fuera: la home ya la marca), el formulario que pasaba la página de su tope (diferido), las figuras sobre el texto entre `sm` y `lg` (ahora desde `lg`), el orden de secciones de docs/06, el aviso sin JS copiado (componente compartido), el garabato duplicado, `isSchoolStatKey`, la etiqueta de kits, comentarios y pruebas del interruptor de movimiento reducido.
- **Kits activos:** la sección de kits de la home ahora sale (en dev, e2e y fixtures) y también va en `/escuelas`. Su carrusel de móvil recibe el foco (`tabIndex`, axe: `scrollable-region-focusable`, que no se veía con los kits apagados). Su botón y «Familias» del pie llevan a `/kits-escolares`, que no existe hasta BD-108 (como el capítulo «Aula» del hero).
- **Pendiente:** la última miga repite el `h1` («¡Aprender a escribir es una aventura!»), como pide `seo.spec.ts`; el header y el pie la llaman «Escuelas».

*Nota de BD-092:* al crear la página, agregar su ruta a `STATIC_PAGES` (`src/features/seo/sitemap.ts`, con de qué datos sale su fecha) para que entre al sitemap. La E2E de `seo.spec.ts` comprueba que cada URL del sitemap responda 200, con `index` y canónica propia.

*Nota de BD-093:* lleva `<Breadcrumbs>` (`components/layout/breadcrumbs.tsx`) con `breadcrumbsText.home` (`content/breadcrumbs.ts`) y el título de la página. La E2E de `seo.spec.ts` exige migas en cada página del sitemap y que quede a 3 clics o menos de la home. Docs/10 §7: escuelas ↔ kits escolares (BD-108).

#### BD-106 · Mayoreo y distribuidores

**Sprint** S3 · **Días** 0.5 · **Prioridad** Must · **Pista** A · **Depende de** BD-076 · **Docs** 06 §3.10

Información para librerías y solicitud de distribuidor.

**Pasos**

1. Empaques y ventajas, pasos para ser distribuidor, formulario.

*Nota de BD-076:* el formulario es `<DistributorForm departments whatsappUrl />` (`components/forms/distributor-form.tsx`), dentro de `#distribuidor` con el título y el texto de `distributorForm` (`content/forms.ts`); el aviso sin JavaScript va en la página.

**Criterios de aceptación**

- [x] CTA a cotización con tipo "librería" preseleccionado: «Cotizar por mayor» lleva a `/cotizacion?tipo=libreria` (E2E `mayoreo.spec.ts`).

**Implementado (BD-106)**

Decisiones del usuario (28 nov 2026): publicar «Un ejecutivo para tu zona»; **datos de ejemplo** (nunca en producción) mientras Ventas define los reales: 5 ejecutivos por zona (`sample_sales_executives`), 6 productos «más pedidos» (`sample_wholesale_products`) y la compra mínima (FAQ `sample`); «Agregar a mi cotización» agrega una cajilla de 12 del color por defecto (o una unidad sin cajilla).

- **Página** (`app/(site)/mayoreo/page.tsx`, estática): ver docs/06 §3.10. Textos en `content/wholesale.ts` (doc 17 §4).
- **Ajustes nuevos** (`settingsSchema`): `wholesale_products` y `sales_executives` (JSON; el seed comprueba que los productos y departamentos existan), con sus `sample_` para dev, e2e y fixtures (`settingsForProfile`).
- **Botón de las tarjetas** (`components/wholesale/quick-add-button.tsx`): fuera del enlace de la tarjeta; descarga zustand y `addToQuote` al primer toque, como la ficha.
- **Formulario diferido compartido:** `DeferredForm` y `loadOnce` (`components/forms/deferred-form.tsx`) con la lógica que tenía `SchoolFormLoader`; `DistributorFormLoader` reserva su alto medido (73.5 rem hasta `md`, 51 rem desde `md`).
- **SEO:** `/mayoreo` en `STATIC_PAGES` (fecha del contenido y del catálogo), migas con el `h1` (BD-093) y `BreadcrumbList`, `FAQPage`. Notas de BD-092 y BD-093, cumplidas. Lighthouse: `/mayoreo` en la lista, con los topes del resto.
- **Paso 1 del ticket:** «pasos para ser distribuidor» lo cubren «Cómo cotizar» (los 3 pasos de doc 17) y el formulario con su texto; doc 17 no define pasos propios para distribuidores.
- **Pendiente para el admin de ajustes:** validar `sales_executives` con `salesExecutivesSchema` al guardar. Hoy un JSON inválido en la tabla hace fallar `toSiteSettings`, como cualquier ajuste inválido.
- **Medido (Lighthouse local):** 160.0 KB de JS (con `cn` en el botón, que mandaba tailwind-merge al navegador, 169.0), 21 peticiones, accesibilidad, SEO y buenas prácticas en 1, CLS 0. El rendimiento y el LCP los decide la CI (en esta máquina fallan en todas las páginas).
- **Lighthouse de `/cotizacion`** (decisión del usuario, 28 nov 2026): guardia de LCP de 3.5 s, como las fichas. En la CI de este PR su mejor corrida dio 3307 ms con el mismo JS de siempre (174.8 KB); su mediana va de 3.06 a 3.34 s desde el PR #185 (docs/12 §1).
- **Revisor:** sin bloqueantes. Corregí: el enlace de WhatsApp de los beneficios (toda la tarjeta, subrayado, aviso de pestaña nueva), `quote_add` en el botón, slugs, zonas y departamentos repetidos, todas las claves `sample_` fuera de prod, «Blíster» con tilde, fondos alternados según las secciones que salen, el paso «Agrega productos» enlaza al catálogo, `retryableImport` en lugar de un helper nuevo, docs/04 y más pruebas (doble toque, `FAQPage` igual a las preguntas visibles).
- **Pruebas:** E2E `mayoreo.spec.ts` (ver docs/13); unitarias de `DeferredForm`, del botón, de los ajustes (`schema.test.ts`, `profiles.test.ts`, contrato de datos) y `sitemap.test.ts`.

*Nota de BD-092:* al crear la página, agregar su ruta a `STATIC_PAGES` (`src/features/seo/sitemap.ts`, con de qué datos sale su fecha) para que entre al sitemap. La E2E de `seo.spec.ts` comprueba que cada URL del sitemap responda 200, con `index` y canónica propia.

*Nota de BD-093:* lleva `<Breadcrumbs>` (`components/layout/breadcrumbs.tsx`) con `breadcrumbsText.home` (`content/breadcrumbs.ts`) y el título de la página. La E2E de `seo.spec.ts` exige migas en cada página del sitemap y que quede a 3 clics o menos de la home. Docs/10 §7: mayoreo ↔ empresas (BD-107).

#### BD-107 · Empresas y universidades

**Sprint** S3 · **Días** 0.5 · **Prioridad** Must · **Pista** A · **Depende de** BD-072 · **Docs** 06 §3.11

Bolígrafos personalizados con logo.

**Pasos**

1. Proceso, pedido mínimo (`SiteSetting`), CTA a cotización tipo "empresa".

**Criterios de aceptación**

- [ ] El pedido mínimo se edita desde el admin. **Pasa a BD-121** (decisión del usuario, 28 nov 2026): el admin todavía no tiene la pantalla de ajustes. Ya sale del ajuste `min_custom_order` de `SiteSetting`, validado con Zod (`settingsSchema`), y la página lo lee con el tag `settings`: guardarlo desde el admin con `updateTag(TAGS.settings)` lo actualiza.

**Implementado (BD-107)**

Decisiones del usuario (28 nov 2026, plan confirmado): **sin formulario en la página**: el de cotización necesita productos, así que «Cotizar personalizados» lleva a `/cotizacion?tipo=empresa`, como `/mayoreo` (docs/06 §3.11, punto 6); pedido mínimo **de ejemplo** de 500 unidades (`sample_min_custom_order`, nunca en producción) mientras Ventas define el real; el criterio del admin pasa a BD-121; «¿Tienes tu logo listo?» en una **columna nueva**; los usos, **solo con sus títulos**.

- **Página** (`app/(site)/empresas/page.tsx`, estática): ver docs/06 §3.11. Textos en `content/companies.ts` (doc 17 §4); los títulos de sección, con los nombres de docs/06 §3.11.
- **Ajuste:** `min_custom_order` ya existía en `settingsSchema` (`minCustomOrder` en la vista); ahora son unidades de 1 a 9999, lo que cabe en una línea de cotización, con su `sample_min_custom_order` para dev, e2e y fixtures (`settingsForProfile`).
- **FAQ con marcador:** «¿Hacen lapiceros personalizados con logo?» (doc 17 §7) se publica; `fillFaqPlaceholders` (`features/content/faq-placeholders.ts`) llena `{pedidoMinimo}` y quita la pregunta si no hay valor. Lo aplican la capa de datos (`listFaqs`, así ninguna página lo olvida) y `/llms.txt` (`server/data/llms.ts`); los dos, ahora también con el tag `settings`.
- **«¿Tienes tu logo listo?»** (migración `cotizacion_logo`, `QuoteRequest.logoReady`, `LOGO_READY`): en `/cotizacion`, opcional y visible solo con «Empresa» o «Colegio o universidad» (`LOGO_CUSTOMER_TYPES`; oculta y deshabilitada con otro tipo, así no viaja); el borrador la recuerda. La acción la descarta con otro tipo (`withoutStrayLogo` y `companyLogo`). Llega al correo de Ventas (fila «Logo») y a SAP en la primera línea de `notas` (`erpNotes`), sin cambiar el contrato de SMART-K66.
- **Botón de las tarjetas:** `QuickAddButton` acepta `quantity` y `source`; `quickAddItem` (`components/wholesale/quick-add-item.ts`) lo comparten `/mayoreo` (cajilla de 12) y `/empresas` (unidades). En `/empresas` agrega el pedido mínimo.
- **Enlazado** (docs/10 §7): `/empresas` ↔ `/mayoreo` con `RelatedPageLink` al final de cada una.
- **SEO:** `/empresas` en `STATIC_PAGES` (fecha del contenido y del catálogo), migas con el `h1`, `BreadcrumbList` y `FAQPage`. Notas de BD-092 y BD-093, cumplidas. Lighthouse: `/empresas` en la lista, con los topes del resto.
- **En producción, sin pedido mínimo real**, no salen ni «Pedido mínimo» ni la pregunta; sin productos reales de «Artículos publicitarios» (hoy los 3 son de ejemplo), tampoco la sección de productos.
- **Medido (Lighthouse local, las 3 corridas):** `/empresas` 157.1 KB de JS, 21 peticiones, rendimiento 0.94 a 0.95, LCP 2.93 a 3.00 s, accesibilidad, SEO y buenas prácticas en 1, CLS 0. `/cotizacion` sube de 174.8 a 175.0 KB por la pregunta del logo (tope 178) y `/mayoreo` de 160.0 a 160.2 KB (el nombre del botón con la cantidad, `formatNumber`).
- **Revisor:** sin bloqueantes de código (pedía estas mediciones). Corregí: el pedido mínimo hasta 9,999 (lo que cabe en una línea; con más, el botón agregaba menos de lo anunciado); `listFaqs` llena los marcadores en la capa de datos (ninguna página los olvida); un logo de otro tipo o con un valor raro se descarta antes de validar (no bloquea el envío); `useLayoutEffect` para que la pregunta del logo no empuje los campos al llegar con `?tipo=empresa`; el toast con la cantidad en formato es-GT; como mucho 6 productos; el nombre del botón dice cuántas agrega; `quickAddItem` en `features/quote`; los textos de los botones reutilizados; las notas para SAP sin pasar de 2,000; docs/05; y más E2E (la fila «Logo» del correo y el borrador que recuerda el logo).
- **La pregunta del logo también con «Colegio o universidad»** (decisión del usuario, 28 nov 2026): las universidades también personalizan (doc 17 §2).
- **Pruebas:** E2E `empresas.spec.ts` (ver docs/13); unitarias de `fillFaqPlaceholders`, `quickAddItem`, el botón con cantidad, el esquema de la cotización (logo), la acción, el correo, `erpNotes`, los ajustes y el contrato de datos; integración: `logoReady` en SQL Server y en las notas para SAP.

*Nota de BD-092:* al crear la página, agregar su ruta a `STATIC_PAGES` (`src/features/seo/sitemap.ts`, con de qué datos sale su fecha) para que entre al sitemap. La E2E de `seo.spec.ts` comprueba que cada URL del sitemap responda 200, con `index` y canónica propia.

*Nota de BD-093:* lleva `<Breadcrumbs>` (`components/layout/breadcrumbs.tsx`) con `breadcrumbsText.home` (`content/breadcrumbs.ts`) y el título de la página. La E2E de `seo.spec.ts` exige migas en cada página del sitemap y que quede a 3 clics o menos de la home. Docs/10 §7: empresas ↔ mayoreo (BD-106).

#### BD-108 · Kits escolares

*Nota de BD-105:* en dev, e2e y fixtures los 3 kits de ejemplo ya van publicados y activos (`sample_kits_enabled`): la home y `/escuelas` muestran su sección, y su botón, «Familias» del pie y el capítulo «Aula» del hero llevan a `/kits-escolares`, que hoy da 404. Esta página los cierra.

**Sprint** S4 · **Días** 1 · **Prioridad** Should · **Pista** A · **Depende de** BD-070 · **Docs** 06 §3.12

Kits por grado que se agregan completos a la cotización.

**Pasos**

1. Lista de kits desde `Kit` + `KitItem`; precio solo si `priceVisible`.
2. Sin kits publicados: "Próximamente" y `noindex`.
3. "Agregar kit" agrega una línea tipo kit.

**Criterios de aceptación**

- [x] Kits con `published = false` no aparecen ni en sitemap: la página solo muestra los publicados, y sin ninguno (o con `kits_enabled` apagado) dice «Próximamente», lleva `noindex` y sale del sitemap (`kitsIndexable`). Pruebas: `page.test.tsx`, `sitemap.test.ts` y la integración `data-source.test.ts` (despublicar todos los kits la saca).

**Implementado (BD-108)**

Decisiones del usuario (28 nov 2026): «Cotizar para mi colegio» agrega 1 kit y abre `/cotizacion?tipo=colegio`; las librerías de cada kit, con **datos de ejemplo** (solo las 4 tiendas `ejemplo-…`, `sample`: nunca se dice que una librería real vende un kit inventado).

- **Página** (`app/(site)/kits-escolares/page.tsx`, estática): ver docs/06 §3.12. Textos en `content/kits.ts` (doc 17 §4); niveles y contenido, los de la home.
- **Botón** (`components/kits/kit-quote-button.tsx`): descarga zustand y `addToQuote` al primer toque, como `/mayoreo`; `data-event="quote_add"` y `data-source="kits"`.
- **Librerías de cada kit:** `stores` en `kits.json` (el seed valida que existan, sin repetir y sin tiendas de ejemplo en un kit real), `KitStore` en la base y `KitView.stores` (publicadas, por nombre) en las dos fuentes.
- **La cotización acepta kits:** `resolveQuoteItems` resuelve las líneas `kit` contra los kits publicados, con `kits_enabled` encendido (si no, se piden quitar, `staleItems`); `QuoteItem` con `itemType` «kit» y `kitId`; en el correo, sin color ni código («—»); a SAP con `itemCode: null`.
- **SEO:** `/kits-escolares` en el sitemap solo con `kitsIndexable` (fecha del contenido; el tag `kits` lo regenera); migas con el `h1` y `BreadcrumbList`; sin precios en JSON-LD. Notas de BD-092 y BD-093, cumplidas. Lighthouse: `/kits-escolares` en la lista. Con esta página, la nota de BD-105 (los enlaces daban 404) queda resuelta.
- **En producción** hoy dice «Próximamente» (`kits_enabled` en `false` y sin kits reales).
- **Medido (Lighthouse local, las 3 corridas):** `/kits-escolares` 156.8 KB de JS, 21 peticiones, rendimiento 0.91 a 0.92, LCP 3.14 a 3.26 s, TBT 119 a 138 ms, accesibilidad, SEO y buenas prácticas en 1, CLS 0: pasa sus topes. El JS del resto no cambia (`/cotizacion` 175.0 KB); en esta máquina las otras páginas fallan el TBT por la carga, como en BD-106. Decide la CI.
- **Revisor:** sin bloqueantes. Corregí:
  - una sola regla de «kits visibles» (`listVisibleKits`, con los tags `kits`, `stores` y `settings`) para la página, la cotización y el pie («Familias» solo enlaza aquí si hay kits); `listKits` también con `stores`, porque trae sus librerías;
  - el botón ya no queda trabado al volver con «Atrás» (con `cacheComponents` la página se oculta, no se desmonta), no ofrece «Ver cotización» en el toast y solo navega si el kit entró;
  - la copia de la línea guarda lo que contenía el kit;
  - las librerías enlazan a su tarjeta (`#tienda-{slug}` en `StoreCard`) y su lista lleva nombre;
  - `data-item-type="kit"` para la analítica (docs/12 §4), comentarios, el tipo del mapa de kits y más pruebas (perfil prod, cotización llena, volver con «Atrás»).
  - Quedan anotados: la fecha del sitemap es la del contenido (`Kit` no tiene `updatedAt`) y el toast dice «1 kit de Kit …».
- **Pruebas:** E2E `kits.spec.ts` (ver docs/13); unitarias de la página (`page.test.tsx`), el botón, `resolveQuoteItems` con kits (`quote-items.test.ts`), el correo, el seed, el contrato de datos y el sitemap; integración: la línea de kit en SQL Server y hacia SAP, y las dos fuentes con las mismas librerías.

*Nota de BD-092:* al crear la página, agregar su ruta a `STATIC_PAGES` (`src/features/seo/sitemap.ts`, con de qué datos sale su fecha) para que entre al sitemap. La E2E de `seo.spec.ts` comprueba que cada URL del sitemap responda 200, con `index` y canónica propia.

*Nota de BD-093:* lleva `<Breadcrumbs>` (`components/layout/breadcrumbs.tsx`) con `breadcrumbsText.home` (`content/breadcrumbs.ts`) y el título de la página. La E2E de `seo.spec.ts` exige migas en cada página del sitemap y que quede a 3 clics o menos de la home. Docs/10 §7: kits escolares ↔ escuelas (BD-105).

#### BD-109 · Nuestra historia

**Sprint** S4 · **Días** 0.5 · **Prioridad** Should · **Pista** A · **Depende de** BD-044 · **Docs** 06 §3.13

Línea de tiempo desde 1966.

**Pasos**

1. Hitos desde `HistoryMilestone`; solo los verificados muestran fecha exacta.

**Criterios de aceptación**

- [x] Revelado por hito sin CLS: cada hito es su propio `data-reveal`, escalonado, y solo cambian `opacity` y `transform` (`components/history/timeline.tsx`). E2E `historia.spec.ts`: al bajar, el `layout-shift` medido es 0; Lighthouse: CLS 0.

**Implementado (BD-109)**

Decisiones del usuario (28 nov 2026): «Hecho en Guatemala» con **4 pasos de fabricación de ejemplo** (`sample_process_steps`, nunca en producción) mientras Mercadeo escribe los reales; **solo los hitos verificados** (1966 y 2026); CTA final **«Ver productos»**.

- **Página** (`app/(site)/nuestra-historia/page.tsx`, estática): ver docs/06 §3.13. Textos en `content/history.ts` (doc 17 §4).
- **Línea de tiempo compartida** (`components/history/timeline.tsx`): la usan la home y esta página. La línea va en su propio envoltorio `data-reveal` y cada hito en el suyo, sin anidarlos. `suppressHydrationWarning` en ellos: si ya están a la vista al cargar, `RevealObserver` les pone `data-revealed="instant"` antes de hidratar (aviso solo de desarrollo).
- **Ajuste nuevo** `process_steps` (JSON de 2 a 6 pasos, `processStepsSchema`), con su `sample_` para dev, e2e y fixtures.
- **SEO:** `/nuestra-historia` en `STATIC_PAGES` (fecha del contenido), migas con el `h1`, `BreadcrumbList` y `AboutPage` (`aboutPageJsonLd`) con `about` hacia `ORGANIZATION_ID` (nota de BD-091: la ruta está en `expectedTypes` y en las páginas que revisa `seo.spec.ts`). Notas de BD-092 y BD-093, cumplidas. Lighthouse: `/nuestra-historia` en la lista.
- **En producción**, sin pasos reales, «Hecho en Guatemala» muestra solo el texto de la planta (y su póster de ejemplo no llega).
- **Medido (Lighthouse local, las 3 corridas con la máquina tranquila):** `/nuestra-historia` 156.4 KB de JS (con `getImageProps`; con el componente `Image` eran 162.1) y 22 peticiones; con la máquina tranquila (antes del cambio a `getImageProps`): rendimiento 0.94, LCP 3.03 a 3.08 s, TBT 31 a 48 ms, **CLS 0**, accesibilidad, SEO y buenas prácticas en 1. **Corregido tras la CI:** con el componente `Image` de `next/image` en esta página, Turbopack partía un chunk común (el `HeadManagerContext` de Next quedaba aparte) y **todas** las páginas pedían un archivo más: la categoría llegó a 26 (tope 25) y la ficha a 28 (tope 27). El póster usa ahora `getImageProps` + `<img>`, como `product-card` (BD-060): los chunks de la ficha y la categoría vuelven a ser los de develop. En local, la ficha da una petición más que en la CI con y sin este cambio (por el entorno de esta máquina): comparar contra develop, no contra el tope.
- **La home también cambia un poco:** sus hitos ahora entran uno por uno (antes, el bloque entero), como pide A-50 en docs/09 («hitos con A-21»).
- **Revisor:** sin bloqueantes. Corregí: las E2E de CLS y de movimiento reducido ahora parten con la línea de tiempo fuera de la vista y sin revelar (antes podían pasar sin probar nada) y el CLS se mide solo al bajar; «Hecho en Guatemala» va en una columna sin póster (en producción no queda media columna vacía) y no sale sin texto ni pasos; la franja de cifras ya no toma el fondo de la home (`appearanceKey` como prop de `StatsBand`); el caso de `suppressHydrationWarning` queda explicado en `reveal-observer.tsx`; sin `headingLevel`; «inyectamos los cuerpos y capuchones» (sin «puntas») y los 4 textos de ejemplo completos en doc 17; comentario del sitemap; más pruebas (página con datos de producción, máximo de pasos y claves de más).
- **Pruebas:** E2E `historia.spec.ts` (ver docs/13); unitarias de la página (`page.test.tsx`), de `Timeline`, `aboutPageJsonLd`, el ajuste (`schema.test.ts`, `profiles.test.ts`, contrato de datos) y el sitemap.

*Nota de BD-091:* JSON-LD `AboutPage` cuyo `about` apunta al `@id` de la organización (`ORGANIZATION_ID` de `features/seo/jsonld.tsx`; el `Organization` con `foundingDate` 1966-06 ya va en el layout). Agregar la ruta a `expectedTypes` de `tests/e2e/seo.spec.ts`.

*Nota de BD-092:* al crear la página, agregar su ruta a `STATIC_PAGES` (`src/features/seo/sitemap.ts`, con de qué datos sale su fecha) para que entre al sitemap. La E2E de `seo.spec.ts` comprueba que cada URL del sitemap responda 200, con `index` y canónica propia.

*Nota de BD-093:* lleva `<Breadcrumbs>` (`components/layout/breadcrumbs.tsx`) con `breadcrumbsText.home` (`content/breadcrumbs.ts`) y el título de la página. La E2E de `seo.spec.ts` exige migas en cada página del sitemap y que quede a 3 clics o menos de la home.

#### BD-110 · Preguntas frecuentes

**Sprint** S3 · **Días** 0.5 · **Prioridad** Must · **Pista** A · **Depende de** BD-103 · **Docs** 06 §3.14

Todas las FAQs agrupadas.

**Pasos**

1. Acordeón por grupo con anclas; `FAQPage`.

**Criterios de aceptación**

- [x] El contenido de las respuestas está en el HTML aunque el acordeón esté cerrado.

*Nota de BD-091:* un solo `FAQPage` con todas las preguntas que se ven (`faqPageJsonLd`). Agregar la ruta a `expectedTypes` de `tests/e2e/seo.spec.ts`.

*Nota de BD-092:* al crear la página, agregar su ruta a `STATIC_PAGES` (`src/features/seo/sitemap.ts`, con de qué datos sale su fecha) para que entre al sitemap. La E2E de `seo.spec.ts` comprueba que cada URL del sitemap responda 200, con `index` y canónica propia.

*Nota de BD-093:* lleva `<Breadcrumbs>` (`components/layout/breadcrumbs.tsx`) con `breadcrumbsText.home` (`content/breadcrumbs.ts`) y el título de la página. La E2E de `seo.spec.ts` exige migas en cada página del sitemap y que quede a 3 clics o menos de la home.

*Nota de BD-107:* las respuestas pueden traer marcadores (`{pedidoMinimo}`). `listFaqs` (`server/data/content.ts`) ya los llena y quita la pregunta si falta el valor; si esta página lee las FAQs por otro camino, pasarlas por `fillFaqPlaceholders(faqs, faqValues(settings))` (`features/content`). Nunca publicar el marcador tal cual.

**Implementado (BD-110)**

- **Decisiones del usuario (30 nov 2026):** el tema es una **columna nueva** (`Faq.topic`, migración `faq_tema`); las preguntas de General van **al final**; buscador **sí**, con los textos aprobados; cierre con **cotización y WhatsApp**.
- **Tema:** `FAQ_TOPICS` (`lib/constants.ts`): productos · donde-comprar · mayoreo · empresas · escuelas · general, que es también el orden de los grupos y el ancla de cada uno. El seed lo exige (`faqSchema.topic`) y lo toma de la columna «Grupo» de doc 17 §7. La migración deja «general» en las filas que ya existían y el perfil `prod` (que no actualiza filas) rellena solo las que siguen en «general»: un tema cambiado a mano no se pisa. En la base, un tema desconocido se muestra en General.
- **Datos:** `listPublishedFaqs` devuelve el tema (las dos fuentes y el contrato). `listFaqGroups()` (`server/data/content.ts`, tags `faqs`, `settings`, `products` y `categories`) llena los marcadores y agrupa con `groupFaqsByTopic` (`features/content/faq-groups.ts`): un tema sin preguntas no forma grupo (en producción, sin `min_custom_order`, Empresas no sale).
- **Página** (`app/(site)/preguntas-frecuentes/page.tsx`, estática; textos en `content/faq.ts` y el aviso en `feedback.faq`): migas, `h1`, índice de temas, un `h2` por grupo con el acordeón nativo y `#faq-{clave}` en cada pregunta, y el cierre «¿No encontraste tu respuesta?».
- **Buscador y anclas** (`components/faq/faq-search.tsx`, `.js-only`): filtra sin tildes en pregunta y respuesta (`features/content/faq-search.ts`, sin el motor de `/buscar`), oculta preguntas, grupos y su enlace del índice con `hidden`, como `/donde-comprar`. La región `role="status"` espera 300 ms a que se deje de escribir y dice cuántas preguntas quedan (solo para el lector de pantalla; texto aprobado por el usuario) o, sin coincidencias, muestra el aviso. Abre la pregunta del hash al llegar y al cambiarlo; si la búsqueda la ocultaba, la borra y la lleva a la vista. Las claves con guion bajo también sirven de ancla.
- **SEO:** un solo `FAQPage` con todas las preguntas que se ven y `BreadcrumbList`; en `STATIC_PAGES` (`changesWith: ["content", "catalog"]`), `seo.spec.ts` y Lighthouse.
- **Pruebas:** E2E `preguntas-frecuentes.spec.ts` (el criterio con el HTML del servidor, anclas, buscador, 360 px, sin JS y axe); unitarias de la página, el buscador, la agrupación, la búsqueda, el esquema del seed y el contrato; integración del relleno del tema en `prod`.

#### BD-111 · Contacto

**Sprint** S3 · **Días** 0.5 · **Prioridad** Must · **Pista** A · **Depende de** BD-076 · **Docs** 06 §3.15

Datos de contacto y formulario.

**Pasos**

1. Mapa estático (imagen), horarios, teléfono, WhatsApp, formulario.

*Nota de BD-110:* el cierre de `/preguntas-frecuentes` («¿No encontraste tu respuesta?», `content/faq.ts`) lleva hoy Armar mi cotización y WhatsApp; con esta página, sumarle el enlace a `/contacto`.

*Nota de BD-076:* el formulario es `<ContactForm whatsappUrl />` (`components/forms/contact-form.tsx`); el aviso sin JavaScript va en la página.

**Criterios de aceptación**

- [x] Sin librerías de mapa en esta página.

*Nota de BD-092:* al crear la página, agregar su ruta a `STATIC_PAGES` (`src/features/seo/sitemap.ts`, con de qué datos sale su fecha) para que entre al sitemap. La E2E de `seo.spec.ts` comprueba que cada URL del sitemap responda 200, con `index` y canónica propia.

*Nota de BD-093:* lleva `<Breadcrumbs>` (`components/layout/breadcrumbs.tsx`) con `breadcrumbsText.home` (`content/breadcrumbs.ts`) y el título de la página. La E2E de `seo.spec.ts` exige migas en cada página del sitemap y que quede a 3 clics o menos de la home.

**Implementado (BD-111)**

- **Decisiones del usuario (30 nov 2026):** no hay imagen del mapa ni coordenadas verificadas de la planta: «**Cómo llegar**» a Google Maps con la dirección y la imagen desde un **ajuste** (`contact_map_image`) cuando Mercadeo la suba; sin ella, sin mapa ni hueco. Títulos «**Escríbenos**» y «**Visítanos**». En el cierre de `/preguntas-frecuentes`, «**Escríbenos un mensaje**». **Tope propio de JS de 170 KB** para `/contacto` (el resto: 165): la página existe para su formulario, que va justo debajo del hero y se descarga al cargar aunque se difiera (React Hook Form y el cliente de Server Actions, ~12 KB; diferido midió 167.0 KB).
- **Página** (`app/(site)/contacto/page.tsx`, estática; textos en `content/contact.ts`): migas, `h1` «Hablemos», la descripción de doc 17 §6 y los accesos rápidos; «Escríbenos» con el formulario de BD-076 **directo** (diferirlo no ahorraba nada y dejaba un hueco mientras llegaba: así viene en el HTML, sin CLS) y su aviso sin JS; «Visítanos» con razón social, dirección, teléfono `tel:`, horario y WhatsApp de los ajustes (el NAP del pie), «Cómo llegar» (`features/contact/directions.ts`, `maps_click`) y el mapa si hay imagen (`getImageProps` + `<img>`).
- **Datos:** ajuste `contact_map_image` (clave de `MediaAsset`; el seed exige que esté en `media.json`), `SiteSettings.contactMapImage`, `DataSource.getMediaImage(key)` en las dos fuentes y el contrato, y `getContactMapImage()` (`server/data/content.ts`, tags `settings` y `content`).
- **SEO:** `ContactPage` hacia la organización (`contactPageJsonLd`, que comparte armado con `aboutPageJsonLd`) y `BreadcrumbList`; en `STATIC_PAGES` (`changesWith: ["content"]`), `seo.spec.ts` (la descripción aprobada de 132 caracteres entra en las excepciones) y Lighthouse, con su propio bloque de 170 KB.
- **Pruebas:** E2E `contacto.spec.ts` (el criterio: ni peticiones de librerías o teselas de mapa, ni iframe, ni contenedor de Leaflet; el formulario en el HTML del servidor; el camino feliz; 360 px, sin JS y axe); unitarias de la página (con y sin mapa, con y sin WhatsApp), de «Cómo llegar», del `ContactPage`, del ajuste y del contrato.

#### BD-112 · Páginas legales

**Sprint** S3 · **Días** 0.25 · **Prioridad** Must · **Pista** A · **Depende de** BD-040 · **Docs** 06 §3.18

Privacidad, términos y cookies.

**Pasos**

1. `/legal/[slug]` desde BD (texto entregado por Legal).

**Criterios de aceptación**

- [x] Enlazadas desde el footer y los formularios.

*Nota de BD-092:* al crear la página, agregar su ruta a `STATIC_PAGES` (`src/features/seo/sitemap.ts`, con de qué datos sale su fecha) para que entre al sitemap. La E2E de `seo.spec.ts` comprueba que cada URL del sitemap responda 200, con `index` y canónica propia.

*Nota de BD-093:* lleva `<Breadcrumbs>` (`components/layout/breadcrumbs.tsx`) con `breadcrumbsText.home` (`content/breadcrumbs.ts`) y el título de la página. La E2E de `seo.spec.ts` exige migas en cada página del sitemap y que quede a 3 clics o menos de la home.

**Implementado (BD-112)**

- **Decisiones del usuario (30 nov 2026):** no hay texto de Legal: el equipo redacta un **borrador para Legal** que no se publica en producción hasta que lo apruebe; los textos son **Markdown en el repo** (doc 06 §3.18), no en la base como decía el paso 1; van **las tres** páginas (privacidad, términos y cookies); bajo el botón de enviar de los formularios, «**Al enviar aceptas la Política de privacidad.**», sin casilla.
- **Textos** (`src/content/legal/{privacidad,terminos,cookies}.md`): cabecera validada con Zod (`features/legal/documents.ts`: título, descripción de 140 a 160, fecha y `status: borrador | aprobado`). Los borradores describen solo lo que el sitio hace hoy, revisado en el código (y corregido tras el revisor): los campos de cada formulario, la IP como hash (HMAC), el acuse de la cotización a quien deja su correo, el equipo que atiende cada solicitud (Ventas, o las bandejas de escuelas y distribuidores si se configuran), el sistema de gestión solo con la conexión activa, `bolik_quote`, `bolik_quote_form`, `bolik_cotizacion` (5 folios, 7 días), `bolik_splash`, la cookie del panel (8 h) y los clics salientes sin cookies. GA4 y Clarity van en futuro («cuando activemos…»). **Para Legal:** la razón social está marcada «(validar)» en doc 17; la retención de 24 meses es la política de docs/03 (`QuoteRequest` tiene columnas `utm*` y `landingPath` que nada llena: el texto no las menciona); el borrado automático todavía no existe; no se nombran encargados (correo, alojamiento) ni se citan leyes.
- **Página** (`app/(site)/legal/[slug]/page.tsx`, estática; textos de la plantilla en `content/legal-page.ts`): migas, `h1`, «Actualizado el {fecha}» (a mediodía en Guatemala: nunca el día anterior por UTC) y el texto (`components/legal/legal-text.tsx`, Server Component, sin HTML crudo). Borrador: con el aviso en desarrollo y staging; «Próximamente.», `noindex` y fuera del sitemap en producción (`isLegalPublished`). Otro slug, 404 real en `proxy.ts` (`features/legal/slugs.ts`, sin Zod: con Cache Components la página ya habría salido con 200). Sin publicar, la metadata no lleva la descripción del borrador (tampoco en Open Graph) y las migas van sin `BreadcrumbList`. `lib/markdown.ts` solo acepta `##` y `###` (un `#`, un encabezado con formato o un ancla vacía o repetida fallan al construir) y deja como texto un enlace que no sea interno, `https:` ni `mailto:` (también `/\otro-sitio`). `next.config` incluye los `.md` en el standalone.
- **Enlaces:** el pie suma «Cookies»; `components/forms/privacy-notice.tsx` va bajo el botón de cotización, escuelas, distribuidores y contacto. Los altos reservados de los formularios diferidos se volvieron a medir: escuelas 83.5 rem hasta `md` y 61 rem desde `md` (antes decía `sm`, pero el formulario cambia en `md`, y el alto ya no coincidía), distribuidores 76.75 y 54.25 rem.
- **SEO:** `BreadcrumbList`; el sitemap recibe las páginas publicadas con la fecha de su cabecera (`listPublishedLegalPages`, `buildSitemap(…, legalPages)`); `seo.spec.ts` y Lighthouse (`/legal/privacidad`).
- **Para decidir antes de producción:** con los textos en borrador, «Al enviar aceptas la Política de privacidad» de los formularios enlaza a una página que dice «Próximamente.». Legal debería aprobar al menos la de privacidad antes del lanzamiento.
- **Pruebas:** E2E `legal.spec.ts` (también el aviso bajo el botón de cada formulario, contados por página, y que los diferidos de `/escuelas` y `/mayoreo` lleguen por el ancla sin CLS a 360 y 768 px); unitarias del proxy, de `listPublishedLegalPages` en producción (ninguna al sitemap), del Markdown (enlaces inseguros, HTML como texto, `#` prohibido), de la cabecera y los tres archivos del repo, de la página (borrador y aprobado, en desarrollo y en producción, 404), de `LegalText` y del sitemap.

### E11 · Panel administrativo

#### BD-114 · Acceso al admin (iron-session)

**Sprint** S2 · **Días** 1 · **Prioridad** Must · **Pista** B · **Depende de** BD-030 · **Docs** 03 §8, 01 ADR-08

Inicio de sesión seguro para el equipo interno.

**Pasos**

1. Copiar `starter/src/server/auth/*`.
2. `/admin/login` con server action, bloqueo tras 5 intentos.
3. `requireRole()` en cada página y acción; `proxy.ts` redirige sin cookie.
4. Script `pnpm admin:create` para el primer usuario.
5. `canViewStyleguide()` (`src/server/auth/styleguide-access.ts`) suma la sesión de admin: en producción /styleguide se ve con sesión (BD-026).

**Criterios de aceptación**

- [ ] Sin sesión, `/admin/*` redirige a login.
- [ ] Rol `ventas` no puede editar productos (prueba).
- [ ] Cookie `httpOnly`, `secure`, `sameSite=lax`.

**Implementado (BD-114)**

- **Sesión:** `iron-session` 9.0.1 (`src/server/auth/session.ts`): `{ userId, role }` cifrado con `SESSION_SECRET` en la cookie `bolik_admin`, 8 h (la cookie vence un minuto antes que el sello). Atributos (`adminCookieOptions`, `src/lib/admin-access.ts`): `httpOnly`, `sameSite=lax`, `secure` en staging y producción (en desarrollo y en la E2E, sobre http, el navegador no la guardaría) y `path=/`, no `/admin`, para que `/styleguide` la lea en producción. Una cookie vencida, dañada o de otra clave se lee como sesión vacía.
- **Guardias** (`src/server/auth/guards.ts`): `requireRole(...ADMIN_PERMISSIONS.x)` al inicio de cada página y acción; `checkRole` devuelve el resultado sin redirigir. Leen el usuario de la base en cada petición: desactivarlo, bloquearlo o cambiarle el rol se aplica al momento; manda el rol de la base, no el de la cookie. Sin sesión, al login con `?siguiente=`; vencida, con `&vencida=1`; sin permiso, a `/admin?sin-permiso=1`. No se usa `forbidden()` de Next: sigue experimental en Next 16. Los permisos por sección son la tabla de docs/06 §4 (`ADMIN_PERMISSIONS`).
- **Login** (`/admin/login`, acción `login` en `features/admin/actions.ts`, lógica en `server/auth/login.ts`): Zod en el servidor; bcrypt corre siempre (con un hash de relleno si el correo no existe) y el error es el mismo, sin revelar qué correos existen; al quinto intento fallido, bloqueo de 15 minutos registrado en `AuditLog` (`lock`). La condición «no bloqueada» va en la misma escritura del intento y del acceso correcto (`updateMany`): una ráfaga de intentos a la vez no se salta el bloqueo, cuenta solo hasta el quinto y una contraseña correcta que llega mientras otro intento bloqueaba no entra ni lo levanta. Un correo que no existe también «se bloquea» al quinto intento (contador en memoria por hash del correo) y el login tarda al menos 600 ms: ni el mensaje ni el tiempo delatan qué correos están registrados. El contador de fallos no vence: 4 fallos viejos más uno nuevo bloquean (decisión; BD-124 puede reiniciarlo). Un acceso correcto reinicia el contador, guarda `lastLoginAt` y se registra (`login`, IP en hash). La ruta de vuelta solo acepta rutas del admin (`safeAdminNext`). Es un `<form action>` de servidor, **sin isla de cliente** (decisión del usuario, 21 nov 2026): con un componente cliente en el admin, Turbopack partía el JS común de las páginas públicas en dos archivos (+~1.5 KB transferidos y una petición más), y `/buscar` y la ficha pasaban de 170 KB y la ficha de 26 peticiones. El navegador pide los campos (`required`, `type="email"`) y la acción valida con Zod; un error vuelve al login con `?error=invalid|locked|unavailable` y la ruta de vuelta, nunca el correo (no queda escrito tras un error y no hay estado «Entrando…»). Con `DATA_SOURCE=fixtures` responde que el panel no está disponible. Sin JavaScript el login no se ve: el admin va dentro de un `<Suspense>` (lee la cookie) y el contenido llega oculto hasta que corre el JS. Textos aprobados en docs/17 §5 (`content/admin.ts` y `feedback.admin`).
- **Proxy:** sin la cookie, `/admin/*` (menos el login) responde 307 al login con la ruta de vuelta y `X-Robots-Tag: noindex`; con cookie pasa la ruta en `x-bolik-path` (para que `requireRole` vuelva a ella). Una cookie inventada pasa el proxy y la rechaza la página: con Cache Components la respuesta ya empezó (200) y la redirección va en el HTML, sin el contenido.
- **`/admin` provisional:** saludo y «Cerrar sesión» hasta el dashboard de BD-115 (nota en ese ticket).
- **`pnpm admin:create`** (`scripts/admin-create.mts`): correo, nombre, rol y contraseña sin eco (12 caracteres a 72 bytes); no cambia un correo que ya existe; `--remoto` fuera de `_Dev`/`_Test` (docs/15 §12.5).
- **Styleguide:** en producción, sin la cookie, `proxy.ts` responde la 404 real (el layout decide dentro de un `<Suspense>` y ahí la respuesta ya saldría con 200); con cookie, `canViewStyleguide()` valida la sesión. En desarrollo y staging se ve directo, también sin JS. `proxy.ts` quita la cabecera `x-bolik-path` si la manda el cliente fuera del admin.
- **Pruebas:** unitarias (permisos: `ventas` no entra a `products`; ruta de vuelta segura, incluso con `..`; atributos de la cookie); integración contra SQL Server (`tests/integration/admin-auth.test.ts`: entrar, mismo error para correo inexistente y contraseña errónea, bloqueo al quinto intento aun con la contraseña correcta, inactivo, rol de la base, cookie dañada, cerrar sesión); E2E (`tests/e2e/admin.spec.ts`, sin base): redirección sin cookie con la ruta de vuelta, cookie inventada rechazada, login `noindex` con un h1 y axe, intento fallido que vuelve al login con el aviso y la ruta de vuelta, sin el correo en la URL; avisos de sesión vencida y cerrada. **Excepción a la definición de terminado §6:** entrar de punta a punta en la E2E (camino feliz) espera a que la CI tenga una base en ese job: `test.fixme` en `admin.spec.ts` que apunta a BD-131; mientras tanto lo cubre la integración con cookies y redirección simuladas.

#### BD-115 · Layout del admin y dashboard

**Sprint** S3 · **Días** 1 · **Prioridad** Must · **Pista** A · **Depende de** BD-114 · **Docs** 06 §4, 12 §6

Panel con indicadores principales.

**Pasos**

1. Menú lateral/inferior, encabezado con usuario.
2. Tarjetas del doc 12 §6 (consultas directas, sin caché).

**Criterios de aceptación**

- [ ] Carga del dashboard < 1 s con datos de prueba.

*Nota de BD-114:* la sesión y las guardias ya existen: cada página llama a `requireRole(...ADMIN_PERMISSIONS.x)` (`src/server/auth/guards.ts`, permisos de docs/06 §4 en `src/lib/admin-access.ts`) y devuelve el usuario (nombre y rol para el encabezado). `/admin` es un inicio provisional (saludo y «Cerrar sesión», acción `logout`); este ticket lo reemplaza por el dashboard. El layout del admin ya envuelve las páginas en `<Suspense>` (leer la cookie las hace dinámicas). **Presupuesto:** medido en BD-047, una isla del admin sin Server Actions (menú, avisos, botones) no cambia el JS público; una que llama a una Server Action desde el cliente (`useActionState`) suma una petición en cada página pública (+0.3 KB). Los topes de KB ya tienen margen; la ficha está en su tope de 26 peticiones: enviar los formularios con `<form action={…}>` desde el servidor (como el login) o decidir subir ese tope. Medir con `pnpm lhci` al agregarla. Los avisos de sesión vencida, sesión cerrada y sin permiso se muestran hoy en la página (`role="status"`); con el `FeedbackHost` del admin pasan a toast (docs/08: `admin.sessionExpired`, `admin.forbidden`, `admin.loggedOut`).

#### BD-116 · Editor de productos

**Sprint** S3 · **Días** 2.5 · **Prioridad** Must · **Pista** B · **Depende de** BD-115, BD-034 · **Docs** 06 §4

Crear y editar fichas completas sin tocar código.

**Pasos**

1. Tabs del doc 06 §4; SKU y código de barras solo lectura.
2. Subir y ordenar imágenes con `alt` obligatorio.
3. Guardar → `updateTag` + `enqueueIndexNow` + `AuditLog`.
4. Vista previa de Google (título y descripción).

**Criterios de aceptación**

- [ ] Publicar un producto lo muestra en el sitio en < 1 min sin redeploy.
- [ ] Toast en cada guardado; confirmación al despublicar.

**Nota de BD-031:** despublicar en lugar de borrar (productos, variantes, FAQs, tiendas, hitos y actividades): `pnpm db:seed --profile prod` vuelve a crear lo que falte por su clave natural.

**Nota de BD-034:** subir imágenes con `processImage` (`server/media/process-image.ts`) y `saveMediaAsset` (`server/data/media.ts`); su `MediaError` (`too-large`, `unsupported`, `too-many-pixels`, `invalid-folder`) va a un mensaje de `feedback.ts` (HEIC de iPhone: «guárdala como JPEG»). Cualquier otro error es del disco o de la base. Al guardar `ProductImage`, las fuentes de datos dejan de devolver `image: null`: armar el `ImageView` (`src` = `/media/` + `key`, ancho, alto, `blurDataUrl`, `alt`) en `db/source.ts` y en los JSON de ejemplo.

*Nota de BD-097:* el `alt` de cada foto se valida con `imageAltSchema()` (`src/lib/image-names.ts`): 1–200 caracteres y que describa la foto (ni nombre de archivo ni «foto 1»). Pásale los mensajes de `admin.altMissing` (docs/08, matriz de feedback): sin `alt` no deja publicar. El mensaje para un `alt` que no describe la foto (`generic`) no existe todavía: sale de docs/17 o se agrega a `feedback.ts` en este ticket, no se escribe en el componente. Al agregar, quitar u ordenar fotos, actualizar el `updatedAt` del producto: la fecha del sitemap (que ya lleva las fotos) sale de ahí. Mientras tanto, una foto con `alt` vacío en la base sale con el respaldo de docs/17 §5 («{Producto} {color}, vista {n}», `imageAlt` en `server/data/product-images.ts`).

#### BD-117 · Categorías y FAQs

**Sprint** S3 · **Días** 0.5 · **Prioridad** Must · **Pista** A · **Depende de** BD-115 · **Docs** 06 §4

Textos SEO de categorías y preguntas frecuentes.

**Pasos**

1. CRUD con orden por arrastre.

**Criterios de aceptación**

- [ ] Cambios invalidan los tags correctos.

**Nota de BD-031:** `Faq.key` es obligatoria y única: el formulario la genera con `slugify` de la pregunta (y no la cambia al editar).

#### BD-118 · Tiendas

**Sprint** S4 · **Días** 1 · **Prioridad** Must · **Pista** B · **Depende de** BD-115 · **Docs** 06 §4

Mantener el localizador al día.

**Pasos**

1. CRUD, marcar verificada, elegir ubicación en mapa.
2. Importar/exportar CSV.

**Criterios de aceptación**

- [ ] Importar 200 tiendas en < 10 s con reporte de errores por fila.

#### BD-119 · Bandeja de cotizaciones

**Sprint** S3 · **Días** 1.5 · **Prioridad** Must · **Pista** B · **Depende de** BD-115, BD-073 · **Docs** 06 §4, 07 §2.9

Ventas atiende cotizaciones desde un solo lugar.

**Pasos**

1. Tabla por estado con filtros; detalle con líneas; asignar, cambiar estado, notas.
2. Reintentar envío a SAP; exportar CSV.

**Criterios de aceptación**

- [ ] Cambiar estado registra `AuditLog`.
- [ ] Exportación con tildes correctas en Excel (UTF-8 con BOM).

#### BD-120 · Bandejas de escuelas, distribuidores y mensajes

**Sprint** S4 · **Días** 0.5 · **Prioridad** Must · **Pista** B · **Depende de** BD-119 · **Docs** 06 §4

Mismo patrón que cotizaciones.

**Pasos**

1. Reutilizar la tabla y el detalle genéricos.

**Criterios de aceptación**

- [ ] Estados y exportación funcionan en las 3 bandejas.
- [ ] Los registros de los formularios (escuelas, distribuidores, contacto) se ven en su bandeja (de BD-076).

*Nota de BD-076:* las tablas son `SchoolVisitRequest`, `DistributorApplication` (con `nit`; `branches` y `monthlyVolume` quedan vacíos desde la web) y `ContactMessage`. Los correos internos ya enlazan a `/admin/escuelas/{id}`, `/admin/distribuidores/{id}` y `/admin/mensajes/{id}` (`adminRequestUrl`).

*Nota de BD-112:* el borrador de `src/content/legal/privacidad.md` no menciona el panel porque hoy no hay bandejas. Con este ticket, sumar que las solicitudes también se ven en el panel interno.

#### BD-121 · Contenido, apariencia y ajustes

**Sprint** S4 · **Días** 1.5 · **Prioridad** Must · **Pista** B · **Depende de** BD-115, BD-050 · **Docs** 06 §4

Hero, cifras, historia, actividades, fondos por sección y ajustes.

**Pasos**

1. Formularios de contenido con "Ver en el sitio".
2. Apariencia: fondo por sección con vista previa.
3. Ajustes: WhatsApp, teléfonos, redes, correos, splash on/off, pedido mínimo.

*Nota de BD-031:* `HistoryMilestone.key` y `SchoolActivity.key` son obligatorias y únicas: el formulario las genera con `slugify` del título.

*Nota de BD-054 y BD-056:* las claves de la home son ~~`home.hero`~~ (desde BD-057 el hero de bienvenida tiene fondo navy fijo y no lee apariencia: el relevo con el splash necesita el mismo color; no mostrar la clave en el admin), `home.stats`, `home.solutions`, `home.catalog`, `home.spotlight`, `home.schools`, `home.wholesale`, `home.where`, `home.kits`, `home.history`, `home.faq` y `home.final-cta` (la sección de video por capítulos no tiene fondo editable: su fondo es el póster o navy). Guardar la apariencia llama a `updateTag(TAGS.appearance)`; así se cumple el criterio pendiente de BD-054 («cambiar el fondo en el admin se refleja en la home tras guardar»). El tono se deduce del fondo: el formulario no necesita pedirlo.

*Nota de BD-112:* los textos legales no se editan aquí: son Markdown en el repo (decisión del usuario), y aprobarlos es cambiar `status: borrador` por `aprobado` en su cabecera con un PR.

*Nota de BD-111:* la imagen del mapa estático de `/contacto` se elige aquí (`contact_map_image`, una imagen de la biblioteca de medios, con su `defaultAlt`: sin él saldría como decorativa); guardar llama a `updateTag(TAGS.settings)`. Reemplazar o cambiar el alt de una imagen en la biblioteca debe invalidar `TAGS.content`, como con los pósters del hero. Si Ventas verifica las coordenadas de la planta, «Cómo llegar» puede usarlas (`features/contact/directions.ts`).

*Nota de BD-110:* el tema de cada FAQ (`Faq.topic`, uno de `FAQ_TOPICS`) se elige aquí al crear o editar la pregunta; guardar llama a `updateTag(TAGS.faqs)`. Desde entonces el admin manda: quitar el relleno de `prisma/seed/seed.ts` (el `updateMany` del tema en `create-only`), que solo cubre las filas anteriores a la migración `faq_tema`.

*Nota de BD-109:* los pasos de «Hecho en Guatemala» de `/nuestra-historia` se editan aquí (`process_steps`, validar con `processStepsSchema` al guardar), y la verificación de los hitos (`HistoryMilestone.isVerified`): solo los verificados se publican.

*Nota de BD-106 y BD-107:* los ajustes de `/mayoreo` y `/empresas` se editan aquí: `wholesale_products`, `sales_executives` (validar con `salesExecutivesSchema` al guardar) y `min_custom_order` (pedido mínimo de los personalizados, unidades de 1 a 9999, lo que cabe en una línea de cotización). Guardar llama a `updateTag(TAGS.settings)`. Así se cumple el criterio pendiente de BD-107 («el pedido mínimo se edita desde el admin»).

**Criterios de aceptación**

- [ ] Apagar el splash desde ajustes lo desactiva en la siguiente visita.
- [ ] El pedido mínimo de `/empresas` se edita desde ajustes y la página lo muestra tras guardar (criterio de BD-107).

#### BD-122 · Biblioteca de medios

**Sprint** S4 · **Días** 0.5 · **Prioridad** Must · **Pista** B · **Depende de** BD-034, BD-115 · **Docs** 06 §4

Subir y reutilizar imágenes y videos.

**Pasos**

1. Grilla con búsqueda; subida con progreso; validación de tipo y tamaño.

**Criterios de aceptación**

- [ ] Archivo inválido → mensaje amable; nunca se guarda.

**Nota de BD-034:** la subida reutiliza `processImage` y `saveMediaAsset`; la misma foto con el mismo nombre da la misma clave (no se duplica ni se reescribe). El procesamiento usa todos los núcleos unos segundos: si compite con el sitio, limitar con `sharp.concurrency()`. Videos y PDF no pasan por sharp: necesitan su propio camino. Desde BD-050 la ruta `/media` de Node sirve también `video/*.mp4` (con `Range`), pero con caché de un día porque sus nombres no llevan hash.

**Nota de BD-050:**
- Al subir un video, ponerle un hash en el nombre, como a las imágenes. Así los videos pueden ir con caché de un año, que es lo que ya hace IIS con todo `/media`; sin hash, un video reemplazado seguiría viéndose viejo.
- Cambiar un `MediaAsset` (alt, medidas, archivo) debe invalidar `TAGS.content`: el póster del hero se resuelve desde ahí.

*Nota de BD-097:* al subir, el nombre del archivo da el de la imagen publicada: rechazar los de cámara o genéricos con `isGenericImageName()` (`src/lib/image-names.ts`, el mismo que usa `pnpm import:media`) y pedir la convención de docs/02 (`producto_color_vista.jpg`). El `defaultAlt` del medio se valida con `imageAltSchema()`.

#### BD-123 · Redirecciones y 404

**Sprint** S4 · **Días** 0.5 · **Prioridad** Must · **Pista** B · **Depende de** BD-046, BD-115 · **Docs** 10 §6

Corregir enlaces rotos sin desplegar.

**Pasos**

1. CRUD de `Redirect`; lista de 404 frecuentes con "Crear redirección".

**Criterios de aceptación**

- [ ] Una redirección creada funciona de inmediato.

**Nota de BD-046:** el mapa de redirecciones vive en memoria y se recarga cada 60 s. Es una sola instancia por proceso (en `globalThis`), así que la acción del admin puede llamar `redirectStore.invalidate()` de `server/seo/redirects.ts`, que lanza una carga nueva y descarta la que estuviera en curso: funciona de inmediato con una sola instancia de Node (doc 15). Validar `fromPath`/`toPath` con `lib/redirect-path.ts` (destino interno). La lista de 404 sale de `NotFoundLog`.

**Nota de BD-094:** el mapa estático de Joomla (`features/seo/legacy-redirects.ts`) corre antes que la tabla: una fila de `Redirect` cuyo `fromPath` ya resuelve el mapa (`/index.php/boligrafos`, `/images/…`) nunca se usa. El formulario debería avisarlo (con `resolveLegacy`). Las URLs viejas que el mapa no conoce sí llegan a la tabla.

#### BD-124 · Usuarios, auditoría y sincronización

**Sprint** S4 · **Días** 0.5 · **Prioridad** Should · **Pista** B · **Depende de** BD-114, BD-036 · **Docs** 06 §4

Administración del propio panel.

**Pasos**

1. CRUD de usuarios y roles, desbloquear.
2. Bitácora filtrable.
3. Historial de `SyncRun` y "Sincronizar ahora".

*Nota de BD-077:* «desbloquear» limpia el bloqueo por cuenta (base), no el límite de 10 intentos por IP en 15 minutos, que vive en la memoria del proceso: si alguien sigue viendo el aviso tras desbloquearlo, es ese límite (el log lo dice: «demasiados intentos fallidos desde la misma IP»). Decidir aquí si «desbloquear» también lo vacía o la interfaz lo explica.

**Notas de la revisión de BD-030**

- Las reglas de borrado protegen el historial (`NoAction`): un admin con auditoría, notas o cotizaciones asignadas no se borra, se desactiva (`active = false`). Lo mismo aplica a categorías, tiendas, kits y productos con referencias: el admin despublica y, si alguien intenta borrar, captura `P2003` con un mensaje de `src/content/feedback.ts`.

**Criterios de aceptación**

- [ ] Solo el rol admin ve estas vistas.

*Nota de BD-114:* desbloquear es poner `failedLogins = 0` y `lockedUntil = null` en `AdminUser` (los escribe `server/data/admin-users.ts`); el bloqueo se registra en `AuditLog` con `action = "lock"`. Crear usuarios ya se puede con `pnpm admin:create`. Desactivar (`active = false`) o cambiar el rol se aplica en la siguiente petición: `requireRole` lee el usuario de la base. Pendiente: cerrar sesión o cambiar la contraseña no revoca una cookie robada (iron-session no guarda estado; vale hasta 8 h). Agregar `sessionVersion` en `AdminUser`, guardarla en la sesión y compararla en `getActiveAdmin`, con un botón «Cerrar todas las sesiones». Valorar también que `failedLogins` venza tras 15 minutos sin fallos.

### E12 · Analítica e integración SAP

#### BD-125 · GA4, Clarity y función track()

**Sprint** S3 · **Días** 0.5 · **Prioridad** Must · **Pista** A · **Depende de** BD-040 · **Docs** 12 §4

Medición sin afectar la velocidad.

**Pasos**

1. `features/analytics/track.ts`; GA4 con `@next/third-parties`; Clarity con `lazyOnload`.
2. Solo en producción (`APP_ENV`).

**Criterios de aceptación**

- [ ] Ningún script de analítica en el JS inicial bloqueante.
- [ ] Eventos visibles en DebugView.

*Nota de BD-112:* el borrador de `src/content/legal/cookies.md` ya describe GA4 y Clarity con sus cookies. Al conectarlos, revisar que el texto siga siendo cierto (qué cookies, para qué) y decidir con el usuario y Legal si hace falta un aviso de consentimiento.

*Nota de BD-075:* `track(event, params)` ya existe en versión mínima: deja el evento en `window.dataLayer` (sin scripts ni red) y omite los parámetros sin valor. Aquí se conecta GA4 a esa cola y se suma `/api/beacon` para los clics salientes. Ya lo usa `quote_submit` (`components/quote/quote-form.tsx`).

#### BD-126 · Web Vitals de usuarios reales

**Sprint** S3 · **Días** 0.25 · **Prioridad** Must · **Pista** A · **Depende de** BD-125 · **Docs** 12 §5

Saber cómo carga el sitio en teléfonos reales.

**Pasos**

1. `web-vitals.tsx` con `useReportWebVitals` → evento `web_vital`.

**Criterios de aceptación**

- [ ] LCP, INP, CLS y TTFB llegan a GA4 con la ruta.

*Nota de BD-055:* la meta de LCP ≤ 2.0 s de la home (BD-055 y BD-056) se comprueba aquí, con el p75 móvil de usuarios reales: en Lighthouse la home tiene una guardia de 3.2 s (docs/12 §1).

#### BD-127 · Eventos de analítica en toda la interfaz

**Sprint** S4 · **Días** 0.5 · **Prioridad** Must · **Pista** B · **Depende de** BD-125 · **Docs** 12 §4

Completar la tabla de eventos.

**Pasos**

1. Agregar `track()` en cada punto del doc 12 §4.
2. Prueba E2E que intercepta `track` y valida nombres.

*Nota de BD-054:* el CTA final de la home marca `data-event="quote_open"` sin `lines`: el parámetro se toma del store de la cotización al registrar el evento.

**Criterios de aceptación**

- [ ] 25 eventos implementados sin datos personales.

#### BD-128 · Conexión real con SMART-K66

**Sprint** S4 · **Días** 1 · **Prioridad** Should · **Pista** B · **Depende de** BD-035 · **Docs** 05 §9

Cuando TI publique la API, activar el modo real.

**Pasos**

1. Probar contrato con TI en staging.
2. `ERP_MODE=smartk66`; `scripts/retry-erp.ts` para pendientes.

*Nota de BD-038:* confirmar con SMART-K66 el nombre de cada marca en SAP (`BRAND_ERP_NAMES`) y los valores de `presentacion` (doc 05 §8, `PACKAGING_CODES` ampliados).

**Criterios de aceptación**

- [ ] Una cotización de staging crea el prospecto en SAP de pruebas.
- [ ] Si la API no está lista, queda en `noop` y el ticket pasa a Fase 1.1.

**Nota de BD-035:** el contrato del doc 05 §8 es una propuesta; la API real de SMART-K66 vive en K66-APPS bajo `/k66api/api/` (`ERP_BASE_URL`): ajustar rutas y campos en `server/erp/smartk66.ts` y sus pruebas, y confirmar con TI que respeta `Idempotency-Key`. `scripts/retry-erp.ts` reenvía con `sendQuoteToErp` las cotizaciones `pendiente` y define el límite de intentos (`erpAttempts`) a partir del cual pasan a `error`.
- La tarea solo toma `pendiente` con `erpAttempts > 0` o creadas hace más de unos minutos (las nuevas las está mandando su `after()`), sale de inmediato si `getErpGateway().mode === "noop"` (si no, todas pasarían a `omitida`), usa su propio cliente con `retries: 0` (`sendQuoteToErp(id, gateway)`), corta el lote en el primer `unavailable` y nunca corre dos veces a la vez: con SMART-K66 caído, cada envío con reintentos tarda hasta ~36 s.
- Con `unauthorized` (clave vencida) todas fallan igual: avisar a operación y reponerlas a `pendiente` cuando se cambie la clave.
- Pendiente de acordar con TI: `Retry-After` en 429/503, y si el prospecto lleva `unitLabel` y `municipality` (hoy no viajan; las líneas de kit van sin `itemCode`).

### E13 · Calidad y pruebas

#### BD-130 · Completar pruebas unitarias e integración

**Sprint** S4 · **Días** 1.5 · **Prioridad** Must · **Pista** B · **Depende de** BD-073, BD-116 · **Docs** 13 §3–4

Cobertura de lo que puede romperse.

**Pasos**

1. Implementar las tablas del doc 13 §3 y §4 que falten.

**Criterios de aceptación**

- [ ] Cobertura ≥ 80 % en `src/lib` y `src/features`.
- [ ] Suite de integración < 3 min.

#### BD-131 · Suite E2E de flujos críticos

**Sprint** S4 · **Días** 1.5 · **Prioridad** Must · **Pista** A · **Depende de** BD-075, BD-080 · **Docs** 13 §5

Los flujos que generan negocio, probados en móvil y escritorio.

**Pasos**

1. Todos los archivos de la tabla del doc 13 §5.

**Criterios de aceptación**

- [ ] Todos los `@critico` en verde en Pixel 7, iPhone 14 y escritorio.

#### BD-132 · Revisión de accesibilidad manual

**Sprint** S4 · **Días** 0.5 · **Prioridad** Must · **Pista** A · **Depende de** BD-131 · **Docs** 13 §6

Lo que axe no detecta.

**Pasos**

1. Recorrido con teclado y lector de pantalla; zoom 200 %.

**Criterios de aceptación**

- [ ] Hallazgos corregidos o documentados con ticket.

#### BD-133 · Regresión visual de /styleguide

**Sprint** S4 · **Días** 0.5 · **Prioridad** Should · **Pista** A · **Depende de** BD-026 · **Docs** 13 §8

Detectar cambios visuales no deseados.

**Pasos**

1. `tests/visual/styleguide.spec.ts` con capturas por sección en móvil y escritorio.

**Criterios de aceptación**

- [ ] Corre en CI; un cambio de color en un token hace fallar la prueba.

#### BD-134 · Auditoría final de rendimiento

**Sprint** S4 · **Días** 1 · **Prioridad** Must · **Pista** A · **Depende de** BD-055, BD-121 · **Docs** 12

Cumplir los presupuestos con contenido real.

**Pasos**

1. Lighthouse en staging con datos y medios reales.
2. WebPageTest móvil desde Latinoamérica.

**Criterios de aceptación**

- [ ] Todas las páginas cumplen el doc 12 §1–2.

#### BD-135 · QA manual en dispositivos

**Sprint** S4 · **Días** 1.5 · **Prioridad** Must · **Pista** A · **Depende de** BD-131 · **Docs** 13 §9

Probar como lo hará la gente.

**Pasos**

1. Checklist del doc 13 §9 en los dispositivos mínimos.
2. Registrar y corregir hallazgos.

**Criterios de aceptación**

- [ ] Checklist firmado en el ticket; 0 errores bloqueantes.

### E14 · Despliegue y operación

#### BD-140 · Servidor de producción

**Sprint** S3 · **Días** 1 · **Prioridad** Must · **Pista** B · **Depende de** BD-016 · **Docs** 15 §2–4

IIS + Node listos para el tráfico real (con TI).

**Pasos**

1. Mismo esquema que staging: servicio `BolikDigital`, sitio IIS, TLS, HTTP/2, compresión, `/media` estático.
2. Usuario de Windows con permisos mínimos.

**Criterios de aceptación**

- [ ] El servicio se reinicia solo tras un fallo y tras reiniciar Windows.

#### BD-141 · Pipeline de despliegue

**Sprint** S3 · **Días** 1 · **Prioridad** Must · **Pista** B · **Depende de** BD-014, BD-140 · **Docs** 15 §5

Desplegar con un solo comando y poder volver atrás.

**Pasos**

1. Agente de build dentro de la red interna (el build lee la BD); un build por entorno.
2. Script `deploy.ps1`: copiar artefacto a `releases/<fecha>`, `prisma migrate deploy`, cambiar enlace `current`, reiniciar servicio, prueba de humo.
3. Conservar las 5 últimas versiones; `rollback.ps1` (doc 15 §8).

**Criterios de aceptación**

- [ ] Despliegue a staging en < 5 min.
- [ ] Volver a la versión anterior en < 2 min.

#### BD-142 · Cabeceras de seguridad y CSP

**Sprint** S3 · **Días** 0.5 · **Prioridad** Must · **Pista** B · **Depende de** BD-004 · **Docs** 15 §6

Proteger el sitio sin romper la analítica.

**Pasos**

1. Cabeceras y CSP del doc 15 §6 en `next.config.ts` (primero como Report-Only en staging).
2. HSTS en IIS.
3. Revisar la consola en todas las plantillas con GA4, Clarity y el mapa activos.
4. Agregar un destino de reportes (`Reporting-Endpoints` + `report-to`) o pasar a `Content-Security-Policy`, y quitar la excepción de `KNOWN_CONSOLE_ERRORS` en `tests/e2e/helpers.ts` (Safari avisa que una Report-Only sin `report-to` no tiene efecto; visto en BD-013).
5. Si `script-src` deja `'unsafe-inline'` (nonce o hashes), agregar el `sha256` del script de `<head>` (`HEAD_SCRIPT` de `src/app/head-script.ts`, constante): sin él no corre ni la clase `js` ni el splash (BD-043). Igual con `NOT_FOUND_BEACON` (`src/app/not-found-beacon.ts`, el registro de 404 de BD-046). Las páginas estáticas no pueden llevar nonce.

**Criterios de aceptación**

- [ ] securityheaders.com: nota A.
- [ ] Sin errores de CSP en consola.

#### BD-143 · Respaldos y prueba de restauración

**Sprint** S4 · **Días** 0.5 · **Prioridad** Must · **Pista** B · **Depende de** BD-140 · **Docs** 15 §7

Poder recuperar datos y medios.

**Pasos**

1. Respaldos de BD (DBA) y de `D:\bolik\media` (robocopy nocturno).
2. Restaurar en staging y verificar.

**Criterios de aceptación**

- [ ] Restauración documentada con tiempos reales.

#### BD-144 · Monitoreo y alertas

**Sprint** S4 · **Días** 0.5 · **Prioridad** Must · **Pista** B · **Depende de** BD-140 · **Docs** 15 §9

Enterarse antes que los usuarios.

**Pasos**

1. `/api/health` (app + BD).
2. Monitor de disponibilidad cada minuto con alerta por correo/Teams.
3. Rotación de logs.

**Criterios de aceptación**

- [ ] Detener el servicio genera alerta en < 3 min.

#### BD-145 · Tareas programadas

**Sprint** S4 · **Días** 0.5 · **Prioridad** Must · **Pista** B · **Depende de** BD-102, BD-036 · **Docs** 15 §10

Procesos que corren solos.

**Pasos**

1. Programador de tareas de Windows: `flush:indexnow` (10 min), `sync:catalog` (diario 5:30), `retry:erp` (15 min), limpieza de logs.

**Notas de la revisión de BD-030**

- Retención de 24 meses (docs/05): anonimizar `QuoteRequest`, `SchoolVisitRequest`, `DistributorApplication` y `ContactMessage` (nombre, teléfono, correo, organización, notas y mensaje). `contactName`/`name` son NOT NULL: se reemplazan por un texto, no por NULL. Agregar `anonymizedAt` y un índice por `createdAt` para la purga. `OutboundClick`: conservar 18 meses.

**Criterios de aceptación**

- [ ] Cada tarea registra su resultado; fallas generan alerta.

**Nota de BD-046:** incluir la limpieza de `NotFoundLog` (por ejemplo, borrar las rutas con pocas visitas y sin verse en 90 días): el registro en lote limita las filas nuevas por lote, no el tamaño de la tabla.

**Nota de BD-035:** `retry:erp` cada 15 min con candado (no dos a la vez) y las reglas de la nota de BD-128.

### E15 · Lanzamiento e hipercuidado

#### BD-150 · Importar contenido final

**Sprint** S4 · **Días** 1 · **Prioridad** Must · **Pista** B · **Depende de** BD-121 · **Docs** 16

Cargar textos, fotos y tiendas entregados por las otras áreas.

**Pasos**

1. Importar por script o admin; verificar con checklist de datos (códigos, teléfonos, direcciones).

**Criterios de aceptación**

- [ ] 0 textos de ejemplo en producción (búsqueda de "lorem", "ejemplo", "XXXX").

*Nota de BD-097:* `pnpm import:media` omite las fotos con nombre de cámara o genérico (`IMG_4521.jpg`, «WhatsApp Image…», `foto1.jpg`) y pide la convención de docs/02: `producto_color_vista.jpg` (por ejemplo `bolik-ultra_azul_punta.jpg`). Pedírsela a Mercadeo con la entrega; `--permitir-nombres` las importa igual.

*Nota de BD-069:* faltan la foto de la caja verde del marcador permanente de punta redonda y la del marcador de pizarra Bolik solo (hoy su foto principal es la caja).

*Nota de BD-078:* falta la foto de la caja azul del marcador permanente recargable. El costado de la caja del marcador de pizarra recargable dice «REFILABLES» (con una L) y el frente, «Refillables»: confirmar si el empaque impreso lo trae así. Confirmar también la advertencia de esa caja (en la foto no se lee) y qué tintas de recarga se venden: «Tinta para recargar» es solo para pizarra, en negro y azul.

*Nota de BD-085:* pedir la foto original del estuche de marcadores lavables de punta fina (la actual parece retocada y su letra pequeña no se lee bien) y confirmar su código de barras (`759364662064`). En ella se ven 11 tonos, con el negro repetido; la ficha dice 12 colores, como la fila F23 del catálogo. Faltan los códigos de barras del metalizado dorado y del plateado, y las fotos del lavable grueso (ficha F22). Confirmar si el metalizado se vende en caja, como en la foto, o en estuche, como dice el Excel.

#### BD-151 · Ensayo general del corte

**Sprint** S4 · **Días** 0.5 · **Prioridad** Must · **Pista** B · **Depende de** BD-141, BD-094 · **Docs** 16 §3–5

Practicar el lanzamiento completo en staging.

**Pasos**

1. Seguir el runbook del doc 16 §5 cronometrando cada paso.

**Criterios de aceptación**

- [ ] Runbook ajustado con tiempos reales.

#### BD-152 · Lanzamiento

**Sprint** S5 · **Días** 0.5 · **Prioridad** Must · **Pista** A · **Depende de** BD-151, BD-135, BD-143, BD-144 · **Docs** 16

Poner el sitio nuevo en www.bolik66.com.

**Pasos**

1. Criterios go/no-go del doc 16 §4 (viernes 8).
2. Runbook del doc 16 §5 (lunes 11 de enero, 6:00).

**Criterios de aceptación**

- [ ] Checklist post-lanzamiento del doc 16 §6 completo.

#### BD-153 · Hipercuidado (2 semanas)

**Sprint** S5 · **Días** 2 · **Prioridad** Must · **Pista** B · **Depende de** BD-152 · **Docs** 16 §7

Vigilar y corregir rápido después del lanzamiento.

**Pasos**

1. Revisión diaria: errores, 404, Search Console, Web Vitals, cotizaciones, correos.

**Criterios de aceptación**

- [ ] Errores críticos resueltos en < 24 h.
- [ ] Reporte de cierre al final de la semana 2.

#### BD-154 · Retrospectiva y backlog de Fase 2

**Sprint** S5 · **Días** 0.25 · **Prioridad** Should · **Pista** A · **Depende de** BD-153 · **Docs** 01

Aprender y ordenar lo que sigue.

**Pasos**

1. Retrospectiva técnica; pasar Could y pendientes a Fase 2.

**Criterios de aceptación**

- [ ] Backlog de Fase 2 priorizado.

## 7. Escenario de un solo desarrollador: el núcleo

El núcleo suma **74.25 días** (96 tickets): con dos desarrolladores es el plan de contingencia si algo se atrasa; con uno solo es el alcance mínimo para lanzar. Se posponen a las semanas 2–4 después del lanzamiento:

| Ticket | Qué se pospone | Mientras tanto |
|---|---|---|
| BD-003 | Ganchos de git: Husky, lint-staged y commits convencionales | — |
| BD-027 | Logo e ilustraciones | — |
| BD-036 | Sincronización del catálogo con SAP | catálogo inicial por seed; SAP en Fase 1.1 |
| BD-063 | Ficha: medidas, relacionados y dónde comprar | — |
| BD-064 | PDF de ficha técnica | — |
| BD-081 | Mapa y "cerca de mí" | — |
| BD-097 | SEO de imágenes | — |
| BD-100 | llms.txt y llms-full.txt | — |
| BD-101 | Catálogo público en JSON | — |
| BD-102 | IndexNow | — |
| BD-104 | Canal de IA en analítica y bots en logs | — |
| BD-108 | Kits escolares | — |
| BD-109 | Nuestra historia | — |
| BD-117 | Categorías y FAQs | categorías y FAQs se editan con seed/SSMS |
| BD-118 | Tiendas | tiendas se cargan con script de importación CSV |
| BD-120 | Bandejas de escuelas, distribuidores y mensajes | — |
| BD-121 | Contenido, apariencia y ajustes | contenido de home y ajustes por seed; splash se apaga por variable |
| BD-122 | Biblioteca de medios | — |
| BD-123 | Redirecciones y 404 | redirecciones nuevas por seed |
| BD-124 | Usuarios, auditoría y sincronización | — |
| BD-126 | Web Vitals de usuarios reales | — |
| BD-128 | Conexión real con SMART-K66 | — |
| BD-133 | Regresión visual de /styleguide | — |
| BD-145 | Tareas programadas | solo `flush:indexnow` si BD-102 entra |

Si a la mitad de S2 la ruta crítica va atrasada más de 3 días, se activa el núcleo: los tickets de esta tabla salen del sprint y pasan al backlog post-lanzamiento.

## 8. Ritual semanal (15 minutos)

- **Lunes:** elegir los tickets de la semana (respetando dependencias); revisar dependencias externas.
- **Diario:** mover tickets en el tablero; avisar bloqueos el mismo día.
- **Viernes:** desplegar a staging, correr Lighthouse y E2E completos, demo corta de lo terminado.
