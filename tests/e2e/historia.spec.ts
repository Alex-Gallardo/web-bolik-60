import { collectConsoleErrors, expect, expectNoA11yViolations, test } from "./helpers";

// Nuestra historia (BD-109, docs/06 §3.13). Con DATA_SOURCE=fixtures: los 2 hitos verificados
// (1966 y 2026; los otros 3 esperan validación), los 4 pasos de fabricación de ejemplo
// (sample_process_steps) y las cifras publicadas que no son de escuelas.

const PATH = "/nuestra-historia";

test.describe("Nuestra historia (BD-109)", () => {
  test("un h1, migas, hitos verificados, «Hecho en Guatemala» con sus pasos, cifras, CTA, AboutPage y sin errores de axe @critico", async ({
    page,
  }) => {
    const errors = collectConsoleErrors(page);
    await page.goto(PATH);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "60 años escribiendo con Guatemala",
    );
    await expect(page).toHaveTitle(/^60 años de historia Bolik/);
    await expect(page.getByRole("navigation", { name: "Migas de pan" })).toBeVisible();

    const timeline = page.getByRole("region", { name: "Nuestra historia" });
    await expect(timeline.getByRole("listitem")).toHaveCount(2);
    await expect(timeline.getByRole("heading", { level: 3 })).toHaveText([
      /^1966\s*Nace la Fábrica de Bolígrafos K-66$/,
      /^2026\s*60 años de Bolik$/,
    ]);
    // Los no verificados no salen.
    await expect(page.getByText("Llega el Bolik Ultra")).toHaveCount(0);

    const made = page.getByRole("region", { name: "Hecho en Guatemala" });
    await expect(made).toContainText("En Villa Nueva fabricamos cada bolígrafo");
    await expect(
      made.getByRole("list", { name: "Cómo se fabrica un Bolik" }).getByRole("listitem"),
    ).toHaveCount(4);
    await expect(page.getByRole("region", { name: "Bolik en cifras" })).toContainText(
      "años escribiendo con Guatemala",
    );
    await expect(page.getByRole("link", { name: "Ver productos" })).toHaveAttribute(
      "href",
      "/productos",
    );

    const blocks = await page
      .locator('script[type="application/ld+json"]')
      .evaluateAll((nodes) => nodes.map((n) => JSON.parse(n.textContent ?? "{}")));
    const about = blocks.find((b) => b["@type"] === "AboutPage");
    const org = blocks.find((b) => b["@type"] === "Organization");
    expect(about.about["@id"]).toBe(org["@id"]);
    expect(org.foundingDate).toBe("1966-06");

    await expectNoA11yViolations(page);
    expect(errors, "errores en la consola").toEqual([]);
  });

  test("revelado por hito sin CLS (criterio): bajar por la línea de tiempo no mueve nada", async ({
    page,
  }) => {
    // Más bajo que la pantalla: la línea de tiempo empieza fuera de vista y se revela al bajar.
    await page.setViewportSize({ width: 1280, height: 420 });
    await page.goto(PATH);
    await page.locator("html[data-reveal-ready]").waitFor({ state: "attached" });
    const items = page.getByRole("region", { name: "Nuestra historia" }).getByRole("listitem");
    // Fuera de la vista al cargar: los hitos esperan su revelado (no el «instant» de lo visible).
    await expect(items.first()).not.toHaveAttribute("data-revealed");
    await expect(items.first()).toHaveCSS("opacity", "0");
    // Solo lo que pasa al bajar (sin buffered: la carga y el cambio de fuente no cuentan aquí).
    await page.evaluate(() => {
      (window as unknown as { cls: number }).cls = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as (PerformanceEntry & {
          value: number;
          hadRecentInput: boolean;
        })[])
          if (!entry.hadRecentInput) (window as unknown as { cls: number }).cls += entry.value;
      }).observe({ type: "layout-shift" });
    });
    await items.first().scrollIntoViewIfNeeded();
    // Cada hito se revela con su transición (data-revealed vacío, no «instant») y queda visible.
    await expect(items.first()).toHaveAttribute("data-revealed", "");
    await expect(items.last()).toHaveAttribute("data-revealed", "");
    await expect(items.last()).toHaveCSS("opacity", "1");
    const cls = await page.evaluate(() => (window as unknown as { cls: number }).cls);
    expect(cls).toBe(0);
  });

  test("con movimiento reducido todo se ve desde el inicio, sin bajar", async ({ page }) => {
    // Pantalla baja: la línea de tiempo queda fuera de la vista (no la revela el «instant»).
    await page.setViewportSize({ width: 1280, height: 420 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(PATH);
    await page.locator("html[data-reveal-ready]").waitFor({ state: "attached" });
    const items = page.getByRole("region", { name: "Nuestra historia" }).getByRole("listitem");
    await expect(items.last()).not.toBeInViewport();
    await expect(items.last()).toHaveCSS("opacity", "1");
    await expect(items.last()).toHaveCSS("transform", "none");
    const transform = await page
      .locator(".timeline-line")
      .evaluate((el) => getComputedStyle(el).transform);
    expect(transform).toBe("none");
  });

  test.describe("móvil", () => {
    test.use({ viewport: { width: 360, height: 800 } });
    test("a 360 px nada desborda ni entra en el margen", async ({ page }) => {
      await page.goto(PATH);
      const tooWide = await page.evaluate(() => {
        const limit = document.documentElement.clientWidth - 16 + 0.5;
        return [...document.querySelectorAll<HTMLElement>("main a, main button, main h1, main h2")]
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

test.describe("Nuestra historia sin JavaScript (BD-109)", () => {
  test.use({ javaScriptEnabled: false });

  test("se ven los hitos, los pasos y el CTA", async ({ page }) => {
    await page.goto(PATH);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByText("Nace la Fábrica de Bolígrafos K-66")).toBeVisible();
    await expect(page.getByText("Materia prima")).toBeVisible();
    await expect(page.getByRole("link", { name: "Ver productos" })).toBeVisible();
  });
});
