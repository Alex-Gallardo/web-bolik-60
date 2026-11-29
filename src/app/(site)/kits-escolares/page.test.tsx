import { isValidElement, type ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import type { KitView } from "@/server/data/types";

// /kits-escolares (BD-108) sin fuente real: con kits, por nivel; sin kits o con los kits apagados,
// «Próximamente» y noindex. Las secciones (async, de servidor) no se renderizan: se recorre el árbol.
const state = vi.hoisted(() => ({ kitsEnabled: true, kits: [] as unknown[] }));
vi.mock("next/cache", () => ({ cacheLife: () => {} }));
// La regla de listVisibleKits: con los kits apagados, ninguno.
vi.mock("@/server/data/content", () => ({
  listVisibleKits: async () => (state.kitsEnabled ? state.kits : []),
}));

const { default: KitsPage, generateMetadata } = await import("./page");

const kit = (slug: string, level: KitView["level"]): KitView => ({
  slug,
  name: `Kit ${slug}`,
  level,
  season: 2027,
  description: "Para el grado.",
  suggestedPrice: null,
  items: [{ description: "Borrador", quantity: 1 }],
  stores: [],
  sample: true,
});

/** Todo el texto y los elementos del árbol, sin renderizar las piezas async. */
function walk(
  node: ReactNode,
  visit: (el: { type: unknown; props: Record<string, unknown> }) => void,
) {
  if (Array.isArray(node)) return node.forEach((child) => walk(child, visit));
  if (!isValidElement(node)) return;
  const el = node as unknown as { type: unknown; props: Record<string, unknown> };
  visit(el);
  walk(el.props.children as ReactNode, visit);
}
function texts(node: ReactNode): string {
  const out: string[] = [];
  const collect = (n: ReactNode): void => {
    if (typeof n === "string" || typeof n === "number") out.push(String(n));
    else if (Array.isArray(n)) n.forEach(collect);
    else if (isValidElement(n)) collect((n.props as { children?: ReactNode }).children);
  };
  collect(node);
  return out.join(" ");
}

describe("/kits-escolares (BD-108)", () => {
  it("con kits: un h2 por nivel con kits, en el orden de docs/06, e indexable", async () => {
    state.kitsEnabled = true;
    state.kits = [kit("b", "basicos"), kit("a", "preprimaria"), kit("c", "basicos")];
    const tree = await KitsPage();
    const headings: string[] = [];
    walk(tree, (el) => {
      if (el.type === "h2") headings.push(texts(el.props.children as ReactNode));
    });
    expect(headings).toEqual(["Preprimaria", "Básicos"]);
    expect(texts(tree)).not.toContain("Próximamente.");
    const meta = await generateMetadata();
    expect(meta.robots).toMatchObject({ index: true });
  });

  it("sin kits publicados: «Próximamente» y noindex", async () => {
    state.kitsEnabled = true;
    state.kits = [];
    const tree = await KitsPage();
    expect(texts(tree)).toContain("Próximamente.");
    expect(texts(tree)).toContain("Estamos preparando los kits del ciclo 2027.");
    expect((await generateMetadata()).robots).toMatchObject({ index: false });
  });

  it("con los kits apagados en los ajustes, aunque haya publicados: igual que sin kits", async () => {
    state.kitsEnabled = false;
    state.kits = [kit("a", "primaria")];
    const tree = await KitsPage();
    expect(texts(tree)).toContain("Próximamente.");
    const headings: string[] = [];
    walk(tree, (el) => {
      if (el.type === "h2") headings.push("h2");
    });
    expect(headings).toEqual([]);
    expect((await generateMetadata()).robots).toMatchObject({ index: false });
  });
});
