# 08 · Styleguide

El estilo base es el de la demo aprobada ("Color Block Escolar"): fondo blanco, bloques de color sólido por sección, títulos en Bricolage Grotesque, texto en DM Sans, esquinas redondeadas, trazos de tinta como detalle gráfico y una sola sección infantil.

Archivos de referencia: `starter/src/styles/tokens.css`, `motion.css`, `backgrounds.css`, `starter/src/app/globals.css` y `starter/src/content/feedback.ts`.

## 1. Fundamentos

### Breakpoints (mobile first)

| Nombre | Desde | Uso típico |
|---|---|---|
| base | 0 | Diseño principal (360–430 px) |
| `sm` | 640 px | Celulares grandes en horizontal |
| `md` | 768 px | Tablets: 2 columnas |
| `lg` | 1024 px | Laptops: menú completo, 3–4 columnas |
| `xl` | 1280 px | Ancho máximo del contenedor |

Se diseña y prueba primero a **360 px**. Ninguna página hace scroll horizontal. Margen lateral mínimo 16 px (`--gutter`).

### Grilla y espacios
- Contenedor `container-site`: máx. 1280 px, margen lateral `--gutter`.
- Espaciado vertical entre secciones: `--section-y` (64 → 104 px).
- Espacios internos múltiplos de 4 px. Grupos de elementos con `gap` (flex/grid), nunca márgenes sueltos.
- Lectura: párrafos con `max-width: 65ch`.

### Superficies

| Superficie | Fondo | Borde | Radio | Sombra |
|---|---|---|---|---|
| Tarjeta estándar | `--paper` | 2 px `--line` | `lg` (22) | ninguna; `md` al hover |
| Tarjeta de color (mayoreo) | color sólido | ninguno | `xl` (28) | ninguna |
| Nota adhesiva (soluciones, BD-086) | color sólido, con franja de pegamento | ninguno | ninguno; esquina doblada | capa desenfocada detrás de la hoja |
| Tarjeta infantil | color kids | ninguno | 28 | `--shadow-kids` + rotación ±1.5° |
| Bloque destacado | `--soft` | ninguno | `xl` | ninguna |
| Modal / drawer | `--paper` | ninguno | `xl` (arriba en bottom sheet) | `lg` |
| Input | `--paper` | 2 px `--line-control` (3:1 sobre blanco, WCAG 1.4.11) → `--blue` al foco | `md` | ninguna |

Regla: el borde, la sombra y el radio grande se usan para separar **un** objeto; no todo lleva sombra.

## 2. Componentes

Cada componente vive en `src/components/ui` (primitivas) o en su carpeta de dominio, con variantes por `class-variance-authority`. Todos tienen estados: **normal, hover, presionado, foco, deshabilitado, cargando** (cuando aplica).

### Botón `Button`

| Variante | Fondo / texto | Uso |
|---|---|---|
| `primary` | `--blue` / blanco | Acción principal sobre fondo claro |
| `accent` | `--yellow` / `--ink` | Acción principal sobre fondo oscuro (hero, navy) |
| `dark` | `--ink` / blanco | Alternativa sobria |
| `outline` | transparente / `--heading`, borde 2 px | Secundario; sigue el tono de la sección (tinta sobre claro, blanco sobre oscuro) |
| `ghost-light` | transparente / blanco, borde blanco | Secundario sobre oscuro |
| `whatsapp` | `--whatsapp` / blanco | Solo WhatsApp |
| `link` | sin fondo / `--blue` | Acciones terciarias |

Tamaños: `sm` 40 px (solo admin y desktop), `md` **48–52 px** (por defecto), `lg` 56 px. Ancho completo en móvil para CTAs de formulario. **Todo botón lleva ícono (BD-029):** el de su acción a la izquierda (`startIcon`, o el primer hijo en un enlace con `buttonVariants`); la navegación genérica («ver más», «ver ficha»), en cualquier variante, la flecha a la derecha (`endIcon` o último hijo). Es decorativo (`aria-hidden`): el nombre accesible es el texto. Al cargar, el spinner reemplaza al ícono inicial. **Cargando:** el texto se mantiene, aparece un spinner de 16 px y el botón queda deshabilitado (sin cambiar de ancho). Presionado: `scale(.97)` (A-03).

### Otros componentes

