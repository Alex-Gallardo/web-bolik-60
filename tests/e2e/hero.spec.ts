import type { Page } from "@playwright/test";
import {
  collectConsoleErrors,
  expect,
  expectNoA11yViolations,
  skipSplash,
  test,
  waitForEntranceAnimations,
} from "./helpers";

// Hero de bienvenida (BD-057; antes el hero principal de BD-056) y video por capítulos, que desde
// BD-056 es la sección 3 (BD-050, docs/09 §5). En la CI los pósters y videos son reemplazos (scripts/ci/sample-media.mjs): el
// «video» no se puede reproducir y la sección se queda con el póster. En local, con
// `pnpm media:samples`, son los de la demo.

type Requests = { posters: string[]; videos: string[] };

/** Pósters (/media/hero/) y videos (/media/video/) pedidos desde ahora. */
function mediaRequests(page: Page): Requests {
  const requests: Requests = { posters: [], videos: [] };
  page.on("request", (request) => {
    const url = request.url();
    if (url.includes("/media/hero/")) requests.posters.push(url);
    if (url.includes("/media/video/")) requests.videos.push(url);
  });
  return requests;
}

/** Espera a `load` y a que pase el tiempo ocioso en que la sección decide si pone video (≤ 2 s). */
async function settle(page: Page) {
  await page.waitForLoadState("load");
  await page.waitForTimeout(2_500);
}

/** Lleva la sección de video a la pantalla. */
async function scrollToVideo(page: Page) {
  await page.getByRole("region", { name: "Así nace un Bolik" }).scrollIntoViewIfNeeded();
}

test.beforeEach(async ({ page }) => {
  await skipSplash(page);
});

