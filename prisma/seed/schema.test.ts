// @vitest-environment node
import { describe, expect, it } from "vitest";
import { QUOTE_LIMITS } from "@/lib/constants";
import { isInternalUpc } from "@/lib/gtin";
import { rawSeedData } from "./data";
import { seedDataSchema } from "./schema";

/** Una copia de los JSON del seed para alterarla sin tocar la original. */
const copy = () => structuredClone(rawSeedData) as Record<string, unknown> & typeof rawSeedData;

const problems = (data: unknown) =>
  seedDataSchema.safeParse(data).error?.issues.map((issue) => issue.message) ?? [];

describe("fotos del seed (BD-097, docs/10 §8)", () => {
  it("los JSON actuales cumplen: alt descriptivo y claves desde el slug", () => {
    expect(problems(rawSeedData)).toEqual([]);
  });

  it("un alt que es nombre de archivo o «foto 1» no pasa", () => {
    const data = copy();
    (data.media as { alt: string }[])[0]!.alt = "IMG_4521.jpg";
    (data.media as { alt: string }[])[1]!.alt = "foto 1";
    expect(problems(data).filter((m) => /texto alternativo/.test(m))).toHaveLength(2);
  });

  it("una foto de producto cuya clave no empieza con el slug del producto no pasa", () => {
    const data = copy();
    const products = data.products as { slug: string; images: { mediaKey: string }[] }[];
    const ultra = products.find((p) => p.slug === "bolik-ultra")!;
    const fino = products.find((p) => p.slug === "bolik-ultra-fino")!;
    // Clave válida en media.json, pero de otro producto.
    ultra.images[0]!.mediaKey = fino.images[0]!.mediaKey;
    expect(problems(data)).toContain(
      `la foto ${fino.images[0]!.mediaKey} debe empezar con products/bolik-ultra-`,
    );
  });
});

