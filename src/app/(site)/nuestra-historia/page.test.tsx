import { isValidElement, type ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

// /nuestra-historia (BD-109) sin fuente real: con los datos de producción (sin póster de ejemplo ni
// pasos), «Hecho en Guatemala» va en una columna; sin capítulo Planta ni pasos, no sale. Las
// secciones (async, de servidor) no se renderizan: se recorre el árbol.
const state = vi.hoisted(() => ({
  chapters: [] as unknown[],
  steps: [] as { title: string; text: string }[],
}));
vi.mock("next/cache", () => ({ cacheLife: () => {} }));
vi.mock("@/server/data/content", () => ({
  listMilestones: async () => [
    { key: "nace-k66", year: 1966, title: "Nace la Fábrica de Bolígrafos K-66", description: "." },
  ],
  listHeroChapters: async () => state.chapters,
  listSiteStats: async () => [],
  getSiteSettings: async () => ({ processSteps: state.steps }),
}));

const { default: HistoryPage } = await import("./page");

type El = { type: unknown; props: Record<string, unknown> };
function find(node: ReactNode, match: (el: El) => boolean): El[] {
  const out: El[] = [];
  const walk = (n: ReactNode): void => {
    if (Array.isArray(n)) return n.forEach(walk);
    if (!isValidElement(n)) return;
    const el = n as unknown as El;
    if (match(el)) out.push(el);
    walk(el.props.children as ReactNode);
  };
  walk(node);
  return out;
}
const planta = (poster: unknown) => ({ key: "planta", line: "En Villa Nueva fabricamos…", poster });
const madeSection = (tree: ReactNode) =>
  find(tree, (el) => el.props["aria-labelledby"] === "historia-planta");

describe("/nuestra-historia (BD-109)", () => {
  it("como en producción (sin póster ni pasos): el texto de la planta en una columna", async () => {
    state.chapters = [planta(null)];
    state.steps = [];
    const tree = await HistoryPage();
    const [section] = madeSection(tree);
    expect(section).toBeTruthy();
    const grid = find(section!.props.children as ReactNode, (el) =>
      String(el.props.className ?? "").includes("grid-cols-2"),
    );
    expect(grid).toEqual([]);
    expect(find(tree, (el) => el.type === "ol" && el.props["aria-label"] !== undefined)).toEqual(
      [],
    );
  });

  it("con póster: dos columnas; con pasos: su lista numerada", async () => {
    state.chapters = [
      planta({
        src: "/media/hero/planta",
        alt: "Planta",
        width: 1280,
        height: 720,
        blurDataUrl: null,
      }),
    ];
    state.steps = [
      { title: "Moldeado", text: "." },
      { title: "Empaque", text: "." },
    ];
    const tree = await HistoryPage();
    const [section] = madeSection(tree);
    const grid = find(section!.props.children as ReactNode, (el) =>
      String(el.props.className ?? "").includes("md:grid-cols-2"),
    );
    expect(grid).toHaveLength(1);
    const [steps] = find(tree, (el) => el.props["aria-label"] === "Cómo se fabrica un Bolik");
    expect((steps!.props.children as unknown[]).length).toBe(2);
  });

  it("sin capítulo Planta ni pasos, la sección no sale (nada de un h2 vacío)", async () => {
    state.chapters = [];
    state.steps = [];
    expect(madeSection(await HistoryPage())).toEqual([]);
  });
});
