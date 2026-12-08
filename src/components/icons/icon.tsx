import { createElement } from "react";
import type { IconNode } from "lucide";

type IconProps = {
  /** Trazos de un ícono de Lucide o de action-icons.ts (pares [etiqueta, atributos]). */
  node: IconNode;
  className?: string;
};

/**
 * Ícono de Lucide (docs/08 §5, BD-029): trazo de 2 px, 24 × 24, color del texto. Se dibuja a partir
 * de los trazos del paquete `lucide` y no con `lucide-react`, cuyo componente base es "use client":
 * en un Server Component llevaría su JS a todas las páginas; este no tiene estado ni hooks y en el
 * servidor cuesta solo el HTML. Decorativo (aria-hidden): siempre va junto a un texto, que es el
 * nombre accesible. Mide 20 px (docs/08: 20 px en botones); el botón lo ajusta con `[&_svg]:size-*`.
 */
export function Icon({ node, className }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {node.map(([tag, attrs], index) => createElement(tag, { key: index, ...attrs }))}
    </svg>
  );
}
