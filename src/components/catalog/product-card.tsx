import type { Route } from "next";
import { cx } from "class-variance-authority";
import { getImageProps } from "next/image";
import Link from "next/link";
import { moreIcon } from "@/components/icons/action-icons";
import { Icon } from "@/components/icons/icon";
import { ui } from "@/content/ui";
import { BRAND_LABELS } from "@/lib/constants";
import type { ProductCardView } from "@/server/data/types";

/**
 * sizes de la imagen según la grilla del catálogo: 2 columnas en móvil, 3 en sm, 4 desde lg y, con
 * el contenedor a su ancho máximo (1280 px), unos 300 px por tarjeta.
 */
export const PRODUCT_CARD_SIZES =
  "(min-width: 1280px) 300px, (min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw";

/** Puntos de color en la fila de texto; el resto se resume en «+N» (móvil) o en «N colores». */
const MAX_DOTS = 5;
/** Círculos grandes en el cuadro sin foto: 4 caben en 2 × 2 a 360 px; la lista completa va abajo. */
const MAX_SWATCHES = 4;

type ProductCardProps = {
  product: ProductCardView;
  /** Nivel del título según la página (h2 en el catálogo, h3 o h4 dentro de una sección). */
  headingLevel?: 2 | 3 | 4;
  /** Prefetch del Link (por defecto el de Next); false donde la ficha todavía no existe. */
  prefetch?: boolean;
  /** sizes de la imagen si la grilla no es la del catálogo (carrusel, relacionados). */
  sizes?: string;
  /** La línea («Bolígrafos»); false en la página de esa línea, donde se repetiría. */
  showCategory?: boolean;
};

/**
 * Tarjeta de producto (docs/06 §3.2, BD-023, BD-019): foto 1:1, línea, nombre, colores y «Ver
 * producto» con su flecha. Toda la tarjeta es un solo enlace. Sin foto, el cuadro 1:1 muestra los
 * colores reales del producto: el espacio está reservado y no hay saltos (CLS 0).
 *
 * Efecto (A-37 y A-38, solo CSS en motion.css): al pasar el mouse o enfocar, un trazo de crayón se
 * dibuja sobre la línea que separa la foto; al presionar, sale tinta de la flecha.
 *
 * Sin overflow-hidden en el enlace: recortaría la sombra de .lift. Solo recortan el cuadro de la
 * foto y la capa de tinta, con el radio interior de la tarjeta (radio menos el borde de 2 px).
 */
export function ProductCard({
  product,
  headingLevel = 3,
  prefetch,
  sizes = PRODUCT_CARD_SIZES,
  showCategory = true,
}: ProductCardProps) {
  const Heading = `h${headingLevel}` as const;
  // Un color repetido (dos SKU del mismo color) se muestra una sola vez.
  const colors = product.colors.filter(
    (color, i, all) => all.findIndex((c) => c.key === color.key) === i,
  );
  const extraDots = colors.length - MAX_DOTS;

  return (
    <Link
      href={product.href as Route}
      prefetch={prefetch}
      data-line={product.category.lineGroup}
      className="product-card lift group flex h-full flex-col rounded-lg border-2 bg-paper text-ink no-underline"
    >
      {/* Con foto, fondo blanco como el de las fotos de producto; sin ella, el gris de los colores. */}
      <div
        className={cx(
          "relative aspect-square overflow-hidden rounded-t-[calc(var(--radius-lg)-2px)] border-b-2 border-line",
          product.image ? "bg-paper" : "bg-soft",
        )}
      >
        {product.image ? (
          // Atributos de next/image (getImageProps): mismo loader, srcset y sizes, sin el JS del
          // componente Image en el navegador (BD-060).
          // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
          <img
            {...getImageProps({
              src: product.image.src,
              alt: product.image.alt,
              fill: true,
              sizes,
            }).props}
            className="product-card__photo absolute inset-0 size-full object-contain p-3.5"
          />
        ) : (
          // flex-wrap: a 360 px (≈ 120 px útiles) 4 círculos pasan a 2 filas en vez de salirse.
          <div
            aria-hidden="true"
            className="product-card__photo flex h-full flex-wrap content-center items-center justify-center gap-2 p-4 sm:p-6"
          >
            {colors.slice(0, MAX_SWATCHES).map((color) => (
              <span
                key={color.key}
                className="size-8 shrink-0 rounded-full border-2 border-paper shadow-sm sm:size-10"
                style={{ backgroundColor: color.hex }}
              />
            ))}
          </div>
        )}
      </div>
      <div className="product-card__body flex flex-1 flex-col gap-1 p-3 sm:p-4">
        {/* El título va primero en el DOM (nombre accesible «Bolik Ultra, Bolígrafos…»); la línea se
            ve arriba con order-first. Hasta 3 líneas: a 360 px, con 2, «Marcador permanente Bolik
            punta biselada» y «… punta redonda» se cortaban igual. */}
        <Heading className="line-clamp-3 text-base leading-tight sm:text-lg">
          {product.name}
        </Heading>
        {/* Se ve sobre la foto (absolute respecto a la tarjeta), pero se lee tras el nombre. */}
        {product.brand !== "bolik" ? (
          <span className="absolute start-2.5 top-2.5 rounded-full bg-navy px-2.5 py-0.5 text-xs font-bold text-paper">
            <span className="sr-only">{`${ui.cards.brand} `}</span>
            {BRAND_LABELS[product.brand]}
          </span>
        ) : null}
        {showCategory ? (
          <p className="order-first flex min-w-0 items-center gap-1.5 text-xs font-bold text-muted">
            <span aria-hidden="true" className="product-card__dot size-2 shrink-0 rounded-full" />
            <span className="truncate">{product.category.name}</span>
          </p>
        ) : null}
        {colors.length > 0 ? (
          <p className="mt-1 flex min-h-5 items-center gap-2 text-sm text-muted">
            <span aria-hidden="true" className="flex shrink-0 items-center -space-x-1">
              {colors.slice(0, MAX_DOTS).map((color) => (
                <span
                  key={color.key}
                  className="size-4 shrink-0 rounded-full border-2 border-paper ring-1 ring-line-strong"
                  style={{ backgroundColor: color.hex }}
                />
              ))}
              {extraDots > 0 ? (
                <span className="ps-2 text-xs sm:hidden">{ui.cards.moreColors(extraDots)}</span>
              ) : null}
            </span>
            {/* Se ve el resumen; el lector de pantalla oye la lista completa. */}
            <span
              aria-hidden="true"
              className={cx("truncate", colors.length > 1 && "hidden sm:inline")}
            >
              {colors.length > 1 ? ui.cards.colorCount(colors.length) : colors[0]!.name}
            </span>
            <span className="sr-only">{ui.cards.colors(colors.map((c) => c.name))}</span>
          </p>
        ) : null}
        {/* A 360 px caben en una línea (128 px útiles en /mayoreo); a 320 px el texto pasa a dos. */}
        <span className="mt-auto flex items-center justify-between gap-1 pt-2 text-sm font-bold text-blue">
          {ui.cards.viewProduct}
          <span
            aria-hidden="true"
            className="product-card__go grid size-7 shrink-0 place-items-center rounded-full bg-blue-50 sm:size-10"
          >
            <Icon node={moreIcon} className="nudge size-4.5 sm:size-5" />
          </span>
        </span>
      </div>
      <span aria-hidden="true" className="product-card__ink" />
    </Link>
  );
}
