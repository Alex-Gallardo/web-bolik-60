import AxeBuilder from "@axe-core/playwright";
import {
  test as base,
  expect,
  type APIRequestContext,
  type Page,
  type TestInfo,
} from "@playwright/test";

import { SPLASH_KEY } from "../../src/lib/splash";

/** Clave de sessionStorage con la que el splash (BD-043) sabe que ya se mostró en la sesión. */
export { SPLASH_KEY };

/** Marca el splash como ya visto antes de que cargue la página (docs/13 §2). */
export async function skipSplash(page: Page) {
  await page.addInitScript((key) => window.sessionStorage.setItem(key, "1"), SPLASH_KEY);
}

/**
 * Avisos de consola conocidos que no son errores de la página. Cada uno dice cuándo se quita.
 * - Safari avisa que la CSP Report-Only no tiene `report-to`: se resuelve en BD-142.
 */
const KNOWN_CONSOLE_ERRORS = [/delivered in report-only mode, but does not specify a 'report-to'/];

/**
 * Junta los errores de consola y las excepciones de la página desde este momento (llamar antes
 * de `page.goto`). Al final de la prueba: `expect(errors).toEqual([])`.
 */
export function collectConsoleErrors(page: Page): string[] {
  const errors: string[] = [];
  const add = (text: string) => {
    if (!KNOWN_CONSOLE_ERRORS.some((known) => known.test(text))) errors.push(text);
  };
  page.on("console", (msg) => {
    if (msg.type() === "error") add(msg.text());
  });
  page.on("pageerror", (error) => add(error.message));
  return errors;
}

/**
 * Espera a que terminen las animaciones y transiciones de CSS que tienen fin (las entradas del hero,
 * BD-057); las infinitas (los bucles decorativos) siguen. Tope de 5 s por si alguna está en pausa.
 */
export async function waitForEntranceAnimations(page: Page) {
  await page.evaluate(() =>
    Promise.race([
      Promise.all(
        document
          .getAnimations()
          .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity)
          .map((a) => a.finished.catch(() => undefined)),
      ),
      new Promise((resolve) => setTimeout(resolve, 5000)),
    ]),
  );
}

/** Impactos de axe que fallan la prueba (docs/13: 0 violaciones serias o críticas). */
const BLOCKING_IMPACTS = new Set(["serious", "critical"]);

/**
 * Revisa la página con axe (WCAG 2.0 y 2.1, niveles A y AA). Adjunta el resultado completo al
 * reporte y falla solo con violaciones serias o críticas, nombrando la regla y los nodos.
 */
export async function expectNoA11yViolations(page: Page, testInfo: TestInfo = test.info()) {
  // Reveals (BD-044): se analiza el estado final. A media transición la opacidad baja el contraste
  // medido y el resultado dependería de cuándo corre axe.
  await page.addStyleTag({ content: "[data-reveal] { transition: none !important; }" });
  await page.evaluate(() =>
    document
      .querySelectorAll("[data-reveal]")
      .forEach((el) => el.setAttribute("data-revealed", "")),
  );
  // Lo mismo con las entradas animadas (los botones del hero): bajo carga, axe corría a media
  // entrada y medía el contraste con la opacidad todavía baja.
  await waitForEntranceAnimations(page);
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  await testInfo.attach("axe", {
    body: JSON.stringify(results.violations, null, 2),
    contentType: "application/json",
  });
  const blocking = results.violations
    .filter((v) => v.impact && BLOCKING_IMPACTS.has(v.impact))
    .map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  expect(blocking, "violaciones de accesibilidad serias o críticas").toEqual([]);
}

type Options = {
  /** `true` en la prueba del splash: no se salta. */
  showSplash: boolean;
};

/**
 * `test` de las pruebas E2E: salta el splash en todas, salvo con `test.use({ showSplash: true })`.
 * Importa `test` y `expect` de aquí, no de @playwright/test.
 */
export const test = base.extend<Options>({
  showSplash: [false, { option: true }],
  page: async ({ page, showSplash }, use) => {
    if (!showSplash) await skipSplash(page);
    await use(page);
  },
});

export { expect };

/**
 * Las rutas de cada página del sitemap, sin el dominio (NEXT_PUBLIC_SITE_URL puede no ser el de
 * la prueba). Cada `<loc>` debe ser absoluta.
 */
export async function sitemapPaths(request: APIRequestContext): Promise<string[]> {
  const response = await request.get("/sitemap.xml");
  expect(response.status()).toBe(200);
  const urls = [...(await response.text()).matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) =>
    m[1]!.replace(/&amp;/g, "&"),
  );
  for (const url of urls) expect(url, url).toMatch(/^https?:\/\//);
  return urls.map((url) => new URL(url).pathname);
}
