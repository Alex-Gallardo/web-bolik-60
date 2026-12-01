// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

// listPublishedLegalPages (BD-112) con los .md reales del repo: en producción los borradores no
// llegan al sitemap; en desarrollo y staging, sí.
const state = vi.hoisted(() => ({
  appEnv: "production" as "development" | "staging" | "production",
}));
vi.mock("next/cache", () => ({ cacheLife: () => {} }));
vi.mock("@/env", () => ({
  env: {
    get APP_ENV() {
      return state.appEnv;
    },
  },
}));

const { getLegalDocument, listPublishedLegalPages } = await import("./legal");

beforeEach(() => {
  state.appEnv = "production";
});

describe("páginas legales publicadas (BD-112)", () => {
  it("en producción, con los tres en borrador, ninguna va al sitemap", async () => {
    expect(await listPublishedLegalPages()).toEqual([]);
  });

  it("en desarrollo y staging van las tres, con la fecha de su cabecera", async () => {
    for (const appEnv of ["development", "staging"] as const) {
      state.appEnv = appEnv;
      const pages = await listPublishedLegalPages();
      expect(pages.map((p) => p.path)).toEqual([
        "/legal/privacidad",
        "/legal/terminos",
        "/legal/cookies",
      ]);
      const privacy = await getLegalDocument("privacidad");
      expect(pages[0]!.updatedAt).toBe(new Date(`${privacy.updated}T18:00:00Z`).toISOString());
    }
  });
});
