# 09 · Animaciones

Objetivo: que el sitio se sienta **suave, fluido y vivo**, sin costar rendimiento. Las animaciones explican qué pasó (algo se agregó, algo cambió, algo se abrió), no decoran por decorar.

## 1. Principios

1. **Solo `transform` y `opacity`** (y `stroke-dashoffset` / `clip-path` en SVG). Así el navegador anima en la GPU sin recalcular el layout: 60 fps incluso en celulares de gama media.
2. **CSS primero.** Transiciones y keyframes en CSS para casi todo. La librería **Motion** (`motion/react`) solo para: drawer de cotización, diálogos, listas que se reordenan y la salida de líneas de la cotización. Se carga con `LazyMotion` + `domAnimation` y `m.*`, nunca `motion.*` completo.
3. **Duraciones cortas y consistentes** (tokens de `motion.css`): 90 ms presionar · 160 ms hover · 240 ms entradas · 420 ms drawer/modal/reveal · 700 ms crossfade y trazos · 2 s splash.
4. **Curvas con intención:** `--ease-out` para entrar, `--ease-in` para salir, `--ease-in-out` para cambios de estado, `--ease-spring` para celebrar (contador, éxito).
5. **Visible sin JavaScript.** Ninguna sección empieza oculta en el HTML. Los reveals solo ocultan cuando `RevealObserver` está listo (`data-reveal-ready` en `<html>`, BD-044) y nunca lo que ya está a la vista o recibe el foco.
6. **Movimiento reducido:** con `prefers-reduced-motion: reduce` no hay desplazamientos ni rebotes; solo cambios de opacidad cortos. El video no se reproduce solo.
7. **Nada bloquea la interacción.** Ninguna animación impide hacer clic; el splash se puede saltar.
8. **Una sola cosa protagonista a la vez.** En cada pantalla anima lo que el usuario acaba de hacer o lo que acaba de aparecer, no todo junto.

## 2. Catálogo de animaciones

