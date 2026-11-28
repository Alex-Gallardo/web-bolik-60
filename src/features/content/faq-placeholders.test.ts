import { describe, expect, it } from "vitest";
import { fillFaqPlaceholders } from "./faq-placeholders";
import { faqValues } from "./faq-values";

const faq = (key: string, answer: string) => ({ key, question: `¿${key}?`, answer });

describe("fillFaqPlaceholders (BD-107)", () => {
  const faqs = [
    faq("personalizados", "El pedido mínimo es de {pedidoMinimo} unidades."),
    faq("fabrica", "En Guatemala."),
  ];

  it("llena el pedido mínimo con formato es-GT", () => {
    expect(fillFaqPlaceholders(faqs, faqValues({ minCustomOrder: 1200 }))).toEqual([
      faq("personalizados", "El pedido mínimo es de 1,200 unidades."),
      faq("fabrica", "En Guatemala."),
    ]);
  });

  it("sin valor, quita la pregunta entera (nunca publica el marcador)", () => {
    expect(fillFaqPlaceholders(faqs, faqValues({ minCustomOrder: null }))).toEqual([faqs[1]]);
  });

  it("un marcador desconocido también la quita, en la pregunta o en la respuesta", () => {
    expect(fillFaqPlaceholders([faq("x", "Cuesta {precio}.")], { pedidoMinimo: "500" })).toEqual(
      [],
    );
    const inQuestion = { key: "y", question: "¿Desde {pedidoMinimo}?", answer: "Sí." };
    expect(fillFaqPlaceholders([inQuestion], {})).toEqual([]);
    expect(fillFaqPlaceholders([inQuestion], { pedidoMinimo: "500" })[0]!.question).toBe(
      "¿Desde 500?",
    );
  });

  it("conserva los campos extra de cada FAQ", () => {
    const withScope = { ...faqs[1]!, scope: "home" };
    expect(fillFaqPlaceholders([withScope], {})).toEqual([withScope]);
  });
});
