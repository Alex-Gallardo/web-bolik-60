import { describe, expect, it } from "vitest";
import type { ProductView } from "@/server/data/types";
import { quickAddItem } from "./quick-add-item";

const color = (key: string, name: string) => ({ key, name });
const product = {
  name: "Bolik Ultra",
  href: "/productos/boligrafos/bolik-ultra",
  variants: [
    { sku: "PT00058", isDefault: false, color: color("azul", "Azul") },
    { sku: "PT00059", isDefault: true, color: color("negro", "Negro") },
  ],
  packagings: [{ code: "cajilla12" }],
  images: [
    { kind: "main", colorKey: "azul", src: "/media/azul" },
    { kind: "main", colorKey: "negro", src: "/media/negro" },
  ],
} as unknown as ProductView;

describe("quickAddItem (BD-106, BD-107)", () => {
  it("el color por defecto, en cajilla de 12 si se pide y la tiene", () => {
    expect(quickAddItem(product, { packaging: "cajilla12" })).toEqual({
      sku: "PT00059",
      name: "Bolik Ultra",
      displayName: "Bolik Ultra Negro",
      detail: "Negro · PT00059",
      packaging: "cajilla12",
      singular: "cajilla de 12",
      plural: "cajillas de 12",
      image: "/media/negro",
      url: "/productos/boligrafos/bolik-ultra",
    });
  });

  it("sin pedirla (empresas) o sin tenerla, en unidades", () => {
    expect(quickAddItem(product)).toMatchObject({
      packaging: undefined,
      singular: "unidad",
      plural: "unidades",
    });
    const noPack = { ...product, packagings: [] } as unknown as ProductView;
    expect(quickAddItem(noPack, { packaging: "cajilla12" })?.packaging).toBeUndefined();
  });

  it("con un solo color, el nombre sin color; sin variantes, null", () => {
    const single = { ...product, variants: [product.variants[0]] } as unknown as ProductView;
    expect(quickAddItem(single)?.displayName).toBe("Bolik Ultra");
    expect(quickAddItem({ ...product, variants: [] } as unknown as ProductView)).toBeNull();
  });
});
