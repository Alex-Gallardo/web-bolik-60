import type { Page } from "@playwright/test";
import { collectConsoleErrors, expect, expectNoA11yViolations, test } from "./helpers";

// Mayoreo, librerías y distribuidores (BD-106, docs/06 §3.10). Con DATA_SOURCE=fixtures: los 6
// productos de ejemplo de sample_wholesale_products, los 5 ejecutivos de ejemplo y 2 preguntas de
// mayoreo (una real: «¿Cómo me hago distribuidor de Bolik?»; la compra mínima, de ejemplo).

const PATH = "/mayoreo";

/** Cada envío desde su IP: el límite de 5 en 10 min no se cruza (BD-077). */
async function ownIp(page: Page) {
  const n = () => Math.floor(Math.random() * 250) + 1;
  await page.setExtraHTTPHeaders({ "x-forwarded-for": `10.${n()}.${n()}.${n()}` });
}

const form = (page: Page) => page.getByRole("region", { name: "Quiero ser distribuidor" });
const products = (page: Page) =>
  page.getByRole("region", { name: "Los más pedidos por librerías" });

test.describe("Mayoreo (BD-106)", () => {
  test("un h1, migas, beneficios, ejecutivos, pasos, presentaciones, productos, FAQ con su JSON-LD y sin errores de axe @critico", async ({
    page,
  }) => {
    const errors = collectConsoleErrors(page);
    await page.goto(PATH);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Compra Bolik por mayor, directo de fábrica",
    );
    await expect(page).toHaveTitle(/^Lapiceros y útiles escolares por mayor/);
    await expect(page.getByRole("navigation", { name: "Migas de pan" })).toBeVisible();
    await expect(
      page.getByRole("region", { name: "Beneficios de comprar por mayor" }).getByRole("listitem"),
    ).toHaveCount(4);
    const zones = page.getByRole("region", { name: "Un ejecutivo para tu zona" });
    await expect(zones.getByRole("listitem")).toHaveCount(5);
    await expect(zones).toContainText("Quetzaltenango");
    await expect(
      page.getByRole("region", { name: "Cómo cotizar" }).getByRole("listitem"),
    ).toHaveCount(3);
    await expect(
      page.getByRole("region", { name: "Presentaciones" }).getByRole("listitem"),
    ).toHaveCount(3);
    await expect(products(page).getByRole("listitem")).toHaveCount(6);
    await expect(
      products(page).getByRole("button", { name: /^Agregar a mi cotización/ }),
    ).toHaveCount(6);

    const types = await page
      .locator('script[type="application/ld+json"]')
      .evaluateAll((nodes) => nodes.map((n) => JSON.parse(n.textContent ?? "{}")["@type"]));
    expect(types).toEqual(expect.arrayContaining(["BreadcrumbList", "FAQPage"]));
    const faq = page.getByRole("region", { name: "Preguntas frecuentes" });
    await expect(faq.locator("details > summary")).toHaveCount(2);
    // El FAQPage marca exactamente las preguntas visibles.
    const marked = await page.locator('script[type="application/ld+json"]').evaluateAll((nodes) =>
      nodes
        .map((n) => JSON.parse(n.textContent ?? "{}"))
        .filter((d) => d["@type"] === "FAQPage")
        .flatMap((d) => d.mainEntity.map((q: { name: string }) => q.name)),
    );
    const visible = await faq.locator("details > summary").allTextContents();
    expect(marked).toEqual(visible.map((text) => text.trim()));
    await expect(faq.getByText("¿Cómo me hago distribuidor de Bolik?")).toBeVisible();

    await expectNoA11yViolations(page);
    expect(errors, "errores en la consola").toEqual([]);
  });

  test("«Cotizar por mayor» abre la cotización con «Librería o tienda» elegido @critico", async ({
    page,
  }) => {
    await page.goto(PATH);
    // Con la cotización vacía, /cotizacion no muestra el formulario: primero un producto.
    await products(page)
      .getByRole("button", { name: "Agregar a mi cotización: Bolik Ultra Azul" })
      .click();
    await expect(page.getByRole("link", { name: "Mi cotización, 1 producto" })).toBeVisible();
    await page.getByRole("link", { name: "Cotizar por mayor" }).click();
    await expect(page).toHaveURL(/\/cotizacion\?tipo=libreria$/);
    await expect(page.getByRole("radio", { name: "Librería o tienda" })).toBeChecked();
  });

  test("agregar desde una tarjeta: toast y contador, una cajilla del color por defecto", async ({
    page,
  }) => {
    const errors = collectConsoleErrors(page);
    await page.goto(PATH);
    await products(page)
      .getByRole("button", { name: "Agregar a mi cotización: Bolik Ultra Azul" })
      .click();
    await expect(page.getByText("Agregado a tu cotización").first()).toBeVisible();
    await expect(page.getByText("1 cajilla de 12 de Bolik Ultra Azul").first()).toBeVisible();
    await expect(page.getByRole("link", { name: "Mi cotización, 1 producto" })).toBeVisible();
    // Sin cajilla (producto de ejemplo sin presentaciones): en unidades.
    await products(page)
      .getByRole("button", { name: "Agregar a mi cotización: Goma escolar" })
      .click();
    await expect(page.getByText("1 unidad de Goma escolar").first()).toBeVisible();
    await expect(page.getByRole("link", { name: "Mi cotización, 2 productos" })).toBeVisible();
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("bolik_quote")!));
    expect(stored.state.lines).toEqual([
      expect.objectContaining({ ref: "PT00058", packaging: "cajilla12", quantity: 1 }),
      expect.objectContaining({ name: "Goma escolar", quantity: 1 }),
    ]);
    expect(stored.state.lines[1].packaging).toBeUndefined();
    expect(errors, "errores en la consola").toEqual([]);
  });

  test("«Ser distribuidor» baja al formulario", async ({ page }) => {
    await page.goto(PATH);
    await page.getByRole("link", { name: "Ser distribuidor" }).click();
    await expect(page).toHaveURL(/#distribuidor$/);
    await expect(form(page).getByLabel(/^Nombre del negocio/)).toBeInViewport();
  });

  test("el formulario no viene en la carga inicial: se descarga al acercarse", async ({ page }) => {
    await page.goto(PATH);
    await page.waitForLoadState("load");
    await expect(form(page).getByLabel(/^Nombre del negocio/)).toHaveCount(0);
    await form(page).scrollIntoViewIfNeeded();
    await expect(form(page).getByLabel(/^Nombre del negocio/)).toBeVisible();
  });

  test("enviar la solicitud: diálogo con folio DIS @critico", async ({ page }) => {
    await ownIp(page);
    await page.goto(PATH);
    // El formulario se descarga al acercarse (deferred-form.tsx): se baja hasta él.
    await form(page).scrollIntoViewIfNeeded();
    const f = form(page);
    await f.getByLabel(/^Nombre del negocio/).fill("Librería Prueba BD-106");
    await f.getByRole("radio", { name: "Librería", exact: true }).check();
    await f.getByLabel(/^Departamento/).selectOption("quetzaltenango");
    await f.getByLabel(/^Municipio/).fill("Quetzaltenango");
    await f.getByLabel(/^Tu nombre/).fill("Ana López");
    await f.getByLabel(/^Teléfono/).fill("5555 1234");
    // Tiempo mínimo de llenado (3 s, BD-076).
    await page.waitForTimeout(3_100);
    await f.getByRole("button", { name: "Enviar solicitud" }).click();
    await expect(page.getByRole("alertdialog").or(page.getByRole("dialog"))).toContainText(
      /DIS-\d{4}-\d{6}/,
    );
  });

  test("el pie enlaza a /mayoreo", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("contentinfo").getByRole("link", { name: "Librerías" }).click();
    await expect(page).toHaveURL(/\/mayoreo$/);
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

test.describe("Mayoreo sin JavaScript (BD-106)", () => {
  test.use({ javaScriptEnabled: false });

  test("se ve todo y el formulario avisa que necesita JavaScript", async ({ page }) => {
    await page.goto(PATH);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByText(/Para enviar este formulario activa JavaScript/)).toBeVisible();
    await expect(products(page).getByRole("listitem")).toHaveCount(6);
  });
});
