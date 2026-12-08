"use client";

import { cx } from "class-variance-authority";
import { useState } from "react";
import { retryableImport } from "@/components/feedback/feedback-store";
import { buttonVariants } from "@/components/ui/button-variants";
import { openQuoteDrawer } from "@/features/quote/storage-keys";
import { formatNumber } from "@/lib/format";
import type { QuickAddItem } from "@/features/quote/quick-add-item";
import { Icon } from "@/components/icons/icon";
import { addToQuoteIcon } from "@/components/icons/action-icons";

// zustand, el store y los textos de feedback.ts se descargan al primer toque, como en la ficha.
const loadAdd = retryableImport(() => import("@/components/product/add-to-quote"));

export type { QuickAddItem };

type QuickAddButtonProps = {
  item: QuickAddItem;
  label: string;
  /** Cuántas agrega: 1 en /mayoreo; el pedido mínimo en /empresas (BD-107). */
  quantity?: number;
  /** Página de origen, para la analítica (data-source). */
  source: "mayoreo" | "empresas";
};

/**
 * «Agregar a mi cotización» de las tarjetas de /mayoreo (BD-106, docs/06 §3.10): una cajilla (o una
 * unidad) del color por defecto; en /empresas (BD-107), el pedido mínimo en unidades. Va fuera del
 * enlace de la tarjeta (un botón no puede ir dentro de un enlace). Respuesta: el toast `quote.added` con «Ver cotización» (docs/08 §4); otro color o
 * presentación se elige en la ficha.
 */
export function QuickAddButton({ item, label, quantity, source }: QuickAddButtonProps) {
  const [busy, setBusy] = useState(false);
  const { singular, plural, displayName, ...line } = item;

  const add = async () => {
    if (busy) return;
    setBusy(true);
    let loaded: Awaited<ReturnType<typeof loadAdd>>;
    try {
      loaded = await loadAdd();
    } catch {
      // Archivos de otro despliegue: recargar trae los nuevos (como en la ficha).
      if (navigator.onLine) window.location.reload();
      setBusy(false);
      return;
    }
    try {
      loaded.addToQuote({
        type: "variante",
        ref: line.sku,
        name: line.name,
        detail: line.detail,
        packaging: line.packaging,
        quantity,
        image: line.image,
        url: line.url,
        displayName,
        unit: (n) => (n === 1 ? singular : plural),
        onView: openQuoteDrawer,
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={add}
      aria-busy={busy || undefined}
      // El nombre empieza con el texto visible y dice qué producto (6 botones iguales) y, si no es
      // una, cuántas agrega (/empresas: el pedido mínimo, BD-107).
      aria-label={`${label}: ${displayName}${quantity && quantity > 1 ? `, ${formatNumber(quantity)} ${plural}` : ""}`}
      // quote_add (docs/12 §4), como en la ficha, con el origen.
      data-event="quote_add"
      data-sku={item.sku}
      data-source={source}
      // En móvil van 2 por fila: menos margen (con ! para ganarle al px-7 del botón sin tailwind-merge,
      // que pesa ~8 KB en el navegador). El li es flex-col: el botón ocupa el ancho de la tarjeta.
      className={cx(buttonVariants({ variant: "primary", block: true }), "max-sm:px-3!")}
    >
      <Icon node={addToQuoteIcon} />
      {label}
    </button>
  );
}