describe("fotos reales del catálogo (BD-068, BD-069)", () => {
  type Product = {
    slug: string;
    sample?: boolean;
    safetyWarning?: string;
    variants: { sku: string; colorKey: string; barcode: string | null }[];
    packagings?: { code: string; unitsPerPack: number }[];
    images?: { mediaKey: string; kind: string; colorKey?: string }[];
  };
  const products = rawSeedData.products as Product[];
  const media = rawSeedData.media as { key: string; sample?: boolean }[];
  const photos = media.filter((m) => m.key.startsWith("products/"));

  it("las fotos de producto son las reales de Mercadeo y cada una la usa un solo producto", () => {
    expect(photos).toHaveLength(117);
    expect(photos.every((m) => !m.sample)).toBe(true);
    const used = products.flatMap((p) => (p.images ?? []).map((image) => image.mediaKey));
    expect(used.toSorted()).toEqual(photos.map((m) => m.key).toSorted());
  });

  it("los bolígrafos y marcadores traen sus fotos por color; el Hot Color, sus 5 colores", () => {
    const hot = products.find((p) => p.slug === "bolik-ultra-hot-color")!;
    expect(hot.variants.map((v) => v.colorKey)).toEqual([
      "morado",
      "naranja",
      "rosado",
      "turquesa",
      "verde",
    ]);
    for (const slug of [
      "bolik-ultra",
      "bolik-ultra-fino",
      "bolik-ultra-hot-color",
      "marcador-permanente-bolik-punta-biselada",
      "marcador-permanente-bolik-punta-redonda",
      "marcador-de-pizarra-bolik",
      "marcador-de-pizarra-bolik-recargable",
      "marcador-permanente-bolik-recargable-punta-biselada",
      "marcador-permanente-bolik-punta-fina",
      "marcador-metalizado-bolik",
    ]) {
      const product = products.find((p) => p.slug === slug)!;
      for (const { colorKey } of product.variants) {
        const kinds = product.images!.filter((i) => i.colorKey === colorKey).map((i) => i.kind);
        expect(kinds, `${slug} ${colorKey}`).toContain("main");
      }
    }
  });

  it("con varios colores, la clave de cada foto dice el suyo", () => {
    for (const { slug, variants, images = [] } of products) {
      if (variants.length < 2) continue;
      for (const { mediaKey, colorKey } of images)
        expect(mediaKey.startsWith(`products/${slug}-${colorKey}-`), mediaKey).toBe(true);
    }
  });

  it("el crayón Jumbo y el marcador de pizarra llevan los datos de su ficha del catálogo (BD-069)", () => {
    const data = (slug: string) => {
      const { variants, packagings } = products.find((p) => p.slug === slug)!;
      return {
        barcodes: variants.map((v) => [v.colorKey, v.barcode]),
        packs: packagings!.map((p) => [p.code, p.unitsPerPack]),
      };
    };
    expect(data("crayon-de-cera-jumbo")).toEqual({
      barcodes: [["surtido", "759364663832"]],
      packs: [
        ["caja", 1],
        ["fardo", 72],
      ],
    });
    expect(data("marcador-de-pizarra-bolik")).toEqual({
      barcodes: [
        ["negro", "759364662231"],
        ["azul", "759364664488"],
        ["rojo", "759364664495"],
        ["verde", "759364664501"],
      ],
      packs: [
        ["cajilla12", 12],
        ["fardo", 576],
      ],
    });
  });

  it("los marcadores Bolik llevan la advertencia de seguridad", () => {
    const markers = products.filter((p) =>
      /^marcador-(permanente|de-pizarra|metalizado)-bolik/.test(p.slug),
    );
    expect(markers).toHaveLength(7);
    for (const p of markers)
      expect(p.safetyWarning, p.slug).toMatch(/fuera del alcance de los niños/);
    // Los lavables son para niños: su estuche pide supervisión, no alejarlos (BD-085).
    const washable = products.filter((p) => p.slug.startsWith("marcadores-lavables-bolik"));
    expect(washable).toHaveLength(2);
    for (const p of washable) expect(p.safetyWarning, p.slug).toMatch(/supervisión de un adulto/);
  });

  it("los marcadores permanentes traen la caja de cada color, salvo la verde de punta redonda (BD-069)", () => {
    const boxes = (slug: string) =>
      products
        .find((p) => p.slug === slug)!
        .images!.filter((i) => i.kind === "pack")
        .map((i) => i.colorKey);
    expect(boxes("marcador-permanente-bolik-punta-biselada")).toEqual([
      "negro",
      "azul",
      "rojo",
      "verde",
    ]);
    // Mercadeo mandó la caja verde biselada en la carpeta de punta redonda: falta la suya.
    expect(boxes("marcador-permanente-bolik-punta-redonda")).toEqual(["negro", "azul", "rojo"]);
  });

  it("los marcadores recargables: cuatro colores con marcador, punta y caja; de ejemplo y sin código de barras (BD-078)", () => {
    expect(products.some((p) => p.slug === "marcador-recargable")).toBe(false);
    for (const slug of [
      "marcador-de-pizarra-bolik-recargable",
      "marcador-permanente-bolik-recargable-punta-biselada",
    ]) {
      const product = products.find((p) => p.slug === slug)!;
      expect(product.sample, slug).toBe(true);
      expect(product.variants.map((v) => v.colorKey)).toEqual(["negro", "azul", "rojo", "verde"]);
      // Las fichas F15 y F16 no traen los códigos y no se inventan: llegan con BD-039.
      expect(product.variants.every((v) => v.sku.startsWith("EJ-") && !v.barcode)).toBe(true);
      expect(product.packagings!.map((p) => [p.code, p.unitsPerPack])).toEqual([
        ["cajilla12", 12],
        ["fardo", 720],
      ]);
      for (const { colorKey } of product.variants) {
        const kinds = product.images!.filter((i) => i.colorKey === colorKey).map((i) => i.kind);
        // Mercadeo no mandó la caja azul del permanente.
        const hasBox = !(slug.includes("permanente") && colorKey === "azul");
        expect(kinds, `${slug} ${colorKey}`).toEqual([
          "main",
          "detail",
          ...(hasBox ? ["pack"] : []),
        ]);
      }
    }
  });

  it("punta fina, metalizado y lavables: tomas, empaques y códigos de barras (BD-085)", () => {
    const data = (slug: string) => {
      const p = products.find((product) => product.slug === slug)!;
      expect(p.sample, slug).toBe(true);
      expect(
        p.variants.every((v) => v.sku.startsWith("EJ-")),
        slug,
      ).toBe(true);
      for (const { colorKey } of p.variants)
        expect(
          p.images!.filter((i) => i.colorKey === colorKey).map((i) => i.kind),
          `${slug} ${colorKey}`,
        ).toEqual(["main", "detail", "pack"]);
      return {
        barcodes: p.variants.map((v) => [v.colorKey, v.barcode]),
        packs: p.packagings!.map((k) => [k.code, k.unitsPerPack]),
      };
    };
    expect(data("marcador-permanente-bolik-punta-fina")).toEqual({
      barcodes: [
        ["negro", "759364663191"],
        ["azul", "759364664136"],
        ["rojo", "759364664143"],
        ["verde", "759364664150"],
      ],
      packs: [
        ["cajilla12", 12],
        ["fardo", 864],
      ],
    });
    const metallic = data("marcador-metalizado-bolik");
    // De ejemplo (decisión del usuario): UPC de uso interno, nunca con el prefijo de Bolik.
    expect(metallic.barcodes.map(([color]) => color)).toEqual(["dorado", "plateado"]);
    expect(metallic.barcodes.every(([, code]) => isInternalUpc(code!))).toBe(true);
    expect(metallic.packs).toEqual([
      ["cajilla12", 12],
      ["fardo", 480],
    ]);
    const packs = [
      ["estuche", 1],
      ["fardo", 144],
    ];
    expect(data("marcadores-lavables-bolik-punta-fina-12")).toEqual({
      barcodes: [["surtido", "759364662064"]],
      packs,
    });
    expect(data("marcadores-lavables-bolik-plus-12")).toEqual({
      barcodes: [["surtido", "759364664129"]],
      packs,
    });
  });

  it("los productos nuevos son de ejemplo (sin código SAP) con los códigos de barras del catálogo", () => {
    const added = [
      "bolik-ultra-hot-color",
      "bolik-284",
      "bolik-comfort-284",
      "bolik-triangular",
      "bolik-eco-triangular",
      "lapices-de-colores-largos-24",
      "lapices-de-colores-cortos-12",
      "lapices-de-colores-triangulares-12",
      "crayones-de-cera-triangulares-12",
      "marcador-permanente-bolik-punta-biselada",
      "marcador-permanente-bolik-punta-redonda",
      "crayon-de-cera-jumbo",
      "marcador-de-pizarra-bolik",
    ].map((slug) => products.find((p) => p.slug === slug)!);
    expect(added.every((p) => p.sample)).toBe(true);
    expect(added.flatMap((p) => p.variants).every((v) => v.sku.startsWith("EJ-"))).toBe(true);
    expect(added.flatMap((p) => p.variants).every((v) => v.barcode?.startsWith("759364"))).toBe(
      true,
    );
  });
});

