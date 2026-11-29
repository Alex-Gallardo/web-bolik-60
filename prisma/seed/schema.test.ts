// @vitest-environment node
import { describe, expect, it } from "vitest";
import { QUOTE_LIMITS } from "@/lib/constants";
import { rawSeedData } from "./data";
import { seedDataSchema } from "./schema";

/** Una copia de los JSON del seed para alterarla sin tocar la original. */
const copy = () => structuredClone(rawSeedData) as Record<string, unknown> & typeof rawSeedData;

const problems = (data: unknown) =>
  seedDataSchema.safeParse(data).error?.issues.map((issue) => issue.message) ?? [];

describe("fotos del seed (BD-097, docs/10 §8)", () => {
  it("los JSON actuales cumplen: alt descriptivo y claves desde el slug", () => {
    expect(problems(rawSeedData)).toEqual([]);
  });

  it("un alt que es nombre de archivo o «foto 1» no pasa", () => {
    const data = copy();
    (data.media as { alt: string }[])[0]!.alt = "IMG_4521.jpg";
    (data.media as { alt: string }[])[1]!.alt = "foto 1";
    expect(problems(data).filter((m) => /texto alternativo/.test(m))).toHaveLength(2);
  });

  it("una foto de producto cuya clave no empieza con el slug del producto no pasa", () => {
    const data = copy();
    const products = data.products as { slug: string; images: { mediaKey: string }[] }[];
    const ultra = products.find((p) => p.slug === "bolik-ultra")!;
    const fino = products.find((p) => p.slug === "bolik-ultra-fino")!;
    // Clave válida en media.json, pero de otro producto.
    ultra.images[0]!.mediaKey = fino.images[0]!.mediaKey;
    expect(problems(data)).toContain(
      `la foto ${fino.images[0]!.mediaKey} debe empezar con products/bolik-ultra-`,
    );
  });
});

describe("ajustes de /mayoreo (BD-106)", () => {
  type Settings = Record<string, string>;
  const zone = (departments: string[]) =>
    JSON.stringify([{ zone: "Norte", name: "María Caal", departments }]);

  it("un producto que no existe en wholesale_products no pasa", () => {
    const data = copy();
    (data.settings as Settings).wholesale_products = "bolik-ultra,no-existe";
    expect(problems(data)).toContain("producto no-existe no existe");
  });

  it("los ejecutivos: JSON válido y departamentos que existen", () => {
    const data = copy();
    (data.settings as Settings).sales_executives = zone(["peten", "atlantida"]);
    expect(problems(data)).toContain("departamento atlantida no existe");
    (data.settings as Settings).sales_executives = "[{ zone: 'Norte' }]";
    expect(problems(data)).toContain("JSON de ejecutivos por zona inválido");
    (data.settings as Settings).sales_executives = JSON.stringify([{ zone: "Norte", name: "X" }]);
    expect(problems(data)).toContain("JSON de ejecutivos por zona inválido");
  });

  it("las librerías de un kit existen, no se repiten y un kit real no usa una de ejemplo (BD-108)", () => {
    type Kit = { stores: string[]; sample?: boolean };
    const withStores = (stores: string[], sample = true) => {
      const data = copy();
      const kit = data.kits[0] as unknown as Kit;
      kit.stores = stores;
      kit.sample = sample;
      return problems(data);
    };
    expect(withStores(["no-existe"])).toContain("tienda no-existe no existe");
    expect(withStores(["ejemplo-libreria-mixco", "ejemplo-libreria-mixco"])).toContain(
      "tienda repetida",
    );
    expect(withStores(["ejemplo-libreria-mixco"], false)).toContain(
      "tienda de ejemplo ejemplo-libreria-mixco en un kit real",
    );
    expect(withStores(["fatima"], false)).toEqual([]);
  });

  it("el pedido mínimo de /empresas son unidades enteras de 1 a 9999, lo que cabe en una línea (BD-107)", () => {
    expect(QUOTE_LIMITS.maxQty).toBe(9999);
    for (const bad of ["0", "050", "1.5", "1,000", "10000", "-5"]) {
      const data = copy();
      (data.settings as Settings).min_custom_order = bad;
      expect(problems(data)).toContain("unidades de 1 a 9999");
    }
    const data = copy();
    (data.settings as Settings).min_custom_order = "9999";
    expect(problems(data)).not.toContain("unidades de 1 a 9999");
  });
});
