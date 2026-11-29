// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

// resolveQuoteItems sobre la fuente de ejemplo (BD-073; kits, BD-108). La escritura en SQL Server
// está en tests/integration/quote.test.ts.
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ cacheLife: () => {}, cacheTag: () => {} }));
vi.mock("@/env", () => ({ env: { DATA_SOURCE: "fixtures" } }));
const settings = vi.hoisted(() => ({ kitsEnabled: true }));
vi.mock("./content", async (importOriginal) => {
  const real = await importOriginal<typeof import("./content")>();
  return {
    ...real,
    // La regla de la página: con los kits apagados, ninguno.
    listVisibleKits: async () => (settings.kitsEnabled ? real.listKits() : []),
  };
});

const { kitDescription, resolveQuoteItems } = await import("./quote-requests");

const kit = (ref: string, quantity = 2) => ({ type: "kit" as const, ref, quantity });

describe("kitDescription (BD-108)", () => {
  it("nombre, temporada y lo que contenía, sin pasar de 250", () => {
    const kit = {
      name: "Kit Largo",
      season: 2027,
      items: [] as { description: string; quantity: number }[],
    };
    expect(kitDescription(kit)).toBe("Kit Largo · Kit escolar 2027: ");
    kit.items = Array.from({ length: 40 }, (_, i) => ({ description: `Útil ${i}`, quantity: 1 }));
    const long = kitDescription(kit);
    expect(long).toHaveLength(250);
    expect(long.endsWith("…")).toBe(true);
  });
});

describe("resolveQuoteItems con kits (BD-108)", () => {
  it("un kit publicado: su nombre, sin variante ni presentación, en kits", async () => {
    const result = await resolveQuoteItems([
      kit("kit-primaria-completa", 30),
      { type: "variante", ref: "PT00058", packaging: "cajilla12", quantity: 2 },
    ]);
    expect(result).toEqual({
      ok: true,
      items: [
        {
          itemType: "kit",
          sku: null,
          kitSlug: "kit-primaria-completa",
          productName: "Kit Primaria Completa",
          colorName: null,
          packagingName: null,
          packagingCode: null,
          description:
            "Kit Primaria Completa · Kit escolar 2027: 4 × Bolik Ultra, 3 × Lápices de grafito, 1 × Lápices de colores x12, 1 × Sacapuntas, borrador y regla de 30 cm",
          quantity: 30,
          unitLabel: "kits",
        },
        expect.objectContaining({ itemType: "variante", sku: "PT00058", kitSlug: null }),
      ],
    });
  });

  it("un kit que no existe o con presentación: se pide quitarlo", async () => {
    expect(await resolveQuoteItems([kit("kit-que-no-existe")])).toEqual({
      ok: false,
      stale: ["kit-que-no-existe"],
    });
    expect(
      await resolveQuoteItems([{ ...kit("kit-tres-tintas"), packaging: "cajilla12" as const }]),
    ).toEqual({ ok: false, stale: ["kit-tres-tintas"] });
  });

  it("el mismo kit dos veces: inválido", async () => {
    expect(await resolveQuoteItems([kit("kit-tres-tintas"), kit("kit-tres-tintas", 5)])).toEqual({
      ok: false,
      stale: [],
    });
  });

  it("con los kits apagados en los ajustes, ningún kit se puede cotizar", async () => {
    settings.kitsEnabled = false;
    try {
      expect(await resolveQuoteItems([kit("kit-primaria-completa")])).toEqual({
        ok: false,
        stale: ["kit-primaria-completa"],
      });
    } finally {
      settings.kitsEnabled = true;
    }
  });
});
