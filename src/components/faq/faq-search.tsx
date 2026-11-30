"use client";

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { faqPage } from "@/content/faq";
import { feedback } from "@/content/feedback";
import { faqIdFromHash, matchesFaq, normalizeFaqText } from "@/features/content/faq-search";

type FaqSearchProps = {
  /** Cada pregunta (el id de su <details>) con su texto ya normalizado (faqSearchText). */
  entries: { id: string; text: string }[];
  /** Los grupos del servidor: un [data-faq-group] por tema con sus <details>. */
  children: ReactNode;
};

/** Lo que anuncia la región de estado: se espera a que deje de escribir (no repite cada tecla). */
const ANNOUNCE_DELAY_MS = 300;

/**
 * Buscador y anclas de /preguntas-frecuentes (BD-110, docs/06 §3.14). La lista llega completa del
 * servidor; buscar solo oculta preguntas, grupos y su enlace del índice (atributo hidden), como
 * /donde-comprar. Sin JS el buscador no aparece (.js-only) y todo se lee: la búsqueda del
 * navegador abre los <details>.
 *
 * Con una búsqueda escrita, la región de estado dice cuántas preguntas quedan (solo para el lector
 * de pantalla) o, sin coincidencias, muestra el aviso inline. Anclas: al llegar con #faq-{clave}
 * (o cambiar el hash) se abre esa pregunta; si la búsqueda la ocultaba, se borra la búsqueda y se
 * lleva la pregunta a la vista.
 */
export function FaqSearch({ entries, children }: FaqSearchProps) {
  const root = useRef<HTMLDivElement>(null);
  const inputId = useId();
  const [query, setQuery] = useState("");
  // La pregunta del hash que estaba oculta: se lleva a la vista cuando vuelve a mostrarse.
  const reveal = useRef<HTMLElement | null>(null);
  const needle = normalizeFaqText(query);
  const matches = useMemo(
    () => new Map(entries.map((entry) => [entry.id, matchesFaq(entry.text, needle)])),
    [entries, needle],
  );
  const visible = [...matches.values()].filter(Boolean).length;
  const searching = needle !== "";
  const typed = query.trim();
  const [announced, setAnnounced] = useState<{ query: string; visible: number } | null>(null);

  useEffect(() => {
    const timer = setTimeout(
      () => setAnnounced(searching ? { query: typed, visible } : null),
      ANNOUNCE_DELAY_MS,
    );
    return () => clearTimeout(timer);
  }, [searching, typed, visible]);

  // Oculta y muestra cada pregunta y, sin preguntas visibles, su grupo y su enlace del índice.
  useEffect(() => {
    const list = root.current;
    if (!list) return;
    list.querySelectorAll<HTMLDetailsElement>("[data-faq-group] details").forEach((item) => {
      item.hidden = matches.get(item.id) === false;
    });
    list.querySelectorAll<HTMLElement>("[data-faq-group]").forEach((group) => {
      group.hidden = !group.querySelector("details:not([hidden])");
      document.querySelectorAll<HTMLElement>(`[data-faq-topic="${group.id}"]`).forEach((link) => {
        link.hidden = group.hidden;
      });
    });
    if (reveal.current && !reveal.current.hidden) {
      reveal.current.scrollIntoView({ block: "start" });
      reveal.current = null;
    }
  }, [matches]);

  // Abre la pregunta del hash, al llegar y cada vez que cambia.
  useEffect(() => {
    const openFromHash = () => {
      const id = faqIdFromHash(window.location.hash);
      const item = id ? document.getElementById(id) : null;
      if (!(item instanceof HTMLDetailsElement) || !root.current?.contains(item)) return;
      item.open = true;
      if (item.hidden) {
        reveal.current = item;
        setQuery("");
      }
    };
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    return () => window.removeEventListener("hashchange", openFromHash);
  }, []);

  const empty =
    announced && announced.visible === 0 ? feedback.faq.noResults(announced.query) : null;

  return (
    <div ref={root}>
      <div className="js-only flex max-w-xl flex-col gap-2">
        <label htmlFor={inputId} className="font-bold text-heading">
          {faqPage.searchLabel}
        </label>
        <Input
          id={inputId}
          type="search"
          autoComplete="off"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>
      {/* Siempre en el DOM (una región viva que aparece de golpe no siempre se anuncia). */}
      <div role="status">
        {empty ? (
          <div className="mt-6 rounded-xl bg-soft px-6 py-5">
            <p className="font-bold text-heading">{empty.title}</p>
            <p className="mt-1 text-muted">{empty.body}</p>
          </div>
        ) : announced ? (
          <p className="sr-only">{feedback.faq.count(announced.visible)}</p>
        ) : null}
      </div>
      {children}
    </div>
  );
}