| ID | Nombre | Dónde | Cómo | Duración / curva | Reducido |
|---|---|---|---|---|---|
| A-01 | Splash | Primera visita, home | Overlay navy; wordmark `fade-up`, trazo amarillo se dibuja debajo, salida `opacity` | 2000 ms total | Logo quieto 500 ms |
| A-02 | Entrada de página | `PageEnter` (cambio de ruta) | `fade-up` 16 px del contenido del `<main>` | 240 ms out | Solo opacidad |
| A-03 | Presionar | Botones, tarjetas | `scale(.97)` | 90 ms out | Igual (no desplaza) |
| A-04 | Error de campo | Inputs al enviar con error | `shake` 6 px | 360 ms in-out | Sin shake, solo borde |
| A-05 | Contador "pop" | Badge de cotización | `scale 1 → 1.18 → 1` | 420 ms spring | Sin escala |
| A-06 | Hover de enlace | Enlaces de texto | Subrayado que crece desde la izquierda (`scaleX` de un pseudo-elemento) | 160 ms out | Subrayado fijo |
| A-07 | Header compacto | Scroll > 80 px | Cambia altura visual con `transform: translateY` del contenido y sombra con `opacity` de un pseudo-elemento | 240 ms | Instantáneo |
| A-08 | Sheet / drawer | Menú móvil, cotización, filtros, mapa | Desliza `translateX(100%) → 0` (desktop) o `translateY(100%) → 0` (móvil) + overlay `opacity` | 420 ms out / 240 ms in | Solo opacidad |
| A-09 | Diálogo | FriendlyDialog | `scale(.96) → 1` + `opacity` (desktop); bottom sheet en móvil | 240 ms out | Solo opacidad |
| A-10 | Crossfade del hero | Cambio de capítulo | Capas apiladas con `opacity` | 700 ms in-out | Instantáneo, sin video |
| A-11 | Subrayado de tinta | Títulos destacados (el hero de `/escuelas`; el `h1` de la home lo llevó hasta BD-057) | `stroke-dashoffset` de SVG | 700 ms out, 400 ms de retraso | Subrayado fijo |
| A-12 | Texto del capítulo | Hero | `fade-up` del bloque de texto (se fuerza con `key`) | 240 ms out | Solo opacidad |
| A-13 | Progreso del capítulo | Pestañas del hero | `transform: scaleX(progreso)` | lineal, por `timeupdate` | Barra oculta |
| A-14 | ~~Entrada de la ilustración del hero principal (BD-056)~~ | Salió con BD-057 (el hero de bienvenida no lleva la ilustración del Ultra; sigue en «Producto estrella») | — | — | — |
| A-15 | Aterrizaje del logo (BD-057) | Hero de bienvenida | El relevo del splash (§3): el logo espera en la pose del splash (mismo centro, `--welcome-mark-y`, y 240 px) y al quitarse el splash crece a `--welcome-mark-scale` con `--ease-spring` (`welcome-land`, `transform`). Después, chip y botones con `fade-up` y decoraciones con `pop-in`, escalonados (`--dur-instant`). El `h1` no se anima (LCP). Solo con JS | 700 ms spring; lo demás 420 ms | Solo opacidad; bajo el splash el logo espera oculto |
| A-16 | Decoraciones en bucle (BD-057) | Hero de bienvenida | Garabato que se escribe y se borra (`stroke-dashoffset`, `--dur-scribble`), destellos (`--dur-twinkle`), órbita de tres puntos alrededor del logo (`--dur-orbit`), flotación y deriva (`--dur-float`, `--dur-drift`); solo `transform`, `opacity` y trazos. Se pausan pasada una pantalla (`data-scrolled-far`) | 2.4–24 s loop | Quietas |
| A-17 | Cursor y efectos del puntero (BD-057) | Hero de bienvenida, solo con mouse o trackpad | Cursor propio (la pluma Bolik, SVG en `cursor`); rastro de tinta en `<canvas>` que se desvanece en `--dur-slower`; luz radial que sigue al cursor; profundidad (`translate` de las decoraciones e inclinación del logo, máx. 5°) y botones magnéticos (máx. 6 px). JS puro que se carga con el primer movimiento (`hero-pointer-effects.ts`); un solo `requestAnimationFrame` que se detiene quieto, fuera de pantalla o con la pestaña oculta | Seguimiento suavizado; rastro 700 ms | Sin efectos (el cursor propio sí) |
| A-20 | Conteo de cifras | Escuelas (salió de la home con BD-059) | Número de 0 al valor con `requestAnimationFrame` (ease-out cúbica) | 1100 ms | Número final directo |
| A-21 | Reveal escalonado | Tarjetas de secciones | `fade-up` con retraso `--i × 60 ms` al entrar en pantalla | 420 ms out | Visible directo |
| A-22 | Reordenar grilla | Filtros del catálogo | Motion `layout` en las tarjetas (FLIP) | 320 ms out | Sin layout animation |
| A-23 | Fondo de colores (BD-058) | *Retirada con BD-059* | El bucle de colores de la franja de cifras salió con su diseño nuevo (A-39) | — | — |
| A-24 | La franja se escribe sola (BD-049) | `StatsBand` (home y `/nuestra-historia`) | Una vez, al entrar en pantalla: un crayón (`BandCrayon`) cruza el borde de arriba con `translateX` lineal y sigue la onda con `translateY`, y va dejando el trazo (`clip-path`); los íconos se dibujan línea por línea (`stroke-dashoffset`), cada texto aparece con el suyo (`opacity`) y el trazo de abajo cierra. Solo CSS; al terminar, `RevealObserver` pasa `data-revealed` a `"instant"` (`data-reveal-last`) para que no se repita al volver con «Atrás». Los puntos de `band-crayon-tip` son los de la onda de la máscara: si cambia una, cambia la otra. Sin JS, sin `:has()`, al imprimir o si ya estaba a la vista al cargar, todo completo | 1.7 s en total: 1000 ms lineal el crayón (`--dur-draw`), 420 ms cada línea, 700 ms el cierre | Todo completo desde el inicio, sin crayón |
| A-25 | Reacción de los íconos (BD-049) | `StatsBand`, hover (solo `hover: hover`) | Una vez por pasada: el corazón late (`scale`), el «60» y la planta se vuelven a trazar, las personas saltan 3 px, el lápiz escribe y las flechas de reciclaje dan una vuelta (`rotate`). Sin cambio de cursor ni de color: no son enlaces | 420 a 1000 ms | Sin reacción |
| A-26 | Colores en movimiento (BD-079) | `.crayon-edge::before` de `StatsBand` | Los colores corren por los dos trazos: arriba hacia la derecha, abajo hacia la izquierda. La forma queda quieta y se mueve la pintura, dos vueltas iguales del degradado (`translateX` de −50 % a 0). Fuera de pantalla no se pausa: solo mueve dos capas de 32 px con `transform`, y pausarlo pediría más JS | 14 s lineal, bucle (`--dur-flow`) | Quietos |
| A-27 | La franja responde al mouse (BD-079) | `StatsBand`, mouse o trackpad (`BandFrame` y `band-pointer-effects.ts`, que se carga con el primer movimiento) | El crayón de A-24 vuelve y es el cursor en toda la franja (`translate`, sin retraso; el del sistema se oculta) y deja una línea de crayón que se difumina, en un `<canvas>` detrás de los textos y con los colores de los trazos; los colores de A-26 van al triple y al salir vuelven a su ritmo; el ícono crece (`scale`) y detrás se dibuja un garabato de su color (`clip-path`). Un solo `requestAnimationFrame`, que se detiene cuando la línea se borró | 160 ms el crayón, 240 ms el ícono, 420 ms el garabato, 1.6 s la línea (`--dur-wax`) | Sin reacción |
| A-28 | Las frases se turnan (BD-087) | `StatsBand` (home y `/nuestra-historia`) | Sin fin: cada frase se ve completa 4 s; el ícono se borra línea por línea (`stroke-dashoffset`) y el texto se desvanece (`opacity` y `translateY` de 8 px); solo entonces se pinta la otra frase del mismo lugar. De izquierda a derecha, 240 ms entre un lugar y otro. El reloj es JS (`band-rotation.ts`, que se carga aparte) y el movimiento, transiciones CSS con `--band-shown` (1 o 0): al pausar se detiene el reloj y ninguna frase queda a medias, y al volver con «Atrás» nada se repite. Empieza al terminar A-24. Espera con el botón de pausa (WCAG 2.2.2), con el mouse sobre una frase y fuera de pantalla | 4 s a la vista (`--dur-hold`), 700 ms al borrarse, 1000 ms al pintarse | Las seis frases a la vista, quietas y sin botón; igual sin JS y al imprimir |
| A-30 | Elevar tarjeta | Hover en tarjetas (solo `hover: hover`) | `translateY(-4px)` + sombra vía `opacity` de pseudo-elemento | 160 ms out | Sin elevar |
| A-31 | Cambio de color | Ficha y spotlight | Crossfade de imagen (`opacity`) + anillo del swatch con `scale` | 240 ms in-out | Solo opacidad |
| A-32 | Sheet de filtros | Catálogo móvil | = A-08 | 420 ms | Opacidad |
| A-33 | Cota interactiva | Diagrama de medidas | Línea de cota con `stroke-dashoffset` y etiqueta `fade-in` (CSS con radios, sin JS; token `--dur-cota`, BD-063) | 320 ms out | Estático |
| A-34 | Pines del mapa | Dónde comprar | Pines caen con `translateY(-8px) → 0` escalonado (`--i × --stagger`, hasta 8 pasos); pin activo con `scale(1.15)` (CSS `.store-pin`, BD-081: se anima el círculo; Leaflet mueve el contenedor) | 240 ms spring | Solo opacidad; el activo cambia de color sin crecer |
| A-35 | Acordeón | FAQs | `<details>` + `::details-content` (`block-size`)* y rotación del ícono + | 240 ms in-out | Instantáneo |
| A-36 | Quitar línea | Cotización | CSS (`.quote-line-leave`, BD-071): `opacity` y `translateX` hacia la derecha; al terminar (`animationend`) se quita del store y las de abajo suben (sin animar la altura). La demo de `/styleguide` sigue con Motion `AnimatePresence` | 240 ms (`--dur-base`) | Solo opacidad |
| A-37 | Trazo de crayón (BD-019) | `ProductCard`: hover (solo `hover: hover`), foco con teclado y al presionar | Sobre la línea que separa la foto se dibuja un trazo con los colores de la marca (`clip-path` de un pseudo-elemento: degradado recortado con una máscara SVG). Además, la foto crece a `scale(1.06)`, el círculo de la flecha se llena de azul (`scale`) y el borde toma el color de la línea (sin transición) | 420 ms out (trazo), 240 ms (foto y flecha) | El trazo y los colores aparecen al instante; la foto no crece |
| A-38 | Mancha de tinta (BD-019) | `ProductCard`, al hacer clic o tocar | La tarjeta se hunde (`scale(.97)`) y la tinta del color de su línea sale de la flecha; al soltar, se extiende (`scale`) y se desvanece (`opacity`): se ve completa aunque el toque sea breve. Solo CSS (`:active`) | 90 ms presionar, 700 ms la tinta | Sin tinta |
| A-39 | Bordes de crayón (BD-059) | `StatsBand` (home y `/nuestra-historia`) | Los dos trazos de la franja, arriba y abajo, se dibujan de izquierda a derecha una sola vez al entrar en pantalla, dentro de la secuencia A-24 (`clip-path`, la pintura de A-37; `data-revealed` de A-21). Sin JS y al imprimir, completos | El de arriba, a la par del crayón de A-24; el de abajo, 700 ms out | Completos desde el inicio |
| A-40 | Tarjetas infantiles | Escuelas | Rotación ±1.5° en reposo; hover `rotate(0) scale(1.03)` | 240 ms spring | Sin rotación |
| A-41 | Garabatos | Fondo de escuelas | SVG que se dibuja una vez al entrar + `float` lento de figuras (BD-105: en el hero de `/escuelas` el garabato se dibuja al cargar con `.ink-draw` y las figuras flotan con `.kids-float`, `transform` y `--dur-float`; el trazo dura `--dur-slower`, 700 ms, el token más cercano a 1.2 s) | 1.2 s una vez; float 5 s loop | Estático |
| A-42 | La nota se pega (BD-086) | `AudienceCard` | Al entrar en pantalla, la hoja llega levantada (`rotateX` desde el borde de arriba) y se pega, escalonada con `--i`; después se dibuja la raya del título (`stroke-dashoffset`) | 700 ms spring; raya 700 ms out | Derecha y completa |
| A-43 | La nota se despega (BD-086) | `AudienceCard`, hover (solo `hover: hover`) y foco con teclado | La hoja se endereza y se levanta por abajo (`rotateX`); la sombra, una capa aparte, se aleja (`transform` y `opacity`); con el mouse, el dibujo se mueve. Al presionar se pega (`scale(.97)`, también en táctil). El enlace no se mueve | 420 ms spring | Quieta; cambia la sombra |
| A-50 | Línea de tiempo | Historia | Línea con `scaleX`/`scaleY` desde el origen + hitos con A-21 | 700 ms out | Estático |
| A-60 | Éxito | Diálogo de envío | Check SVG que se dibuja + círculo con `scale` spring; escuelas y cotización enviada (BD-075, decisión del usuario): confeti ligero (12 piezas CSS) | 600 ms | Check estático |
| A-70 | Skeleton | Carga en cliente | Brillo `translateX` | 1.2 s loop | Sin brillo |
| A-71 | Spinner | Botón cargando (BD-021) | Giro `rotate` del arco (`.spin`, `--dur-spin`) | 800 ms loop | Quieto; el texto «Enviando…» anuncia la carga |

