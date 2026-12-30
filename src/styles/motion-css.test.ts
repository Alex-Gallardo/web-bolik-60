// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync("src/styles/motion.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

/** Reglas de primer nivel dentro de un bloque: selector normalizado → declaraciones. */
function rules(block: string): Map<string, string> {
  const map = new Map<string, string>();
  for (const [, selectors, body] of block.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const declarations = body!.replace(/\s+/g, " ").trim();
    for (const selector of selectors!.split(",")) map.set(selector.trim(), declarations);
  }
  return map;
}

/** Contenido de `@media (prefers-reduced-motion: reduce) { … }`. */
function mediaBlock(): string {
  const start = css.indexOf("@media (prefers-reduced-motion: reduce)");
  let depth = 0;
  for (let i = css.indexOf("{", start); i < css.length; i++) {
    if (css[i] === "{") depth++;
    else if (css[i] === "}" && --depth === 0) return css.slice(css.indexOf("{", start) + 1, i);
  }
  throw new Error("Sin bloque de movimiento reducido");
}

/** Reglas sueltas con [data-reduced-motion], sin el prefijo. */
function simulated(): Map<string, string> {
  const map = new Map<string, string>();
  for (const [selector, declarations] of rules(css)) {
    if (!selector.includes("[data-reduced-motion]") || selector === "[data-reduced-motion]")
      continue;
    // ".spin", ".js .x" o "html[data-reveal-ready] .x": el selector sin el atributo simulado.
    const plain = selector.replace("[data-reduced-motion]", "").trim();
    map.set(plain, declarations);
  }
  return map;
}

describe("movimiento reducido simulado (BD-026)", () => {
  it("tiene exactamente las mismas reglas que el bloque @media", () => {
    const real = rules(mediaBlock());
    expect(real.size).toBeGreaterThan(5);
    expect(Object.fromEntries(simulated())).toEqual(Object.fromEntries(real));
  });
});

describe("la franja se escribe sola (A-24, A-25, BD-049)", () => {
  it("entrada y reacción usan keyframes distintos: con el mismo nombre, Safari repite la entrada", () => {
    const names = (variable: string) =>
      [...css.matchAll(new RegExp(`${variable}:\\s*([\\w-]+)`, "g"))].map(([, name]) => name);
    const entry = names("--band-draw");
    const reaction = names("--band-react");
    expect(entry).toEqual(["band-ink"]);
    expect(new Set(reaction)).toEqual(new Set(["band-beat", "band-redraw", "band-hop"]));
  });
});

describe("los colores corren por los trazos de la franja (A-26, BD-079)", () => {
  it("dos vueltas iguales que empiezan y terminan en el mismo color: el bucle no salta", () => {
    // Antes del bloque de movimiento reducido, que repite el selector.
    const base = css.slice(0, css.indexOf("@media (prefers-reduced-motion: reduce)"));
    const paint = rules(base).get(".crayon-edge::before")!;
    expect(paint).toContain("width: 200%");
    expect(paint).toContain("/ 50% 100%");
    expect(paint).toContain("crayon-flow var(--dur-flow) linear infinite");
    const stops = /linear-gradient\( ?90deg, (.+?) ?\) 0 0/.exec(paint)![1]!;
    const start = "var(--crayon-from, var(--blue))";
    expect(stops.startsWith(`${start} 0 `)).toBe(true);
    expect(stops.endsWith(`${start} 100%`)).toBe(true);
  });
});

describe("las frases de la franja se turnan (A-28, BD-087)", () => {
  it("stroke-dashoffset con calc() lleva unidad: sin ella, Firefox no borra los íconos", () => {
    const values = [...css.matchAll(/stroke-dashoffset:\s*(calc\([^;]+)/g)].map(
      ([, value]) => value,
    );
    expect(values).toHaveLength(1);
    expect(values[0]).toMatch(/\dpx\)$/);
  });
});
