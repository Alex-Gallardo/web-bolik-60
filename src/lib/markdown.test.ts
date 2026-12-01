import { describe, expect, it } from "vitest";
import { headingId, parseInlines, parseMarkdown } from "./markdown";

describe("parseMarkdown (BD-112)", () => {
  it("encabezados ## y ### con su ancla, párrafos de varias líneas y listas", () => {
    expect(
      parseMarkdown(
        "Intro de\nvarias líneas.\n\n## Qué datos recogemos\n\n- **Cotización:** el nombre\n- Contacto\n\n### Detalle\n\n1. Uno\n2. Dos\n",
      ),
    ).toEqual([
      { type: "paragraph", inlines: [{ type: "text", text: "Intro de varias líneas." }] },
      { type: "heading", level: 2, text: "Qué datos recogemos", id: "que-datos-recogemos" },
      {
        type: "list",
        ordered: false,
        items: [
          [
            { type: "strong", text: "Cotización:" },
            { type: "text", text: " el nombre" },
          ],
          [{ type: "text", text: "Contacto" }],
        ],
      },
      { type: "heading", level: 3, text: "Detalle", id: "detalle" },
      {
        type: "list",
        ordered: true,
        items: [[{ type: "text", text: "Uno" }], [{ type: "text", text: "Dos" }]],
      },
    ]);
  });

  it("una línea suelta tras una lista la cierra; listas de tipo distinto no se mezclan", () => {
    const blocks = parseMarkdown("- a\n- b\nTexto\n1. uno");
    expect(blocks.map((b) => b.type)).toEqual(["list", "paragraph", "list"]);
  });

  it("solo ## y ###: un # (el h1 es el título) o #### falla al construir", () => {
    expect(() => parseMarkdown("# Título")).toThrow(/solo usan ## y ###/);
    expect(() => parseMarkdown("#### Muy hondo")).toThrow(/solo usan ## y ###/);
  });

  it("un encabezado con formato o con el ancla vacía o repetida falla al construir", () => {
    expect(() => parseMarkdown("## **Negrita**")).toThrow(/sin negritas ni enlaces/);
    expect(() => parseMarkdown("## [Enlace](/x)")).toThrow(/sin negritas ni enlaces/);
    expect(() => parseMarkdown("## ¿?")).toThrow(/vacía o repetida/);
    expect(() => parseMarkdown("## Cambios\n\n## Cambios")).toThrow(/vacía o repetida/);
  });

  it("acepta \\r\\n de Windows", () => {
    expect(parseMarkdown("## Hola\r\n\r\nTexto\r\n")).toHaveLength(2);
  });
});

describe("parseInlines (BD-112)", () => {
  it("enlaces internos, anclas, https y mailto", () => {
    expect(
      parseInlines(
        "Ve a [Contacto](/contacto), [abajo](#cookies), [Maps](https://maps.google.com) o [escribe](mailto:a@b.gt).",
      ).filter((i) => i.type === "link"),
    ).toEqual([
      { type: "link", href: "/contacto", text: "Contacto" },
      { type: "link", href: "#cookies", text: "abajo" },
      { type: "link", href: "https://maps.google.com", text: "Maps" },
      { type: "link", href: "mailto:a@b.gt", text: "escribe" },
    ]);
  });

  it("un enlace inseguro queda como texto (nunca javascript:, http: ni //otro-sitio)", () => {
    for (const href of ["javascript:void0", "http://inseguro.com", "//otro.com/x", "/\\otro.com"]) {
      expect(parseInlines(`[clic](${href})`)).toEqual([{ type: "text", text: "clic" }]);
    }
    // Con paréntesis, el enlace se corta en el primero: tampoco sale un enlace.
    const tricky = parseInlines("[clic](javascript:alert(1))");
    expect(tricky.some((inline) => inline.type === "link")).toBe(false);
    expect(tricky.map((inline) => inline.text).join("")).not.toContain("javascript");
  });

  it("el HTML queda como texto (React lo escapa al pintarlo)", () => {
    expect(parseInlines("<script>x</script>")).toEqual([
      { type: "text", text: "<script>x</script>" },
    ]);
  });
});

describe("headingId", () => {
  it("sin tildes, en minúsculas y con guiones", () => {
    expect(headingId("¿Quién es responsable?")).toBe("quien-es-responsable");
    expect(headingId("Cambios a esta política")).toBe("cambios-a-esta-politica");
  });
});