\* Con `<details>` nativo (BD-025) la técnica equivalente es `::details-content` con `block-size` e `interpolate-size: allow-keywords`; donde no hay soporte, abre al instante. `grid-template-rows` no es `transform`, pero solo afecta al contenido del acordeón abierto (un elemento) y es la técnica estándar; está permitido **solo** en el acordeón.

<a id="splash"></a>

## 3. Splash (A-01)

**Requisito:** al cargar la web, durante 2 s se muestra una vista con fondo y logo animado; al terminar aparece el hero.

**Cómo se implementa sin dañar SEO ni velocidad:**

```mermaid
sequenceDiagram
  participant B as Navegador
  participant H as head script (inline, ~0.6 KB)
  participant C as CSS
  B->>H: Lee el HTML (el hero ya está en el HTML)
  H->>H: ¿Crawler? ¿ruta "/"? ¿primera vez en la sesión? ¿activado?
  alt Mostrar
    H->>B: html[data-splash="on"]
    C->>B: Overlay visible, animaciones CSS
    Note over B: El hero se pinta DEBAJO desde el primer frame
    H-->>B: a los 2 s (o toque/Escape) quita data-splash
    C->>B: Overlay se desvanece, se libera el scroll
  else No mostrar
    Note over B: Navegación normal
  end
```

