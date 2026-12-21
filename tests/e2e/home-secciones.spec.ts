import type { Locator } from "@playwright/test";
import { collectConsoleErrors, expect, expectNoA11yViolations, skipSplash, test } from "./helpers";

// Secciones de la home (BD-051): «Un Bolik para cada etapa» y el catálogo destacado.
test.beforeEach(async ({ page }) => {
  await skipSplash(page);
});

test.describe("home: soluciones y catálogo (BD-051)", () => {
  test("las tarjetas de público enlazan a rutas reales, sin errores y pasa axe", async ({
    page,
  }) => {
    const errors = collectConsoleErrors(page);
    await page.goto("/");
    const solutions = page.getByRole("region", { name: "Un Bolik para cada etapa" });
    await solutions.scrollIntoViewIfNeeded();
    const hrefs = await solutions
      .getByRole("link")
      .evaluateAll((links) => links.map((a) => a.getAttribute("href")));
    expect(hrefs).toEqual([
      "/escuelas",
      "/empresas",
      "/empresas",
      "/mayoreo",
      "/mayoreo#distribuidor",
    ]);
    await expectNoA11yViolations(page);
    expect(errors, "errores en la consola").toEqual([]);
  });

  test("en móvil las tarjetas son un carrusel que no desborda la página", async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name === "escritorio", "carrusel de móvil");
    await page.goto("/");
    const list = page.getByRole("region", { name: "Un Bolik para cada etapa" }).getByRole("list");
    const { scroll, client } = await list.evaluate((el) => ({
      scroll: el.scrollWidth,
      client: el.clientWidth,
    }));
    expect(scroll).toBeGreaterThan(client);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  });

  test("a 360, 768 y 1024 px nada desborda (página ni títulos de tarjeta)", async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== "escritorio", "los anchos se fijan aquí");
    for (const width of [360, 768, 1024]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/");
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `página a ${width} px`).toBe(0);
      const clipped = await page
        .getByRole("region", { name: "Un Bolik para cada etapa" })
        .getByRole("heading", { level: 3 })
        .evaluateAll((titles) =>
          titles.filter((h) => h.scrollWidth > h.clientWidth).map((h) => h.textContent),
        );
      expect(clipped, `títulos cortados a ${width} px`).toEqual([]);
    }
  });

  test("el buscador manda a /buscar con la consulta", async ({ page }) => {
    await page.goto("/");
    const catalog = page.getByRole("region", { name: "Encuentra lo que necesitas" });
    await catalog.getByRole("searchbox", { name: "Buscar en el catálogo" }).fill("ultra");
    await catalog.getByRole("button", { name: "Buscar" }).click();
    await expect(page).toHaveURL(/\/buscar\?q=ultra$/);
  });

  test("chips de línea y categorías enlazan al catálogo", async ({ page }) => {
    await page.goto("/");
    const catalog = page.getByRole("region", { name: "Encuentra lo que necesitas" });
    await expect(
      catalog.getByRole("list", { name: "Líneas de producto" }).getByRole("link"),
    ).toHaveCount(4);
    await expect(catalog.getByRole("link", { name: "Escolar", exact: true })).toHaveAttribute(
      "href",
      "/productos?linea=escolar",
    );
    const cards = catalog.getByRole("heading", { level: 3 });
    await expect(cards).toHaveCount(8);
    await expect(catalog.getByRole("link", { name: /Bolígrafos/ }).first()).toHaveAttribute(
      "href",
      "/productos/boligrafos",
    );
    await expect(catalog.getByRole("link", { name: "Ver todo el catálogo" })).toHaveAttribute(
      "href",
      "/productos",
    );
  });
});

test.describe("home sin JavaScript (BD-051)", () => {
  test.use({ javaScriptEnabled: false });

  test("las tarjetas y el buscador se ven", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("region", { name: "Un Bolik para cada etapa" }).getByRole("link").first(),
    ).toBeVisible();
    await expect(page.getByRole("searchbox", { name: "Buscar en el catálogo" })).toBeVisible();
    await expect(
      page.getByRole("region", { name: "Encuentra lo que necesitas" }).getByRole("heading", {
        level: 3,
      }),
    ).toHaveCount(8);
  });
});