| Componente | Descripción breve |
|---|---|
| `IconButton` | 48 × 48, `aria-label` obligatorio, badge opcional (contador de cotización con A-05 "pop") |
| `Chip` | Etiqueta redonda; variantes por línea de producto; versión seleccionable (`aria-pressed`) |
| `Badge` | Estados en admin (nueva, en proceso, ganada…) con color semántico **y texto** |
| `Card` / `ProductCard` / `CategoryCard` / `KitCard` / `StoreCard` | Tarjetas con imagen 1:1 o 4:3, título, meta y acción; toda la tarjeta es un enlace (un solo `<a>`). `ProductCard` (BD-019): al pasar el mouse o enfocarla se dibuja un trazo de crayón y el borde toma el color de la línea; al presionar sale tinta de la flecha (docs/09, A-37 y A-38) |
| `Input`, `Select`, `Textarea`, `Checkbox`, `RadioGroup` | Con `Label`, texto de ayuda y mensaje de error (`aria-describedby`, `aria-invalid`) |
| `Stepper` | − / número / +, mínimo 1, valores sugeridos por presentación |
| `ColorSwatches` | Selección de color con círculo, nombre y SKU; `role="radiogroup"` |
| `PackSelector` | Presentaciones (blister x1/x3/x5, cajilla, fardo) como `radiogroup` |
| `Tabs` | Propio (patrón WAI-ARIA, sin Radix): todos los paneles en el HTML y visibles sin JS (los inactivos se ocultan con la clase `js` de `<html>`); en móvil se convierten en acordeón con los mismos paneles (BD-025) |
| `Accordion` | `<details>` nativo (sin JS, contenido en el HTML, la búsqueda del navegador lo abre) para FAQs; ícono + que rota a × (A-35) (BD-025) |
| `Sheet` / `Drawer` | Radix Dialog en modo lateral o inferior (A-08); lado `auto`: abajo en móvil, derecha desde md |
| `Dialog` / `Popover` | Radix Dialog (A-09) y Radix Popover |
| `FriendlyDialog` | Diálogo de éxito, error o confirmación (ver §4) |
| `Toaster` | `sonner` configurado con colores y posición (abajo al centro bajo 1024 px, sobre la barra de acciones; abajo a la derecha desde 1024 px, sobre el botón de WhatsApp) |
| `Breadcrumbs` | Con JSON-LD `BreadcrumbList` generado del mismo arreglo |
| `Section` | Contenedor de sección con `background` y `tone` configurables (§3) |
| `EmptyState` | Ilustración pequeña SVG, título, texto y acción |
| `Skeleton` | Bloques con brillo (A-70) para contenido que carga en cliente |
| `InlineAlert` | Mensajes dentro de formularios (info, éxito, advertencia, error) |
| `StatCounter` | Cifra con conteo animado al entrar en pantalla (A-20) |
| `StatsBand` | Franja de marca: textos cortos con ícono, tres a la vez, con bordes ondulados y un trazo de crayón sobre cada unión (A-39). Al entrar se escribe sola con `BandCrayon` (A-24) y cada ícono reacciona al mouse (A-25), BD-049. Los colores corren sin parar por los trazos (A-26) y, con mouse, el crayón es el cursor y deja una línea que se difumina (`BandFrame`, A-27), BD-079. Las seis frases se turnan de tres en tres (`band-rotation.ts`, A-28) con un botón de pausa que dice lo que hará (`PlayPauseIcon`, el mismo del video de la home), BD-087. El trazo es el de `ProductCard`: regla compartida «Trazo de crayón» de `motion.css`; cada uso pone su forma (`--crayon-shape`) y su lugar (BD-059) |
| `VideoHero`, `ChapterTabs` | Hero con capítulos (doc 09) |
| `DimensionDiagram` | SVG con cotas interactivas + tabla accesible |
| `Timeline` | Hitos con línea que se dibuja (A-50) |
| `WhatsAppSheet` | Vista previa del mensaje, copiar y abrir WhatsApp |

### Formularios (patrón único)

```text
Label (siempre visible, 15 px, 700)
[ Input 52 px, borde 2 px ]
Ayuda opcional (14 px, --muted)
⚠ Error (14 px, --danger, ícono + texto) → aria-live
```

- Validación con Zod compartida cliente/servidor (`features/*/schemas.ts`), armada con las piezas de `lib/form-schemas.ts` (teléfono GT, correo, NIT, cantidad y `withPhoneOrEmail`). Los mensajes salen de `feedback.forms.errors`.
- Componentes (`components/ui`): `Field` (etiqueta, ayuda y error, une `aria-describedby` y `aria-invalid` con su hijo), `Input`, `Textarea`, `Select` nativo, `Checkbox`, `RadioCards` (radios nativos en tarjetas), `PhoneInput` (+502) y `QuantityStepper`. El hijo directo de `Field` debe ser el control: con un `Controller` de React Hook Form, `Field` va dentro de su `render`.
- Valida al salir del campo y al enviar. En error: borde rojo + mensaje + `shake` sutil del campo (A-04) solo al enviar.
- Botón de envío nunca deshabilitado por "formulario inválido": se deja enviar y se muestran los errores (más claro para el usuario).
- Honeypot: campo `website` oculto con CSS (no `display:none` en el input directamente; dentro de un contenedor fuera de pantalla), `tabIndex={-1}`, `autoComplete="off"`.