describe("ajustes de /mayoreo (BD-106)", () => {
  type Settings = Record<string, string>;
  const zone = (departments: string[]) =>
    JSON.stringify([{ zone: "Norte", name: "María Caal", departments }]);

  it("un producto que no existe en wholesale_products no pasa", () => {
    const data = copy();
    (data.settings as Settings).wholesale_products = "bolik-ultra,no-existe";
    expect(problems(data)).toContain("producto no-existe no existe");
  });

  it("los ejecutivos: JSON válido y departamentos que existen", () => {
    const data = copy();
    (data.settings as Settings).sales_executives = zone(["peten", "atlantida"]);
    expect(problems(data)).toContain("departamento atlantida no existe");
    (data.settings as Settings).sales_executives = "[{ zone: 'Norte' }]";
    expect(problems(data)).toContain("JSON de ejecutivos por zona inválido");
    (data.settings as Settings).sales_executives = JSON.stringify([{ zone: "Norte", name: "X" }]);
    expect(problems(data)).toContain("JSON de ejecutivos por zona inválido");
  });

  it("los pasos de fabricación (BD-109): JSON de 2 a 6 pasos, sin repetir", () => {
    const steps = (value: string) => {
      const data = copy();
      (data.settings as Settings).process_steps = value;
      return problems(data);
    };
    const step = (title: string) => ({ title, text: "Un paso." });
    expect(steps(JSON.stringify([step("Moldeado"), step("Empaque")]))).toEqual([]);
    expect(steps(JSON.stringify([step("Moldeado")]))).toContain(
      "JSON de pasos de fabricación inválido",
    );
    expect(steps(JSON.stringify([step("Moldeado"), step("Moldeado")]))).toContain(
      "JSON de pasos de fabricación inválido",
    );
    expect(steps("[{ title: 1 }]")).toContain("JSON de pasos de fabricación inválido");
    const seven = Array.from({ length: 7 }, (_, i) => step(`Paso ${i}`));
    expect(steps(JSON.stringify(seven))).toContain("JSON de pasos de fabricación inválido");
    expect(steps(JSON.stringify([{ ...step("Moldeado"), extra: "x" }, step("Empaque")]))).toContain(
      "JSON de pasos de fabricación inválido",
    );
  });

  it("las librerías de un kit existen, no se repiten y un kit real no usa una de ejemplo (BD-108)", () => {
    type Kit = { stores: string[]; sample?: boolean };
    const withStores = (stores: string[], sample = true) => {
      const data = copy();
      const kit = data.kits[0] as unknown as Kit;
      kit.stores = stores;
      kit.sample = sample;
      return problems(data);
    };
    expect(withStores(["no-existe"])).toContain("tienda no-existe no existe");
    expect(withStores(["ejemplo-libreria-mixco", "ejemplo-libreria-mixco"])).toContain(
      "tienda repetida",
    );
    expect(withStores(["ejemplo-libreria-mixco"], false)).toContain(
      "tienda de ejemplo ejemplo-libreria-mixco en un kit real",
    );
    expect(withStores(["fatima"], false)).toEqual([]);
  });

  it("el pedido mínimo de /empresas son unidades enteras de 1 a 9999, lo que cabe en una línea (BD-107)", () => {
    expect(QUOTE_LIMITS.maxQty).toBe(9999);
    for (const bad of ["0", "050", "1.5", "1,000", "10000", "-5"]) {
      const data = copy();
      (data.settings as Settings).min_custom_order = bad;
      expect(problems(data)).toContain("unidades de 1 a 9999");
    }
    const data = copy();
    (data.settings as Settings).min_custom_order = "9999";
    expect(problems(data)).not.toContain("unidades de 1 a 9999");
  });
});

