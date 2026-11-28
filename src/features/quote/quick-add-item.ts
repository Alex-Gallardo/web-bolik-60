import { purchaseText } from "@/content/product-purchase";
import { PACKAGING_LABELS, type PackagingCode } from "@/lib/constants";
import type { ProductView } from "@/server/data/types";

/** Lo que agrega el botón «Agregar a mi cotización» de una tarjeta (QuickAddButton). */
export type QuickAddItem = {
  sku: string;
  /** «Bolik Ultra». */
  name: string;
  /** «Bolik Ultra Azul» (el toast); el nombre solo si tiene un color. */
  displayName: string;
  /** «Azul · PT00058». */
  detail: string;
  packaging?: PackagingCode;
  /** «cajilla de 12» / «cajillas de 12», o «unidad» / «unidades» sin presentación. */
  singular: string;
  plural: string;
  image?: string;
  url: string;
};

/**
 * Lo que agrega el botón de una tarjeta de /mayoreo (BD-106) o /empresas (BD-107): el color por
 * defecto, en cajilla de 12 si la tiene (con `packaging`) o en unidades. null sin variantes.
 */
export function quickAddItem(
  product: ProductView,
  { packaging }: { packaging?: "cajilla12" } = {},
): QuickAddItem | null {
  const variant = product.variants.find((v) => v.isDefault) ?? product.variants[0];
  if (!variant) return null;
  const pack = packaging ? product.packagings.find((p) => p.code === packaging) : undefined;
  const labels = pack ? PACKAGING_LABELS[pack.code] : null;
  const image = product.images.find((i) => i.kind === "main" && i.colorKey === variant.color.key);
  return {
    sku: variant.sku,
    name: product.name,
    displayName:
      product.variants.length > 1 ? `${product.name} ${variant.color.name}` : product.name,
    detail: `${variant.color.name} · ${variant.sku}`,
    packaging: pack?.code,
    singular: labels?.singular ?? purchaseText.unit(1),
    plural: labels?.plural ?? purchaseText.unit(2),
    image: image?.src,
    url: product.href,
  };
}