Decisiones:
- **Solo en la primera visita de la sesión y solo si se aterriza en `/` sin ancla.** Quien llega desde Google a una ficha de producto (o a una sección de la home) busca un dato; un splash ahí aumenta el rebote. Si el navegador prerenderiza la página, espera a que se active.
- **Nunca a crawlers** (Googlebot, Bingbot, bots de IA, previsualizadores de enlaces de WhatsApp/Facebook).
- **Cero React:** un script inline en `<head>` y CSS. No depende de la hidratación, así que no se queda "pegado" si el JS tarda.
- **Saltable** con toque, clic, cualquier tecla, la rueda o un scroll (BD-043: cualquier tecla; con Tab el foco avanza y el overlay ya se está yendo). Al saltarlo sale con un fundido de 240 ms que ya no captura clics. No bloquea el scroll: `overflow: hidden` cambiaba el ancho de la página al quitarse (CLS). `aria-hidden` en el overlay (es decorativo; el contenido real ya está en la página).
- **Movimiento reducido:** el logo quieto 500 ms y se quita sin transición (las reglas globales de reducido dejan las animaciones en 1 ms).
- **Marca (BD-043):** wordmark oficial BOLIK® en blanco sobre navy y un trazo amarillo que se dibuja debajo; sin el «cuadro azul» del starter (docs/02: no hay isotipo aprobado) y sin texto (un SVG en línea no compite como LCP). Medido: LCP móvil 2170 ms con splash y 2211 ms sin él (mediana de 3; elemento LCP: el `<h1>` en ambos).
- **Configurable:** `splash_enabled` en `SiteSetting` (admin › Ajustes).
- **Relevo con el hero de bienvenida (BD-057, A-15):** el logo del splash está centrado en `(50 %, --welcome-mark-y)`, el mismo punto y tamaño (240 px) que el logo del hero, que sube debajo del header y tiene el mismo navy. Mientras está `data-splash`, el hero espera en esa pose; cuando el script quita el atributo, el logo crece y entra lo demás. Así el splash no «se va»: el logo se queda y aterriza. La E2E mide que los dos coincidan (±1 px).
- Código: `src/app/head-script.ts` (decisión, con pruebas en jsdom), `src/components/layout/splash.tsx` (overlay) y `motion.css` (estilos). Lighthouse: el LCP no cambia, el Speed Index sube (~1.0 → ~2.0 s, el overlay tapa la página) y la nota de Rendimiento queda igual (0.96–0.99).

