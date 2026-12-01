import { readFileSync } from "node:fs";
import path from "node:path";
import { checkLegacyUrls, parseLegacyList } from "../../src/features/seo/legacy-check";
import type { TestInfo } from "@playwright/test";
import { expect, test } from "./helpers";

// Redirecciones del sitio Joomla (BD-094, docs/10 §6 y docs/13): cada URL rastreada del sitio viejo
// (scripts/data/joomla-urls.txt) contra el build, con la misma comprobación que
// `pnpm check:redirects`: 301 en un solo salto a un destino del mapa que responde 200, o 410 las
// imágenes. Location sale con la URL pública del sitio, que aquí no es la del servidor de prueba:
// se sigue la ruta en este mismo servidor.

const LIST = parseLegacyList(
  readFileSync(path.join(process.cwd(), "scripts/data/joomla-urls.txt"), "utf8"),
);

/** Una sola vez: son peticiones HTTP, no dependen del dispositivo. */
function onlyOnce(testInfo: TestInfo) {
  test.skip(testInfo.project.name !== "escritorio", "solo peticiones HTTP");
}

test.describe("redirecciones del sitio Joomla (BD-094)", () => {
  test("cada URL del sitio viejo: 301 en un salto a una página con 200, o 410", async ({
    baseURL,
  }, testInfo) => {
    onlyOnce(testInfo);
    test.setTimeout(180_000);
    const results = await checkLegacyUrls(LIST, { base: baseURL!, checkOrigin: false });
    expect(results.filter((result) => !result.ok)).toEqual([]);
    expect(results.length).toBeGreaterThan(400);
  });

  test("la ficha publicada gana a su categoría; una categoría sin publicar cede al catálogo", async ({
    request,
  }, testInfo) => {
    onlyOnce(testInfo);
    const target = async (url: string) => {
      const response = await request.get(url, { maxRedirects: 0 });
      expect(response.status(), url).toBe(301);
      return new URL(response.headers().location!, response.url());
    };
    // El Bolik Ultra tiene ficha publicada; conserva las utm_* y quita el Itemid.
    const ultra = await target(
      "/index.php/component/virtuemart/trio-ultra?Itemid=163&utm_source=boletin",
    );
    expect(`${ultra.pathname}${ultra.search}`).toBe(
      "/productos/boligrafos/bolik-ultra?utm_source=boletin",
    );
    // «Tablas con clip y estuches» no está publicada todavía (BD-039).
    expect((await target("/index.php/cepillos-dentales")).pathname).toBe("/productos");
    // Por id de VirtueMart y con acentos.
    expect(
      (
        await target(
          "/index.php?option=com_virtuemart&view=productdetails&virtuemart_product_id=42",
        )
      ).pathname,
    ).toBe("/productos/marcadores/marcador-fluorescente");
    expect((await target("/index.php/component/virtuemart/silic%C3%B3n-de-30-ml")).pathname).toBe(
      "/productos/pegamentos-y-silicon/silicon-liquido",
    );
  });

  test("una URL vieja que el mapa no conoce da la 404", async ({ request }, testInfo) => {
    onlyOnce(testInfo);
    const response = await request.get("/index.php/no-existe", { maxRedirects: 0 });
    expect(response.status()).toBe(404);
  });
});
