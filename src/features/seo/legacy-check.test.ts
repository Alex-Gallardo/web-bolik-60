import { describe, expect, it, vi } from "vitest";
import { checkLegacyUrl, checkLegacyUrls, parseLegacyList } from "./legacy-check";

const BASE = "https://staging.bolik66.com";

/** Un servidor de mentira: ruta → [estado, Location]. */
function server(routes: Record<string, [number, string?]>) {
  return vi.fn(async (input: URL | RequestInfo) => {
    const url = new URL(String(input));
    const [status, location] = routes[`${url.pathname}${url.search}`] ?? [404];
    return new Response(status === 301 || status === 200 ? "x" : null, {
      status,
      headers: location ? { location } : {},
    });
  }) as unknown as typeof fetch;
}

describe("check:redirects (BD-094)", () => {
  it("lee la lista sin vacías ni comentarios", () => {
    expect(parseLegacyList("# encabezado\n\n/index.php\r\n  /images/a.jpg  \n")).toEqual([
      "/index.php",
      "/images/a.jpg",
    ]);
  });

  it("una página bien: 301 en un salto al destino del mapa, que responde 200", async () => {
    const fetcher = server({
      "/index.php/boligrafos": [301, `${BASE}/productos/boligrafos`],
      "/productos/boligrafos": [200],
    });
    expect(await checkLegacyUrl("/index.php/boligrafos", { base: BASE, fetch: fetcher })).toEqual({
      path: "/index.php/boligrafos",
      ok: true,
      detail: "301 → /productos/boligrafos",
    });
  });

  it("acepta cualquiera de los destinos de la lista (la ficha o su categoría)", async () => {
    const fetcher = server({
      "/component/virtuemart/trio-ultra": [301, `${BASE}/productos/boligrafos`],
      "/productos/boligrafos": [200],
    });
    const result = await checkLegacyUrl("/component/virtuemart/trio-ultra", {
      base: BASE,
      fetch: fetcher,
    });
    expect(result.ok).toBe(true);
  });

  it("falla si se saltó un destino anterior que sí existe (la ficha publicada gana)", async () => {
    const fetcher = server({
      "/component/virtuemart/trio-ultra": [301, `${BASE}/productos/boligrafos`],
      "/productos/boligrafos/bolik-ultra": [200],
      "/productos/boligrafos": [200],
    });
    expect(
      (await checkLegacyUrl("/component/virtuemart/trio-ultra", { base: BASE, fetch: fetcher }))
        .detail,
    ).toBe("301 a /productos/boligrafos, pero /productos/boligrafos/bolik-ultra existe");
  });

  it("falla con otro estado, sin Location, fuera del mapa, a otro sitio o con destino roto", async () => {
    const check = (routes: Record<string, [number, string?]>, checkOrigin = true) =>
      checkLegacyUrl("/index.php/boligrafos", { base: BASE, fetch: server(routes), checkOrigin });

    expect((await check({ "/index.php/boligrafos": [302, "/productos/boligrafos"] })).detail).toBe(
      "302, se esperaba 301",
    );
    expect((await check({ "/index.php/boligrafos": [301] })).detail).toBe("301 sin Location");
    expect((await check({ "/index.php/boligrafos": [301, "/empresas"] })).detail).toBe(
      "301 a /empresas, fuera del mapa",
    );
    const elsewhere = {
      "/index.php/boligrafos": [301, "https://www.bolik66.com/productos/boligrafos"],
      "/productos/boligrafos": [200],
    } satisfies Record<string, [number, string?]>;
    expect((await check(elsewhere)).detail).toBe("301 a otro sitio: https://www.bolik66.com");
    // Contra el build local no se mira el origen: se pide la ruta al servidor de prueba.
    expect((await check(elsewhere, false)).ok).toBe(true);
    expect(
      (
        await check({
          "/index.php/boligrafos": [301, "/productos/boligrafos"],
          "/productos/boligrafos": [301, "/otra"],
        })
      ).detail,
    ).toBe("301 → /productos/boligrafos, que responde 301");
  });

  it("imágenes: 410; lo que el mapa no conoce o no responde, falla", async () => {
    const fetcher = server({ "/images/a.jpg": [410], "/images/b.jpg": [404] });
    expect(
      await checkLegacyUrls(["/images/a.jpg", "/images/b.jpg", "/index.php/nada"], {
        base: BASE,
        fetch: fetcher,
        concurrency: 2,
      }),
    ).toEqual([
      { path: "/images/a.jpg", ok: true, detail: "410" },
      { path: "/images/b.jpg", ok: false, detail: "404, se esperaba 410" },
      { path: "/index.php/nada", ok: false, detail: "el mapa no la conoce" },
    ]);
    const down = vi.fn(async () => {
      throw new Error("ECONNREFUSED");
    }) as unknown as typeof fetch;
    expect((await checkLegacyUrl("/images/a.jpg", { base: BASE, fetch: down })).detail).toBe(
      "sin respuesta (ECONNREFUSED)",
    );
  });
});
