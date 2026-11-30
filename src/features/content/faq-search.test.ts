import { describe, expect, it } from "vitest";
import { faqIdFromHash, faqSearchText, matchesFaq, normalizeFaqText } from "./faq-search";

describe("búsqueda de /preguntas-frecuentes (BD-110)", () => {
  it("normaliza sin tildes, mayúsculas ni espacios de más", () => {
    expect(normalizeFaqText("  ¿Dónde  COMPRO   productos?  ")).toBe("¿donde compro productos?");
    expect(normalizeFaqText("Fábrica, niño, pingüino")).toBe("fabrica, nino, pinguino");
  });

  it("busca en la pregunta y en la respuesta; la búsqueda vacía coincide con todo", () => {
    const text = faqSearchText({
      question: "¿Qué punta tiene el Bolik Ultra?",
      answer: "Punta mediana de 1.0 mm.",
    });
    expect(matchesFaq(text, normalizeFaqText("PUNTA"))).toBe(true);
    expect(matchesFaq(text, normalizeFaqText("1.0 mm"))).toBe(true);
    expect(matchesFaq(text, normalizeFaqText("qué"))).toBe(true);
    expect(matchesFaq(text, normalizeFaqText("xilófono"))).toBe(false);
    expect(matchesFaq(text, "")).toBe(true);
  });

  it("solo un hash de pregunta abre algo", () => {
    expect(faqIdFromHash("#faq-donde-compro")).toBe("faq-donde-compro");
    expect(faqIdFromHash("faq-donde-compro")).toBe("faq-donde-compro");
    // Las claves del seed admiten guion bajo.
    expect(faqIdFromHash("#faq-envio_gratis")).toBe("faq-envio_gratis");
    expect(faqIdFromHash("#productos")).toBeNull();
    expect(faqIdFromHash("")).toBeNull();
    expect(faqIdFromHash("#faq-%E0%A4%A")).toBeNull();
    expect(faqIdFromHash("#faq-<script>")).toBeNull();
  });
});