## 4. Transiciones entre páginas

1. **`PageEnter`** (`components/motion/page-enter.tsx`) en `(site)/layout.tsx`, junto al contenedor `#pagina` que pinta el servidor: al cambiar la ruta (no los filtros de la URL) anima `.page-enter` antes de pintar y la quita al terminar, así cada página entra con A-02. La primera carga no se anima (no retrasa el LCP) y sin JS nunca. No se usa `template.tsx` (BD-044): la plantilla de `(site)` solo se vuelve a montar cuando cambia el primer segmento, y `/productos/a → /productos/b` no entraría.
2. **Prefetch:** los `<Link>` de Next precargan las páginas visibles; la navegación se siente instantánea.
3. **Scroll:** Next restaura el scroll al volver; al ir a una página nueva, sube al inicio.
4. **View Transitions (opcional, mejora progresiva):** para la imagen del producto (tarjeta del catálogo → galería de la ficha) se puede usar la integración de View Transitions de React/Next si está estable en la versión instalada. Si no lo está, no se implementa: A-02 es suficiente.

## 5. Hero con video (A-10 a A-13)

> **Desde BD-056** el video por capítulos es la sección 3 de la home («Así nace un Bolik», con un `h2` por capítulo desde BD-084) y un hero con el `h1` abre la página (desde BD-057, el hero de bienvenida, `WelcomeHero`). El póster ya no es el LCP: ningún póster se precarga ni se pide con prioridad alta, y póster y video se montan después de `load` y solo cuando la sección entra en pantalla (`IntersectionObserver` sin margen: la sección empieza justo debajo del pliegue y con margen se pediría al abrir). Sin JS, la sección queda sobre navy, sin póster. El diagrama y la lista de abajo describen BD-050; lo del LCP del póster ya no aplica.
>
> En la primera visita a `/` el splash tapa la página unos 2 s. Desde BD-057 la entrada del hero no corre debajo: espera en la pose del splash y arranca cuando el splash se quita (A-15, el relevo de §3).