<a id="fondos"></a>

## 3. Fondos

Presets definidos en `backgrounds.css` y asignables por sección desde el admin (`SectionAppearance`):

`paper` · `soft` · `dots` · `grid` · `lines` · `ink` · `brand` · `navy` · `sun`

```tsx
// src/components/layout/section.tsx
import type { BACKGROUND_PRESETS } from "@/lib/constants";
type Preset = (typeof BACKGROUND_PRESETS)[number];

export function Section({
  id, background = "paper", tone, className, children,
}: { id?: string; background?: Preset; tone?: "light" | "dark"; className?: string; children: React.ReactNode }) {
  const resolvedTone = tone ?? (["brand", "navy"].includes(background) ? "dark" : "light");
  return (
    <section id={id} data-bg={background} data-tone={resolvedTone} className={className} style={{ paddingBlock: "var(--section-y)" }}>
      <div className="container-site">{children}</div>
    </section>
  );
}
```

En la página: `const look = await getSectionAppearance("home.solutions")` → `<Section background={look.backgroundPreset}>`. Si no hay registro, se usa el valor por defecto del código.

<a id="matriz-de-feedback"></a>

## 4. Matriz de feedback

**Cada acción tiene una respuesta.** Tipos:
- **Toast:** confirmaciones rápidas que no interrumpen (3–5 s, con acción opcional "Deshacer" o "Ver").
- **FriendlyDialog:** momentos importantes (envío de solicitud, error que bloquea, confirmación destructiva).
- **Inline:** errores de campo, estados vacíos, avisos dentro de la página.

