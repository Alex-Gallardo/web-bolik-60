import type { Route } from "next";
import Link from "next/link";

type RelatedPageLinkProps = { href: Route; title: string; text: string };

/**
 * Enlace a una página hermana al final de una página (docs/10 §7, BD-107: mayoreo ↔ empresas).
 * Toda la tarjeta es el enlace; su texto es el h1 de la otra página (descriptivo, nunca «ver
 * más») y debajo va su intro. Sin encabezado: no altera la jerarquía de la página.
 */
export function RelatedPageLink({ href, title, text }: RelatedPageLinkProps) {
  return (
    <Link
      href={href}
      prefetch={false}
      // Sin transición: solo se animan transform y opacity (CLAUDE.md).
      className="flex max-w-3xl flex-col gap-2 rounded-xl border-2 border-line bg-paper p-6 hover:border-blue"
    >
      <span className="font-display text-[length:var(--fs-h3)] font-extrabold text-accent-text underline underline-offset-4">
        {title}
      </span>
      <span className="text-muted">{text}</span>
    </Link>
  );
}
