import { isValidElement, type ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { FaqGroupView } from "@/server/data/types";

// /preguntas-frecuentes (BD-110) sin fuente real: los grupos y el número de WhatsApp vienen del
// estado. La página (async, de servidor) no se renderiza: se recorre el árbol que devuelve.
const state = vi.hoisted(() => ({
  groups: [] as FaqGroupView[],
  whatsappNumber: null as string | null,
}));
vi.mock("@/server/data/content", () => ({
  listFaqGroups: async () => state.groups,
  getSiteSettings: async () => ({ whatsappNumber: state.whatsappNumber }),
}));

const { default: FaqPage } = await import("./page");
const { faqPage } = await import("@/content/faq");

type El = { type: unknown; props: Record<string, unknown> };
function find(node: ReactNode, match: (el: El) => boolean): El[] {
  const out: El[] = [];
  const walk = (n: ReactNode): void => {
    if (Array.isArray(n)) return n.forEach(walk);
    if (!isValidElement(n)) return;
    const el = n as unknown as El;
    if (match(el)) out.push(el);
    walk(el.props.children as ReactNode);
  };
  walk(node);
  return out;
}

const groups: FaqGroupView[] = [
  {
    topic: "productos",
    faqs: [{ key: "punta-bolik-ultra", question: "¿Qué punta?", answer: "Mediana." }],
  },
  {
    topic: "general",
    faqs: [
      { key: "vende-en-linea", question: "¿Vende en línea?", answer: "No." },
      { key: "desde-cuando-existe", question: "¿Desde cuándo?", answer: "1966." },
    ],
  },
];
const jsonLd = (tree: ReactNode) =>
  find(tree, (el) => el.props.data !== undefined).map(
    (el) => el.props.data as { "@type": string; mainEntity?: unknown[] },
  );

describe("/preguntas-frecuentes (BD-110)", () => {
  // Cada prueba parte de lo mismo: con preguntas y sin WhatsApp.
  beforeEach(() => {
    state.groups = groups;
    state.whatsappNumber = null;
  });

  it("un grupo por tema con su ancla, h2 y acordeón; cada pregunta con #faq-{clave}", async () => {
    state.groups = groups;
    const tree = await FaqPage();
    const sections = find(tree, (el) => el.props["data-faq-group"] !== undefined);
    expect(sections.map((s) => s.props.id)).toEqual(["productos", "general"]);
    const index = find(tree, (el) => el.type === "a" && String(el.props.href).startsWith("#"));
    expect(index.map((a) => [a.props.href, a.props.children])).toEqual([
      ["#productos", faqPage.topics.productos],
      ["#general", faqPage.topics.general],
    ]);
    // Cada enlace del índice lleva su tema: el buscador lo oculta con su grupo.
    expect(
      find(tree, (el) => el.props["data-faq-topic"] !== undefined).map(
        (li) => li.props["data-faq-topic"],
      ),
    ).toEqual(["productos", "general"]);
    const items = find(tree, (el) => Array.isArray(el.props.items)).flatMap(
      (el) => el.props.items as { id: string }[],
    );
    expect(items.map((i) => i.id)).toEqual([
      "faq-punta-bolik-ultra",
      "faq-vende-en-linea",
      "faq-desde-cuando-existe",
    ]);
  });

  it("un solo FAQPage con todas las preguntas que se ven", async () => {
    state.groups = groups;
    const pages = jsonLd(await FaqPage()).filter((d) => d["@type"] === "FAQPage");
    expect(pages).toHaveLength(1);
    expect(pages[0]!.mainEntity).toHaveLength(3);
  });

  it("sin preguntas: ni índice, ni buscador, ni FAQPage; el cierre sigue", async () => {
    state.groups = [];
    const tree = await FaqPage();
    expect(find(tree, (el) => el.props.entries !== undefined)).toEqual([]);
    expect(find(tree, (el) => el.type === "nav")).toEqual([]);
    expect(jsonLd(tree).filter((d) => d["@type"] === "FAQPage")).toEqual([]);
    expect(find(tree, (el) => el.props.id === "preguntas-cierre")).toHaveLength(1);
  });

  it("el cierre: cotización siempre, WhatsApp solo con número", async () => {
    state.groups = groups;
    state.whatsappNumber = null;
    const without = await FaqPage();
    const whatsapp = (tree: ReactNode) =>
      find(tree, (el) => String(el.props.href ?? "").startsWith("https://wa.me/"));
    expect(whatsapp(without)).toEqual([]);
    expect(find(without, (el) => el.props.href === faqPage.closing.quote.href)).toHaveLength(1);
    state.whatsappNumber = "5555 1234";
    expect(whatsapp(await FaqPage())).toHaveLength(1);
    // BD-111: y el formulario de /contacto.
    expect(find(without, (el) => el.props.href === "/contacto")).toHaveLength(1);
  });
});
