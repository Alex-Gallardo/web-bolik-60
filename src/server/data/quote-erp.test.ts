import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/env", () => ({ env: { DATA_SOURCE: "fixtures" } }));

const { erpNotes } = await import("./quote-erp");

describe("notas del prospecto para SAP (BD-107)", () => {
  it("la respuesta del logo va primero, en su propia línea", () => {
    expect(erpNotes("Para enero", "vector")).toBe("Logo: Sí, en vector\nPara enero");
    expect(erpNotes(null, "no")).toBe("Logo: Todavía no");
  });

  it("sin logo (o con un valor que no conoce), solo las notas del cliente", () => {
    expect(erpNotes("Para enero", null)).toBe("Para enero");
    expect(erpNotes("Para enero", "png")).toBe("Para enero");
    expect(erpNotes(null, null)).toBeNull();
  });

  it("nunca pasa de 2,000 caracteres, como las notas que ya recibía SMART-K66", () => {
    const notes = "a".repeat(2000);
    expect(erpNotes(notes, "vector")).toHaveLength(2000);
    expect(erpNotes(notes, "vector")!.startsWith("Logo: Sí, en vector\n")).toBe(true);
  });
});
