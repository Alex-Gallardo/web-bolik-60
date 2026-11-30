import { collectConsoleErrors, expect, expectNoA11yViolations, test } from "./helpers";

// Preguntas frecuentes (BD-110, docs/06 §3.14). Con DATA_SOURCE=fixtures: las 16 FAQs del seed
// (con las de ejemplo de mayoreo y escuelas), agrupadas por su tema (docs/17 §7), y el pedido
// mínimo de ejemplo que llena la de personalizados.

const PATH = "/preguntas-frecuentes";
const TOPICS = ["Productos", "Dónde comprar", "Mayoreo", "Empresas", "Escuelas", "General"];

test.describe("Preguntas frecuentes (BD-110)", () => {
  test("un h1, migas, índice de temas, un grupo por tema en orden, FAQPage y sin errores de axe @critico", async ({
    page,
  }) => {
    const errors = collectConsoleErrors(page);
    await page.goto(PATH);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Preguntas frecuentes");
    await expect(page).toHaveTitle(/^Preguntas frecuentes/);
    await expect(page.getByRole("navigation", { name: "Migas de pan" })).toBeVisible();

    const index = page.getByRole("navigation", { name: "Temas" }).getByRole("link");
    await expect(index).toHaveText(TOPICS);
    await expect(index.nth(2)).toHaveAttribute("href", "#mayoreo");
    await expect(page.getByRole("heading", { level: 2 })).toContainText(TOPICS);

    // Las preguntas de la home se reparten por tema; la de la ficha va con Productos.
    const productos = page.getByRole("region", { name: "Productos" });
    await expect(productos.getByText("¿Qué punta tiene el Bolik Ultra?")).toBeVisible();
    await expect(productos.getByText("¿Dónde se fabrican los productos Bolik?")).toBeVisible();
    await expect(
      page.getByRole("region", { name: "General" }).getByText("¿Desde cuándo existe Bolik?"),
    ).toBeVisible();
    // El marcador llega lleno, nunca tal cual (BD-107).
    await expect(page.getByRole("region", { name: "Empresas" })).toContainText("500 unidades");
    await expect(page.locator("main")).not.toContainText("{pedidoMinimo}");

    const blocks = await page
      .locator('script[type="application/ld+json"]')
      .evaluateAll((nodes) => nodes.map((n) => JSON.parse(n.textContent ?? "{}")));
    const faqPages = blocks.filter((b) => b["@type"] === "FAQPage");
    expect(faqPages).toHaveLength(1);
    expect(faqPages[0].mainEntity).toHaveLength(await page.locator("main details").count());

    await expect(page.getByRole("link", { name: "Armar mi cotización" })).toHaveAttribute(
      "href",
      "/cotizacion",
    );
    await expect(page.getByRole("link", { name: /^Escribir por WhatsApp/ })).toHaveAttribute(
      "href",
      /^https:\/\/wa\.me\//,
    );

    await expectNoA11yViolations(page);
    expect(errors, "errores en la consola").toEqual([]);
  });

  test("criterio: las respuestas están en el HTML aunque el acordeón esté cerrado", async ({
    request,
  }) => {
    const html = await (await request.get(PATH)).text();
    // Dentro de su <details> (el texto también va en el FAQPage y en el payload de React).
    const item = html.match(/<details[^>]*id="faq-punta-bolik-ultra"[\s\S]*?<\/details>/)?.[0];
    expect(item, "la pregunta llega en el HTML").toBeTruthy();
    expect(item).toContain("Punta mediana de 1.0 mm.");
    // Ninguna pregunta llega abierta del servidor.
    expect(html).not.toMatch(/<details[^>]*\sopen/);
  });

  test("el ancla #faq-{clave} abre su pregunta y la deja a la vista", async ({ page }) => {
    await page.goto(`${PATH}#faq-colores-bolik-ultra`);
    const item = page.locator("#faq-colores-bolik-ultra");
    await expect(item).toHaveAttribute("open", "");
    await expect(item.getByText("Azul (código PT00058)")).toBeInViewport();
    // Cambiar el hash abre otra.
    await page.evaluate(() => (window.location.hash = "#faq-desde-cuando-existe"));
    await expect(page.locator("#faq-desde-cuando-existe")).toHaveAttribute("open", "");
  });

  test("el buscador filtra sin tildes, oculta los grupos vacíos y avisa sin resultados", async ({
    page,
  }) => {
    await page.goto(PATH);
    const search = page.getByLabel("Busca en las preguntas");
    await search.fill("fabrica");
    const visible = page.locator("main details:visible summary");
    // En la pregunta o en la respuesta («la Fábrica de Bolígrafos K-66»), con o sin tilde.
    await expect(visible).toHaveText([
      "¿Dónde se fabrican los productos Bolik?",
      "¿Puedo comprar directo de fábrica?",
      "¿Desde cuándo existe Bolik?",
    ]);
    await expect(page.getByRole("heading", { level: 2, name: "Escuelas" })).toBeHidden();
    // El índice solo enlaza los grupos que quedan.
    await expect(page.getByRole("navigation", { name: "Temas" }).getByRole("link")).toHaveText([
      "Productos",
      "Mayoreo",
      "General",
    ]);
    // El lector de pantalla oye cuántas quedan.
    await expect(page.getByRole("status").filter({ hasText: "3 preguntas" })).toHaveCount(1);

    await search.fill("xilófono");
    await expect(page.locator("main details:visible")).toHaveCount(0);
    await expect(page.getByRole("status").filter({ hasText: "No encontramos" })).toContainText(
      "No encontramos «xilófono»Prueba con otra palabra o revisa los grupos.",
    );

    await search.fill("");
    await expect(page.locator("main details:visible")).toHaveCount(
      await page.locator("main details").count(),
    );
  });

  test.describe("móvil", () => {
    test.use({ viewport: { width: 360, height: 800 } });
    test("a 360 px nada desborda ni entra en el margen", async ({ page }) => {
      await page.goto(PATH);
      const tooWide = await page.evaluate(() => {
        const limit = document.documentElement.clientWidth - 16 + 0.5;
        return [
          ...document.querySelectorAll<HTMLElement>("main a, main summary, main input, main h2"),
        ]
          .filter((el) => el.offsetParent && !el.closest(".sr-only"))
          .filter((el) => el.getBoundingClientRect().right > limit)
          .map((el) => el.textContent?.trim());
      });
      expect(tooWide).toEqual([]);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  });
});

test.describe("Preguntas frecuentes sin JavaScript (BD-110)", () => {
  test.use({ javaScriptEnabled: false });

  test("sin buscador; los grupos y las respuestas se leen al abrir", async ({ page }) => {
    await page.goto(PATH);
    await expect(page.getByLabel("Busca en las preguntas")).toBeHidden();
    await expect(page.locator("main details")).toHaveCount(16);
    const item = page.locator("#faq-punta-bolik-ultra");
    await item.locator("summary").click();
    await expect(item.getByText("Punta mediana de 1.0 mm.")).toBeVisible();
  });
});
