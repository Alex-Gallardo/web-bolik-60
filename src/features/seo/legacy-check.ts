import { resolveLegacy } from "./legacy-redirects";

/**
 * Comprobación de las URLs del sitio Joomla (BD-094, docs/10 §6), la misma para
 * `pnpm check:redirects` (contra staging o producción) y para la E2E (contra el build local):
 * - una página: 301 en un solo salto al primer destino del mapa que existe (ninguno anterior
 *   responde 200), y el destino responde 200;
 * - una imagen o archivo de Joomla: 410.
 */

export type LegacyCheck = { path: string; ok: boolean; detail: string };

export type LegacyCheckOptions = {
  /** Origen del sitio que se prueba (https://staging.bolik66.com). */
  base: string;
  fetch?: typeof fetch;
  /**
   * Exige que el 301 apunte al mismo origen que `base`. Sí contra staging y producción (si el
   * Location fuera otro, se estaría probando otro sitio); no contra el build local, cuya URL
   * pública no es la del servidor de prueba.
   */
  checkOrigin?: boolean;
};

/** Las rutas de la lista (scripts/data/joomla-urls.txt): una por línea, sin vacías ni «#». */
export function parseLegacyList(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"));
}

async function request(fetcher: typeof fetch, url: URL) {
  const response = await fetcher(url, {
    redirect: "manual",
    signal: AbortSignal.timeout(20_000),
  });
  await response.body?.cancel();
  return response;
}

export async function checkLegacyUrl(
  path: string,
  { base, fetch: fetcher = fetch, checkOrigin = true }: LegacyCheckOptions,
): Promise<LegacyCheck> {
  const url = new URL(path, base);
  const expected = resolveLegacy(url.pathname, url.searchParams);
  if (!expected) return { path, ok: false, detail: "el mapa no la conoce" };
  try {
    const response = await request(fetcher, url);
    if (expected.kind === "gone") {
      return response.status === 410
        ? { path, ok: true, detail: "410" }
        : { path, ok: false, detail: `${response.status}, se esperaba 410` };
    }
    if (response.status !== 301) {
      return { path, ok: false, detail: `${response.status}, se esperaba 301` };
    }
    const location = response.headers.get("location");
    if (!location) return { path, ok: false, detail: "301 sin Location" };
    const target = new URL(location, url);
    if (checkOrigin && target.origin !== url.origin) {
      return { path, ok: false, detail: `301 a otro sitio: ${target.origin}` };
    }
    const chosen = expected.targets.indexOf(target.pathname);
    if (chosen === -1) {
      return { path, ok: false, detail: `301 a ${target.pathname}, fuera del mapa` };
    }
    // El primero que existe: una ficha publicada gana a su categoría, y esta al catálogo.
    for (const preferred of expected.targets.slice(0, chosen)) {
      const earlier = await request(fetcher, new URL(preferred, base));
      if (earlier.status === 200) {
        // Una ficha o categoría publicada que el proxy no usó.
        return { path, ok: false, detail: `301 a ${target.pathname}, pero ${preferred} existe` };
      }
    }
    const final = await request(fetcher, new URL(`${target.pathname}${target.search}`, base));
    return final.status === 200
      ? { path, ok: true, detail: `301 → ${target.pathname}` }
      : { path, ok: false, detail: `301 → ${target.pathname}, que responde ${final.status}` };
  } catch (error) {
    return { path, ok: false, detail: `sin respuesta (${(error as Error).message})` };
  }
}

/** Corre las comprobaciones de varias en varias (sin saturar el servidor). */
export async function checkLegacyUrls(
  paths: string[],
  options: LegacyCheckOptions & { concurrency?: number },
): Promise<LegacyCheck[]> {
  const results: LegacyCheck[] = new Array(paths.length);
  let next = 0;
  const worker = async () => {
    while (next < paths.length) {
      const index = next++;
      results[index] = await checkLegacyUrl(paths[index]!, options);
    }
  };
  await Promise.all(Array.from({ length: options.concurrency ?? 4 }, worker));
  return results;
}