const BAND_TEXTS = [
  "Hecho por manos guatemaltecas",
  "60 años escribiendo con Guatemala",
  "De generación en generación",
];
/** El recorte del trazo de crayón de cada borde de la franja. */
const edgeClips = (band: Locator) =>
  band
    .locator(".crayon-edge")
    .evaluateAll((edges) => edges.map((edge) => getComputedStyle(edge).clipPath));

// Franja de marca (BD-059) y producto estrella (BD-052).
test.describe("home: franja de marca y Bolik Ultra (BD-059, BD-052)", () => {
  test("los tres textos de la franja y el Ultra con sus CTA, pasa axe", async ({ page }) => {
    const errors = collectConsoleErrors(page);
    await page.goto("/");
    const band = page.getByRole("region", { name: "Bolik en pocas palabras" });
    await expect(band.getByRole("listitem")).toHaveText(BAND_TEXTS);

    const ultra = page.getByRole("region", { name: "Bolik Ultra" });
    await ultra.scrollIntoViewIfNeeded();
    for (const chip of ["Azul · PT00058", "Negro · PT00059", "Rojo · PT00060"]) {
      await expect(ultra.getByText(chip)).toBeVisible();
    }
    await expect(ultra.getByRole("link", { name: "Ver ficha del Bolik Ultra" })).toHaveAttribute(
      "href",
      "/productos/boligrafos/bolik-ultra",
    );
    await expect(ultra.getByRole("link", { name: "Dónde comprar" })).toHaveAttribute(
      "href",
      "/donde-comprar",
    );
    await expectNoA11yViolations(page);
    expect(errors, "errores en la consola").toEqual([]);
  });
});

test.describe("franja de marca (BD-059)", () => {
  test("los trazos se dibujan al entrar en pantalla, una sola vez, y quedan completos", async ({
    page,
  }) => {
    await page.goto("/");
    const band = page.getByRole("region", { name: "Bolik en pocas palabras" });
    const edges = band.locator(".crayon-edges");
    // Debajo del hero: sin dibujar todavía; los textos se leen igual.
    await expect(page.locator("html")).toHaveAttribute("data-reveal-ready", "");
    await expect(edges).not.toHaveAttribute("data-revealed");
    expect(await edgeClips(band)).toEqual(Array(2).fill("inset(0px 100% 0px 0px)"));
    await band.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect(edges).toHaveAttribute("data-revealed", "");
    for (const edge of await band.locator(".crayon-edge").all()) {
      const { name, count } = await edge.evaluate((el) => {
        const style = getComputedStyle(el);
        return { name: style.animationName, count: style.animationIterationCount };
      });
      expect({ name, count }).toEqual({ name: "crayon-draw", count: "1" });
    }
    await expect.poll(() => edgeClips(band)).toEqual(["none", "none"]);
  });

  test("con movimiento reducido los trazos están completos desde el inicio", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-reveal-ready", "");
    const band = page.getByRole("region", { name: "Bolik en pocas palabras" });
    await expect(band.locator(".crayon-edges")).not.toHaveAttribute("data-revealed");
    expect(await edgeClips(band)).toEqual(["none", "none"]);
  });

  test("sin corte recto: se monta sobre las secciones vecinas y no tapa sus controles", async ({
    page,
  }) => {
    // Sin la entrada del hero (sus botones suben 16 px): se miden las posiciones finales.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    // Pantalla baja: el caso más apretado para el indicador de bajar del hero.
    await page.setViewportSize({ width: 1280, height: 540 });
    const layout = await page
      .getByRole("region", { name: "Bolik en pocas palabras" })
      .evaluate((el) => {
        const box = (node: Element) => node.getBoundingClientRect();
        const band = box(el);
        const hero = el.previousElementSibling!;
        const actions = [...hero.querySelectorAll("a")].map((a) => box(a).bottom);
        const cue = box(hero.querySelector(".welcome-cue")!);
        return {
          above: box(hero).bottom - band.top,
          below: band.bottom - box(el.nextElementSibling!).top,
          cueToBand: band.top - cue.bottom,
          actionsToCue: cue.top - Math.max(...actions),
          masked: getComputedStyle(el).maskImage.includes("svg"),
        };
      });
    // Las ondas bajan hasta 24 px: con menos solape, en los valles se vería un corte recto.
    expect(layout.above).toBeCloseTo(24, 0);
    expect(layout.below).toBeCloseTo(24, 0);
    expect(layout.masked).toBe(true);
    expect(layout.cueToBand, "indicador de bajar libre del borde").toBeGreaterThan(0);
    expect(layout.actionsToCue, "indicador de bajar libre de los botones").toBeGreaterThan(0);
  });

  test("apilada en móvil, en fila desde 768 px y en una línea desde 1024; nada se sale", async ({
    page,
  }) => {
    await page.goto("/nuestra-historia");
    const band = page.getByRole("region", { name: "Bolik en pocas palabras" });
    for (const width of [320, 360, 768, 1024, 1280, 1920]) {
      await page.setViewportSize({ width, height: 800 });
      const layout = await band.evaluate((el) => {
        const boxes = [...el.querySelectorAll("li")].map((li) => li.getBoundingClientRect());
        // La lista ocupa el contenedor sin sus márgenes: ni las tarjetas ni el texto pasan de ahí.
        const list = el.querySelector("ul")!.getBoundingClientRect();
        return {
          rows: new Set(boxes.map((box) => Math.round(box.top))).size,
          inside: boxes.every((box) => box.left >= list.left - 1 && box.right <= list.right + 1),
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          edges: [...el.querySelectorAll(".crayon-edge")].map(
            (edge) => edge.getBoundingClientRect().width === el.getBoundingClientRect().width,
          ),
          lines: Math.max(
            ...[...el.querySelectorAll("li > span:last-child")].map((text) =>
              Math.round(
                text.getBoundingClientRect().height / parseFloat(getComputedStyle(text).lineHeight),
              ),
            ),
          ),
        };
      });
      expect(layout, `${width} px`).toMatchObject({
        rows: width < 768 ? 3 : 1,
        inside: true,
        overflow: 0,
        edges: [true, true],
      });
      expect(layout.lines, `líneas a ${width} px`).toBeLessThanOrEqual(width < 1024 ? 2 : 1);
    }
  });
});