Código de referencia: `starter/src/components/hero/video-hero.tsx`.

```mermaid
flowchart TD
  A[HTML del servidor:<br/>póster capítulo 1 + texto] --> B[Póster = LCP<br/>priority + fetchPriority high]
  B --> C{window load}
  C --> D{¿Save-Data, 2g/3g o<br/>movimiento reducido?}
  D -->|Sí| E[Se queda el póster<br/>pestañas cambian pósters]
  D -->|No| F[requestIdleCallback → crea videos]
  F --> G[Reproduce capítulo actual<br/>preload solo del actual]
  G --> H[timeupdate → barra A-13]
  H --> I[ended → siguiente capítulo A-10]
  G --> J[Fuera de pantalla → pausa]
```

Reglas del video:
- MP4 H.264, sin audio, `muted playsInline`, 8–15 s, ≤ 6 MB (desktop) y ≤ 3 MB (móvil vertical). Excepción: el capítulo Planta dura 36 s (la fabricación completa en una toma, BD-084), con los mismos topes de peso.
- El texto nunca va "quemado" en el video.
- Capa oscura (`hero__shade`) que garantiza contraste AA del texto sobre cualquier cuadro. En móvil es densa hasta el título y se aclara arriba, donde va la acción (BD-084).
- Botón de pausa visible (requisito de accesibilidad para contenido en movimiento de más de 5 s).

Cómo quedó (BD-050): `src/components/hero/video-hero.tsx` (servidor: chip, h1 con el subrayado A-11 y los atributos del póster con `getImageProps`) y `hero-player.tsx` (cliente: capas, video, texto y pestañas). Lo que cambió respecto del código de referencia:

