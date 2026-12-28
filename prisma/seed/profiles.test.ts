// @vitest-environment node
import { describe, expect, it } from "vitest";
import { parseSeedData } from "./data";
import {
  dataForProfile,
  isSeedProfile,
  seedMode,
  seedTargetProblem,
  settingsForProfile,
} from "./profiles";
import type { SeedData } from "./schema";

const data = parseSeedData();

describe("perfiles del seed (BD-031)", () => {
  it("dev y e2e cargan todo, incluidos los ejemplos, y sincronizan con el JSON", () => {
    for (const profile of ["dev", "e2e"] as const) {
      const loaded = dataForProfile(data, profile);
      expect({ ...loaded, settings: data.settings }).toEqual(data);
      // El número de prueba de WhatsApp (BD-062) hace de número real.
      expect(loaded.settings.whatsapp_number).toBe("55551234");
      expect(loaded.settings).not.toHaveProperty("sample_whatsapp_number");
    }
    expect(seedMode("dev")).toBe("sync");
    expect(seedMode("e2e")).toBe("sync");
  });

  it("prod solo crea lo que falta", () => {
    expect(seedMode("prod")).toBe("create-only");
  });

  it("prod no lleva productos, kits, actividades ni tiendas de ejemplo", () => {
    const prod = dataForProfile(data, "prod");
    expect(prod.products.map((p) => p.slug)).toEqual(["bolik-ultra"]);
    expect(prod.products.some((p) => p.sample)).toBe(false);
    expect(prod.kits.some((k) => k.sample)).toBe(false);
    expect(prod.content.activities.some((a) => a.sample)).toBe(false);
    // Lo demás va completo (las categorías, todas; sin publicar las vacías: prueba de abajo).
    expect(prod.categories.map((c) => c.slug)).toEqual(data.categories.map((c) => c.slug));
    // Las tiendas, todas menos las de ejemplo de la demo (BD-082).
    expect(prod.stores).toEqual(data.stores.filter((s) => !s.sample));
    expect(prod.stores.length).toBeGreaterThan(0);
    expect(data.stores.some((s) => s.sample)).toBe(true);
    expect(prod.content.milestones).toEqual(data.content.milestones);
    // Ni el número de prueba de WhatsApp ni las fotos provisionales (BD-062).
    // Ni los kits de ejemplo activos (BD-105).
    const realSettings = Object.fromEntries(
      Object.entries(data.settings).filter(([key]) => !key.startsWith("sample_")),
    );
    expect(prod.settings).toEqual(realSettings);
    expect(prod.settings).not.toHaveProperty("sample_kits_enabled");
    expect(prod.settings.kits_enabled).toBe("false");
    // Ni las cifras ni las preguntas de ejemplo (BD-105).
    expect(prod.content.stats.some((stat) => stat.sample)).toBe(false);
    expect(prod.content.stats.length).toBeGreaterThan(0);
    expect(prod.faqs.some((f) => f.sample)).toBe(false);
    expect(prod.faqs.map((f) => f.key)).toContain("escuelas-costo");
    // Ni los productos ni los ejecutivos de ejemplo de /mayoreo (BD-106).
    expect(prod.settings.wholesale_products).toBeUndefined();
    expect(prod.settings.sales_executives).toBeUndefined();
    expect(prod.faqs.map((f) => f.key)).not.toContain("mayoreo-compra-minima");
    // Ni el pedido mínimo de ejemplo de /empresas (BD-107).
    expect(prod.settings.min_custom_order).toBeUndefined();
    // Ni los pasos de fabricación de ejemplo de /nuestra-historia (BD-109).
    expect(prod.settings.process_steps).toBeUndefined();
    expect(Object.keys(prod.settings).some((key) => key.startsWith("sample_"))).toBe(false);
    expect(prod.settings).not.toHaveProperty("sample_whatsapp_number");
    expect(prod.settings.whatsapp_number).toBeUndefined();
    // Las fotos reales del catálogo sí van (BD-068): las del Bolik Ultra, todas del manifiesto real.
    const realMedia = new Set(prod.media.map((m) => m.key));
    const prodImages = prod.products.flatMap((p) => p.images.map((image) => image.mediaKey));
    expect(prodImages).toHaveLength(9);
    expect(prodImages.every((key) => realMedia.has(key))).toBe(true);
    // Sin fotos de productos de ejemplo registradas sin uso.
    expect(
      prod.media
        .filter((m) => m.key.startsWith("products/"))
        .map((m) => m.key)
        .toSorted(),
    ).toEqual(prodImages.toSorted());
  });

  it("dev usa los productos y ejecutivos de ejemplo de /mayoreo, sin pisar los reales (BD-106)", () => {
    const dev = settingsForProfile(data.settings, "dev");
    expect(dev.wholesale_products).toBe(data.settings.sample_wholesale_products);
    expect(dev.sales_executives).toBe(data.settings.sample_sales_executives);
    expect(dev).not.toHaveProperty("sample_wholesale_products");
    expect(dev).not.toHaveProperty("sample_sales_executives");
    const real = { ...data.settings, wholesale_products: "bolik-ultra" };
    expect(settingsForProfile(real, "dev").wholesale_products).toBe("bolik-ultra");
    expect(settingsForProfile(real, "prod").wholesale_products).toBe("bolik-ultra");
  });

  it("prod: un kit real no lleva tiendas de ejemplo (BD-108)", () => {
    const real = {
      ...data.kits[0]!,
      slug: "kit-real",
      sample: false,
      stores: ["fatima", "ejemplo-libreria-mixco"],
    };
    const prod = dataForProfile({ ...data, kits: [real] }, "prod");
    expect(prod.kits.map((k) => [k.slug, k.stores])).toEqual([["kit-real", ["fatima"]]]);
    // Los de ejemplo no llegan.
    expect(dataForProfile(data, "prod").kits).toEqual([]);
  });

  it("dev usa los pasos de fabricación de ejemplo, sin pisar los reales (BD-109)", () => {
    expect(settingsForProfile(data.settings, "dev").process_steps).toBe(
      data.settings.sample_process_steps,
    );
    const real = { ...data.settings, process_steps: "[]" };
    expect(settingsForProfile(real, "dev").process_steps).toBe("[]");
  });

  it("dev usa el pedido mínimo de ejemplo de /empresas, sin pisar el real (BD-107)", () => {
    expect(settingsForProfile(data.settings, "dev").min_custom_order).toBe("500");
    expect(settingsForProfile(data.settings, "e2e")).not.toHaveProperty("sample_min_custom_order");
    const real = { ...data.settings, min_custom_order: "1000" };
    expect(settingsForProfile(real, "dev").min_custom_order).toBe("1000");
    expect(settingsForProfile(real, "prod").min_custom_order).toBe("1000");
  });

  it("settingsForProfile no pisa un número de WhatsApp real", () => {
    const settings = { ...data.settings, whatsapp_number: "66282600" };
    expect(settingsForProfile(settings, "dev").whatsapp_number).toBe("66282600");
    expect(settingsForProfile(settings, "prod").whatsapp_number).toBe("66282600");
  });

  it("prod deja sin publicar las categorías sin productos reales publicados (BD-038)", () => {
    const prod = dataForProfile(data, "prod");
    const published = prod.categories.filter((c) => c.published).map((c) => c.slug);
    const real = new Set(
      data.products.filter((p) => !p.sample && p.published).map((p) => p.categorySlug),
    );
    expect(published).toContain("boligrafos"); // el Ultra es real
    expect(prod.categories.find((c) => c.slug === "marcadores")?.published).toBe(false);
    expect(published.every((slug) => real.has(slug))).toBe(true);
    // dev y e2e no cambian las categorías (los ejemplos las llenan).
    expect(dataForProfile(data, "dev").categories).toBe(data.categories);
  });

  it("prod quita los pósters y videos de la demo del hero (BD-050)", () => {
    expect(data.content.heroChapters.every((h) => h.sampleMedia && h.posterKey)).toBe(true);
    const prod = dataForProfile(data, "prod");
    for (const h of prod.content.heroChapters) {
      expect(h.posterKey).toBeUndefined();
      expect(h.videoDesktop).toBeUndefined();
      expect(h.videoMobile).toBeUndefined();
      // El texto y los CTA siguen.
      expect(h.secondaryCtaHref).toBeDefined();
    }
    expect(prod.media.some((m) => m.sample)).toBe(false);
    // dev y e2e los conservan.
    expect(dataForProfile(data, "dev").content.heroChapters[0]!.posterKey).toBe(
      "hero/fabricacion-lapicero-2f4046d6",
    );
  });

  it("prod quita las relaciones, FAQs y líneas de kit que apuntan a un ejemplo", () => {
    const ultra = data.products.find((p) => p.slug === "bolik-ultra")!;
    const sample = data.products.find((p) => p.sample)!;
    const custom: SeedData = {
      ...data,
      products: [{ ...ultra, related: [sample.slug] }, sample],
      faqs: [
        { ...data.faqs[0]!, key: "de-ultra", scope: "product", productSlug: "bolik-ultra" },
        { ...data.faqs[0]!, key: "de-ejemplo", scope: "product", productSlug: sample.slug },
        { ...data.faqs[0]!, key: "general" },
      ],
      kits: [
        {
          ...data.kits[0]!,
          slug: "kit-real",
          sample: false,
          items: [
            { description: "Bolik Ultra azul", quantity: 2, variantSku: "PT00058" },
            { description: "Ejemplo", quantity: 1, variantSku: sample.variants[0]!.sku },
            { description: "Cuaderno", quantity: 1 },
          ],
        },
        {
          ...data.kits[0]!,
          slug: "kit-solo-ejemplos",
          sample: false,
          items: [{ description: "Ejemplo", quantity: 1, variantSku: sample.variants[0]!.sku }],
        },
      ],
    };
    const prod = dataForProfile(custom, "prod");
    expect(prod.products.map((p) => [p.slug, p.related])).toEqual([["bolik-ultra", []]]);
    expect(prod.faqs.map((f) => f.key)).toEqual(["de-ultra", "general"]);
    expect(prod.kits.map((k) => [k.slug, k.items.map((i) => i.description)])).toEqual([
      ["kit-real", ["Bolik Ultra azul", "Cuaderno"]],
    ]);
  });

  it("reconoce solo los perfiles conocidos", () => {
    expect(isSeedProfile("prod")).toBe(true);
    expect(isSeedProfile("staging")).toBe(false);
    expect(isSeedProfile("")).toBe(false);
  });
});