test("franja de marca sobre fondo oscuro: íconos en el color de acento y trazo desde blanco (BD-059)", async ({
  page,
}) => {
  await page.goto("/nuestra-historia");
  const band = page.getByRole("region", { name: "Bolik en pocas palabras" });
  const colors = () =>
    band.evaluate((el) => ({
      icons: [...el.querySelectorAll("li > span:first-child")].map(
        (i) => getComputedStyle(i).color,
      ),
      edge: getComputedStyle(el.querySelector(".crayon-edge")!).backgroundImage,
    }));
  expect(new Set((await colors()).icons).size, "un color por ícono").toBe(3);
  await band.evaluate((el) => {
    el.setAttribute("data-bg", "navy");
    el.setAttribute("data-tone", "dark");
  });
  const dark = await colors();
  expect(new Set(dark.icons)).toEqual(new Set(["rgb(255, 199, 44)"]));
  expect(dark.edge).toContain("rgb(255, 255, 255) 18%");
});

test.describe("franja de marca sin JavaScript (BD-059)", () => {
  test.use({ javaScriptEnabled: false });

  test("los textos y los trazos completos se ven sin JS", async ({ page }) => {
    await page.goto("/");
    const band = page.getByRole("region", { name: "Bolik en pocas palabras" });
    for (const text of BAND_TEXTS) await expect(band.getByText(text)).toBeVisible();
    expect(await edgeClips(band)).toEqual(["none", "none"]);
    await expect(
      page
        .getByRole("region", { name: "Bolik Ultra" })
        .getByRole("link", { name: "Ver ficha del Bolik Ultra" }),
    ).toBeVisible();
  });
});

