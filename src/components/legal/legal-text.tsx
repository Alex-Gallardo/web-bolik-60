import type { Route } from "next";
import Link from "next/link";
import type { MarkdownBlock, MarkdownInline } from "@/lib/markdown";

/** Una línea: texto, negritas y enlaces (internos con Link; externos en la misma pestaña). */
function Inlines({ inlines }: { inlines: MarkdownInline[] }) {
  return inlines.map((inline, index) => {
    if (inline.type === "strong") return <strong key={index}>{inline.text}</strong>;
    if (inline.type === "link") {
      const className = "font-bold text-accent-text underline underline-offset-4";
      return inline.href.startsWith("/") ? (
        <Link key={index} href={inline.href as Route} prefetch={false} className={className}>
          {inline.text}
        </Link>
      ) : (
        <a key={index} href={inline.href} className={className}>
          {inline.text}
        </a>
      );
    }
    return inline.text;
  });
}

/**
 * Un texto legal ya convertido (lib/markdown.ts) con React: Server Component, 0 KB de JS y sin
 * HTML crudo. Los encabezados del Markdown (## y ###) son h2 y h3 con su ancla.
 */
export function LegalText({ blocks }: { blocks: MarkdownBlock[] }) {
  return (
    <div className="flex flex-col gap-4 text-[length:var(--fs-body)] leading-relaxed">
      {blocks.map((block, index) => {
        if (block.type === "heading") {
          const Heading = block.level === 2 ? "h2" : "h3";
          return (
            <Heading
              key={index}
              id={block.id}
              className={
                block.level === 2
                  ? "mt-6 font-display text-2xl font-extrabold text-heading"
                  : "mt-4 text-lg font-bold text-heading"
              }
            >
              {block.text}
            </Heading>
          );
        }
        if (block.type === "list") {
          const List = block.ordered ? "ol" : "ul";
          return (
            <List
              key={index}
              className={`flex flex-col gap-2 ps-6 ${block.ordered ? "list-decimal" : "list-disc"}`}
            >
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex}>
                  <Inlines inlines={item} />
                </li>
              ))}
            </List>
          );
        }
        return (
          <p key={index}>
            <Inlines inlines={block.inlines} />
          </p>
        );
      })}
    </div>
  );
}
