import type { Page } from "@playwright/test";
import { collectConsoleErrors, expect, expectNoA11yViolations, test } from "./helpers";

// Empresas y universidades (BD-107, docs/06 §3.11). Con DATA_SOURCE=fixtures: los 3 productos de
// ejemplo de «Artículos publicitarios», el pedido mínimo de ejemplo (sample_min_custom_order = 500)
// y la pregunta real «¿Hacen lapiceros personalizados con logo?» con ese número.

const PATH = "/empresas";

/** Cada envío desde su IP: el límite de 5 en 10 min no se cruza (BD-077). */
async function ownIp(page: Page) {
  const n = () => Math.floor(Math.random() * 250) + 1;
  await page.setExtraHTTPHeaders({ "x-forwarded-for": `10.${n()}.${n()}.${n()}` });
}

const products = (page: Page) => page.getByRole("region", { name: "Productos personalizables" });
const addPen = (page: Page) =>
  products(page).getByRole("button", {
    // El nombre dice cuántas agrega: el pedido mínimo.
    name: "Agregar a mi cotización: Bolígrafo personalizado Azul, 500 unidades",
  });
const logoQuestion = (page: Page) =>
  page.getByRole("radiogroup", { name: "¿Tienes tu logo listo? (opcional)" });

test.describe("Empresas (BD-107)", () => {
  test("un h1, migas, usos, productos, pasos, pedido mínimo, FAQ con su JSON-LD y sin errores de axe @critico", async ({
    page,
  }) => {
    const errors = collectConsoleErrors(page);
    await page.goto(PATH);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Bolígrafos personalizados con el logo de tu empresa",
    );
    await expect(page).toHaveTitle(/^Lapiceros personalizados con tu logo/);
    await expect(page.getByRole("navigation", { name: "Migas de pan" })).toBeVisible();
    await expect(page.getByRole("region", { name: "Usos" }).getByRole("listitem")).toHaveCount(4);
    await expect(products(page).getByRole("listitem")).toHaveCount(3);
    await expect(
      products(page).getByRole("button", { name: /^Agregar a mi cotización/ }),
    ).toHaveCount(3);
    const steps = page.getByRole("region", { name: "Cómo funciona" });
    await expect(steps.getByRole("listitem")).toHaveCount(4);
    await expect(steps.getByText("Pedido mínimo: 500 unidades")).toBeVisible();

    const types = await page
      .locator('script[type="application/ld+json"]')
      .evaluateAll((nodes) => nodes.map((n) => JSON.parse(n.textContent ?? "{}")["@type"]));
    expect(types).toEqual(expect.arrayContaining(["BreadcrumbList", "FAQPage"]));
    // El marcador {pedidoMinimo} se llena con el ajuste: nunca se publica tal cual.
    const faq = page.getByRole("region", { name: "Preguntas frecuentes" });
    await faq.getByText("¿Hacen lapiceros personalizados con logo?").click();
    await expect(faq.getByText(/el pedido mínimo es de 500 unidades\.$/)).toBeVisible();
    const answers = await page.locator('script[type="application/ld+json"]').evaluateAll((nodes) =>
      nodes
        .map((n) => JSON.parse(n.textContent ?? "{}"))
        .filter((d) => d["@type"] === "FAQPage")
        .flatMap((d) =>
          d.mainEntity.map((q: { name: string; acceptedAnswer: { text: string } }) => q),
        ),
    );
    const visible = await faq.locator("details > summary").allTextContents();
    expect(answers.map((q: { name: string }) => q.name)).toEqual(visible.map((t) => t.trim()));
    expect(JSON.stringify(answers)).not.toContain("{pedidoMinimo}");
    expect(JSON.stringify(answers)).toContain("500 unidades");

    await expectNoA11yViolations(page);
    expect(errors, "errores en la consola").toEqual([]);
  });

  test("agregar desde una tarjeta: el pedido mínimo en unidades, con toast y contador", async ({
    page,
  }) => {
    const errors = collectConsoleErrors(page);
    await page.goto(PATH);
    await addPen(page).click();
    await expect(page.getByText("Agregado a tu cotización").first()).toBeVisible();
    await expect(
      page.getByText("500 unidades de Bolígrafo personalizado Azul").first(),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: "Mi cotización, 1 producto" })).toBeVisible();
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("bolik_quote")!));
    expect(stored.state.lines).toEqual([
      expect.objectContaining({ name: "Bolígrafo personalizado", quantity: 500 }),
    ]);
    expect(stored.state.lines[0].packaging).toBeUndefined();
    expect(errors, "errores en la consola").toEqual([]);
  });

  test("«Cotizar personalizados» llega con «Empresa» elegido y la pregunta del logo; con «Colegio o universidad» también, con otro tipo se oculta @critico", async ({
    page,
  }) => {
    await page.goto(PATH);
    // Con la cotización vacía, /cotizacion no muestra el formulario: primero un producto.
    await addPen(page).click();
    await expect(page.getByRole("link", { name: "Mi cotización, 1 producto" })).toBeVisible();
    await page.getByRole("link", { name: "Cotizar personalizados" }).first().click();
    await expect(page).toHaveURL(/\/cotizacion\?tipo=empresa$/);
    await expect(page.getByRole("radio", { name: "Empresa" })).toBeChecked();
    await expect(logoQuestion(page)).toBeVisible();
    await expect(logoQuestion(page).getByRole("radio")).toHaveCount(3);

    await page.getByRole("radio", { name: "Colegio o universidad" }).check();
    await expect(logoQuestion(page)).toBeVisible();
    await page.getByRole("radio", { name: "Librería o tienda" }).check();
    await expect(logoQuestion(page)).toBeHidden();
    await page.getByRole("radio", { name: "Empresa" }).check();
    await expect(logoQuestion(page)).toBeVisible();

    // El borrador recuerda la respuesta: al recargar sigue marcada.
    await logoQuestion(page).getByRole("radio", { name: "Sí, en imagen" }).check();
    await page.reload();
    await expect(logoQuestion(page).getByRole("radio", { name: "Sí, en imagen" })).toBeChecked();
  });

  test("enviar como empresa con el logo: folio COT y la fila «Logo» en el correo a Ventas @critico", async ({
    page,
  }) => {
    await ownIp(page);
    await page.goto(PATH);
    await addPen(page).click();
    await expect(page.getByRole("link", { name: "Mi cotización, 1 producto" })).toBeVisible();
    await page.goto("/cotizacion?tipo=empresa");
    await logoQuestion(page).getByRole("radio", { name: "Sí, en vector" }).check();
    await page.getByLabel(/^Nombre de la institución/).fill("Empresa Prueba BD-107");
    await page.getByLabel(/^Tu nombre/).fill("Ana López");
    await page.getByLabel("Teléfono", { exact: false }).first().fill("5555 1234");
    await page.getByLabel(/^Departamento/).selectOption("guatemala");
    // Tiempo mínimo de llenado (3 s, BD-073).
    await page.waitForTimeout(3_100);
    await page.getByRole("button", { name: "Enviar cotización" }).click();
    const dialog = page.getByRole("alertdialog").or(page.getByRole("dialog"));
    await expect(dialog).toContainText("¡Listo! Recibimos tu cotización");
    const folio = (await dialog.textContent())!.match(/COT-\d{4}-\d{6}/)![0];

    // El correo a Ventas sale después de responder (bandeja de prueba, /styleguide/correos).
    const inbox = page.locator("section", { has: page.locator("#bandeja") });
    await expect(async () => {
      await page.goto("/styleguide/correos");
      await expect(inbox.getByText(`Nueva cotización ${folio} · Empresa`).first()).toBeVisible();
    }).toPass({ timeout: 15_000 });
    // La fila «Logo» con la respuesta (el HTML de cada correo va en el srcdoc de su iframe).
    const mails = await inbox
      .locator("iframe")
      .evaluateAll((frames) => frames.map((f) => f.getAttribute("srcdoc") ?? ""));
    const sales = mails.find((html) => html.includes(`Nueva cotización ${folio}`));
    expect(sales).toContain("Logo");
    expect(sales).toContain("Sí, en vector");
  });

  test("/empresas ↔ /mayoreo (docs/10 §7)", async ({ page }) => {
    await page.goto(PATH);
    await page.getByRole("link", { name: /^Compra Bolik por mayor, directo de fábrica/ }).click();
    await expect(page).toHaveURL(/\/mayoreo$/);
    await page
      .getByRole("link", { name: /^Bolígrafos personalizados con el logo de tu empresa/ })
      .click();
    await expect(page).toHaveURL(/\/empresas$/);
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

test.describe("Empresas sin JavaScript (BD-107)", () => {
  test.use({ javaScriptEnabled: false });

  test("se ve todo: usos, productos, pasos, pedido mínimo y preguntas", async ({ page }) => {
    await page.goto(PATH);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(products(page).getByRole("listitem")).toHaveCount(3);
    await expect(page.getByText("Pedido mínimo: 500 unidades")).toBeVisible();
    await expect(page.getByText("¿Hacen lapiceros personalizados con logo?")).toBeVisible();
  });
});
