import type { Locator, Page } from "@playwright/test";
import {
  collectConsoleErrors,
  expect,
  expectNoA11yViolations,
  skipSplash,
  test,
  waitForEntranceAnimations,
} from "./helpers";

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

  test("las notas se despegan con el mouse y el enlace no se mueve; con movimiento reducido, quietas (BD-086)", async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== "escritorio", "el hover es de mouse");
    const note = page
      .getByRole("region", { name: "Un Bolik para cada etapa" })
      .getByRole("link", { name: /Universidades/ });
    const sheet = note.locator(".postit__sheet");
    const transform = () => sheet.evaluate((el) => getComputedStyle(el).transform);

    await page.goto("/");
    await note.scrollIntoViewIfNeeded();
    await waitForEntranceAnimations(page);
    // En reposo, torcida en el plano; con el mouse, inclinada hacia adelante (matriz 3D).
    await expect.poll(transform).toMatch(/^matrix\(0\.99/);
    const before = await note.boundingBox();
    await note.hover();
    await expect.poll(transform).toMatch(/^matrix3d\(/);
    expect(await note.boundingBox()).toEqual(before);

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();
    await note.hover();
    await expect.poll(transform).toBe("none");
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

/** Las dos tandas de frases de la franja (BD-087); al cargar se ve la primera. */
const BAND_TEXTS = [
  "Hecho por manos guatemaltecas",
  "60 años escribiendo con Guatemala",
  "De generación en generación",
];
const BAND_TEXTS_2 = [
  "Planta de reciclaje propia",
  "Del primer trazo a la oficina",
  "Productos 100% reciclables",
];
/** Las frases de una tanda. */
const phrases = (band: Locator, set: 0 | 1 = 0) => band.locator(`.band-item[data-set="${set}"]`);
/** El recorte del trazo de crayón de cada borde de la franja. */
const edgeClips = (band: Locator) =>
  band
    .locator(".crayon-edge")
    .evaluateAll((edges) => edges.map((edge) => getComputedStyle(edge).clipPath));

// Franja de marca (BD-059) y producto estrella (BD-052).
test.describe("home: franja de marca y Bolik Ultra (BD-059, BD-052)", () => {
  test("las frases de la franja y el Ultra con sus CTA, pasa axe", async ({ page }) => {
    const errors = collectConsoleErrors(page);
    await page.goto("/");
    const band = page.getByRole("region", { name: "Bolik en pocas palabras" });
    await expect(band.getByRole("listitem")).toHaveCount(3);
    await expect(phrases(band, 0)).toHaveText(BAND_TEXTS);
    await expect(phrases(band, 1)).toHaveText(BAND_TEXTS_2);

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

/** Lo que se ve de una tanda: líneas de los íconos sin dibujar, textos ocultos; y el crayón. */
const bandState = (band: Locator, set: 0 | 1 = 0) =>
  band.evaluate((el, shown) => {
    const style = (node: Element) => getComputedStyle(node);
    const all = (selector: string) => [
      ...el.querySelectorAll(`.band-item[data-set="${shown}"] ${selector}`),
    ];
    return {
      // El valor puede venir como "1.1px" o "calc(1.1)".
      linesPending: all(".band-icon svg > *").filter(
        (line) => Number(/-?[\d.]+/.exec(style(line).strokeDashoffset)![0]) > 0,
      ).length,
      texts: all(".band-text").map((text) => Number(style(text).opacity)),
      crayon: Number(style(el.nextElementSibling!.querySelector(".band-crayon__run")!).opacity),
    };
  }, set);
const BAND_DONE = { linesPending: 0, texts: [1, 1, 1], crayon: 0 };

test.describe("la franja de marca se escribe sola (BD-049)", () => {
  /** Baja hasta la franja y deja su secuencia en pausa: se recorre a mano, sin depender del reloj. */
  async function pauseSequence(page: Page) {
    const band = page.getByRole("region", { name: "Bolik en pocas palabras" });
    await band.evaluate((el) => {
      el.scrollIntoView({ block: "center", behavior: "instant" });
      return new Promise<void>((resolve) => {
        const wait = () => {
          // Sin el bucle de los colores (A-26): no termina nunca y no es parte de la entrada.
          const running = el
            .parentElement!.getAnimations({ subtree: true })
            .filter((animation) => (animation as CSSAnimation).animationName !== "crayon-flow");
          if (running.length === 0) return requestAnimationFrame(wait);
          running.forEach((animation) => animation.pause());
          (window as unknown as { __band: Animation[] }).__band = running;
          resolve();
        };
        wait();
      });
    });
    const at = (ms: number) =>
      page.evaluate((time) => {
        const { __band } = window as unknown as { __band: Animation[] };
        __band.forEach((animation) => (animation.currentTime = time));
      }, ms);
    return { band, at };
  }

  test("en orden: crayón y trazo, cada ícono con su texto y el trazo de abajo; menos de 2 s, una vez", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-reveal-ready", "");
    const waiting = await bandState(page.getByRole("region", { name: "Bolik en pocas palabras" }));
    expect(waiting).toEqual({ linesPending: 10, texts: [0, 0, 0], crayon: 0 });

    const { band, at } = await pauseSequence(page);
    await at(150);
    expect(await bandState(band)).toEqual({ linesPending: 10, texts: [0, 0, 0], crayon: 1 });
    await at(600);
    const middle = await bandState(band);
    expect(middle.texts[0]).toBeGreaterThan(0);
    expect(middle.texts[2]).toBe(0);
    await at(990);
    expect((await edgeClips(band))[1], "el de abajo espera").toBe("inset(0px 100% 0px 0px)");

    // Lo que se ve dura menos de 2 s: en móvil solo sigue la parte del trazo fuera de la pantalla.
    await at(1_950);
    expect(await bandState(band)).toMatchObject({ linesPending: 0, texts: [1, 1, 1] });
    const iterations = await page.evaluate(() =>
      (window as unknown as { __band: Animation[] }).__band.map(
        (animation) => animation.effect!.getTiming().iterations,
      ),
    );
    expect(new Set(iterations)).toEqual(new Set([1]));

    await page.evaluate(() =>
      (window as unknown as { __band: Animation[] }).__band.forEach((a) => a.finish()),
    );
    expect(await bandState(band)).toEqual(BAND_DONE);
    expect(await edgeClips(band)).toEqual(["none", "none"]);
  });

  test("la punta del crayón va sobre el final del trazo y no hay desborde", async ({ page }) => {
    await page.goto("/");
    const { band, at } = await pauseSequence(page);
    for (const ms of [200, 500, 800]) {
      await at(ms);
      const { tip, ink, height, overflow } = await band.evaluate((el) => {
        const frame = el.parentElement!.getBoundingClientRect();
        const tipBox = el.nextElementSibling!.querySelector(".band-crayon__tip")!;
        const box = tipBox.getBoundingClientRect();
        // Lo que falta por dibujar, desde la derecha: trae calc() y max(), así que lo resuelve el
        // navegador como posición de un elemento de prueba.
        const clip = getComputedStyle(el.querySelector(".crayon-edge--top")!).clipPath;
        const probe = document.createElement("span");
        probe.style.position = "absolute";
        probe.style.left = /^inset\(0px (.+) 0px 0px\)$/.exec(clip)![1]!;
        el.parentElement!.append(probe);
        const pending = probe.getBoundingClientRect().left - frame.left;
        probe.remove();
        return {
          tip: box.left - frame.left,
          height: box.top - frame.top,
          ink: frame.width - pending,
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        };
      });
      expect(Math.abs(tip - ink), `punta y trazo a los ${ms} ms`).toBeLessThan(3);
      // La onda de arriba va de 8 a 23 px bajo el borde de la franja.
      expect(height).toBeGreaterThanOrEqual(7);
      expect(height).toBeLessThanOrEqual(24);
      expect(overflow).toBe(0);
    }
  });

  test("con movimiento reducido todo está completo desde el inicio, sin crayón", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-reveal-ready", "");
    const band = page.getByRole("region", { name: "Bolik en pocas palabras" });
    expect(await bandState(band)).toEqual(BAND_DONE);
    await expect(page.locator(".band-crayon")).toBeHidden();
    // Al revelarse tampoco se borra nada, ni un momento: se mira cada cuadro durante 1.2 s.
    const seen = await band.evaluate(async (el) => {
      const edges = el.querySelector(".crayon-edges")!;
      el.scrollIntoView({ block: "center", behavior: "instant" });
      const clips = new Set<string>();
      let since = 0;
      while (!since || performance.now() - since < 1_200) {
        await new Promise(requestAnimationFrame);
        if (!since && edges.hasAttribute("data-revealed")) since = performance.now();
        for (const edge of edges.children) clips.add(getComputedStyle(edge).clipPath);
      }
      return [...clips];
    });
    expect(seen).toEqual(["none"]);
    expect(await bandState(band)).toEqual(BAND_DONE);
    await band.getByRole("listitem").first().hover();
    const names = await band
      .locator(".band-icon svg > *")
      .evaluateAll((lines) => lines.map((line) => getComputedStyle(line).animationName));
    expect(new Set(names)).toEqual(new Set(["none"]));
  });

  test("con mouse, cada ícono reacciona sin repetir la entrada (A-25)", async ({ page }) => {
    await page.goto("/");
    test.skip(
      !(await page.evaluate(() => matchMedia("(hover: hover)").matches)),
      "la reacción es solo con mouse",
    );
    const { band, at } = await pauseSequence(page);
    await at(3_000);
    await expect(band.locator(".crayon-edges")).toHaveAttribute("data-revealed", "instant");
    // El nombre declarado, no lo que está corriendo: no depende del reloj.
    const running = () =>
      band
        .locator(".band-icon svg > *")
        .evaluateAll((lines) => [
          ...new Set(
            lines
              .flatMap((line) => getComputedStyle(line).animationName.split(", "))
              .filter((name) => name !== "none"),
          ),
        ]);
    for (const [index, name] of ["band-beat", "band-redraw", "band-hop"].entries()) {
      const item = phrases(band).nth(index);
      await item.hover();
      expect(await running(), BAND_TEXTS[index]).toEqual([name]);
      // Sin la mano de los enlaces: el del sistema o, al cargar los efectos, el crayón (A-27).
      await expect(item).not.toHaveCSS("cursor", "pointer");
      // Al salir no vuelve a correr la entrada: nada se borra.
      await page.mouse.move(0, 0);
      expect(await running()).toEqual([]);
      const { linesPending, texts } = await bandState(band);
      expect({ linesPending, texts }).toEqual({ linesPending: 0, texts: [1, 1, 1] });
      // El crayón que sigue al mouse (A-27) se desvanece.
      await expect.poll(() => bandState(band)).toEqual(BAND_DONE);
    }
  });

  test("al volver con «Atrás» la franja sigue completa: no se escribe otra vez", async ({
    page,
  }) => {
    await page.goto("/nuestra-historia");
    await expect(page.locator("html")).toHaveAttribute("data-reveal-ready", "");
    const { band, at } = await pauseSequence(page);
    await at(3_000);
    await expect(band.locator(".crayon-edges")).toHaveAttribute("data-revealed", "instant");
    // Navegación en el cliente: Next guarda la página oculta y la vuelve a mostrar.
    await page
      .locator('footer a[href="/productos"]')
      .first()
      .evaluate((link: HTMLElement) => link.click());
    await expect(page).toHaveURL(/\/productos$/);
    await expect(band).toBeHidden();
    await page.goBack();
    await expect(band).toBeVisible();
    expect(await bandState(band)).toEqual(BAND_DONE);
    expect(await edgeClips(band)).toEqual(["none", "none"]);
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
    // Se anota al empezar, dentro de la página: al terminar, data-revealed pasa a "instant".
    const animations = await band.evaluate(async (el) => {
      const wrapper = el.querySelector(".crayon-edges")!;
      el.scrollIntoView({ block: "center", behavior: "instant" });
      while (wrapper.getAttribute("data-revealed") !== "") await new Promise(requestAnimationFrame);
      return [...wrapper.children].map((edge) => {
        const { animationName, animationIterationCount } = getComputedStyle(edge);
        return [animationName, animationIterationCount];
      });
    });
    expect(animations).toEqual([
      ["crayon-lap", "1"],
      ["crayon-draw", "1"],
    ]);
    await expect(edges).toHaveAttribute("data-revealed", "instant");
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
        const frame = el.parentElement!;
        const hero = frame.previousElementSibling!;
        const actions = [...hero.querySelectorAll("a")].map((a) => box(a).bottom);
        const cue = box(hero.querySelector(".welcome-cue")!);
        return {
          above: box(hero).bottom - band.top,
          below: band.bottom - box(frame.nextElementSibling!).top,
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
        const pause = el
          .parentElement!.querySelector(".band-pause button")!
          .getBoundingClientRect();
        return {
          pauseClear: boxes.every(
            (box) => box.right <= pause.left || box.bottom <= pause.top || box.top >= pause.bottom,
          ),
          rows: new Set(boxes.map((box) => Math.round(box.top))).size,
          inside: boxes.every((box) => box.left >= list.left - 1 && box.right <= list.right + 1),
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          edges: [...el.querySelectorAll(".crayon-edge")].map(
            (edge) => edge.getBoundingClientRect().width === el.getBoundingClientRect().width,
          ),
          lines: Math.max(
            ...[...el.querySelectorAll(".band-text")].map((text) =>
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
        pauseClear: true,
        overflow: 0,
        edges: [true, true],
      });
      expect(layout.lines, `líneas a ${width} px`).toBeLessThanOrEqual(width < 1024 ? 2 : 1);
    }
  });
});

test.describe("franja de marca en movimiento (BD-079)", () => {
  /** El bucle de los colores de cada trazo (A-26) y el crayón que sigue al mouse (A-27). */
  const motion = (band: Locator) =>
    band.evaluate((el) => {
      const loops = el
        .querySelector(".crayon-edges")!
        .getAnimations({ subtree: true })
        .filter((animation) => (animation as CSSAnimation).animationName === "crayon-flow");
      return {
        rates: loops.map((loop) => loop.playbackRate),
        endless: loops.every((loop) => loop.effect!.getTiming().iterations === Infinity),
        directions: loops.map((loop) => loop.effect!.getTiming().direction),
        follow: el.parentElement!.dataset.follow ?? null,
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      };
    });
  /** Baja hasta la franja y espera a que termine de escribirse. */
  async function openBand(page: Page) {
    await page.goto("/nuestra-historia");
    await expect(page.locator("html")).toHaveAttribute("data-reveal-ready", "");
    const band = page.getByRole("region", { name: "Bolik en pocas palabras" });
    await band.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect(band.locator(".crayon-edges")).toHaveAttribute("data-revealed", "instant");
    return band;
  }

  test("los colores siguen corriendo en sentidos opuestos después de la entrada, sin desborde", async ({
    page,
  }) => {
    const band = await openBand(page);
    expect(await motion(band)).toEqual({
      rates: [1, 1],
      endless: true,
      directions: ["normal", "reverse"],
      follow: null,
      overflow: 0,
    });
    const offset = () =>
      band
        .locator(".crayon-edge--top")
        .evaluate((el) => new DOMMatrix(getComputedStyle(el, "::before").transform).m41);
    const before = await offset();
    await expect.poll(offset).not.toBe(before);
  });

  test("con mouse: el crayón es el cursor en toda la franja, los colores se aceleran y la frase responde", async ({
    page,
  }) => {
    const band = await openBand(page);
    test.skip(
      !(await page.evaluate(() => matchMedia("(hover: hover) and (pointer: fine)").matches)),
      "los efectos son solo con mouse",
    );
    const tip = () =>
      band.evaluate((el) => {
        const { left, top } = el
          .nextElementSibling!.querySelector(".band-crayon__tip")!
          .getBoundingClientRect();
        return { left, top };
      });
    for (const index of [0, 2]) {
      const item = phrases(band).nth(index);
      await item.hover();
      await expect.poll(() => motion(band)).toMatchObject({ rates: [3, 3], follow: "on" });
      await expect(item).toHaveCSS("cursor", "none");
      await expect
        .poll(() =>
          item
            .locator(".band-icon")
            .evaluate((icon) => [
              getComputedStyle(icon, "::before").clipPath,
              getComputedStyle(icon.querySelector("svg")!).transform,
            ]),
        )
        .toEqual(["inset(0px)", "matrix(1.15, 0, 0, 1.15, 0, 0)"]);
      expect((await motion(band)).overflow).toBe(0);
    }
    // La punta va justo donde está el mouse: arriba, en medio y abajo.
    const box = (await band.boundingBox())!;
    for (const [across, down] of [
      [0.1, 0.2],
      [0.5, 0.5],
      [0.9, 0.85],
    ] as const) {
      const mouse = { x: box.x + box.width * across, y: box.y + box.height * down };
      await page.mouse.move(mouse.x, mouse.y);
      await expect
        .poll(async () => {
          const { left, top } = await tip();
          return Math.hypot(left - mouse.x, top - mouse.y);
        })
        .toBeLessThan(1);
    }
    expect((await motion(band)).overflow).toBe(0);
    await page.mouse.move(0, 0);
    await expect.poll(() => motion(band)).toMatchObject({ rates: [1, 1], follow: "off" });
    await expect(band, "vuelve el cursor del sistema").toHaveCSS("cursor", "auto");
    await expect.poll(() => bandState(band)).toEqual(BAND_DONE);
  });

  test("con mouse: el crayón deja una línea detrás de los textos que se difumina", async ({
    page,
  }) => {
    const band = await openBand(page);
    test.skip(
      !(await page.evaluate(() => matchMedia("(hover: hover) and (pointer: fine)").matches)),
      "los efectos son solo con mouse",
    );
    const box = (await band.boundingBox())!;
    await page.mouse.move(box.x + 100, box.y + 60);
    const wax = band.locator("canvas.band-wax");
    await expect(wax).toHaveCount(1);
    await expect.poll(() => motion(band)).toMatchObject({ follow: "on" });
    /** Píxeles pintados del canvas. */
    const painted = () =>
      wax.evaluate((canvas: HTMLCanvasElement) => {
        const { data } = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height);
        let count = 0;
        for (let i = 3; i < data.length; i += 4) if (data[i]! > 0) count++;
        return count;
      });
    // Se mira dentro del mismo sondeo que mueve el mouse: la línea dura 1.6 s.
    let y = 60;
    await expect
      .poll(async () => {
        y = y === 60 ? 160 : 60;
        await page.mouse.move(box.x + 400, box.y + y, { steps: 6 });
        return painted();
      })
      .toBeGreaterThan(300);
    expect(await wax.evaluate((canvas) => getComputedStyle(canvas).zIndex)).toBe("-1");
    await expect.poll(painted).toBe(0);
  });

  test("los efectos no se descargan al abrir ni en táctil; con el mouse, sí", async ({
    page,
  }, testInfo) => {
    const scripts: string[] = [];
    page.on("request", (request) => {
      if (request.resourceType() === "script") scripts.push(request.url());
    });
    const band = await openBand(page);
    await page.waitForLoadState("networkidle");
    const atLoad = scripts.length;
    await band.getByRole("listitem").first().hover();
    if (testInfo.project.name === "escritorio") {
      await expect.poll(() => scripts.length).toBeGreaterThan(atLoad);
    } else {
      await page.waitForTimeout(500);
      expect(scripts).toHaveLength(atLoad);
      expect(await motion(band)).toMatchObject({ rates: [1, 1], follow: null });
    }
  });

  test("con movimiento reducido los colores están quietos y el mouse no hace nada", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/nuestra-historia");
    await expect(page.locator("html")).toHaveAttribute("data-reveal-ready", "");
    const band = page.getByRole("region", { name: "Bolik en pocas palabras" });
    const item = phrases(band).first();
    await item.hover();
    // Tiempo de sobra para que una carga indebida de los efectos se note.
    await page.waitForTimeout(500);
    expect(await motion(band)).toMatchObject({ rates: [], follow: null });
    await expect(item.locator("svg")).toHaveCSS("transform", "none");
    expect(
      await item.locator(".band-icon").evaluate((el) => getComputedStyle(el, "::before").display),
    ).toBe("none");
  });

  test("4 em libres entre cada trazo y los textos desde 768 px; en móvil, 4 em en total", async ({
    page,
  }) => {
    await page.goto("/nuestra-historia");
    const band = page.getByRole("region", { name: "Bolik en pocas palabras" });
    // En móvil, abajo se suman los 44 px del botón de pausa (BD-087).
    for (const [width, above, below] of [
      [360, 64, 108],
      [768, 96, 96],
      [1280, 96, 96],
    ] as const) {
      await page.setViewportSize({ width, height: 800 });
      const gaps = await band.evaluate((el) => {
        const box = el.getBoundingClientRect();
        const list = el.querySelector("ul")!.getBoundingClientRect();
        return [list.top - box.top, box.bottom - list.bottom].map(Math.round);
      });
      expect(gaps, `${width} px`).toEqual([above, below]);
    }
  });
});

/** Sin turnos (sin JS, movimiento reducido, papel): las seis a la vista, sin encimarse ni botón. */
async function expectAllPhrases(band: Locator) {
  for (const text of [...BAND_TEXTS, ...BAND_TEXTS_2]) {
    await expect(band.getByText(text)).toBeVisible();
  }
  expect(await bandState(band, 0)).toMatchObject({ linesPending: 0, texts: [1, 1, 1] });
  expect(await bandState(band, 1)).toMatchObject({ linesPending: 0, texts: [1, 1, 1] });
  const overlaps = await band.evaluate((el) =>
    [...el.querySelectorAll("li")].some((li) => {
      const [first, second] = [...li.children].map((child) => child.getBoundingClientRect());
      return second!.top < first!.bottom;
    }),
  );
  expect(overlaps, "frases encimadas").toBe(false);
  await expect(band.page().locator(".band-pause")).toBeHidden();
}

test.describe("las frases de la franja se turnan (BD-087)", () => {
  /**
   * Con el reloj de la página detenido: los 4 s solo pasan con fastForward y la prueba no depende de lo
   * rápida que sea la máquina. Las transiciones no usan ese reloj: corren de verdad.
   */
  async function openRotation(page: Page) {
    await page.clock.install();
    await page.goto("/nuestra-historia");
    await expect(page.locator("html")).toHaveAttribute("data-reveal-ready", "");
    const band = page.getByRole("region", { name: "Bolik en pocas palabras" });
    await band.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect(band.locator(".crayon-edges")).toHaveAttribute("data-revealed", "instant");
    await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1_500));
    return { band, frame: page.locator(".stats-band-frame") };
  }
  /** Una tanda completa a la vista y la otra borrada. */
  async function expectSet(band: Locator, set: 0 | 1) {
    await expect
      .poll(() => bandState(band, set))
      .toMatchObject({ linesPending: 0, texts: [1, 1, 1] });
    const other = await bandState(band, set === 0 ? 1 : 0);
    expect(other.texts).toEqual([0, 0, 0]);
    expect(other.linesPending).toBeGreaterThan(8);
  }

  test("cada 4 s cambian y vuelven, sin encimarse ni mover la página", async ({ page }) => {
    const { band, frame } = await openRotation(page);
    await expectSet(band, 0);
    /** Recorre el cambio a mano, cada 50 ms: qué frases se ven en cada lugar y cuánto mide la franja. */
    const change = () =>
      frame.evaluate((el) => {
        const running = el
          .getAnimations({ subtree: true })
          .filter((animation) => animation instanceof CSSTransition);
        running.forEach((animation) => animation.pause());
        const opacity = (node: Element) => Number(getComputedStyle(node).opacity);
        // Una línea se ve desde que su trazo entra: con el desfase en 1 o más, todavía no.
        const inked = (line: Element) =>
          Number(/-?[\d.]+/.exec(getComputedStyle(line).strokeDashoffset)![0]) < 0.99;
        const heights = new Set<number>();
        let both = 0;
        for (let ms = 0; ms <= 3_000; ms += 50) {
          running.forEach((animation) => (animation.currentTime = ms));
          heights.add(el.getBoundingClientRect().height);
          for (const li of el.querySelectorAll("li")) {
            const visible = [...li.querySelectorAll(".band-item")].map(
              (item) =>
                opacity(item.querySelector(".band-text")!) > 0.02 ||
                [...item.querySelectorAll(".band-icon svg > *")].some(inked),
            );
            if (visible.every(Boolean)) both++;
          }
        }
        running.forEach((animation) => animation.finish());
        return { transitions: running.length > 0, both, heights: heights.size };
      });
    for (const set of [1, 0, 1] as const) {
      await page.clock.fastForward(6_000);
      await expect(frame).toHaveAttribute("data-set", String(set));
      expect(await change()).toEqual({ transitions: true, both: 0, heights: 1 });
      await expectSet(band, set);
    }
    // axe usa los temporizadores de la página.
    await page.clock.resume();
    await expectNoA11yViolations(page);
  });

  test("el botón las detiene y las reanuda, también con el teclado", async ({ page }) => {
    const { band, frame } = await openRotation(page);
    const pause = page.getByRole("button", { name: "Pausar las frases" });
    const box = (await pause.boundingBox())!;
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
    await pause.click();
    await page.mouse.move(0, 0);
    await page.clock.fastForward(30_000);
    await expect(frame).toHaveAttribute("data-set", "0");
    await expectSet(band, 0);
    const play = page.getByRole("button", { name: "Reanudar las frases" });
    await play.focus();
    await page.keyboard.press("Enter");
    await expect(pause).toBeFocused();
    await page.clock.fastForward(4_500);
    await expect(frame).toHaveAttribute("data-set", "1");
    await expectSet(band, 1);
  });

  test("con el mouse sobre una frase espera, y la que se ve es la que reacciona", async ({
    page,
  }) => {
    const { band, frame } = await openRotation(page);
    test.skip(
      !(await page.evaluate(() => matchMedia("(hover: hover)").matches)),
      "la espera es solo con mouse",
    );
    await phrases(band, 0).first().hover();
    await page.clock.fastForward(30_000);
    await expect(frame).toHaveAttribute("data-set", "0");
    await page.mouse.move(0, 0);
    await page.clock.fastForward(4_500);
    await expect(frame).toHaveAttribute("data-set", "1");
    await expectSet(band, 1);
    for (const [index, name] of [
      [1, "band-write"],
      [2, "band-turn"],
    ] as const) {
      const phrase = phrases(band, 1).nth(index);
      await phrase.hover();
      await expect(phrase.locator("svg")).toHaveCSS("animation-name", name);
      await expect(phrases(band, 0).nth(index).locator("svg")).toHaveCSS("animation-name", "none");
    }
  });

  test("al volver con «Atrás» sigue una tanda completa y los turnos continúan", async ({
    page,
  }) => {
    const { band, frame } = await openRotation(page);
    await page.clock.fastForward(4_500);
    await expect(frame).toHaveAttribute("data-set", "1");
    await expectSet(band, 1);
    await page
      .locator('footer a[href="/productos"]')
      .first()
      .evaluate((link: HTMLElement) => link.click());
    await expect(page).toHaveURL(/\/productos$/);
    await expect(band).toBeHidden();
    await page.clock.fastForward(30_000);
    await page.goBack();
    await expect(band).toBeVisible();
    expect(await bandState(band, 1)).toEqual(BAND_DONE);
    await band.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect
      .poll(async () => {
        await page.clock.fastForward(1_000);
        return frame.getAttribute("data-set");
      })
      .toBe("0");
    await expectSet(band, 0);
  });

  test("con movimiento reducido se ven las seis, quietas", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.clock.install();
    await page.goto("/nuestra-historia");
    await expect(page.locator("html")).toHaveAttribute("data-reveal-ready", "");
    const band = page.getByRole("region", { name: "Bolik en pocas palabras" });
    const frame = page.locator(".stats-band-frame");
    await band.scrollIntoViewIfNeeded();
    await expectAllPhrases(band);
    await page.clock.fastForward(30_000);
    await expect(frame).toHaveAttribute("data-set", "0");
    await expectAllPhrases(band);
    await expectNoA11yViolations(page);
  });

  test("al imprimir se ven las seis, en el acto", async ({ page }) => {
    const { band, frame } = await openRotation(page);
    await page.clock.fastForward(4_500);
    await expect(frame).toHaveAttribute("data-set", "1");
    await expectSet(band, 1);
    await page.emulateMedia({ media: "print" });
    // Sin esperar: el papel no espera una transición.
    expect(await bandState(band, 0)).toMatchObject({ linesPending: 0, texts: [1, 1, 1] });
    await expectAllPhrases(band);
  });
});