| Acción | Feedback | Tipo | Texto (`feedback.ts`) |
|---|---|---|---|
| Agregar a cotización | Toast + contador con "pop" + botón "Ver cotización" | Toast | `quote.added` |
| Cambiar cantidad | Número se actualiza; total con transición | Inline | — |
| Quitar línea | Línea sale con A-36 + "Deshacer" (6 s): con el drawer abierto, aviso dentro del drawer (el modal deja inerte el toast); si se cierra antes, pasa a toast | Inline + Toast | `quote.removed` |
| Enviar cotización (cargando) | Botón con spinner, campos bloqueados | Inline | `quote.sending` |
| Cotización enviada | Diálogo de éxito con folio y check animado (A-60) | Dialog | `quote.sent` |
| Error al enviar | Diálogo con "Intentar de nuevo" y "Enviar por WhatsApp" (la cotización no se pierde) | Dialog | `quote.failed` |
| Formulario con errores | Mensajes por campo, foco en el primero, toast suave | Inline + Toast | `forms.invalid` |
| Límite de envíos | Diálogo con alternativa WhatsApp | Dialog | `forms.rateLimited` |
| Solicitud de visita escolar | Diálogo festivo con confeti ligero | Dialog | `forms.schoolSent` |
| Solicitud de distribuidor | Diálogo de éxito | Dialog | `forms.distributorSent` |
| Mensaje de contacto | Diálogo de éxito | Dialog | `forms.contactSent` |
| Error al enviar una solicitud o un mensaje | Diálogo con "Intentar de nuevo" y "Escribir por WhatsApp" (lo escrito sigue en el formulario) | Dialog | `forms.failed`, `forms.contactFailed` |
| Abrir WhatsApp | Sheet con vista previa del mensaje | Sheet | — |
| Copiar mensaje | Toast "Mensaje copiado" (o "Selecciona y copia" si el portapapeles falla) | Toast | `whatsapp.copied` |
| Cambiar color en ficha | Imagen con crossfade, SKU actualizado (anunciado con `aria-live`) | Inline | — |
| Buscar sin resultados | Estado vacío con sugerencias | Inline | `catalog.noResults` |
| Filtros sin resultados | Estado vacío + "Quitar filtros" | Inline | `catalog.filtersEmpty` |
| Dónde comprar: buscar una tienda sin resultados (BD-080) | Estado vacío + "Quitar filtros" (quita la búsqueda y el departamento; el foco pasa al conteo) | Inline | `stores.filtersEmpty` |
| Preguntas frecuentes: buscar (BD-110) | Oculta preguntas, grupos y su enlace del índice; con resultados, el conteo solo para el lector de pantalla; sin resultados, aviso (sin botón: el campo de búsqueda se borra con su ×). La región espera 300 ms a que se deje de escribir | Inline | `faq.count`, `faq.noResults` |
| Dónde comprar: departamento sin tiendas (BD-080, desde el selector de la home) | Aviso sobre la lista completa | Inline | `stores.noneInDepartment` |
| Descargar PDF | Toast "Descargando la ficha técnica" | Toast | `catalog.pdfReady` |
| Usar mi ubicación | Toast "Buscando…" → "Encontramos N tiendas cerca", "No pasa nada, elige tu departamento" (permiso denegado o error) o "No encontramos tiendas cerca de ti" (a más de 150 km, BD-081); sin resultado, el foco pasa al selector de departamento | Toast | `stores.*` |
| Dónde comprar: el mapa no cargó (BD-081) | Aviso en el lugar del mapa (en escritorio y dentro de la hoja de móvil); toast si no llega la hoja al tocar «Ver mapa»; la lista sigue | Inline + Toast | `stores.mapFailed` |
| Sin conexión / reconexión | Aviso persistente arriba (lo dibuja `FeedbackHost`: funciona sin red) / toast de éxito | Toast | `system.offline/online` |
| Error inesperado | Página de error amable con reintento | Página | `system.genericError` |
| Admin: guardar | Toast "Cambios guardados y publicados · Ver en el sitio" | Toast | `admin.saved` |
| Admin: eliminar | Confirmación → toast con "Deshacer" | Dialog + Toast | `admin.confirmDelete`, `admin.deleted` |
| Admin: subir imagen | Barra de progreso → toast "Imagen lista" | Inline + Toast | `admin.uploadOk` |
| Admin: falta alt | Advertencia junto a la imagen; no deja publicar | Inline | `admin.altMissing` |
| Admin: sesión vencida | Toast + redirección al login conservando el formulario | Toast | `admin.sessionExpired` |
| Admin: login con datos incorrectos | Aviso arriba del formulario (vuelve al login); el mismo para un correo que no existe | Inline | `admin.loginInvalid` |
| Admin: demasiados intentos (cuenta bloqueada tras 5, o 10 fallidos desde la misma IP; BD-077) | Aviso arriba del formulario, el mismo para los dos | Inline | `admin.loginLocked` |
| Admin: panel no disponible (sin base) | Aviso arriba del formulario | Inline | `admin.loginUnavailable` |
| Admin: sección sin permiso | Redirección al inicio del admin con aviso (toast con BD-115) | Inline | `admin.forbidden` |
| Admin: cerrar sesión | Vuelve al login con aviso | Inline | `admin.loggedOut` |

### `FriendlyDialog`

```text
┌─────────────────────────────────┐
│        (ícono animado 64 px)    │  éxito: check verde que se dibuja
│                                 │  error: nube con gota roja
│  Título (h2, 24–28 px)          │  confirmación: signo de pregunta amarillo
│  Texto (16–17 px, máx. 3 líneas)│
│                                 │
│  [ Acción principal ]           │  ancho completo en móvil
│  [ Acción secundaria ]          │
└─────────────────────────────────┘
```

- Radix Dialog: foco atrapado, `Escape` cierra (excepto durante envío), foco vuelve al botón que lo abrió.
- Móvil: aparece como bottom sheet; desktop: centrado. Entrada A-09.
- Nunca más de un diálogo a la vez.

### Toaster
- Máximo 3 visibles; los nuevos empujan a los viejos.
- Íconos por tono (éxito ✓ verde, info i azul, advertencia ! ámbar, error × rojo) **más texto** (el color nunca es el único indicador).
- Región `aria-live="polite"` (errores: `assertive`).
- No tapan la barra inferior móvil (offset `--mobile-bar-h`).

