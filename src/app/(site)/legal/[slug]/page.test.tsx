import { isValidElement, type ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { LegalDocument } from "@/features/legal/documents";

// /legal/[slug] (BD-112) sin archivos ni entorno real: el documento y APP_ENV vienen del estado.
// La página (async, de servidor) no se renderiza: se recorre el árbol que devuelve.
const state = vi.hoisted(() => ({
  appEnv: "development" as "development" | "staging" | "production",
  status: "borrador" as "borrador" | "aprobado",
}));
vi.mock("@/env", () => ({
  env: {
    get APP_ENV() {
      return state.appEnv;
    },
  },
}));
vi.mock("@/server/legal", () => ({
  getLegalDocument: async (slug: string): Promise<LegalDocument> => ({
    slug: slug as LegalDocument["slug"],
    title: "Política de privacidad",
    description: "Descripción del borrador que no debe salir en producción.",
    updated: "2026-11-30",
    status: state.status,
    blocks: [{ type: "heading", level: 2, text: "Quién es responsable", id: "quien" }],
  }),
}));
const notFound = vi.hoisted(() =>
  vi.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
);
vi.mock("next/navigation", () => ({ notFound }));

const page = await import("./page");
const { legalPage } = await import("@/content/legal-page");
const { LegalText } = await import("@/components/legal/legal-text");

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
const params = (slug: string) => ({ params: Promise.resolve({ slug }) }) as never;
const text = (tree: ReactNode, value: string) => find(tree, (el) => el.props.children === value);

beforeEach(() => {
  state.appEnv = "development";
  state.status = "borrador";
});

describe("/legal/[slug] (BD-112)", () => {
  it("prerenderiza las tres páginas", () => {
    expect(page.generateStaticParams()).toEqual([
      { slug: "privacidad" },
      { slug: "terminos" },
      { slug: "cookies" },
    ]);
  });

  it("en desarrollo, un borrador se ve con su aviso, la fecha (en Guatemala) y el texto", async () => {
    const tree = await page.default(params("privacidad"));
    expect(text(tree, legalPage.draft)).toHaveLength(1);
    expect(text(tree, legalPage.updated("30 de noviembre de 2026"))).toHaveLength(1);
    expect(find(tree, (el) => el.type === LegalText)).toHaveLength(1);
    const meta = await page.generateMetadata(params("privacidad"));
    expect((meta.robots as { index: boolean }).index).toBe(true);
  });

  it("en producción, un borrador dice «Próximamente», sin texto y con noindex", async () => {
    state.appEnv = "production";
    const tree = await page.default(params("privacidad"));
    expect(text(tree, legalPage.comingSoon)).toHaveLength(1);
    expect(find(tree, (el) => el.type === LegalText)).toEqual([]);
    expect(text(tree, legalPage.draft)).toEqual([]);
    const meta = await page.generateMetadata(params("privacidad"));
    expect((meta.robots as { index: boolean }).index).toBe(false);
    // Ni la descripción del borrador (Open Graph incluido) ni el BreadcrumbList.
    expect(JSON.stringify(meta)).not.toContain("borrador que no debe salir");
    expect(meta.description).toBe(`Política de privacidad. ${legalPage.comingSoon}`);
    const [crumbs] = find(tree, (el) => Array.isArray(el.props.crumbs));
    expect(crumbs!.props.structuredData).toBe(false);
  });

  it("en producción, un texto aprobado se publica sin aviso de borrador", async () => {
    state.appEnv = "production";
    state.status = "aprobado";
    const tree = await page.default(params("terminos"));
    expect(find(tree, (el) => el.type === LegalText)).toHaveLength(1);
    expect(text(tree, legalPage.draft)).toEqual([]);
  });

  it("un slug que no es de los tres: 404", async () => {
    await expect(page.default(params("aviso"))).rejects.toThrow("NEXT_NOT_FOUND");
    expect(await page.generateMetadata(params("aviso"))).toEqual({});
  });
});
