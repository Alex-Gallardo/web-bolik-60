/**
 * Markdown mínimo de los textos legales (BD-112, src/content/legal): lo convierte en bloques que
 * la página pinta con React, sin HTML crudo ni dangerouslySetInnerHTML. Solo lo que esos textos
 * usan: `##` y `###`, párrafos, listas (`- ` y `1. `), `**negritas**` y `[enlaces](url)`. Un `#`
 * solo no vale (el h1 es el título de la página) y falla al construir, igual que un encabezado con
 * formato (negritas o enlaces) o uno cuya ancla queda vacía o repetida. Un enlace que no es interno
 * (`/…`, `#…`), `https://` ni `mailto:` queda como texto: nunca `javascript:`.
 */

export type MarkdownInline =
  | { type: "text"; text: string }
  | { type: "strong"; text: string }
  | { type: "link"; href: string; text: string };

export type MarkdownBlock =
  | { type: "heading"; level: 2 | 3; text: string; id: string }
  | { type: "paragraph"; inlines: MarkdownInline[] }
  | { type: "list"; ordered: boolean; items: MarkdownInline[][] };

// «/\otro.com» también cuenta como otro sitio: el navegador lee la «\» como «/».
const SAFE_HREF = /^(?:\/(?![/\\])|#|https:\/\/|mailto:)/;
const INLINE = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;

/** «Datos que recogemos» → «datos-que-recogemos» (ancla del encabezado). */
export function headingId(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Negritas y enlaces de una línea; el resto, texto tal cual (React lo escapa). */
export function parseInlines(text: string): MarkdownInline[] {
  const out: MarkdownInline[] = [];
  let last = 0;
  for (const match of text.matchAll(INLINE)) {
    if (match.index > last) out.push({ type: "text", text: text.slice(last, match.index) });
    const [whole, strong, label, href] = match;
    if (strong !== undefined) out.push({ type: "strong", text: strong });
    else if (SAFE_HREF.test(href!)) out.push({ type: "link", href: href!, text: label! });
    else out.push({ type: "text", text: whole.replace(/\[([^\]]+)\]\([^)]*\)/, "$1") });
    last = match.index + whole.length;
  }
  if (last < text.length) out.push({ type: "text", text: text.slice(last) });
  return out;
}

const LIST_ITEM = /^(?:(-)|(\d+)\.)\s+(.*)$/;

export function parseMarkdown(source: string): MarkdownBlock[] {
  const blocks: MarkdownBlock[] = [];
  const ids = new Set<string>();
  let paragraph: string[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;

  const flush = () => {
    if (paragraph.length > 0)
      blocks.push({ type: "paragraph", inlines: parseInlines(paragraph.join(" ")) });
    if (list)
      blocks.push({ type: "list", ordered: list.ordered, items: list.items.map(parseInlines) });
    paragraph = [];
    list = null;
  };

  for (const raw of source.replace(/\r\n?/g, "\n").split("\n")) {
    const line = raw.trim();
    if (line === "") {
      flush();
      continue;
    }
    const heading = /^(#{1,6})\s+(.*)$/.exec(line);
    if (heading) {
      flush();
      const level = heading[1]!.length;
      if (level !== 2 && level !== 3)
        throw new Error(`Encabezado «${line}»: los textos legales solo usan ## y ###.`);
      const text = heading[2]!.trim();
      if (/\*\*|\[[^\]]*\]\(/.test(text))
        throw new Error(`Encabezado «${line}»: sin negritas ni enlaces.`);
      const id = headingId(text);
      if (!id || ids.has(id))
        throw new Error(`Encabezado «${line}»: su ancla «${id}» queda vacía o repetida.`);
      ids.add(id);
      blocks.push({ type: "heading", level, text, id });
      continue;
    }
    const item = LIST_ITEM.exec(line);
    if (item) {
      const ordered = item[2] !== undefined;
      if (paragraph.length > 0 || (list && list.ordered !== ordered)) flush();
      list ??= { ordered, items: [] };
      list.items.push(item[3]!);
      continue;
    }
    // Una línea suelta tras una lista la cierra (sin continuación de ítems).
    if (list) flush();
    paragraph.push(line);
  }
  flush();
  return blocks;
}
