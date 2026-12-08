import type { Page } from "@playwright/test";
import { expect, sitemapPaths, skipSplash, test } from "./helpers";

// Ícono en cada botón (BD-029, docs/08 §5): todo lo que se ve como botón lleva la clase `btn`
// (buttonVariants, la pantalla de error y la 404) y un ícono decorativo; el nombre accesible sigue
// siendo el texto. Una página nueva sin ícono en un botón hace fallar esta prueba.

/**
 * Los botones de la página (o de `scope`) sin ícono decorativo, sin texto o con el ícono fuera de
 * lugar: el de la acción va al inicio; la flecha de «ver más» y «ver ficha» (ArrowRight), al final.
 */
const buttonsWithoutIcon = (page: Page, scope = "body") =>
  page.evaluate((selector) => {
    const isSvg = (n: Node | undefined) => n?.nodeName.toLowerCase() === "svg";
    const isArrow = (n: Node | undefined) =>
      isSvg(n) && (n as Element).querySelector("path")?.getAttribute("d") === "M5 12h14";
    const problem = (el: Element) => {
      if (!el.textContent?.trim()) return "sin texto";
      if (!el.querySelector("svg[aria-hidden='true']")) return "sin ícono";
      if (el.querySelector("svg:not([aria-hidden='true'])")) return "ícono no decorativo";
      // Cargando, el spinner ocupa la caja del ícono inicial (docs/08 §2).
      if (el.getAttribute("aria-busy") === "true") return null;
      const nodes = [...el.childNodes].filter((n) => n.nodeType !== 3 || n.textContent?.trim());
      return isSvg(nodes[0]) || isArrow(nodes.at(-1)) ? null : "ícono fuera de lugar";
    };
    return [...document.querySelectorAll(`${selector} .btn`)].flatMap((el) => {
      const why = problem(el);
      return why ? [`<${el.tagName.toLowerCase()}> «${el.textContent?.trim()}»: ${why}`] : [];
    });
  }, scope);

test.describe("ícono en cada botón (BD-029)", () => {
  // Es una revisión del HTML: con una ventana basta (y son todas las páginas del sitemap).
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== "escritorio", "una sola ventana");
  });

  test("cada página del sitemap, las de utilidad, la 404 y el admin", async ({ page, request }) => {
    test.setTimeout(240_000);
    await skipSplash(page);
    const paths = [
      ...(await sitemapPaths(request)),
      "/cotizacion",
      "/buscar?q=ultra",
      "/buscar?q=zzzz",
      "/no-existe",
      "/styleguide",
      "/admin/login",
    ];
    const missing: string[] = [];
    let buttons = 0;
    for (const path of paths) {
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      buttons += await page.locator(".btn").count();
      for (const button of await buttonsWithoutIcon(page)) missing.push(`${path}: ${button}`);
    }
    expect(missing).toEqual([]);
    // Que la prueba no pase por no encontrar botones (la clase `btn` se perdió, por ejemplo).
    expect(buttons).toBeGreaterThan(paths.length);
  });

  test("las islas: el drawer de la cotización y la barra de la ficha", async ({ page }) => {
    await skipSplash(page);
    await page.goto("/productos/boligrafos/bolik-ultra");
    await page.waitForLoadState("networkidle");
    // La barra de abajo en móvil va en un portal fuera de la ficha (BD-062).
    await expect(page.locator(".product-bar .btn")).toHaveCount(2);
    expect(await buttonsWithoutIcon(page)).toEqual([]);

    await page.getByRole("button", { name: /Agregar a mi cotización/ }).click();
    const link = page.getByRole("link", { name: /Mi cotización, 1 producto/ });
    await link.click();
    const drawer = page.getByRole("dialog");
    await expect(drawer).toBeVisible();
    await expect(drawer.locator(".btn").first()).toBeVisible();
    expect(await buttonsWithoutIcon(page, "[role=dialog]")).toEqual([]);
  });

  test("los diálogos amables, la hoja de WhatsApp y el menú móvil", async ({ page }) => {
    await skipSplash(page);
    // FriendlyDialog (docs/08 §4): cada mensaje declara los íconos de sus dos botones.
    await page.goto("/styleguide");
    await page.waitForLoadState("networkidle");
    for (const name of ["Ver diálogo de éxito", "Ver diálogo de error", "Ver diálogo de límite"]) {
      await page.getByRole("button", { name, exact: true }).click();
      const dialog = page.getByRole("dialog");
      await expect(dialog.locator(".btn").first()).toBeVisible();
      expect(await buttonsWithoutIcon(page, "[role=dialog]"), name).toEqual([]);
      await page.keyboard.press("Escape");
      await expect(dialog).toHaveCount(0);
    }

    // La hoja de WhatsApp de la ficha (se carga al primer toque).
    await page.goto("/productos/boligrafos/bolik-ultra");
    await page.waitForLoadState("networkidle");
    await page.getByRole("link", { name: /^Preguntar por WhatsApp/ }).click();
    const sheet = page.getByRole("dialog", { name: "Escríbenos por WhatsApp" });
    await expect(sheet.locator(".btn").first()).toBeVisible();
    expect(await buttonsWithoutIcon(page, "[role=dialog]")).toEqual([]);

    // El menú móvil, a 360 px.
    await page.setViewportSize({ width: 360, height: 780 });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await page.getByRole("button", { name: "Abrir menú" }).click();
    const menu = page.getByRole("dialog", { name: "Menú" });
    await expect(menu.locator(".btn").first()).toBeVisible();
    expect(await buttonsWithoutIcon(page, "[role=dialog]")).toEqual([]);
  });
});