test("franja de marca sobre fondo oscuro: íconos en el color de acento y trazo desde blanco (BD-059)", async ({
  page,
}) => {
  await page.goto("/nuestra-historia");
  const band = page.getByRole("region", { name: "Bolik en pocas palabras" });
  const colors = () =>
    band.evaluate((el) => ({
      icons: [...el.querySelectorAll(".band-icon")].map((i) => getComputedStyle(i).color),
      edge: getComputedStyle(el.querySelector(".crayon-edge")!, "::before").backgroundImage,
    }));
  expect(new Set((await colors()).icons).size, "un color por ícono").toBe(3);
  await band.evaluate((el) => {
    el.setAttribute("data-bg", "navy");
    el.setAttribute("data-tone", "dark");
  });
  const dark = await colors();
  expect(new Set(dark.icons)).toEqual(new Set(["rgb(255, 199, 44)"]));
  expect(dark.edge).toContain("rgb(255, 255, 255) 0px, rgb(255, 255, 255) 8%");
  expect(dark.edge).toContain("rgb(255, 255, 255) 100%");
});

test.describe("franja de marca sin JavaScript (BD-059)", () => {
  test.use({ javaScriptEnabled: false });

  test("los textos y los trazos completos se ven sin JS", async ({ page }) => {
    await page.goto("/");
    const band = page.getByRole("region", { name: "Bolik en pocas palabras" });
    await expectAllPhrases(band);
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