describe("preguntas frecuentes (BD-110)", () => {
  type Faq = { key: string; topic?: string };

  it("cada pregunta lleva un tema de FAQ_TOPICS (su grupo en /preguntas-frecuentes)", () => {
    const missing = copy();
    delete (missing.faqs as Faq[])[0]!.topic;
    expect(problems(missing)).not.toEqual([]);
    const unknown = copy();
    (unknown.faqs as Faq[])[0]!.topic = "envios";
    expect(problems(unknown)).not.toEqual([]);
  });

  it("los temas del seed son los de la columna «Grupo» de docs/17 §7", () => {
    const topics = Object.fromEntries((rawSeedData.faqs as Faq[]).map((f) => [f.key, f.topic]));
    expect(topics).toMatchObject({
      "donde-se-fabrican": "productos",
      "donde-compro": "donde-comprar",
      "comprar-directo-de-fabrica": "mayoreo",
      "visita-escuelas": "escuelas",
      "vende-en-linea": "general",
      "desde-cuando-existe": "general",
      "punta-bolik-ultra": "productos",
      "lapiceros-personalizados": "empresas",
      "escuelas-costo": "escuelas",
    });
  });
});

describe("mapa de /contacto (BD-111)", () => {
  type Settings = Record<string, string>;

  it("contact_map_image es la clave de una imagen real de media.json", () => {
    const missing = copy();
    (missing.settings as Settings).contact_map_image = "contacto/mapa-planta-0a1b2c3d";
    expect(problems(missing)).toContain(
      "imagen contacto/mapa-planta-0a1b2c3d no está en media.json",
    );
    const malformed = copy();
    (malformed.settings as Settings).contact_map_image = "mapa.png";
    expect(problems(malformed)).not.toEqual([]);
    // Una de ejemplo no: producción no la tiene.
    const sample = copy();
    (sample.settings as Settings).contact_map_image = "hero/fabricacion-lapicero-2f4046d6";
    expect(problems(sample)).toContain(
      "imagen hero/fabricacion-lapicero-2f4046d6 es de ejemplo: no sirve de mapa",
    );
    const ok = copy();
    const real = {
      ...(ok.media as { key: string; sample?: boolean }[])[0]!,
      key: "contacto/mapa-planta-0a1b2c3d",
    };
    delete real.sample;
    (ok.media as unknown[]).push(real);
    (ok.settings as Settings).contact_map_image = "contacto/mapa-planta-0a1b2c3d";
    expect(problems(ok)).toEqual([]);
  });
});