## 5. Iconos e ilustraciones
- Lucide, trazo 2 px, 20 px en botones (16 px en `sm`). Se dibujan con `<Icon node={…} />` (`src/components/icons/icon.tsx`) a partir del paquete `lucide` (solo los trazos): el componente base de `lucide-react` es `"use client"` y llevaría su JS a todas las páginas; `Icon` en el servidor cuesta solo el HTML (BD-029).
- **Un ícono por acción** (`src/components/icons/action-icons.ts`, reexportaciones de `lucide`, para que un componente cliente se lleve solo los suyos): cotizar `ClipboardList`, agregar a la cotización `ClipboardPlus`, enviar `Send`, ver productos `LayoutGrid`, dónde comprar `MapPin`, comprar en una tienda o ser distribuidor `Store`, cómo llegar `Navigation`, mi ubicación `LocateFixed`, mapa `Map`, llamar `Phone`, escribir `Mail`, buscar `Search`, filtros `SlidersHorizontal`, limpiar `RotateCcw`, confirmar `Check`, cancelar `X`, quitar `Trash2`, deshacer `Undo2`, copiar `Copy`, reintentar `RotateCw`, inicio `House`, escuelas `School`, kits `Backpack`, empresas `Building2`, historia `History`, FAQ `CircleHelp`, descargar `Download`, guardar `Save`, subir `Upload`, entrar y salir del admin `LogIn`/`LogOut`, ver más `ArrowRight`. WhatsApp usa el trazo propio del botón flotante (Lucide no trae marcas). La lista con su uso está en `/styleguide#iconos`.
- Los botones cuyo destino viene de datos (CTAs del hero, textos de `content/`) eligen el ícono por la ruta con `iconForHref()` (`route-icon.ts`); en un componente cliente, el servidor lo calcula y lo pasa como dato (el hero de video), o dibuja el ícono y lo pasa ya hecho (la isla de `/cotizacion`, que tiene el tope de JS más justo).
- Ilustraciones de estados vacíos y errores: SVG propios, simples, con trazo de tinta azul y un acento amarillo (lapicero sin tinta para 404, cuaderno vacío para cotización vacía, lupa con signo de pregunta para búsqueda sin resultados). Cada SVG < 3 KB.

<a id="vista-styleguide"></a>

## 6. Vista `/styleguide`

Página interna (`noindex`, enlazada solo desde el admin) que muestra **todo el sistema renderizado con los componentes reales**. Sirve para revisar cambios visuales y como base de las pruebas de regresión visual (ticket BD-133).

Secciones (con índice lateral fijo en desktop y menú desplegable en móvil):

1. **Marca:** logo en fondos permitidos, área libre, favicon.
2. **Color:** muestras de cada token con nombre, hex y contraste calculado contra blanco y contra `--ink` (con indicador AA/AAA en texto).
3. **Tipografía:** escala completa (hero → micro) con tamaño móvil y desktop; ejemplos de párrafo, lista, cita; Baloo 2 para escuelas.
4. **Espacios, radios y sombras:** reglas visuales.
5. **Fondos:** los 9 presets en tarjetas a ancho completo, con selector de tono.
6. **Botones:** todas las variantes × tamaños × estados (incluido cargando y deshabilitado).
7. **Formularios:** cada control con estado normal, foco, error y deshabilitado; formulario de ejemplo completo con validación real.
8. **Tarjetas:** ProductCard, CategoryCard, KitCard, StoreCard, tarjeta de solución, tarjeta infantil.
9. **Navegación:** breadcrumbs, tabs, acordeón, paginación (admin), header y footer en miniatura.
10. **Feedback:** botones que disparan cada toast y cada FriendlyDialog de la matriz §4, estados vacíos, skeletons, InlineAlert.
11. **Movimiento:** demos de cada animación A-xx con botón "Reproducir" y un interruptor "Simular movimiento reducido".
12. **Componentes de dominio:** StatCounter, DimensionDiagram (con datos del Bolik Ultra), ColorSwatches, PackSelector, Stepper, Timeline, VideoHero en miniatura.
13. **Iconos:** set de Lucide usado + íconos de beneficios propios.

Reglas: la página usa datos ficticios **fijos** (nada aleatorio, para que las capturas no cambien), y cada sección tiene `id` para enlazarla.

Implementación (BD-026):
- Una sola página; `/styleguide/datos` (visor de los datos de ejemplo, BD-037) queda aparte y se enlaza desde el índice.
- Lo que aún no existe muestra «llega con BD-xxx»: nada de maquetas inventadas.
- «Simular movimiento reducido» pone `data-reduced-motion` en `<html>` y activa un bloque de `motion.css` con las mismas reglas que `@media (prefers-reduced-motion)`; una prueba (`src/styles/motion-css.test.ts`) exige que no se desincronicen. Al agregar una regla de movimiento reducido, va en los dos bloques.
- La simulación cubre las reglas de `motion.css` (por eso las animaciones del sitio van ahí y no en variantes `motion-safe:` de Tailwind); no alcanza la regla propia de sonner ni lo que lea `matchMedia` en JavaScript.
- Los contrastes se calculan en el navegador con los valores reales de los tokens.
- Fondos: sin selector de tono. El tono se deduce del fondo (BD-020): el admin elige solo el fondo y el contraste queda garantizado.
- En producción, sin sesión de admin, responde 404 (la sesión llega con BD-114).
