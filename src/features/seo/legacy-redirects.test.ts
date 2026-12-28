import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { parseLegacyList } from "./legacy-check";
import {
  isCatalogTarget,
  LEGACY_CATEGORY_IDS,
  LEGACY_MENUS,
  LEGACY_PRODUCT_IDS,
  LEGACY_PRODUCTS,
  LEGACY_SAFE_TARGETS,
  resolveLegacy,
} from "./legacy-redirects";

function resolve(url: string) {
  const parsed = new URL(url, "https://www.bolik66.com");
  return resolveLegacy(parsed.pathname, parsed.searchParams);
}

/** Los destinos, o «410». */
function targets(url: string) {
  const result = resolve(url);
  if (!result) return null;
  return result.kind === "gone" ? "410" : result.targets;
}

describe("mapa del sitio Joomla (BD-094, docs/10 §6)", () => {
  it("la tabla de docs/10 §6", () => {
    expect(targets("/index.php/productos")).toEqual(["/productos"]);
    expect(targets("/index.php/boligrafos")).toEqual(["/productos/boligrafos", "/productos"]);
    expect(targets("/index.php/marcadores-de-pizarra")).toEqual([
      "/productos/marcadores",
      "/productos",
    ]);
    expect(targets("/index.php/marcadores-permanentes")).toEqual([
      "/productos/marcadores",
      "/productos",
    ]);
    expect(targets("/index.php/distribuidores")).toEqual(["/donde-comprar"]);
    expect(targets("/index.php/contactenos")).toEqual(["/contacto"]);
    expect(targets("/index.php/3-vision-y-mision")).toEqual(["/nuestra-historia"]);
    expect(targets("/index.php/articulos-publicitarios")).toEqual(["/empresas"]);
    expect(
      targets(
        "/index.php?option=com_virtuemart&view=productdetails&virtuemart_product_id=17&virtuemart_category_id=2&Itemid=163",
      ),
    ).toEqual(["/productos/boligrafos/bolik-ultra", "/productos/boligrafos", "/productos"]);
    expect(targets("/component/virtuemart/trio-ultra")).toEqual([
      "/productos/boligrafos/bolik-ultra",
      "/productos/boligrafos",
      "/productos",
    ]);
    expect(targets("/images/stories/virtuemart/product/284.jpg")).toBe("410");
  });

  it("«Estuche escolar» y las tablas van a su categoría, que cede al catálogo sin publicar", () => {
    expect(targets("/index.php/cepillos-dentales")).toEqual([
      "/productos/tablas-y-estuches",
      "/productos",
    ]);
    expect(targets("/index.php/component/virtuemart/tabla-shanon-63?Itemid=181")).toEqual([
      "/productos/tablas-y-estuches",
      "/productos",
    ]);
  });

  it("la portada: /index.php sin componente, con o sin barra final", () => {
    expect(targets("/index.php")).toEqual(["/"]);
    expect(targets("/index.php/")).toEqual(["/"]);
    expect(targets("/index.php?Itemid=101")).toEqual(["/"]);
  });

  it("ignora Itemid, mayúsculas, la barra final y las variantes de orden de las listas", () => {
    const pens = ["/productos/boligrafos", "/productos"];
    expect(targets("/index.php/boligrafos?Itemid=163")).toEqual(pens);
    expect(targets("/Index.php/Boligrafos/")).toEqual(pens);
    expect(targets("/index.php/boligrafos/by,product_name/dirDesc")).toEqual(pens);
    expect(targets("/index.php/boligrafos/by,%60p%60.product_sku/dirDesc")).toEqual(pens);
    expect(targets("/index.php/boligrafos/dirDesc")).toEqual(pens);
    expect(targets("/index.php/boligrafos/results,1-20")).toEqual(pens);
  });

  it("decodifica los acentos, en NFC o NFD", () => {
    const glue = [
      "/productos/pegamentos-y-silicon/silicon-liquido",
      "/productos/pegamentos-y-silicon",
      "/productos",
    ];
    expect(targets("/index.php/component/virtuemart/silic%C3%B3n-de-30-ml")).toEqual(glue);
    expect(targets("/index.php/component/virtuemart/SILIC%C3%93N-DE-30-ML?Itemid=168")).toEqual(
      glue,
    );
    expect(targets("/index.php/component/virtuemart/silico%CC%81n-de-30-ml")).toEqual(glue);
    // Una secuencia % rota no revienta: no coincide con nada.
    expect(targets("/index.php/component/virtuemart/%E0%A4%A")).toEqual(["/productos"]);
    expect(targets("/index.php/%E0%A4%A")).toBeNull();
    // Se decodifica cada segmento: «%2F» no parte uno, y uno roto no impide decodificar los demás.
    expect(targets("/index.php/component/virtuemart/trio%2Fultra")).toEqual(["/productos"]);
    expect(targets("/index.php/%E0%A4%A/3-vision-y-mision")).toEqual(["/nuestra-historia"]);
  });

  it("productos de VirtueMart: con alias, con «-detail», bajo un menú o por id", () => {
    const ultraFino = [
      "/productos/boligrafos/bolik-ultra-fino",
      "/productos/boligrafos",
      "/productos",
    ];
    expect(targets("/index.php/component/virtuemart/trio-ultrafino?Itemid=163")).toEqual(ultraFino);
    expect(targets("/component/virtuemart/trio-ultrafino-detail")).toEqual(ultraFino);
    expect(targets("/index.php/boligrafos/trio-ultrafino-detail")).toEqual(ultraFino);
    expect(
      targets("/index.php?option=com_virtuemart&view=productdetails&virtuemart_product_id=18"),
    ).toEqual(ultraFino);
    // Los marcadores de pizarra Bolik y los recargables tienen su ficha (BD-069, BD-078).
    expect(targets("/component/virtuemart/bolik-pizarra")).toEqual([
      "/productos/marcadores/marcador-de-pizarra-bolik",
      "/productos/marcadores",
      "/productos",
    ]);
    expect(targets("/component/virtuemart/bolik-pizarra-recargable")).toEqual([
      "/productos/marcadores/marcador-de-pizarra-bolik-recargable",
      "/productos/marcadores",
      "/productos",
    ]);
    expect(targets("/component/virtuemart/bolik-permanente-recargable")).toEqual([
      "/productos/marcadores/marcador-permanente-bolik-recargable-punta-biselada",
      "/productos/marcadores",
      "/productos",
    ]);
    // El metalizado y los dos estuches de lavables (BD-085); el lavable grueso aún no tiene ficha.
    for (const [alias, slug] of [
      ["piso-de-prueba", "marcador-metalizado-bolik"],
      ["estuche-bolik", "marcadores-lavables-bolik-punta-fina-12"],
      ["estuche-bolik-44", "marcadores-lavables-bolik-plus-12"],
    ])
      expect(targets(`/component/virtuemart/${alias}`), alias).toEqual([
        `/productos/marcadores/${slug}`,
        "/productos/marcadores",
        "/productos",
      ]);
    expect(targets("/index.php/marcadores-metalizados")).toEqual([
      "/productos/marcadores/marcador-metalizado-bolik",
      "/productos/marcadores",
      "/productos",
    ]);
    expect(targets("/component/virtuemart/caja-bolik-lavables-2")).toEqual([
      "/productos/marcadores",
      "/productos",
    ]);
    // De colores, no el de grafito (BD-068: el tubo de 12 triangulares).
    expect(
      targets("/index.php?option=com_virtuemart&view=productdetails&virtuemart_product_id=24"),
    ).toEqual([
      "/productos/lapices-y-lapices-de-colores/lapices-de-colores-triangulares-12",
      "/productos/lapices-y-lapices-de-colores",
      "/productos",
    ]);
  });

  it("categorías de VirtueMart por id, y lo que no conoce de VirtueMart, al catálogo", () => {
    expect(
      targets(
        "/index.php?option=com_virtuemart&view=category&virtuemart_category_id=30&virtuemart_manufacturer_id=0&Itemid=1",
      ),
    ).toEqual(["/productos/marcadores", "/productos"]);
    expect(
      targets(
        "/index.php?option=com_virtuemart&view=productdetails&virtuemart_product_id=999&virtuemart_category_id=17",
      ),
    ).toEqual(["/productos/pegamentos-y-silicon", "/productos"]);
    expect(
      targets("/index.php?option=com_virtuemart&view=category&virtuemart_category_id=999"),
    ).toEqual(["/productos"]);
    expect(targets("/index.php?option=com_virtuemart&view=cart")).toEqual(["/productos"]);
    expect(targets("/index.php/component/virtuemart/no-existe")).toEqual(["/productos"]);
    expect(targets("/component/virtuemart")).toEqual(["/productos"]);
  });

  it("artículos, «Visión y misión» bajo cualquier menú y el formulario de contacto", () => {
    expect(targets("/index.php/component/content/?id=6&Itemid=110")).toEqual(["/nuestra-historia"]);
    expect(targets("/index.php?option=com_content&view=article&id=3")).toEqual([
      "/nuestra-historia",
    ]);
    expect(targets("/index.php/catalogo-2/2-uncategorised/3-vision-y-mision")).toEqual([
      "/nuestra-historia",
    ]);
    expect(targets("/index.php/distribuidores/2-uncategorised/3-vision-y-mision")).toEqual([
      "/nuestra-historia",
    ]);
    expect(targets("/index.php?option=com_visforms&view=visforms&id=1")).toEqual(["/contacto"]);
  });

  it("un menú conocido con algo más detrás va al menú", () => {
    expect(targets("/index.php/catalogo-2/2/3")).toEqual(["/escuelas"]);
    expect(targets("/index.php/productos-nuevos/productos-nuevos")).toEqual(["/productos"]);
  });

  it("imágenes y archivos de Joomla: 410; el catálogo en PDF va al catálogo", () => {
    expect(targets("/images/carrousel/goma.jpg")).toBe("410");
    expect(targets("/images/stories/virtuemart/product/Bolik%20Economico.jpg")).toBe("410");
    expect(targets("/components/com_visforms/captcha/images/refresh.gif")).toBe("410");
    expect(targets("/plugins/system/vmwwmzoompro/images/zoom-icon.png")).toBe("410");
    expect(targets("/templates/bolik/css/template.css")).toBe("410");
    expect(targets("/images/catalogo.pdf")).toEqual(["/productos"]);
    expect(targets("/Images/Catalogo.PDF")).toEqual(["/productos"]);
  });

  it("lo que no es de Joomla, o no conoce, sigue su camino (tabla Redirect o 404)", () => {
    expect(resolve("/")).toBeNull();
    expect(resolve("/productos")).toBeNull();
    expect(resolve("/productos/boligrafos/bolik-ultra")).toBeNull();
    expect(resolve("/imagenes/algo.jpg")).toBeNull();
    expect(resolve("/index.php/no-existe")).toBeNull();
    expect(resolve("/index.php?option=com_users&view=login")).toBeNull();
    expect(resolve("/index.php/component/users/login")).toBeNull();
  });

  it("el último destino de cada entrada es una página fija; los demás son del catálogo", () => {
    // Una categoría puede no estar publicada (el perfil prod de la semilla despublica las que no
    // tienen productos reales): nunca es el último destino.
    const lists = [...Object.values(LEGACY_MENUS), ...Object.values(LEGACY_PRODUCTS)];
    for (const list of lists) {
      expect(LEGACY_SAFE_TARGETS.has(list.at(-1)!), list.join(" | ")).toBe(true);
      expect(isCatalogTarget(list.at(-1)!), list.join(" | ")).toBe(false);
      for (const target of list.slice(0, -1)) expect(isCatalogTarget(target), target).toBe(true);
      for (const target of list) expect(target).toMatch(/^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+)*)?$/);
    }
  });

  it("los ids de VirtueMart apuntan a alias y menús del mapa", () => {
    for (const alias of Object.values(LEGACY_PRODUCT_IDS))
      expect(LEGACY_PRODUCTS[alias]).toBeTruthy();
    for (const menu of Object.values(LEGACY_CATEGORY_IDS)) expect(LEGACY_MENUS[menu]).toBeTruthy();
  });

  it("cada URL rastreada del sitio viejo tiene respuesta (scripts/data/joomla-urls.txt)", () => {
    const list = parseLegacyList(
      readFileSync(path.join(process.cwd(), "scripts/data/joomla-urls.txt"), "utf8"),
    );
    expect(list.length).toBeGreaterThan(400);
    const unknown = list.filter((url) => resolve(url) === null);
    expect(unknown).toEqual([]);
    // Las páginas redirigen; solo las imágenes y archivos dan 410.
    for (const url of list) {
      const gone = targets(url) === "410";
      expect(gone, url).toBe(/^\/(images|components|plugins)\//.test(url) && !url.endsWith(".pdf"));
    }
  });

  it("cada alias, menú e id rastreados están en el mapa (no caen al destino genérico)", () => {
    const list = parseLegacyList(
      readFileSync(path.join(process.cwd(), "scripts/data/joomla-urls.txt"), "utf8"),
    );
    const missing: string[] = [];
    for (const raw of list) {
      const url = new URL(raw, "https://www.bolik66.com");
      const alias = /\/component\/virtuemart\/([^/]+)$/.exec(url.pathname)?.[1];
      if (alias) {
        const key = decodeURIComponent(alias).normalize("NFC").toLowerCase();
        if (!LEGACY_PRODUCTS[key] && !LEGACY_PRODUCTS[key.replace(/-detail$/, "")]) {
          missing.push(raw);
        }
      }
      const productId = url.searchParams.get("virtuemart_product_id");
      if (productId && !LEGACY_PRODUCT_IDS[productId]) missing.push(raw);
      const categoryId = url.searchParams.get("virtuemart_category_id");
      if (categoryId && !LEGACY_CATEGORY_IDS[categoryId]) missing.push(raw);
      const menu = /^\/index\.php\/([^/]+)/.exec(url.pathname)?.[1];
      if (menu && menu !== "component" && !LEGACY_MENUS[menu]) missing.push(raw);
    }
    expect(missing).toEqual([]);
    // Ningún alias del mapa en NFD: no coincidiría con la URL, que se decodifica en NFC.
    for (const alias of Object.keys(LEGACY_PRODUCTS)) expect(alias).toBe(alias.normalize("NFC"));
  });
});
