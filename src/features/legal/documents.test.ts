// @vitest-environment node
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  LEGAL_SLUGS,
  isLegalPublished,
  isLegalSlug,
  legalUpdatedAt,
  parseLegalFile,
} from "./documents";

const header = (lines: string[]) => `---\n${lines.join("\n")}\n---\n`;
const valid = [
  "title: Política de privacidad",
  "description: Qué datos personales recoge bolik66.com en sus formularios, para qué los usamos, quién los recibe y cuánto tiempo los guardamos en el sitio.",
  "updated: 2026-11-30",
  "status: borrador",
];

describe("textos legales (BD-112)", () => {
  it("separa la cabecera del cuerpo; una descripción puede llevar «:»", () => {
    const doc = parseLegalFile(
      "terminos",
      header([
        ...valid.slice(0, 1),
        "description: Condiciones: el catálogo es informativo, no vendemos en línea y los precios por mayor llegan con una cotización del equipo de Ventas de Bolik.",
        ...valid.slice(2),
      ]) + "\n## Sobre este sitio\n\nTexto.",
    );
    expect(doc).toMatchObject({ slug: "terminos", status: "borrador", updated: "2026-11-30" });
    expect(doc.description).toMatch(/^Condiciones: el catálogo/);
    expect(doc.blocks.map((b) => b.type)).toEqual(["heading", "paragraph"]);
  });

  it("sin cabecera, con una clave de más o un estado desconocido: falla al construir", () => {
    expect(() => parseLegalFile("cookies", "## Sin cabecera")).toThrow(/falta la cabecera/);
    expect(() => parseLegalFile("cookies", header([...valid, "autor: Legal"]))).toThrow(
      /cabecera inválida/,
    );
    expect(() =>
      parseLegalFile("cookies", header([...valid.slice(0, 3), "status: publicado"])),
    ).toThrow(/cabecera inválida \(status\)/);
    expect(() =>
      parseLegalFile("cookies", header([...valid.slice(0, 2), "updated: 30/11/2026", valid[3]!])),
    ).toThrow(/updated/);
  });

  it("en producción solo lo aprobado; en desarrollo y staging también los borradores", () => {
    expect(isLegalPublished({ status: "borrador" }, "production")).toBe(false);
    expect(isLegalPublished({ status: "aprobado" }, "production")).toBe(true);
    expect(isLegalPublished({ status: "borrador" }, "staging")).toBe(true);
    expect(isLegalPublished({ status: "borrador" }, "development")).toBe(true);
  });

  it("la fecha de la cabecera es el mediodía de ese día en Guatemala (no el anterior por UTC)", () => {
    expect(legalUpdatedAt("2026-11-30")).toBe("2026-11-30T18:00:00.000Z");
  });

  it("una descripción de menos de 140 caracteres falla (docs/10)", () => {
    expect(() =>
      parseLegalFile(
        "cookies",
        header([valid[0]!, "description: Muy corta para el SEO.", ...valid.slice(2)]),
      ),
    ).toThrow(/description/);
  });

  it("los slugs son los tres de docs/06 §3.18", () => {
    expect(LEGAL_SLUGS).toEqual(["privacidad", "terminos", "cookies"]);
    expect(isLegalSlug("cookies")).toBe(true);
    expect(isLegalSlug("aviso")).toBe(false);
  });

  it("los tres archivos del repo son válidos, con descripción de 140 a 160 (docs/10) y borradores hoy", () => {
    for (const slug of LEGAL_SLUGS) {
      const source = readFileSync(path.join("src", "content", "legal", `${slug}.md`), "utf8");
      const doc = parseLegalFile(slug, source);
      expect([...doc.description].length, slug).toBeGreaterThanOrEqual(140);
      expect(
        doc.blocks.some((b) => b.type === "heading"),
        slug,
      ).toBe(true);
      // Hasta que Legal los apruebe (decisión del usuario, 30 nov 2026).
      expect(doc.status, slug).toBe("borrador");
    }
  });
});
