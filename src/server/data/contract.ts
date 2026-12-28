import { describe, expect, it } from "vitest";
import type { DataSource } from "./types";
import { matchVariantCode } from "./variant-code";

/**
 * Batería de contrato (BD-037): lo que toda fuente de datos debe cumplir con los datos de
 * prisma/seed. Corre contra la fuente de ejemplo en las pruebas unitarias y, en BD-032, contra
 * Prisma sobre BolikDigital_Test ya sembrada. Solo usa datos reales (nada marcado `sample`), que
 * también existen en la base.
 */
export function describeDataSourceContract(name: string, getSource: () => DataSource) {
  describe(`contrato de datos: ${name}`, () => {
    const source = () => getSource();

    it("lista las 8 categorías con su enlace, en orden", async () => {
      const categories = await source().listCategories();
      expect(categories.map((c) => c.slug).slice(0, 2)).toEqual([
        "boligrafos",
        "lapices-y-lapices-de-colores",
      ]);
      expect(categories).toHaveLength(8);
      const boligrafos = categories[0]!;
      expect(boligrafos).toMatchObject({ href: "/productos/boligrafos", lineGroup: "escritura" });
      expect(boligrafos.productCount).toBeGreaterThanOrEqual(1);
    });

    it("trae el Bolik Ultra completo, con PT00058/59/60 y sus códigos de barras", async () => {
      const ultra = await source().getProduct("boligrafos", "bolik-ultra");
      expect(ultra).not.toBeNull();
      expect(ultra!.href).toBe("/productos/boligrafos/bolik-ultra");
      expect(ultra!.sample).toBe(false);
      expect(ultra!.variants.map((v) => [v.sku, v.barcode, v.color.key])).toEqual([
        ["PT00058", "759364663092", "azul"],
        ["PT00059", "759364663108", "negro"],
        ["PT00060", "759364663115", "rojo"],
      ]);
      expect(ultra!.variants.filter((v) => v.isDefault)).toHaveLength(1);
      expect(ultra!.packagings.map((p) => p.code)).toEqual([
        "blister1",
        "blister3",
        "blister5",
        "cajilla12",
        "fardo",
      ]);
      expect(ultra!.packagings.find((p) => p.code === "fardo")).toMatchObject({
        unitsPerPack: 1200,
        innerPacks: 100,
      });
      expect(ultra!.dimensions.find((d) => d.partKey === "body")?.valueMm).toBe(145.83);
      expect(ultra!.specs.map((g) => g.name)).toEqual(["General", "Tinta", "Materiales"]);
      expect(ultra!.benefits).toHaveLength(4);
      expect(ultra!.keyFacts.length).toBeGreaterThan(0);
      expect(ultra!.safetyWarning).toContain("menores de 3 años");
      // Title de docs/10 §1 y fotos reales por color (BD-062, BD-068).
      expect(ultra!.seoTitle).toBe("Bolik Ultra, bolígrafo hexagonal punta 1.0 mm");
      expect(ultra!.seoDescription).toMatch(/^Bolik Ultra: bolígrafo hexagonal/);
      expect(ultra!.images.map((i) => [i.colorKey, i.kind])).toEqual([
        ["azul", "main"],
        ["azul", "detail"],
        ["azul", "pack"],
        ["negro", "main"],
        ["negro", "detail"],
        ["negro", "pack"],
        ["rojo", "main"],
        ["rojo", "detail"],
        ["rojo", "pack"],
      ]);
      expect(ultra!.images[0]).toMatchObject({
        src: "/media/products/bolik-ultra-azul-principal-aafd7090",
        width: 2000,
        height: 2000,
        alt: "Bolígrafo Bolik Ultra azul con el tapón separado.",
      });
      // La tarjeta lleva la principal del color por defecto.
      expect(ultra!.image?.src).toBe(ultra!.images[0]!.src);
    });

    it("no encuentra un producto con la categoría equivocada ni uno que no existe", async () => {
      expect(await source().getProduct("marcadores", "bolik-ultra")).toBeNull();
      expect(await source().getProduct("boligrafos", "no-existe")).toBeNull();
    });

    it("el producto destacado es el Bolik Ultra", async () => {
      expect((await source().getFeaturedProduct())?.slug).toBe("bolik-ultra");
    });

    it("filtra productos por categoría y por uso", async () => {
      const boligrafos = await source().listProducts({ categorySlug: "boligrafos" });
      expect(boligrafos.every((p) => p.category.slug === "boligrafos")).toBe(true);
      expect(boligrafos.map((p) => p.slug)).toContain("bolik-ultra");
      const oficina = await source().listProducts({ useSlug: "oficina" });
      expect(oficina.map((p) => p.slug)).toContain("bolik-ultra");
    });

    it("el índice de variantes permite buscar por SKU y por código de barras", async () => {
      const index = await source().listVariantMatches();
      expect(matchVariantCode(index, "pt00059")?.variant.color.key).toBe("negro");
      expect(matchVariantCode(index, " PT-00058 ")?.variant.sku).toBe("PT00058");
      const byBarcode = matchVariantCode(index, "759364663108");
      expect(byBarcode?.variant.sku).toBe("PT00059");
      expect(byBarcode?.product.slug).toBe("bolik-ultra");
      expect(matchVariantCode(index, "000000000000")).toBeNull();
      expect(matchVariantCode(index, "   ")).toBeNull();
    });

    it("tiene los 22 departamentos de Guatemala y El Salvador", async () => {
      const departments = await source().listDepartments();
      expect(departments.filter((d) => d.country === "GT")).toHaveLength(22);
      expect(departments.filter((d) => d.country === "SV")).toHaveLength(1);
      const quetzaltenango = await source().getDepartment("quetzaltenango");
      expect(quetzaltenango).toMatchObject({ href: "/donde-comprar/quetzaltenango" });
      expect(quetzaltenango!.storeCount).toBeGreaterThan(0);
      expect(await source().getDepartment("no-existe")).toBeNull();
    });

    it("filtra tiendas por departamento y las que venden en línea", async () => {
      const quetzaltenango = await source().listStores({ departmentSlug: "quetzaltenango" });
      expect(quetzaltenango.length).toBeGreaterThan(0);
      expect(quetzaltenango.every((s) => s.department.slug === "quetzaltenango")).toBe(true);
      const online = await source().listStores({ onlineOnly: true });
      expect(online.map((s) => s.slug).sort()).toEqual(["la-torre", "walmart"]);
    });

    it("las FAQs de la home son 6, solo publicadas", async () => {
      const home = await source().listFaqs({ scope: "home" });
      expect(home).toHaveLength(6);
      expect(home[0]!.question).toBe("¿Dónde se fabrican los productos Bolik?");
      const ultra = await source().listFaqs({ scope: "product", productSlug: "bolik-ultra" });
      expect(ultra.length).toBeGreaterThan(0);
      // La de personalizados lleva el marcador del pedido mínimo: la página lo llena (BD-107).
      const companies = await source().listFaqs({ scope: "empresas" });
      expect(companies.map((f) => f.key)).toEqual(["lapiceros-personalizados"]);
      expect(companies[0]!.answer).toContain("{pedidoMinimo}");
    });

    it("las FAQs publicadas traen su tema (BD-110): el de doc 17 §7, no el de su página", async () => {
      const faqs = await source().listPublishedFaqs();
      const topicOf = (key: string) => faqs.find((f) => f.key === key)?.topic;
      // Las de la home se reparten por tema; la de la ficha va con Productos.
      expect(topicOf("donde-se-fabrican")).toBe("productos");
      expect(topicOf("donde-compro")).toBe("donde-comprar");
      expect(topicOf("comprar-directo-de-fabrica")).toBe("mayoreo");
      expect(topicOf("visita-escuelas")).toBe("escuelas");
      expect(topicOf("desde-cuando-existe")).toBe("general");
      expect(topicOf("punta-bolik-ultra")).toBe("productos");
      expect(topicOf("lapiceros-personalizados")).toBe("empresas");
    });

    it("una imagen de la biblioteca por su clave; una que no existe, null (BD-111)", async () => {
      const image = await source().getMediaImage("hero/fabricacion-lapicero-2f4046d6");
      expect(image).toMatchObject({
        src: "/media/hero/fabricacion-lapicero-2f4046d6",
        width: 1920,
        height: 1080,
      });
      expect(image!.alt).toBeTruthy();
      expect(await source().getMediaImage("contacto/no-existe-00000000")).toBeNull();
    });

    it("el hero tiene 4 capítulos con su llamado a la acción", async () => {
      const chapters = await source().listHeroChapters();
      expect(chapters.map((c) => c.key)).toEqual(["planta", "aula", "oficina", "libreria"]);
      expect(chapters[0]!.cta).toEqual({
        kind: "link",
        label: "Ver productos",
        href: "/productos",
      });
      expect(chapters[3]!.cta).toMatchObject({ kind: "quote", quoteType: "libreria" });
      // CTA secundario de doc 17 §2 y póster de ejemplo resuelto desde MediaAsset (BD-050).
      expect(chapters.map((c) => c.secondaryCta?.href)).toEqual([
        "/nuestra-historia",
        "/escuelas",
        "/empresas",
        "/mayoreo#distribuidor",
      ]);
      expect(chapters[0]!.poster).toEqual({
        src: "/media/hero/fabricacion-lapicero-2f4046d6",
        alt: expect.stringContaining("Bolik Ultra") as string,
        width: 1920,
        height: 1080,
        blurDataUrl: null,
      });
      expect(chapters.every((c) => c.poster && c.videoDesktop?.startsWith("/media/video/"))).toBe(
        true,
      );
    });

    it("solo muestra cifras publicadas e hitos verificados", async () => {
      const stats = await source().listSiteStats();
      // Con las de ejemplo de escuelas (BD-105), publicadas en dev y e2e.
      expect(stats.map((s) => s.key)).toEqual([
        "anios",
        "escuelas_visitadas",
        "ninos_en_talleres",
        "utiles_donados",
      ]);
      const milestones = await source().listMilestones();
      expect(milestones.map((m) => m.year)).toEqual([1966, 2026]);
    });

    it("los kits de ejemplo publicados (BD-105) mientras Mercadeo arma los reales", async () => {
      expect((await source().listKits()).map((k) => k.slug)).toEqual([
        "kit-mis-primeros-trazos",
        "kit-primaria-completa",
        "kit-tres-tintas",
      ]);
      expect((await source().getSiteSettings()).kitsEnabled).toBe(true);
    });

    it("los pasos de fabricación de ejemplo de /nuestra-historia (BD-109)", async () => {
      const { processSteps } = await source().getSiteSettings();
      expect(processSteps.map((st) => st.title)).toEqual([
        "Materia prima",
        "Moldeado",
        "Ensamble y tinta",
        "Empaque",
      ]);
    });

    it("cada kit con sus librerías de ejemplo, por nombre y con su departamento (BD-108)", async () => {
      const kits = await source().listKits();
      const primaria = kits.find((k) => k.slug === "kit-primaria-completa")!;
      expect(primaria.stores.map((st) => st.slug)).toHaveLength(3);
      const names = primaria.stores.map((st) => st.name);
      expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, "es")));
      expect(primaria.stores.map((st) => st.department.slug).sort()).toEqual([
        "guatemala",
        "huehuetenango",
        "quetzaltenango",
      ]);
      expect(primaria.stores.every((st) => st.department.name.length > 0)).toBe(true);
      expect(kits.every((k) => k.stores.length > 0)).toBe(true);
    });

    it("los productos y ejecutivos de ejemplo de /mayoreo (BD-106)", async () => {
      const settings = await source().getSiteSettings();
      // Pedido mínimo de ejemplo de /empresas (BD-107).
      expect(settings.minCustomOrder).toBe(500);
      expect(settings.wholesaleProducts).toHaveLength(6);
      expect(settings.wholesaleProducts[0]).toBe("bolik-ultra");
      expect(settings.salesExecutives.map((e) => e.zone)).toEqual([
        "Metropolitana",
        "Central",
        "Occidente",
        "Oriente",
        "Norte",
      ]);
      // Los 22 departamentos de Guatemala, cada uno en una sola zona.
      const departments = settings.salesExecutives.flatMap((e) => e.departments);
      expect(new Set(departments).size).toBe(22);
      expect(departments).toHaveLength(22);
    });

    it("una sección sin apariencia guardada usa la del código", async () => {
      expect(await source().getSectionAppearance("prueba.sin-registro")).toBeNull();
    });

    it("los ajustes traen el teléfono y el WhatsApp de prueba de dev y e2e", async () => {
      const settings = await source().getSiteSettings();
      expect(settings.phone).toBe("+502 6628 2600");
      // El de docs/17 §5 (BD-062); prod no lo lleva (profiles.test.ts).
      expect(settings.whatsappNumber).toBe("55551234");
      expect(settings.splashEnabled).toBe(true);
    });

    it("los ajustes traen el NAP completo del pie y la página de Facebook", async () => {
      const settings = await source().getSiteSettings();
      expect(settings.address).toBe("6a. Avenida 6-31, zona 2, San José Villa Nueva, Guatemala");
      expect(settings.legalName).toBe("Industrias Bolik, S.A.");
      expect(settings.socialFacebook).toMatch(/^https:\/\/www\.facebook\.com\//);
    });
  });
}
