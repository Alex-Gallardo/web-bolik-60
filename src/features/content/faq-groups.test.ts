import { describe, expect, it } from "vitest";
import type { PublishedFaqView } from "@/server/data/types";
import { groupFaqsByTopic } from "./faq-groups";

const faq = (key: string, topic: PublishedFaqView["topic"]): PublishedFaqView => ({
  key,
  topic,
  question: `¿${key}?`,
  answer: ".",
});

describe("groupFaqsByTopic (BD-110)", () => {
  it("agrupa en el orden de FAQ_TOPICS y respeta el orden de llegada dentro de cada grupo", () => {
    const groups = groupFaqsByTopic([
      faq("existe", "general"),
      faq("fabrican", "productos"),
      faq("minimo", "mayoreo"),
      faq("punta", "productos"),
    ]);
    expect(groups.map((g) => g.topic)).toEqual(["productos", "mayoreo", "general"]);
    expect(groups[0]!.faqs.map((f) => f.key)).toEqual(["fabrican", "punta"]);
  });

  it("un tema sin preguntas no forma grupo y las preguntas salen sin el tema", () => {
    expect(groupFaqsByTopic([])).toEqual([]);
    const [only] = groupFaqsByTopic([faq("costo", "escuelas")]);
    expect(only).toEqual({
      topic: "escuelas",
      faqs: [{ key: "costo", question: "¿costo?", answer: "." }],
    });
  });
});
