import type { Page } from "@playwright/test";
import { collectConsoleErrors, expect, expectNoA11yViolations, test } from "./helpers";

// Kits escolares (BD-108, docs/06 §3.12). Con DATA_SOURCE=fixtures: los 3 kits de ejemplo
// (Preprimaria, Primaria y Básicos), activos por sample_kits_enabled, cada uno con sus librerías de
// ejemplo. «Próximamente» y noindex (sin kits) los prueba page.test.tsx: aquí siempre hay kits.

const PATH = "/kits-escolares";

/** Cada envío desde su IP: el límite de 5 en 10 min no se cruza (BD-077). */
async function ownIp(page: Page) {
  const n = () => Math.floor(Math.random() * 250) + 1;
  await page.setExtraHTTPHeaders({ "x-forwarded-for": `10.${n()}.${n()}.${n()}` });
}

const primaria = (page: Page) => page.getByRole("region", { name: "Primaria", exact: true });
const quoteKit = (page: Page) =>
  primaria(page).getByRole("button", {
    name: "Cotizar para mi colegio: Kit Primaria Completa",
  });

test.describe("Kits escolares (BD-108)", () => {
  test("un h1, migas, kits por nivel con contenido y librerías, indexable y sin errores de axe @critico", async ({
    page,
  }) => {
    const errors = collectConsoleErrors(page);
    await page.goto(PATH);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Kits escolares 2027");
    await expect(page).toHaveTitle(/^Kits escolares 2027 por grado/);
    await expect(page.getByRole("navigation", { name: "Migas de pan" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2 }).first()).toHaveText("Preprimaria");
    for (const level of ["Preprimaria", "Primaria", "Básicos"])
      await expect(page.getByRole("heading", { level: 2, name: level, exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: /^Cotizar para mi colegio: / })).toHaveCount(3);
    await expect(
      primaria(page).getByRole("list", { name: "Contenido del Kit Primaria Completa" }),
    ).toContainText("4 × Bolik Ultra");
    // Las librerías del kit enlazan a su departamento.
    await expect(
      primaria(page).getByRole("link", { name: "Librería Xela Centro (ejemplo), Quetzaltenango" }),
    ).toHaveAttribute("href", "/donde-comprar/quetzaltenango#tienda-ejemplo-libreria-xela-centro");
    // Sin precio aprobado (priceVisible), no se muestra.
    await expect(page.getByText(/Precio sugerido/)).toHaveCount(0);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /^index/);
    await expect(page.getByText("Próximamente.")).toHaveCount(0);

    await expectNoA11yViolations(page);
    expect(errors, "errores en la consola").toEqual([]);
  });

  test("«Cotizar para mi colegio» agrega el kit y abre la cotización con «Colegio o universidad» @critico", async ({
    page,
  }) => {
    const errors = collectConsoleErrors(page);
    await page.goto(PATH);
    await quoteKit(page).click();
    await expect(page).toHaveURL(/\/cotizacion\?tipo=colegio$/);
    await expect(page.getByRole("radio", { name: "Colegio o universidad" })).toBeChecked();
    await expect(page.getByRole("link", { name: "Mi cotización, 1 producto" })).toBeVisible();
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("bolik_quote")!));
    expect(stored.state.lines).toEqual([
      expect.objectContaining({ type: "kit", ref: "kit-primaria-completa", quantity: 1 }),
    ]);
    expect(errors, "errores en la consola").toEqual([]);
  });

  test("al volver con «Atrás», el botón sigue funcionando: el mismo kit suma uno", async ({
    page,
  }) => {
    await page.goto(PATH);
    await quoteKit(page).click();
    await expect(page).toHaveURL(/\/cotizacion\?tipo=colegio$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/kits-escolares$/);
    await expect(quoteKit(page)).not.toHaveAttribute("aria-busy", "true");
    await quoteKit(page).click();
    await expect(page).toHaveURL(/\/cotizacion\?tipo=colegio$/);
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("bolik_quote")!));
    expect(stored.state.lines).toEqual([
      expect.objectContaining({ type: "kit", ref: "kit-primaria-completa", quantity: 2 }),
    ]);
  });

  test("enviar la cotización de un kit: folio COT y el kit en el correo a Ventas @critico", async ({
    page,
  }) => {
    await ownIp(page);
    await page.goto(PATH);
    await quoteKit(page).click();
    await expect(page).toHaveURL(/\/cotizacion\?tipo=colegio$/);
    await page.getByLabel(/^Nombre de la institución/).fill("Colegio Prueba BD-108");
    await page.getByLabel(/^Tu nombre/).fill("Ana López");
    await page.getByLabel("Teléfono", { exact: false }).first().fill("5555 1234");
    await page.getByLabel(/^Departamento/).selectOption("quetzaltenango");
    // Tiempo mínimo de llenado (3 s, BD-073).
    await page.waitForTimeout(3_100);
    await page.getByRole("button", { name: "Enviar cotización" }).click();
    const dialog = page.getByRole("alertdialog").or(page.getByRole("dialog"));
    await expect(dialog).toContainText("¡Listo! Recibimos tu cotización");
    const folio = (await dialog.textContent())!.match(/COT-\d{4}-\d{6}/)![0];

    const inbox = page.locator("section", { has: page.locator("#bandeja") });
    await expect(async () => {
      await page.goto("/styleguide/correos");
      await expect(inbox.getByText(`Nueva cotización ${folio} · Colegio`).first()).toBeVisible();
    }).toPass({ timeout: 15_000 });
    const mails = await inbox
      .locator("iframe")
      .evaluateAll((frames) => frames.map((f) => f.getAttribute("srcdoc") ?? ""));
    const sales = mails.find((html) => html.includes(`Nueva cotización ${folio}`));
    expect(sales).toContain("Kit Primaria Completa");
  });

  test("/kits-escolares ↔ /escuelas (docs/10 §7)", async ({ page }) => {
    await page.goto(PATH);
    await page.getByRole("link", { name: /^¡Aprender a escribir es una aventura!/ }).click();
    await expect(page).toHaveURL(/\/escuelas$/);
    await page.getByRole("link", { name: "Ver kits escolares" }).click();
    await expect(page).toHaveURL(/\/kits-escolares$/);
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

test.describe("Kits sin JavaScript (BD-108)", () => {
  test.use({ javaScriptEnabled: false });

  test("se ven los kits, su contenido y sus librerías", async ({ page }) => {
    await page.goto(PATH);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("heading", { level: 3 })).toHaveCount(3);
    await expect(page.getByText("4 × Bolik Ultra")).toBeVisible();
    await expect(page.getByText("Disponible en:").first()).toBeVisible();
  });
});