- **El póster 1 es el LCP:** `<link rel="preload">` con `fetchpriority="high"` en el `<head>` y `<img>` con `loading="eager"`. El `preload` de `next/image` en Next 16 no pone prioridad y Chrome lo pedía como *Low*. Los pósters salen como `<img>` con los atributos de `getImageProps` (mismo loader y srcset): el componente `Image` no viaja al navegador.
- **Solo un `<video>`:** el del capítulo actual. Los pósters de los demás capítulos se montan al visitarlos, y el del siguiente mientras corre un video. Nada se pide en la carga inicial.
- **Móvil sin video vertical = solo póster.** El 16:9 recortado gasta datos para verse mal. Hoy solo Planta trae vertical (BD-084); Lighthouse móvil no lo pide porque la sección no está en pantalla.
- **Video de Planta (BD-084):** se genera con Blender desde `scripts/blender/` (`factory.py`, con los insumos y los comandos en su encabezado; las piezas del lapicero, en `pen_model.py`). La acción va arriba a la derecha en 16:9 y en el tercio superior en 4:5, donde no hay texto encima. El póster es uno solo, el 16:9: en móvil, sin video, sale recortado y el lapicero queda bajo el texto.
- **Un video que falla** (`error`) deja el póster. Si el navegador bloquea la reproducción automática, el hero queda en pausa y el botón lo dice.
- **Los cuatro paneles van en el HTML:** sin JS se ven todos y con JS solo el activo (`.js .hero-chapter`). A-12 se dispara al volver a mostrarse. Con el foco dentro del hero, el video no avanza solo.
- **Sin `aria-live` en el texto del capítulo:** con el avance automático anunciaría cada 10 s. Las pestañas siguen el patrón ARIA (`tablist`, `tabpanel`, flechas, Inicio y Fin).
- **La barra (A-13)** se mueve escribiendo el `transform` directo: `timeupdate` no vuelve a renderizar el hero.
- **Medios de ejemplo:** las ilustraciones y videos de la demo y las fotos de producto (BD-062, BD-068) no van al repo. `pnpm media:samples <carpeta> [<carpeta>…]` los pone en `MEDIA_DIR`. Sin ellos, `scripts/ci/sample-media.mjs` (que corren `start:local` y la CI) deja reemplazos con la misma clave: un póster de peso parecido y un «video» que no se reproduce, así que queda el póster.

## 6. Reveals al hacer scroll (A-21)

```tsx
// En cualquier Server Component:
<ul className="grid gap-4 md:grid-cols-3">
  {items.map((item, i) => (
    <li key={item.id} data-reveal style={{ "--i": i } as React.CSSProperties}>…</li>
  ))}
</ul>
```

Un solo `RevealObserver` (cliente, montado en el layout del sitio) observa todos los `[data-reveal]` y les pone `data-revealed` al entrar en pantalla. El CSS hace el resto. Código: `src/components/motion/reveal-observer.tsx` (BD-044), con tres cambios sobre el starter:
- El CSS solo oculta con `data-reveal-ready` en `<html>`, que el observer pone después de revelar lo que ya está en pantalla o arriba. Antes ocultaba con la clase `js` (desde el `<head>`): en una red lenta, quien bajaba antes de hidratar veía huecos.
- Una secuencia que debe correr una sola vez marca con `data-reveal-last` lo último que se anima: al terminar, su `[data-reveal]` pasa a `"instant"`. Next conserva ocultas las páginas visitadas y sus animaciones CSS arrancarían otra vez al volver (BD-049).
- Un `MutationObserver` toma los `[data-reveal]` que llegan después (otra página, grilla filtrada), antes de pintarse y con la misma regla.
- Sin la «red de seguridad» de 2.5 s: revelaba todo lo de abajo y apagaba la animación al bajar. Sin `IntersectionObserver`, o al imprimir, todo se ve.

Cifras (A-20): `CountUp` (`components/motion/count-up.tsx`). El HTML trae el número final (sin JS, buscador y lector de pantalla, que siempre oye el final). Una copia invisible reserva el ancho y el número animado va encima (CLS 0). Si ya está en pantalla al montarse o con movimiento reducido, no cuenta.