// Escuelas, mayoreo, dónde comprar e historia (BD-053).
test.describe("home: escuelas, mayoreo, dónde comprar e historia (BD-053)", () => {
  // Con movimiento reducido todo está revelado: axe mide el contraste de cada tarjeta, no una a
  // media transición.
  test.use({ reducedMotion: "reduce" });

  test("enlaces de compra en línea seguros y con retailer_click, pasa axe", async ({ page }) => {
    const errors = collectConsoleErrors(page);
    await page.goto("/");
    const where = page.getByRole("region", { name: "Bolik está cerca de ti" });
    await where.scrollIntoViewIfNeeded();
    for (const name of ["Walmart", "La Torre"]) {
      const link = where.getByRole("link", { name: new RegExp(`^Comprar en ${name}`) });
      await expect(link).toHaveAttribute("target", "_blank");
      await expect(link).toHaveAttribute("rel", "noopener noreferrer");
      await expect(link).toHaveAttribute("data-event", "retailer_click");
      await expect(link).toHaveAttribute("href", /^https:\/\//);
    }
    await expect(
      page.getByRole("region", { name: "Bolik en tu escuela" }).getByRole("link", {
        name: "Lleva Bolik a tu escuela",
      }),
    ).toHaveAttribute("href", "/escuelas");
    await expect(
      page.getByRole("region", { name: "Mayoreo y empresas" }).getByRole("link", {
        name: "Cotizar por mayor",
      }),
    ).toHaveAttribute("href", "/mayoreo");
    // Solo los hitos verificados de prisma/seed/content.json (1966 y 2026).
    const history = page.getByRole("region", { name: "60 años escribiendo con Guatemala" });
    await expect(history.getByRole("listitem")).toHaveCount(2);
    await expectNoA11yViolations(page);
    expect(errors, "errores en la consola").toEqual([]);
  });

  test("el selector de departamento lleva a sus tiendas en /donde-comprar", async ({ page }) => {
    await page.goto("/");
    const where = page.getByRole("region", { name: "Bolik está cerca de ti" });
    await where
      .getByRole("combobox", { name: "Elige tu departamento" })
      .selectOption("quetzaltenango");
    // El proxy da un 308 a la página del departamento (BD-082) con la URL pública del sitio
    // (NEXT_PUBLIC_SITE_URL): en local puede ser otro servidor y en la CI este mismo origen, que
    // Next deja relativo. Se lleva siempre al servidor de la prueba.
    await page.route("**/donde-comprar?departamento=*", async (route) => {
      const response = await route.fetch({ maxRedirects: 0 });
      const location = new URL(response.headers().location!, response.url());
      expect(response.status()).toBe(308);
      await route.fulfill({
        status: 308,
        headers: { location: `${location.pathname}${location.search}` },
      });
    });
    await where.getByRole("button", { name: "Ver tiendas" }).click();
    await expect(page).toHaveURL(/\/donde-comprar\/quetzaltenango$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Dónde comprar Bolik en Quetzaltenango",
    );
    await expect(page.getByText("6 tiendas en Quetzaltenango")).toBeVisible();
  });

  test("el foco se ve sobre el fondo sun de escuelas", async ({ page }) => {
    await page.goto("/");
    const cta = page.getByRole("link", { name: "Lleva Bolik a tu escuela" });
    await cta.focus();
    const { outline, background } = await cta.evaluate((el) => ({
      outline: getComputedStyle(el).outlineColor,
      background: getComputedStyle(el.closest("section")!).backgroundColor,
    }));
    expect(outline).not.toBe(background);
    expect(outline).toBe("rgb(17, 19, 24)"); // --ink
  });
});

test.describe("secciones de la home sin JavaScript (BD-053)", () => {
  test.use({ javaScriptEnabled: false });

  test("actividades, mayoreo, formulario e hitos con la línea completa", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("region", { name: "Bolik en tu escuela" }).getByRole("article"),
    ).toHaveCount(4);
    await expect(
      page.getByRole("region", { name: "Mayoreo y empresas" }).getByRole("link", {
        name: "Cotizar por mayor",
      }),
    ).toBeVisible();
    await expect(page.getByRole("combobox", { name: "Elige tu departamento" })).toBeVisible();
    const history = page.getByRole("region", { name: "60 años escribiendo con Guatemala" });
    await expect(history.getByRole("listitem")).toHaveCount(2);
    const transform = await history
      .locator(".timeline-line")
      .evaluate((el) => getComputedStyle(el).transform);
    expect(transform).toBe("none");
  });
});

