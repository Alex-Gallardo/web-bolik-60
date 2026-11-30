import type { Page } from "@playwright/test";
import { collectConsoleErrors, expect, expectNoA11yViolations, test } from "./helpers";

// Contacto (BD-111, docs/06 §3.15). Con DATA_SOURCE=fixtures: los ajustes del perfil dev (con el
// WhatsApp de prueba) y sin imagen de mapa (contact_map_image no está en el seed). El mensaje se
// guarda en memoria; tiempo mínimo de 3 s y límite por IP (BD-077).

const PATH = "/contacto";

/** Desde su propia IP: el límite de 5 en 10 min no se cruza con otras pruebas. */
async function ownIp(page: Page) {
  const n = () => Math.floor(Math.random() * 250) + 1;
  await page.setExtraHTTPHeaders({ "x-forwarded-for": `10.${n()}.${n()}.${n()}` });
}

/** Librerías o teselas de mapa (Leaflet, OpenStreetMap, Google Maps embebido): no van aquí. */
const MAP_LIBRARIES = /leaflet|tile\.openstreetmap|maps\.googleapis|maps\/embed|mapbox/i;

test.describe("Contacto (BD-111)", () => {
  test("un h1, migas, accesos, «Escríbenos», «Visítanos» con el NAP del pie, ContactPage y sin errores de axe @critico", async ({
    page,
  }) => {
    const errors = collectConsoleErrors(page);
    await page.goto(PATH);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Hablemos");
    await expect(page).toHaveTitle(/^Contacto/);
    await expect(page.getByRole("navigation", { name: "Migas de pan" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Armar cotización" })).toHaveAttribute(
      "href",
      "/cotizacion",
    );
    await expect(page.getByRole("link", { name: "Bolik en tu escuela" })).toHaveAttribute(
      "href",
      "/escuelas",
    );

    const visit = page.getByRole("region", { name: "Visítanos" });
    // NAP idéntico al del pie (docs/10 §11).
    const footerAddress = await page.locator("footer address").innerText();
    for (const text of [
      "Industrias Bolik, S.A.",
      "6a. Avenida 6-31, zona 2, San José Villa Nueva, Guatemala",
      "Lunes a viernes, 7:30 a 16:30",
    ]) {
      await expect(visit).toContainText(text);
      expect(footerAddress).toContain(text);
    }
    await expect(visit.getByRole("link", { name: /Llamar al/ })).toHaveAttribute(
      "href",
      "tel:+50266282600",
    );
    const directions = visit.getByRole("link", { name: /^Cómo llegar/ });
    await expect(directions).toHaveAttribute("href", /^https:\/\/www\.google\.com\/maps\/dir\//);
    await expect(directions).toHaveAttribute("data-event", "maps_click");
    await expect(visit.getByRole("link", { name: /^Escribir por WhatsApp/ })).toHaveAttribute(
      "href",
      /^https:\/\/wa\.me\//,
    );
    // Sin imagen en los ajustes, sin mapa (y sin hueco).
    await expect(visit.locator("img")).toHaveCount(0);

    const blocks = await page
      .locator('script[type="application/ld+json"]')
      .evaluateAll((nodes) => nodes.map((n) => JSON.parse(n.textContent ?? "{}")));
    const contact = blocks.find((b) => b["@type"] === "ContactPage");
    const org = blocks.find((b) => b["@type"] === "Organization");
    expect(contact.about["@id"]).toBe(org["@id"]);

    const form = page.getByRole("region", { name: "Escríbenos" });
    await form.scrollIntoViewIfNeeded();
    await expect(form.getByRole("button", { name: "Enviar mensaje" })).toBeVisible();
    await expectNoA11yViolations(page);
    expect(errors, "errores en la consola").toEqual([]);
  });

  test("criterio: sin librerías de mapa (ni iframe) en esta página", async ({ page }) => {
    const requests: string[] = [];
    page.on("request", (request) => requests.push(request.url()));
    await page.goto(PATH);
    await page.getByRole("region", { name: "Visítanos" }).scrollIntoViewIfNeeded();
    await page.getByRole("button", { name: "Enviar mensaje" }).waitFor();
    await page.waitForLoadState("networkidle");
    expect(requests.filter((url) => MAP_LIBRARIES.test(url))).toEqual([]);
    await expect(page.locator("main iframe")).toHaveCount(0);
    // Leaflet empaquetado no se ve por la URL (los chunks llevan hash): por su contenedor.
    await expect(page.locator(".leaflet-container")).toHaveCount(0);
  });

  test("camino feliz: el formulario se carga al bajar y envía «Mensaje enviado» @critico", async ({
    page,
  }) => {
    await ownIp(page);
    await page.goto(PATH);
    const form = page.getByRole("region", { name: "Escríbenos" });
    await form.getByLabel(/^Asunto/).selectOption("productos");
    await form.getByLabel(/^Tu nombre/).fill("Marta Gómez");
    await form.getByLabel(/^Teléfono/).fill("5555 9876");
    await form.getByLabel(/^Mensaje/).fill("¿Tienen lapiceros de tinta gel en morado?");
    await page.waitForTimeout(3_100);
    await form.getByRole("button", { name: "Enviar mensaje" }).click();
    await expect(page.getByRole("alertdialog").or(page.getByRole("dialog"))).toContainText(
      "Mensaje enviado",
    );
  });

  test("el formulario llega en el HTML del servidor: nada que esperar ni hueco que se llene", async ({
    request,
  }) => {
    const html = await (await request.get(PATH)).text();
    const form = html.match(/<form[\s\S]*?<\/form>/)?.[0];
    expect(form, "el formulario en el HTML").toBeTruthy();
    expect(form).toContain("Enviar mensaje");
    expect(form).toContain('id="contacto-asunto"');
  });

  test.describe("móvil", () => {
    test.use({ viewport: { width: 360, height: 800 } });
    test("a 360 px nada desborda ni entra en el margen", async ({ page }) => {
      await page.goto(PATH);
      await page.getByRole("button", { name: "Enviar mensaje" }).waitFor();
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

test.describe("Contacto sin JavaScript (BD-111)", () => {
  test.use({ javaScriptEnabled: false });

  test("el aviso del formulario con WhatsApp, y los datos y «Cómo llegar» se ven", async ({
    page,
  }) => {
    await page.goto(PATH);
    await expect(page.getByText(/Para enviar este formulario activa JavaScript/)).toBeVisible();
    const visit = page.getByRole("region", { name: "Visítanos" });
    await expect(visit).toContainText("6a. Avenida 6-31");
    await expect(visit.getByRole("link", { name: /^Cómo llegar/ })).toBeVisible();
  });
});
