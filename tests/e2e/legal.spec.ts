import { collectConsoleErrors, expect, expectNoA11yViolations, test } from "./helpers";

// Páginas legales (BD-112, docs/06 §3.18). La E2E corre con APP_ENV=development: los borradores
// (src/content/legal/*.md, status: borrador) se ven con su aviso; en producción dirían
// «Próximamente» con noindex (prueba unitaria de la página).

const PAGES = [
  { path: "/legal/privacidad", title: "Política de privacidad", footer: "Privacidad" },
  { path: "/legal/terminos", title: "Términos de uso", footer: "Términos" },
  { path: "/legal/cookies", title: "Política de cookies", footer: "Cookies" },
];

test.describe("Páginas legales (BD-112)", () => {
  for (const legal of PAGES) {
    test(`${legal.path}: h1, migas, fecha, aviso de borrador, texto y sin errores de axe`, async ({
      page,
    }) => {
      const errors = collectConsoleErrors(page);
      await page.goto(legal.path);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(legal.title);
      await expect(page).toHaveTitle(new RegExp(`^${legal.title}`));
      await expect(page.getByRole("navigation", { name: "Migas de pan" })).toBeVisible();
      await expect(page.getByText(/^Actualizado el \d{1,2} de [a-z]+ de \d{4}$/)).toBeVisible();
      await expect(page.getByRole("note")).toHaveText("Borrador en revisión por Legal.");
      expect(await page.locator("main article h2").count()).toBeGreaterThan(2);
      await expectNoA11yViolations(page);
      expect(errors, "errores en la consola").toEqual([]);
    });
  }

  test("criterio: el pie enlaza las tres", async ({ page }) => {
    await page.goto("/");
    const footer = page.locator("footer");
    for (const legal of PAGES)
      await expect(footer.getByRole("link", { name: legal.footer, exact: true })).toHaveAttribute(
        "href",
        legal.path,
      );
  });

  test("criterio: los formularios enlazan la Política de privacidad bajo el botón de enviar", async ({
    page,
  }) => {
    // /cotizacion solo muestra el formulario con productos: una línea guardada antes de cargar.
    await page.addInitScript(() => {
      window.localStorage.setItem(
        "bolik_quote",
        JSON.stringify({
          state: {
            lines: [
              {
                key: "variante:PT00058:cajilla12",
                type: "variante",
                ref: "PT00058",
                name: "Bolik Ultra",
                detail: "Azul · PT00058",
                packaging: "cajilla12",
                quantity: 1,
                url: "/productos/boligrafos/bolik-ultra",
                addedAt: 1,
              },
            ],
          },
          version: 1,
        }),
      );
    });
    // Contacto y cotización (directos), escuelas y distribuidores en sus páginas (diferidos: se
    // llega por el ancla) y la vitrina con los tres de BD-076. Cuántos formularios hay en cada una,
    // para que uno que no se pinta no pase sin revisar.
    for (const [path, count] of [
      ["/contacto", 1],
      ["/cotizacion", 1],
      ["/escuelas#solicitud", 1],
      ["/mayoreo#distribuidor", 1],
      ["/styleguide/formularios", 3],
    ] as const) {
      await page.goto(path);
      const forms = page.locator("main form");
      await expect(forms, path).toHaveCount(count);
      for (const form of await forms.all()) {
        // Bajo el botón de enviar: un <p> hermano que viene después del botón.
        const notice = form.locator('button[type="submit"] ~ p', {
          hasText: /^Al enviar aceptas la/,
        });
        await expect(notice, path).toHaveCount(1);
        await expect(notice.getByRole("link", { name: "Política de privacidad" })).toHaveAttribute(
          "href",
          "/legal/privacidad",
        );
      }
    }
  });

  // La línea nueva hace más alto el formulario: el alto reservado de los diferidos se volvió a medir.
  // Al llegar por el ancla, el formulario carga a la vista: si la reserva no coincide, lo de abajo
  // se mueve en pantalla y cuenta como CLS.
  for (const [path, button] of [
    ["/escuelas#solicitud", "Enviar solicitud"],
    ["/mayoreo#distribuidor", "Enviar solicitud"],
  ] as const) {
    for (const width of [360, 768]) {
      test(`${path} a ${width} px: el formulario diferido llega sin mover la página`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.addInitScript(() => {
          (window as unknown as { cls: number }).cls = 0;
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries() as (PerformanceEntry & {
              value: number;
              hadRecentInput: boolean;
            })[])
              if (!entry.hadRecentInput) (window as unknown as { cls: number }).cls += entry.value;
          }).observe({ type: "layout-shift", buffered: true });
        });
        await page.goto(path);
        await page.getByRole("button", { name: button }).waitFor();
        await page.waitForTimeout(300);
        const cls = await page.evaluate(() => (window as unknown as { cls: number }).cls);
        expect(cls).toBeLessThanOrEqual(0.01);
      });
    }
  }

  test("un slug que no es de los tres responde 404", async ({ request }) => {
    expect((await request.get("/legal/aviso-legal")).status()).toBe(404);
  });

  test.describe("móvil", () => {
    test.use({ viewport: { width: 360, height: 800 } });
    test("a 360 px nada desborda", async ({ page }) => {
      await page.goto("/legal/privacidad");
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  });
});

test.describe("Páginas legales sin JavaScript (BD-112)", () => {
  test.use({ javaScriptEnabled: false });

  test("el texto completo se lee", async ({ page }) => {
    await page.goto("/legal/cookies");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Política de cookies");
    await expect(page.getByText("bolik_cotizacion")).toBeVisible();
  });
});