describe("seedTargetProblem", () => {
  const local = { appEnv: "development", databaseName: "BolikDigital_Dev" };

  it("dev y e2e solo siembran bases de desarrollo o de pruebas", () => {
    expect(seedTargetProblem("dev", local)).toBeNull();
    expect(seedTargetProblem("e2e", { ...local, databaseName: "BolikDigital_Test" })).toBeNull();
    expect(seedTargetProblem("dev", { ...local, databaseName: "BolikDigital_Stg" })).toContain(
      "BolikDigital_Stg",
    );
    expect(seedTargetProblem("dev", { ...local, databaseName: "BolikDigital" })).toContain(
      "--profile prod",
    );
  });

  it("dev y e2e nunca corren con APP_ENV staging o production", () => {
    expect(seedTargetProblem("dev", { ...local, appEnv: "staging" })).toContain("staging");
    expect(seedTargetProblem("e2e", { ...local, appEnv: "production" })).toContain("production");
  });

  it("en staging, dev sugiere --allow-sample-data solo si la base es BolikDigital_Stg", () => {
    const stg = { appEnv: "staging", databaseName: "BolikDigital_Stg" };
    expect(seedTargetProblem("dev", stg)).toContain("--allow-sample-data");
    expect(seedTargetProblem("e2e", stg)).not.toContain("--allow-sample-data");
    expect(seedTargetProblem("dev", { ...stg, databaseName: "BolikDigital" })).not.toContain(
      "--allow-sample-data",
    );
    expect(seedTargetProblem("dev", { ...stg, databaseName: "Otra_Stg" })).not.toContain(
      "--allow-sample-data",
    );
  });

  it("--allow-sample-data permite dev en staging con BolikDigital_Stg y nada más (BD-016)", () => {
    const stg = { appEnv: "staging", databaseName: "BolikDigital_Stg", allowSampleData: true };
    expect(seedTargetProblem("dev", stg)).toBeNull();
    expect(seedTargetProblem("dev", { ...stg, databaseName: "bolikdigital_stg" })).toBeNull();
    // Ni e2e, ni producción, ni otra base, ni fuera de staging.
    expect(seedTargetProblem("e2e", stg)).toContain("--allow-sample-data");
    expect(seedTargetProblem("dev", { ...stg, appEnv: "production" })).toContain("production");
    expect(seedTargetProblem("dev", { ...stg, databaseName: "BolikDigital" })).toContain(
      '"BolikDigital"',
    );
    // Ni otra base …_Stg del mismo SQL Server (el de staging comparte con SMART-K66).
    expect(
      seedTargetProblem("dev", { ...stg, databaseName: "BolikDigital_Stg_Copia" }),
    ).not.toBeNull();
    expect(seedTargetProblem("dev", { ...stg, databaseName: "PuntoVenta_Stg" })).not.toBeNull();
    expect(seedTargetProblem("dev", { ...stg, appEnv: "development" })).not.toBeNull();
    expect(
      seedTargetProblem("dev", {
        appEnv: "development",
        databaseName: "BolikDigital_Dev",
        allowSampleData: true,
      }),
    ).not.toBeNull();
    // Con prod la bandera no tendría efecto: se rechaza en lugar de ignorarla en silencio.
    expect(seedTargetProblem("prod", stg)).toContain("--allow-sample-data");
    expect(seedTargetProblem("prod", { ...stg, allowSampleData: false })).toBeNull();
  });

  it("prod puede sembrar cualquier base", () => {
    expect(
      seedTargetProblem("prod", { appEnv: "production", databaseName: "BolikDigital" }),
    ).toBeNull();
  });
});