Límites: máximo 8 elementos escalonados por grupo (después, mismo retraso; el CSS usa `min(var(--i), 7)`). `data-reveal` va en un envoltorio, no en la tarjeta con `.lift`: la transición del reveal le ganaría a la del hover. Lo ya visible se revela con `data-revealed="instant"` (sin transición) y lo que recibe el foco con Tab se revela en el acto. No usar en el contenido arriba del pliegue (el hero y la primera sección se ven de inmediato).

## 7. Motion (librería) sin inflar el bundle

Motion 14 (`motion/react`), instalado en BD-045. Código en `src/components/motion/`:

```tsx
// motion-provider.tsx (cliente): LazyMotion strict + MotionConfig
const loadAnimation = () => import("./motion-features").then((mod) => mod.default); // domAnimation
const loadLayout = () => import("./motion-features-layout").then((mod) => mod.default); // domMax
export function MotionProvider({ children, layout = false }) {
  return (
    <LazyMotion features={layout ? loadLayout : loadAnimation} strict>
      <MotionConfig reducedMotion={simulado ? "always" : "user"}>{children}</MotionConfig>
    </LazyMotion>
  );
}

// En un componente (fuera de src/components/motion):
import { AnimatePresence, m } from "@/components/motion/m";
import { MotionProvider } from "@/components/motion/motion-provider";
import { lineExit } from "@/lib/motion";
```

- Se usa `m.div` (no `motion.div`) dentro del provider. ESLint lo exige: fuera de `src/components/motion` no se importa `motion/react` (se usa `components/motion/m.ts`) y dentro no se importa el componente `motion` completo; con `strict`, Motion además lanza un error si aparece (solo en desarrollo). Tampoco se permite `import()` de Motion fuera de esa carpeta.
- El provider envuelve **solo** el drawer de cotización, los diálogos que lo necesiten y la grilla filtrable; no todo el sitio. `layout` carga `domMax` (animaciones de layout, A-22), que pesa más; el resto usa `domAnimation`.
- Lo que usa Motion se carga al interactuar (`dynamic()` o `import()`), como la demo A-36 de `/styleguide`: así ni el núcleo de Motion entra en el JS inicial. Lo vigila `tests/e2e/motion-lazy.spec.ts` (la home no descarga ningún script con Motion). Peso al primer uso (Motion 14.6.0, gzip, medido con la demo A-36): ≈ 50 KB (núcleo de `m.*` ≈ 30.5 KB, funciones `domAnimation` ≈ 14.8 KB, provider y `AnimatePresence` ≈ 5 KB); `domMax` pesa más. **Decisión de BD-071** (17 nov 2026): el criterio «abrir el drawer no carga más de 30 KB» se mantiene; el drawer usa el `Sheet` con CSS (A-08) y A-36 también va en CSS, así que el drawer no usa Motion.
- `layout` es fijo por instancia del provider (LazyMotion carga sus funciones una vez).
- Presets en `src/lib/motion.ts` (`spring`, `drawer`, `sheet`, `fadeScale`, `lineExit`): duraciones y curvas son los tokens de `motion.css` en segundos (`DUR`, `EASE`; una prueba exige que coincidan; el resorte de drawer y sheet no tiene duración) y solo animan transform y opacidad. Todos cambian la opacidad: con movimiento reducido es lo único que queda.
- Movimiento reducido: `MotionConfig reducedMotion="user"` deja solo la opacidad cuando el sistema lo pide; el interruptor de `/styleguide` lo fuerza con `"always"`.

## 8. Rendimiento de las animaciones (verificación)

- Chrome DevTools › Performance: grabar abrir/cerrar drawer y cambio de capítulo; no debe haber tareas largas (> 50 ms) ni "Layout" en los frames de animación.
- Rendering › "Paint flashing": solo debe repintar el elemento animado.
- `will-change` solo durante la animación (agregar al iniciar, quitar al terminar); nunca permanente en muchos elementos.
- Probar en un Android de gama media (o CPU 4× más lenta en DevTools): 60 fps en hero, drawer y reveals.
- INP ≤ 200 ms en interacciones con animación (agregar a cotización, cambiar color, abrir menú).
