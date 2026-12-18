import { collectConsoleErrors, expect, expectNoA11yViolations, test } from "./helpers";

// Vitrina de componentes (BD-021): todas las variantes pasan axe (contraste incluido), el foco se
// ve con el teclado y el estado de carga se anuncia sin mover el botón ni perder el foco.
test.describe("componentes", () => {
  test("los botones pasan axe y tienen foco visible", async ({ page }) => {
    const errors = collectConsoleErrors(page);
    const response = await page.goto("/styleguide");
    expect(response?.status()).toBe(200);
    expect(response?.headers()["x-robots-tag"]).toContain("noindex");
    await expectNoA11yViolations(page);

    const cotizar = page.getByRole("button", { name: "Cotizar", exact: true });
    await cotizar.focus();
    await expect(cotizar).toBeFocused();
    // El anillo de globals.css (3 px), no el del navegador.
    const outline = await cotizar.evaluate((el) => {
      const style = getComputedStyle(el);
      return { style: style.outlineStyle, width: style.outlineWidth };
    });
    expect(outline).toEqual({ style: "solid", width: "3px" });
    expect(errors, "errores en la consola").toEqual([]);
  });

  test("cargando: se bloquea, anuncia «Enviando…», no cambia de ancho ni pierde el foco", async ({
    page,
  }) => {
    const errors = collectConsoleErrors(page);
    await page.goto("/styleguide");
    const demo = page.getByRole("button", { name: "Probar envío" });
    const before = await demo.boundingBox();

    await demo.focus();
    await page.keyboard.press("Enter");
    await expect(demo).toHaveAttribute("aria-busy", "true");
    await expect(demo).toHaveAttribute("aria-disabled", "true");
    await expect(demo).toBeFocused();
    // La región de aviso del demo es la que sigue al botón.
    const status = demo.locator("xpath=following-sibling::*[@role='status'][1]");
    await expect(status).toHaveText("Enviando…");

    const during = await demo.boundingBox();
    expect(during?.width).toBe(before?.width);

    await expect(demo).not.toHaveAttribute("aria-busy", { timeout: 5000 });
    await expect(status).toHaveText("");
    expect(errors, "errores en la consola").toEqual([]);
  });

  test("los 9 fondos de sección se ven con su tono", async ({ page }) => {
    await page.goto("/styleguide");
    const expected = {
      paper: "light",
      soft: "light",
      dots: "light",
      grid: "light",
      lines: "light",
      ink: "light",
      brand: "dark",
      navy: "dark",
      sun: "light",
    };
    for (const [bg, tone] of Object.entries(expected)) {
      const section = page.getByTestId(`fondo-${bg}`);
      await expect(section).toBeVisible();
      await expect(section).toHaveAttribute("data-bg", bg);
      await expect(section).toHaveAttribute("data-tone", tone);
    }

    // Cada fondo tiene su CSS (color o patrón distintos entre sí).
    const looks = await page.evaluate(() =>
      ["paper", "dots", "navy", "brand"].map((bg) => {
        const style = getComputedStyle(document.querySelector(`[data-testid="fondo-${bg}"]`)!);
        return `${style.backgroundColor}|${style.backgroundImage}`;
      }),
    );
    expect(new Set(looks).size).toBe(4);

    // Ningún fondo (ni el trazo de "ink") provoca scroll horizontal.
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  });

  test("la marca muestra el logo en sus versiones y carga sus archivos", async ({ page }) => {
    const errors = collectConsoleErrors(page);
    await page.goto("/styleguide");
    const marca = page.locator("section#marca");
    const logos = marca.getByRole("img", { name: "Bolik" });
    await expect(logos).toHaveCount(6);
    // Los archivos SVG cargan con su tamaño (al menos el mínimo de marca, 96 px).
    const loaded = await marca
      .locator("img[alt='Bolik']")
      .evaluateAll((imgs) => imgs.map((img) => (img as HTMLImageElement).naturalWidth >= 96));
    expect(loaded).toEqual([true, true, true]);
    expect(errors, "errores en la consola").toEqual([]);
  });

  test("formulario: con errores el foco va al primero y los mensajes salen en español", async ({
    page,
  }) => {
    await page.goto("/styleguide");
    const form = page.getByTestId("formulario-ejemplo");
    await form.getByRole("button", { name: "Enviar cotización" }).focus();
    await page.keyboard.press("Enter");

    await expect(form.getByRole("radio", { name: "Librería o tienda" })).toBeFocused();
    await expect(form.getByText("Este dato es necesario")).toHaveCount(3);
    await expect(form.getByText("Déjanos al menos un teléfono o un correo")).toHaveCount(2);
    await expect(form.getByRole("textbox", { name: /Tu nombre/ })).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    await expectNoA11yViolations(page);
  });

  test("formulario: corregir el teléfono borra el aviso de los dos campos", async ({ page }) => {
    await page.goto("/styleguide");
    const form = page.getByTestId("formulario-ejemplo");
    const phone = form.getByRole("textbox", { name: "Teléfono" });
    const email = form.getByRole("textbox", { name: "Correo" });
    // Antes de enviar, salir del teléfono vacío no marca el correo.
    await phone.focus();
    await page.keyboard.press("Tab");
    await expect(email).not.toHaveAttribute("aria-invalid", "true");

    await form.getByRole("button", { name: "Enviar cotización" }).click();
    await expect(form.getByText("Déjanos al menos un teléfono o un correo")).toHaveCount(2);
    await phone.fill("55551234");
    await phone.blur();
    await expect(form.getByText("Déjanos al menos un teléfono o un correo")).toHaveCount(0);
    await expect(email).not.toHaveAttribute("aria-invalid", "true");
  });

  test("formulario: se llena y se envía solo con el teclado", async ({ page }) => {
    const errors = collectConsoleErrors(page);
    await page.goto("/styleguide");
    const form = page.getByTestId("formulario-ejemplo");
    const keys = page.keyboard;

    // Punto de partida: la primera opción del grupo (desde ahí, todo con el teclado).
    await form.getByRole("radio", { name: "Librería o tienda" }).focus();
    await keys.press("ArrowDown"); // Empresa
    await expect(form.getByRole("radio", { name: "Empresa" })).toBeChecked();
    await keys.press("Tab");
    await expect(form.getByRole("textbox", { name: /Tu nombre/ })).toBeFocused();
    await keys.type("Ana López");
    await keys.press("Tab");
    await keys.type("55551234");
    await keys.press("Tab"); // al salir, el teléfono se acomoda
    await expect(form.getByRole("textbox", { name: "Teléfono" })).toHaveValue("5555 1234");
    await expect(form.getByRole("textbox", { name: "Correo" })).toBeFocused();
    await keys.press("Tab");
    await expect(form.getByRole("combobox", { name: /Departamento/ })).toBeFocused();
    await keys.type("Quetzal"); // búsqueda por letras del <select> nativo
    await expect(form.getByRole("combobox", { name: /Departamento/ })).toHaveValue(
      "quetzaltenango",
    );
    await keys.press("Tab"); // «−» (en 1, aria-disabled: no hace nada pero conserva el foco)
    await keys.press("Tab");
    const quantity = form.getByRole("spinbutton", { name: "Cantidad de cajillas" });
    await expect(quantity).toBeFocused();
    await keys.press("ArrowUp");
    await keys.press("ArrowUp");
    await expect(quantity).toHaveValue("3");
    await keys.press("Tab"); // «+»
    await keys.press("Tab");
    await expect(form.getByRole("textbox", { name: "Notas" })).toBeFocused();
    await keys.type("Entrega en enero");
    await keys.press("Tab");
    await keys.press("Space");
    await expect(form.getByRole("checkbox")).toBeChecked();
    await keys.press("Tab");
    await expect(form.getByRole("button", { name: "Enviar cotización" })).toBeFocused();
    await keys.press("Enter");

    await expect(form.getByRole("status").last()).toHaveText(/Formulario válido/);
    await expect(form.locator("[aria-invalid='true']")).toHaveCount(0);
    expect(errors, "errores en la consola").toEqual([]);
  });

  test("tarjetas: la grilla de 12 productos carga sin saltos (CLS 0)", async ({ page }) => {
    // Registra desde el inicio de la carga solo los cambios de diseño de la grilla (el cambio de
    // fuente u otras secciones de la vitrina no cuentan aquí).
    await page.addInitScript(() => {
      const w = window as unknown as { __cls: number };
      w.__cls = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as unknown as {
          value: number;
          hadRecentInput: boolean;
          sources?: { node?: Node | null }[];
        }[]) {
          const inGrid = (entry.sources ?? []).some((source) =>
            (source.node instanceof Element ? source.node : source.node?.parentElement)?.closest(
              '[data-testid="grilla-productos"]',
            ),
          );
          if (!entry.hadRecentInput && inGrid) w.__cls += entry.value;
        }
      }).observe({ type: "layout-shift", buffered: true });
    });
    await page.goto("/styleguide");
    const grid = page.getByTestId("grilla-productos");
    await grid.scrollIntoViewIfNeeded();
    await expect(grid.getByRole("link")).toHaveCount(12);
    await page.waitForLoadState("networkidle");
    const cls = await page.evaluate(() => (window as unknown as { __cls: number }).__cls);
    expect(cls).toBe(0);
  });

  test("tarjetas: se elevan solo con hover real", async ({ page }) => {
    await page.goto("/styleguide");
    const card = page.getByTestId("grilla-productos").getByRole("link").first();
    await card.scrollIntoViewIfNeeded();
    const canHover = await page.evaluate(() => matchMedia("(hover: hover)").matches);
    await card.hover();
    // Espera a que termine la transición en vez de un tiempo fijo.
    const transform = () => card.evaluate((el) => getComputedStyle(el).transform);
    if (canHover) await expect.poll(transform).not.toBe("none");
    else await expect.poll(transform).toBe("none");
  });

  test("tarjetas: con movimiento reducido no suben, solo muestran sombra", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/styleguide");
    const card = page.getByTestId("grilla-productos").getByRole("link").first();
    await card.scrollIntoViewIfNeeded();
    const canHover = await page.evaluate(() => matchMedia("(hover: hover)").matches);
    await card.hover();
    if (canHover)
      await expect
        .poll(() => card.evaluate((el) => getComputedStyle(el, "::after").opacity))
        .toBe("1");
    expect(await card.evaluate((el) => getComputedStyle(el).transform)).toBe("none");
  });

  test("tarjeta de producto: el skeleton mide lo mismo que la tarjeta (BD-019)", async ({
    page,
  }) => {
    await page.goto("/styleguide");
    const sizes = await page.evaluate(() => {
      const measure = (card: Element) => {
        const [media, body] = [...card.children];
        // En el orden en que se ven: en la tarjeta, el título va primero en el DOM.
        const rows = [...body!.children]
          .map((el) => el.getBoundingClientRect())
          .sort((a, b) => a.top - b.top)
          .map((box) => box.height);
        // La grilla de tarjetas y la de skeletons no tienen las mismas columnas: la foto se compara
        // con el ancho de su propia tarjeta.
        const { width } = card.getBoundingClientRect();
        return { rows, media: width - media!.getBoundingClientRect().height };
      };
      const card = [...document.querySelectorAll("[data-testid='grilla-productos'] a")].find(
        (a) => a.querySelector("h4")!.getBoundingClientRect().height < 30,
      )!;
      const skeleton = document.querySelector(".aspect-square.skeleton")!.parentElement!;
      return { card: measure(card), skeleton: measure(skeleton) };
    });
    expect(sizes.card.rows).toHaveLength(4);
    expect(sizes.skeleton.rows).toHaveLength(4);
    expect(Math.abs(sizes.card.media - sizes.skeleton.media)).toBeLessThan(1);
    sizes.card.rows.forEach((height, i) =>
      expect(Math.abs(height - sizes.skeleton.rows[i]!), `renglón ${i + 1}`).toBeLessThan(1),
    );
  });

  test("tarjeta de producto: al presionar sale tinta de la flecha (BD-019)", async ({ page }) => {
    await page.goto("/styleguide");
    const card = page.getByTestId("grilla-productos").getByRole("link").first();
    await card.scrollIntoViewIfNeeded();
    const ink = () =>
      card
        .locator(".product-card__ink")
        .evaluate((el) => Number(getComputedStyle(el, "::before").opacity));
    expect(await ink()).toBe(0);
    const box = (await card.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await expect.poll(ink).toBeCloseTo(0.4);
    // Suelta fuera de la tarjeta: no navega, y la tinta se desvanece.
    await page.mouse.move(0, 0);
    await page.mouse.up();
    await expect.poll(ink).toBe(0);
    await expect(page).toHaveURL(/\/styleguide$/);
  });

  test("tarjeta de producto: con movimiento reducido el trazo aparece y nada se mueve (BD-019)", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/styleguide");
    const card = page.getByTestId("grilla-productos").getByRole("link").first();
    await card.scrollIntoViewIfNeeded();
    await expect(card.locator(".product-card__ink")).toBeHidden();
    test.skip(
      !(await page.evaluate(() => matchMedia("(hover: hover)").matches)),
      "el resto, solo con mouse",
    );
    await card.hover();
    await expect
      .poll(() =>
        card
          .locator(".product-card__body")
          .evaluate((el) => getComputedStyle(el, "::before").clipPath),
      )
      .toBe("inset(0px)");
    expect(
      await card.locator(".product-card__photo").evaluate((el) => getComputedStyle(el).transform),
    ).toBe("none");
  });

  test("con movimiento reducido el spinner no gira", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/styleguide");
    const spinner = page.locator("svg.spin").first();
    await expect(spinner).toBeVisible();
    expect(await spinner.evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
  });
});