// Kits, preguntas frecuentes, CTA final y apariencia por sección (BD-054).
test.describe("home: kits, FAQ y cierre (BD-054)", () => {
  test.use({ reducedMotion: "reduce" });

  test("6 preguntas en acordeón con su FAQPage, CTA final y los kits de ejemplo", async ({
    page,
  }) => {
    const errors = collectConsoleErrors(page);
    await page.goto("/");
    const faq = page.getByRole("region", { name: "Preguntas frecuentes" });
    const summaries = faq.locator("details > summary");
    await expect(summaries).toHaveCount(6);
    // Se abre de a una (name del <details>).
    await summaries.nth(0).click();
    await expect(faq.locator("details").nth(0)).toHaveAttribute("open", "");
    await summaries.nth(1).click();
    await expect(faq.locator("details").nth(0)).not.toHaveAttribute("open", "");
    await expect(faq.locator("details").nth(1)).toHaveAttribute("open", "");

    // Un solo FAQPage, con las mismas preguntas que se ven.
    const blocks = await page
      .locator('script[type="application/ld+json"]')
      .evaluateAll((scripts) => scripts.map((s) => JSON.parse(s.textContent ?? "{}")));
    const faqPages = blocks.filter((b) => b["@type"] === "FAQPage");
    expect(faqPages).toHaveLength(1);
    expect(faqPages[0].mainEntity.map((q: { name: string }) => q.name)).toEqual(
      await summaries.allTextContents(),
    );

    const cta = page.getByRole("region", { name: "¿Compras por mayor?" });
    await expect(cta.getByRole("link", { name: "Armar mi cotización" })).toHaveAttribute(
      "href",
      "/cotizacion",
    );
    // Con el número de prueba de dev y e2e (BD-062), el botón lleva el mensaje general.
    await expect(cta.getByRole("link", { name: /WhatsApp/ })).toHaveAttribute(
      "href",
      /^https:\/\/wa\.me\/50255551234\?text=/,
    );
    // Kits de ejemplo activos en dev y e2e (sample_kits_enabled, BD-105): sus 3 tarjetas.
    await expect(
      page.getByRole("region", { name: "Kits escolares 2027" }).getByRole("article"),
    ).toHaveCount(3);
    await expectNoA11yViolations(page);
    expect(errors, "errores en la consola").toEqual([]);
  });

  for (const bg of ["navy", "brand"]) {
    test(`con fondo ${bg} en todas las secciones (como lo elegiría el admin), se lee y pasa axe`, async ({
      page,
    }) => {
      await page.goto("/");
      // Lo que hace <Section> con un SectionAppearance oscuro: data-bg y data-tone del fondo guardado.
      const changed = await page.evaluate((preset) => {
        const sections = [...document.querySelectorAll("main section[data-bg]")];
        for (const section of sections) {
          section.setAttribute("data-bg", preset);
          section.setAttribute("data-tone", "dark");
        }
        return sections.length;
      }, bg);
      expect(changed).toBeGreaterThanOrEqual(10);
      // axe deja un contraste de 1:1 como «incompleto» (texto oculto a propósito): una tarjeta
      // blanca (data-tone="light") se compara aparte, título contra fondo de la tarjeta.
      const card = page
        .getByRole("region", { name: "Encuentra lo que necesitas" })
        .locator('[data-tone="light"]')
        .first();
      const { heading, background } = await card.evaluate((el) => ({
        heading: getComputedStyle(el.querySelector("h3")!).color,
        background: getComputedStyle(el).backgroundColor,
      }));
      expect(heading).not.toBe(background);
      expect(heading).toBe("rgb(17, 19, 24)"); // --ink
      await expectNoA11yViolations(page);
    });
  }
});

test.describe("FAQ de la home sin JavaScript (BD-054)", () => {
  test.use({ javaScriptEnabled: false });

  test("las respuestas están en el HTML y el acordeón abre", async ({ page }) => {
    await page.goto("/");
    const faq = page.getByRole("region", { name: "Preguntas frecuentes" });
    const first = faq.locator("details").first();
    await expect(first).toContainText("En Guatemala.");
    await first.locator("summary").click();
    await expect(first.getByText(/^En Guatemala\./)).toBeVisible();
  });
});