test.describe("hero de bienvenida (BD-057)", () => {
  test("un solo h1 en el hero, sus CTA, sin imagen precargada, sin errores y pasa axe @critico", async ({
    page,
  }) => {
    const errors = collectConsoleErrors(page);
    await page.goto("/");
    const h1 = page.getByRole("heading", { level: 1 });
    await expect(h1).toHaveCount(1);
    await expect(h1).toHaveText("De la materia prima a tu primer trazo.");
    const heroRegion = page.getByRole("region", { name: "De la materia prima a tu primer trazo." });
    await expect(heroRegion).toBeInViewport();
    await expect(heroRegion.getByRole("link", { name: "Ver productos" })).toHaveAttribute(
      "href",
      "/productos",
    );
    await expect(heroRegion.getByRole("link", { name: "Cotizar por mayor" })).toHaveAttribute(
      "href",
      "/mayoreo",
    );
    // El LCP es el texto del h1: ninguna imagen se precarga.
    await expect(page.locator('link[rel="preload"][as="image"]')).toHaveCount(0);
    // Se precargan las dos fuentes del sitio (BD-055: sin la de texto, CLS > 0) y una es la del h1.
    const fontPreload = page.locator('link[rel="preload"][as="font"]');
    await expect(fontPreload).toHaveCount(2);
    const preloaded = await fontPreload.evaluateAll((links) =>
      links.map((link) => link.getAttribute("href")!.split("/").pop()!),
    );
    // La URL del preload es la que usa la @font-face de la familia del h1.
    const h1Font = await h1.evaluate((el) => getComputedStyle(el).fontFamily.split(",")[0]!.trim());
    const h1Sources = await page.evaluate((family) => {
      const urls: string[] = [];
      for (const sheet of [...document.styleSheets]) {
        for (const rule of [...sheet.cssRules]) {
          if (
            rule instanceof CSSFontFaceRule &&
            rule.style.getPropertyValue("font-family").includes(family.replaceAll(/["']/g, ""))
          ) {
            urls.push(rule.style.getPropertyValue("src"));
          }
        }
      }
      return urls.join(" ");
    }, h1Font);
    expect(preloaded.some((file) => h1Sources.includes(file))).toBe(true);
    await settle(page);
    await expectNoA11yViolations(page);
    expect(errors, "errores en la consola").toEqual([]);
  });

  test("el logo aterriza, las decoraciones entran y hacen su bucle; con movimiento reducido, solo opacidad", async ({
    page,
  }) => {
    await page.goto("/");
    const mark = page.locator(".welcome-mark");
    await expect(mark).toBeVisible();
    const animation = (selector: string) =>
      page
        .locator(selector)
        .first()
        .evaluate((el) => getComputedStyle(el).animationName);
    expect(await animation(".welcome-mark")).toBe("welcome-land");
    expect(await animation(".welcome-deco")).toBe("pop-in");
    expect(await animation(".welcome-orbit__ring")).toBe("welcome-spin");
    expect(await animation(".welcome-loop-twinkle")).toBe("welcome-twinkle");
    expect(await animation(".welcome-ink-path")).toBe("welcome-scribble");
    // El h1 no se anima: es el LCP.
    expect(await animation("#hero-titulo")).toBe("none");
    // Al terminar, el logo queda más grande que el del splash (240 px) y los botones se ven.
    await expect.poll(async () => (await mark.boundingBox())?.width ?? 0).toBeGreaterThan(240);
    await expect(page.locator(".welcome-enter").last()).toHaveCSS("opacity", "1");

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();
    expect(await animation(".welcome-mark")).toBe("fade-in");
    expect(await animation(".welcome-deco")).toBe("fade-in");
    expect(await animation(".welcome-orbit__ring")).toBe("none");
    expect(await animation(".welcome-loop-twinkle")).toBe("none");
    expect(await animation(".welcome-ink-path")).toBe("none");
  });

  test("sin desplazarse, el header es transparente y blanco sobre el hero; al bajar, vuelve", async ({
    page,
  }) => {
    await page.goto("/");
    const header = page.locator(".site-header");
    const background = () => header.evaluate((el) => getComputedStyle(el, "::before").opacity);
    const homeLink = header.getByRole("link", { name: "Bolik, inicio" });
    await expect.poll(background).toBe("0");
    await expect(homeLink).toHaveCSS("color", "rgb(255, 255, 255)");
    // El hero sube debajo del header: su borde de arriba es el de la pantalla.
    expect((await page.locator(".welcome-hero").boundingBox())!.y).toBe(0);
    await page.mouse.wheel(0, 400);
    await expect(page.locator("html")).toHaveAttribute("data-scrolled", "");
    await expect.poll(background).toBe("1");
    await expect(homeLink).not.toHaveCSS("color", "rgb(255, 255, 255)");
    // Al ir a otra página desde el hero (navegación del cliente: con Cache Components la home
    // queda oculta en el DOM), el header de siempre.
    await page.mouse.wheel(0, -2000);
    await expect(page.locator("html")).not.toHaveAttribute("data-scrolled", "");
    // El botón quieto y la página arriba al hacer clic: a media entrada Playwright lo esperaba y la
    // página quedaba desplazada; al volver se restauraba esa posición (con el header ya blanco).
    await waitForEntranceAnimations(page);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    await page.locator("#hero-bienvenida").getByRole("link", { name: "Ver productos" }).click();
    await expect(page).toHaveURL(/\/productos$/);
    await expect(page.locator("html")).not.toHaveAttribute("data-welcome", "");
    await expect.poll(background).toBe("1");
    await expect(homeLink).not.toHaveCSS("color", "rgb(255, 255, 255)");
    // De vuelta a la home (cliente): otra vez transparente.
    await page.goBack();
    await expect(page.locator("html")).toHaveAttribute("data-welcome", "");
    await expect.poll(background).toBe("0");
  });

  test("efectos del puntero: no se cargan al abrir; con el mouse, sí (solo escritorio)", async ({
    page,
  }, testInfo) => {
    const scripts: string[] = [];
    page.on("request", (request) => {
      if (request.resourceType() === "script") scripts.push(request.url());
    });
    await page.goto("/");
    await settle(page);
    const hero = page.locator("#hero-bienvenida");
    const atLoad = scripts.length;
    await expect(hero.locator("canvas")).toHaveCount(0);
    const box = (await hero.boundingBox())!;
    await page.mouse.move(box.x + 100, box.y + 200);
    await page.mouse.move(box.x + 300, box.y + 260, { steps: 8 });
    if (testInfo.project.name === "escritorio") {
      // Cursor propio y, con el primer movimiento, los efectos: un archivo más y el rastro.
      await expect(hero).toHaveCSS("cursor", /cursor-pluma\.svg/);
      await expect(hero.locator("canvas.welcome-ink")).toHaveCount(1);
      await expect(hero).toHaveAttribute("data-pointer", "");
      expect(scripts.length).toBeGreaterThan(atLoad);
    } else {
      // Táctil: ni cursor ni efectos.
      await page.waitForTimeout(500);
      await expect(hero.locator("canvas")).toHaveCount(0);
      expect(scripts.length).toBe(atLoad);
    }
  });
});

test.describe("video por capítulos, sección 3 (BD-050 y BD-056)", () => {
  test("en la carga inicial no se piden pósters ni video; al acercarse, sí", async ({
    page,
  }, testInfo) => {
    const errors = collectConsoleErrors(page);
    const requests = mediaRequests(page);
    await page.goto("/");
    await settle(page);
    expect(requests, "nada de la sección de video sin desplazarse").toEqual({
      posters: [],
      videos: [],
    });

    await scrollToVideo(page);
    const section = page.getByRole("region", { name: "Así nace un Bolik" });
    const poster = section.locator("img").first();
    await expect(poster).toBeVisible();
    await expect(poster).toHaveAttribute("loading", "lazy");
    await expect(poster).toHaveJSProperty("complete", true);
    expect(await poster.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
    expect(await poster.getAttribute("fetchpriority")).toBeNull();
    await expect.poll(() => requests.posters.length).toBeGreaterThan(0);
    if (testInfo.project.name === "escritorio") {
      await expect
        .poll(() =>
          requests.videos.some((url) => url.endsWith("/media/video/fabricacion-lapicero-demo.mp4")),
        )
        .toBe(true);
    }
    expect(errors, "errores en la consola").toEqual([]);
  });

  test("un h2 por capítulo, cuatro pestañas y el CTA del capítulo", async ({ page }) => {
    await page.goto("/");
    const section = page.getByRole("region", { name: "Así nace un Bolik" });
    await expect(section.getByRole("heading", { level: 2 })).toHaveText("Así nace un Bolik");
    // El título cambia con el capítulo; solo se ve el del activo.
    for (const [tab, title] of [
      ["Aula", "Primeros trazos"],
      ["Oficina", "Firmas que cuentan"],
      ["Librería", "De fábrica a tu mostrador"],
      ["Planta", "Así nace un Bolik"],
    ] as const) {
      await section.getByRole("tab", { name: new RegExp(tab) }).click();
      await expect(section.getByRole("heading", { level: 2 })).toHaveText(title);
    }
    await expect(section.getByRole("tab")).toHaveCount(4);
    await expect(section.getByRole("tabpanel")).toContainText("En Villa Nueva");
    await expect(
      section.getByRole("tabpanel").getByRole("link", { name: "Nuestra historia" }),
    ).toHaveAttribute("href", "/nuestra-historia");
  });

  test("las pestañas se recorren con flechas, Inicio y Fin", async ({ page }) => {
    await page.goto("/");
    const section = page.getByRole("region", { name: "Así nace un Bolik" });
    const tabs = section.getByRole("tab");
    await tabs.first().focus();
    await page.keyboard.press("ArrowRight");
    await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
    await expect(tabs.nth(1)).toBeFocused();
    await expect(section.getByRole("tabpanel")).toContainText("ciclo escolar");
    await page.keyboard.press("End");
    await expect(tabs.nth(3)).toBeFocused();
    await expect(
      section.getByRole("tabpanel").getByRole("link", { name: "Cotizar por mayor" }),
    ).toHaveAttribute("href", "/cotizacion?tipo=libreria");
    await page.keyboard.press("ArrowRight");
    await expect(tabs.nth(0)).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("Home");
    await expect(tabs.nth(0)).toBeFocused();
  });

  test("en móvil, solo el video vertical; el capítulo que no lo trae se queda con el póster", async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name === "escritorio", "regla de móvil");
    const { videos } = mediaRequests(page);
    await page.goto("/");
    await scrollToVideo(page);
    // Planta trae el 4:5 (BD-084); el 16:9 nunca se pide en móvil.
    await expect.poll(() => videos.length).toBeGreaterThan(0);
    // Aula solo tiene 16:9: queda el póster, sin video ni botón de pausa.
    const section = page.getByRole("region", { name: "Así nace un Bolik" });
    await section.getByRole("tab", { name: /Aula/ }).click();
    await expect(section.locator("video")).toHaveCount(0);
    await expect(section.getByRole("button", { name: /video/ })).toHaveCount(0);
    await settle(page);
    expect(
      videos.every((url) => url.endsWith("/media/video/fabricacion-lapicero-vertical-demo.mp4")),
      videos.join(),
    ).toBe(true);
  });

  test("con movimiento reducido no se pide video", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const { videos } = mediaRequests(page);
    await page.goto("/");
    await scrollToVideo(page);
    await settle(page);
    expect(videos).toEqual([]);
  });

  test("con ahorro de datos o conexión lenta no se pide video", async ({ page }) => {
    for (const connection of [{ saveData: true }, { effectiveType: "3g" }]) {
      await page.addInitScript((value) => {
        Object.defineProperty(navigator, "connection", { configurable: true, get: () => value });
      }, connection);
      const { videos } = mediaRequests(page);
      await page.goto("/");
      await scrollToVideo(page);
      await settle(page);
      expect(videos, JSON.stringify(connection)).toEqual([]);
    }
  });

  test("en escritorio el video llega después de load; si no se puede reproducir queda el póster", async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== "escritorio", "mide el 16:9");
    const errors = collectConsoleErrors(page);
    const { videos } = mediaRequests(page);
    let loadAt = Number.POSITIVE_INFINITY;
    let firstVideoAt = -1;
    page.once("load", () => (loadAt = Date.now()));
    page.on("request", (request) => {
      if (firstVideoAt < 0 && request.url().includes("/media/video/")) firstVideoAt = Date.now();
    });
    await page.goto("/");
    await settle(page);
    await scrollToVideo(page);
    await expect
      .poll(() => videos.some((url) => url.endsWith("/media/video/fabricacion-lapicero-demo.mp4")))
      .toBe(true);
    // Nunca antes de load: nada compite con el LCP de la página (orden de los eventos).
    expect(firstVideoAt).toBeGreaterThanOrEqual(loadAt);
    // Reproducible (local con media:samples): corre y se pausa fuera de pantalla. Si no (reemplazo
    // de la CI), el <video> se quita y queda el póster.
    const section = page.getByRole("region", { name: "Así nace un Bolik" });
    await page.waitForTimeout(1_000);
    const videoElement = section.locator("video");
    const playing =
      (await videoElement.count()) > 0 &&
      (await videoElement.evaluate((video: HTMLVideoElement) => !video.paused));
    if (playing) {
      await expect(section.getByRole("button", { name: "Pausar video" })).toBeVisible();
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await expect.poll(() => videoElement.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
    } else {
      await expect(videoElement).toHaveCount(0);
      await expect(section.locator("img").first()).toBeVisible();
    }
    expect(errors, "errores en la consola").toEqual([]);
  });
});

// Sin JavaScript (CLAUDE.md: todo contenido es visible sin JS): el h1, el logo y los CTA del hero, y el texto y los
// CTA de los cuatro capítulos están en el HTML; sin JS la sección de video queda sobre navy.
test.describe("hero y video sin JavaScript (BD-056, BD-057)", () => {
  test.use({ javaScriptEnabled: false });

  test("se ven el h1, sus CTA y los cuatro capítulos con sus CTA", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator(".welcome-mark")).toBeVisible();
    await expect(page.getByText("60 años · Hecho en Guatemala")).toBeVisible();
    await expect(
      page.locator("#hero-bienvenida").getByRole("link", { name: "Ver productos" }),
    ).toBeVisible();
    const section = page.getByRole("region", { name: "Así nace un Bolik" });
    await expect(section.getByRole("tabpanel")).toHaveCount(4);
    await expect(section.getByRole("heading", { level: 2 })).toHaveCount(4);
    await expect(section.locator("img")).toHaveCount(0);
    for (const name of ["Ver productos", "Kits escolares", "Ver bolígrafos", "Cotizar por mayor"]) {
      await expect(section.getByRole("tabpanel").getByRole("link", { name })).toBeVisible();
    }
  });
});
