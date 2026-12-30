import { REDUCED_QUERY } from "./hero-pointer";
import { readDuration } from "./pointer-math";

/** Lo que dura el cambio, con los mismos tokens que motion.css (A-28): borrar y volver a pintar. */
function readTimes() {
  const root = getComputedStyle(document.documentElement);
  const read = (token: string, fallback: number) =>
    readDuration(root.getPropertyValue(token), fallback);
  const change = read("--dur-slower", 700) + read("--dur-draw", 1000) + 3 * read("--stagger", 60);
  return { hold: read("--dur-hold", 4000), change };
}

/**
 * El reloj de las frases de la franja de marca (A-28, BD-087): cada una se ve completa --dur-hold y
 * llama a `turn`; el movimiento es CSS. Por eso ninguna queda a medias al pausar: se detiene el reloj,
 * no la animación. BandFrame lo carga aparte: su propio archivo va en el JS de todas las páginas.
 *
 * Empieza cuando la franja terminó de escribirse (A-24). Espera con el mouse sobre una frase, fuera
 * de pantalla y con el botón de pausa; al seguir, cuenta otra vez los 4 s completos. Con movimiento
 * reducido no hay cambios: se ven las seis frases. `data-turns` avisa al CSS que el reloj arrancó y
 * que el botón de pausa sirve.
 *
 * `painted.current` es cuándo termina de pintarse la tanda que entró: los 4 s cuentan desde ahí,
 * también después de una pausa. Devuelve cómo detenerlo.
 */
export function startBandRotation(
  frame: HTMLElement,
  painted: { current: number },
  turn: () => void,
): (() => void) | undefined {
  const edges = frame.querySelector<HTMLElement>(".crayon-edges");
  if (!edges || !("IntersectionObserver" in window)) return;

  const { hold, change } = readTimes();
  const reduced = matchMedia(REDUCED_QUERY);
  let timer: ReturnType<typeof setTimeout> | undefined;
  let visible = false;
  let reading = false;
  const wait = () => {
    clearTimeout(timer);
    if (!visible || reading || edges.dataset.revealed !== "instant") return;
    if (reduced.matches || document.documentElement.hasAttribute("data-reduced-motion")) return;
    timer = setTimeout(
      () => {
        turn();
        painted.current = performance.now() + change;
        wait();
      },
      hold + Math.max(0, painted.current - performance.now()),
    );
  };

  frame.dataset.turns = "on";
  reduced.addEventListener("change", wait);
  const io = new IntersectionObserver((entries) => {
    visible = Boolean(entries.at(-1)?.isIntersecting);
    wait();
  });
  io.observe(frame);
  // RevealObserver pasa data-revealed a "instant" al terminar la entrada (o si ya estaba a la vista).
  const mo = new MutationObserver(wait);
  mo.observe(edges, { attributes: true, attributeFilter: ["data-revealed"] });
  const onPointer = (event: PointerEvent) => {
    const over =
      event.type === "pointerover" &&
      event.pointerType !== "touch" &&
      (event.target as Element).closest(".band-item") !== null;
    if (over === reading) return;
    reading = over;
    wait();
  };
  frame.addEventListener("pointerover", onPointer, { passive: true });
  frame.addEventListener("pointerleave", onPointer, { passive: true });
  return () => {
    clearTimeout(timer);
    reduced.removeEventListener("change", wait);
    io.disconnect();
    mo.disconnect();
    frame.removeEventListener("pointerover", onPointer);
    frame.removeEventListener("pointerleave", onPointer);
  };
}
