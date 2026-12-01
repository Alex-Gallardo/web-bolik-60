import { formNoScript } from "../../src/content/forms";
import { expect, sitemapPaths, test } from "./helpers";

// Sin JavaScript (BD-095, docs/13 §5 y CLAUDE.md: «todo contenido es visible sin JavaScript»).
// Recorre cada página del sitemap con el JS apagado; una página nueva entra sola por el sitemap:
// - un solo h1, que se ve;
// - el splash no se ve (sin JS el script de <head> no corre: se mira el overlay, no el atributo);
// - ningún texto de <main> queda escondido por una animación (opacidad 0 o visibility: hidden).
//   Lo que se esconde a propósito no cuenta: un <details> cerrado (su texto está en el HTML),
//   [hidden], [aria-hidden], <noscript> y lo que solo existe con JS (.js-only);
// - nada llega por streaming: con Cache Components, lo que queda en un hueco de Suspense viaja en
//   un <div hidden id="S:…"> al final del <body> y solo el JS lo pone en su lugar. Sin JS no se
//   vería nunca.
// Corre en móvil y en escritorio: lo responsivo (display) cambia qué se ve.
// Los formularios públicos muestran el aviso «activa JavaScript o escríbenos por WhatsApp»
// (contacto, escuelas y mayoreo también lo prueban en su spec; aquí van los cuatro con su enlace).

/** Páginas con formulario público (cotización, escuelas, distribuidores y contacto). */
const FORM_PAGES = ["/cotizacion", "/escuelas", "/mayoreo", "/contacto"];

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * El aviso como expresión: con el texto tal cual, getByText no lo encuentra dentro del <noscript>
 * (React lo parte con comentarios); con la expresión sí, como en escuelas.spec.ts.
 */
const NOTICE = new RegExp(`${escape(formNoScript.text)}\\s+${escape(formNoScript.whatsapp)}`);

test.describe("sin JavaScript (BD-095)", () => {
  test.use({ javaScriptEnabled: false });

  test("cada página del sitemap se lee completa: h1, sin splash, sin texto escondido ni streaming", async ({
    page,
    request,
  }) => {
    test.setTimeout(240_000);
    const paths = await sitemapPaths(request);
    expect(paths.length).toBeGreaterThan(20);
    const problems: string[] = [];
    for (const path of paths) {
      const response = await page.goto(path);
      expect(response?.status(), path).toBe(200);
      if (await page.locator(".splash").isVisible()) problems.push(`${path}: se ve el splash`);
      const found = await page.evaluate(() => {
        const issues: string[] = [];
        const ownText = (element: Element) =>
          [...element.childNodes].some(
            (node) => node.nodeType === Node.TEXT_NODE && node.textContent!.trim() !== "",
          );
        const isHidden = (element: Element) => {
          if (getComputedStyle(element).visibility === "hidden") return true;
          for (let node: Element | null = element; node; node = node.parentElement) {
            if (Number(getComputedStyle(node).opacity) < 0.01) return true;
          }
          return false;
        };

        const main = document.querySelector("main");
        if (!main) return ["sin <main>"];
        const h1 = document.querySelectorAll("h1");
        if (h1.length !== 1) issues.push(`${h1.length} h1`);
        else if (isHidden(h1[0]!) || h1[0]!.getClientRects().length === 0)
          issues.push("el h1 no se ve");

        for (const element of main.querySelectorAll("*")) {
          if (
            element.closest(
              "details:not([open]), [hidden], [aria-hidden='true'], noscript, template, .js-only",
            ) ||
            !ownText(element)
          )
            continue;
          if (isHidden(element))
            issues.push(`«${element.textContent!.trim().slice(0, 40)}» no se ve`);
        }

        // Huecos de Suspense: su contenido real espera al JS en un <div hidden id="S:…">.
        for (const hole of document.querySelectorAll("div[hidden][id^='S:']")) {
          const text = [...hole.querySelectorAll("*")]
            .filter((element) => !element.closest(".js-only") && ownText(element))
            .map((element) => element.textContent!.trim())
            .join(" ");
          if (text) issues.push(`«${text.slice(0, 40)}» llega por streaming (solo con JS)`);
        }
        return issues;
      });
      for (const issue of found.slice(0, 3)) problems.push(`${path}: ${issue}`);
    }
    expect(problems).toEqual([]);
  });

  test("los formularios públicos avisan que hace falta JavaScript, con WhatsApp", async ({
    page,
  }) => {
    for (const path of FORM_PAGES) {
      await page.goto(path);
      const notice = page.locator("p", { hasText: NOTICE }).first();
      await expect(notice, path).toBeVisible();
      // El número de WhatsApp del ajuste (en dev y e2e, el de ejemplo de docs/17 §5).
      await expect(notice.getByRole("link"), path).toHaveAttribute("href", /^https:\/\/wa\.me\//);
    }
  });
});
