"use client";

import type { Route } from "next";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { retryableImport } from "@/components/feedback/feedback-store";
import { buttonVariants } from "@/components/ui/button-variants";
import { Icon } from "@/components/icons/icon";
import { addToQuoteIcon } from "@/components/icons/action-icons";

// zustand, el store y los textos de feedback.ts se descargan al primer toque, como en /mayoreo.
const loadAdd = retryableImport(() => import("@/components/product/add-to-quote"));

/** /cotizacion con «Colegio o universidad» ya elegido (quote-form.tsx lee ?tipo=). */
const QUOTE_HREF = "/cotizacion?tipo=colegio";

type KitQuoteButtonProps = {
  slug: string;
  name: string;
  /** «Primaria · 2027». */
  detail: string;
  label: string;
  singular: string;
  plural: string;
};

/**
 * «Cotizar para mi colegio» de cada kit (BD-108, docs/06 §3.12): agrega 1 kit a la cotización
 * (línea tipo kit; la cantidad se cambia después) y abre /cotizacion con «Colegio o universidad»
 * elegido, como promete el botón (decisión del usuario, 28 nov 2026). Respuesta: el toast
 * `quote.added` y la página de la cotización.
 */
export function KitQuoteButton({
  slug,
  name,
  detail,
  label,
  singular,
  plural,
}: KitQuoteButtonProps) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  // Con cacheComponents la página no se desmonta al navegar (queda oculta con <Activity>): al
  // ocultarse se suelta el candado, así el botón vuelve a funcionar al regresar con «Atrás».
  useEffect(() => () => setBusy(false), []);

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
    // Sin «Ver cotización» en el toast: ya se va a la cotización. Con 50 líneas no cabe: el toast
    // quote.limit lo dice y la persona se queda aquí.
    const result = loaded.addToQuote({
      type: "kit",
      ref: slug,
      name,
      detail,
      url: "/kits-escolares",
      displayName: name,
      unit: (n) => (n === 1 ? singular : plural),
    });
    if (result.ok) router.push(QUOTE_HREF as Route);
    else setBusy(false);
  };

  return (
    <button
      type="button"
      onClick={add}
      aria-busy={busy || undefined}
      // El nombre empieza con el texto visible y dice qué kit (un botón por kit).
      aria-label={`${label}: ${name}`}
      // quote_add (docs/12 §4), como en la ficha y /mayoreo, con el origen.
      data-event="quote_add"
      data-item-type="kit"
      data-kit={slug}
      data-source="kits"
      className={buttonVariants({ variant: "primary", block: true })}
    >
      <Icon node={addToQuoteIcon} />
      {label}
    </button>
  );
}
