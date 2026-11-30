import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { faqPage } from "@/content/faq";
import { feedback } from "@/content/feedback";
import { faqSearchText } from "@/features/content/faq-search";
import { FaqSearch } from "./faq-search";

const groups = [
  {
    topic: "productos",
    faqs: [
      { key: "punta", question: "¿Qué punta tiene el Bolik Ultra?", answer: "Punta de 1.0 mm." },
      { key: "fabrican", question: "¿Dónde se fabrican?", answer: "En Guatemala." },
    ],
  },
  {
    topic: "mayoreo",
    faqs: [{ key: "directo", question: "¿Puedo comprar directo de fábrica?", answer: "Sí." }],
  },
];

function renderSearch() {
  const entries = groups.flatMap((g) =>
    g.faqs.map((faq) => ({ id: `faq-${faq.key}`, text: faqSearchText(faq) })),
  );
  return render(
    <FaqSearch entries={entries}>
      <ul>
        {groups.map((group) => (
          <li key={group.topic} data-faq-topic={group.topic} />
        ))}
      </ul>
      {groups.map((group) => (
        <section key={group.topic} id={group.topic} data-faq-group="">
          <h2>{group.topic}</h2>
          {group.faqs.map((faq) => (
            <details key={faq.key} id={`faq-${faq.key}`}>
              <summary>{faq.question}</summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </section>
      ))}
    </FaqSearch>,
  );
}

const topicLink = (topic: string) =>
  document.querySelector<HTMLElement>(`[data-faq-topic="${topic}"]`)!;
const item = (key: string) => document.getElementById(`faq-${key}`) as HTMLDetailsElement;
const group = (topic: string) => document.getElementById(topic)!;
const search = (value: string) =>
  fireEvent.change(screen.getByLabelText(faqPage.searchLabel), { target: { value } });

// La región de estado espera a que se deje de escribir: el reloj se adelanta a mano.
beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  window.history.replaceState(null, "", "/");
});
const settle = () => act(() => vi.advanceTimersByTime(300));

describe("FaqSearch (BD-110)", () => {
  it("el buscador solo existe con JS (.js-only) y tiene su etiqueta", () => {
    renderSearch();
    const input = screen.getByLabelText(faqPage.searchLabel);
    expect(input.getAttribute("type")).toBe("search");
    expect(input.parentElement!.classList.contains("js-only")).toBe(true);
  });

  it("filtra sin tildes por pregunta y respuesta, y oculta el grupo que queda vacío", () => {
    renderSearch();
    search("fabrica");
    expect(item("fabrican").hidden).toBe(false);
    expect(item("directo").hidden).toBe(false);
    expect(item("punta").hidden).toBe(true);
    search("1.0 MM");
    expect(item("punta").hidden).toBe(false);
    expect(group("mayoreo").hidden).toBe(true);
    expect(topicLink("mayoreo").hidden).toBe(true);
    expect(topicLink("productos").hidden).toBe(false);
    expect(group("productos").hidden).toBe(false);
    search("");
    expect(document.querySelectorAll("details[hidden], section[hidden]")).toHaveLength(0);
  });

  it("sin coincidencias, el aviso de feedback.ts en la región de estado", () => {
    renderSearch();
    search("  xilófono ");
    // Al escribir todavía no se anuncia nada (no repite cada tecla).
    expect(screen.getByRole("status").textContent).toBe("");
    settle();
    const empty = feedback.faq.noResults("xilófono");
    const status = screen.getByRole("status");
    expect(status.textContent).toContain(empty.title);
    expect(status.textContent).toContain(empty.body);
    search("ultra");
    settle();
    // Con resultados, solo el conteo para el lector de pantalla.
    expect(screen.getByRole("status").textContent).toBe(feedback.faq.count(1));
    search("");
    settle();
    expect(screen.getByRole("status").textContent).toBe("");
  });

  it("abre la pregunta del hash al llegar y al cambiar; si la búsqueda la ocultaba, la borra", () => {
    window.history.replaceState(null, "", "/#faq-punta");
    renderSearch();
    expect(item("punta").open).toBe(true);
    expect(item("directo").open).toBe(false);

    search("directo");
    expect(item("fabrican").hidden).toBe(true);
    const scrolled: string[] = [];
    Element.prototype.scrollIntoView = function (this: Element) {
      scrolled.push(this.id);
    };
    act(() => {
      window.history.replaceState(null, "", "/#faq-fabrican");
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
    expect(item("fabrican").open).toBe(true);
    expect(item("fabrican").hidden).toBe(false);
    // Estaba oculta: el navegador no pudo bajar hasta ella; lo hace el buscador.
    expect(scrolled).toContain("faq-fabrican");
    expect((screen.getByLabelText(faqPage.searchLabel) as HTMLInputElement).value).toBe("");
  });

  it("un hash que no es de una pregunta (un grupo) no abre nada", () => {
    window.history.replaceState(null, "", "/#mayoreo");
    renderSearch();
    expect(document.querySelectorAll("details[open]")).toHaveLength(0);
  });
});
