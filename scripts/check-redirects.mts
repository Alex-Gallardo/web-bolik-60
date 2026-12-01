// pnpm check:redirects [--base https://staging.bolik66.com] (BD-094, docs/10 §6 y docs/16): pide
// cada URL del sitio Joomla (scripts/data/joomla-urls.txt) y comprueba que las páginas den 301 en
// un solo salto, al mismo sitio y a un destino del mapa que responda 200, y que las imágenes y
// archivos de Joomla den 410. Sin --base usa NEXT_PUBLIC_SITE_URL (lee los .env como `next dev`).
// Sale con código 1 si alguna falla.
import { readFileSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import nextEnv from "@next/env";
import { checkLegacyUrls, parseLegacyList } from "../src/features/seo/legacy-check";

nextEnv.loadEnvConfig(process.cwd(), process.env.NODE_ENV !== "production", {
  info: () => {},
  error: console.error,
});

function fail(message: string): never {
  console.error(`✖ ${message}`);
  process.exit(1);
}

const args = (() => {
  try {
    return parseArgs({ options: { base: { type: "string" } }, strict: true });
  } catch (error) {
    fail(
      `Argumento no reconocido (${(error as Error).message}). Uso: pnpm check:redirects [--base <url>].`,
    );
  }
})();

const base = args.values.base ?? process.env.NEXT_PUBLIC_SITE_URL;
if (!base || !URL.canParse(base)) {
  fail("Falta la URL del sitio: pásala con --base o define NEXT_PUBLIC_SITE_URL.");
}

const list = parseLegacyList(
  readFileSync(path.join(import.meta.dirname, "data", "joomla-urls.txt"), "utf8"),
);
console.log(`Comprobando ${list.length} URLs del sitio Joomla contra ${new URL(base).origin}…`);
const results = await checkLegacyUrls(list, { base, checkOrigin: true });
const failed = results.filter((result) => !result.ok);
for (const result of failed) console.error(`✖ ${result.path}: ${result.detail}`);
const gone = results.filter((result) => result.ok && result.detail === "410").length;
console.log(
  `${results.length - failed.length} de ${results.length} bien (${results.length - failed.length - gone} con 301 y ${gone} con 410).`,
);
if (failed.length > 0) process.exit(1);
