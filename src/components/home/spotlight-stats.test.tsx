import { render, screen, within } from "@testing-library/react";
import { cloneElement, type ReactElement, type ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ProductView } from "@/server/data/types";
import { ProductSpotlight } from "./product-spotlight";
import { statsBand } from "@/content/home";
import { StatsBand } from "./stats-band";

// Section lee la apariencia de la BD: aquí sin registro (queda el fondo del código).
const { getSectionAppearance } = vi.hoisted(() => ({ getSectionAppearance: vi.fn() }));
vi.mock("@/server/data/content", () => ({ getSectionAppearance }));

beforeEach(() => {
  getSectionAppearance.mockReset();
  getSectionAppearance.mockResolvedValue(null);
  // jsdom no lo trae y BandFrame lo consulta: sin mouse.
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
});
afterEach(() => {
  vi.unstubAllGlobals();
});

/** La sección devuelve <Section> (async) como raíz: se resuelve antes de renderizar. */
async function renderAsync(element: ReactElement) {
  const tree = element.type as (props: unknown) => ReactElement;
  const resolved = tree(element.props);
  const section = resolved.type as (props: unknown) => Promise<ReactElement>;
  return render(await section(resolved.props));
}

const ultra = {
  slug: "bolik-ultra",
  name: "Bolik Ultra",
  href: "/productos/boligrafos/bolik-ultra",
  shortDescription: "Bolígrafo hexagonal de punta mediana 1.0 mm.",
  image: null,
  variants: [
    {
      sku: "PT00058",
      barcode: null,
      isDefault: true,
      color: { key: "azul", name: "Azul", hex: "color-azul" },
    },
    {
      sku: "PT00059",
      barcode: null,
      isDefault: false,
      color: { key: "negro", name: "Negro", hex: "color-negro" },
    },
  ],
  packagings: [
    { code: "blister1", name: "Blister de 1" },
    { code: "cajilla12", name: "Cajilla de 12" },
  ],
  benefits: [
    { iconKey: "new-tip", title: "Punta de última generación", text: null },
    { iconKey: "low-viscosity", title: "Baja viscosidad", text: null },
    { iconKey: "water-resistant", title: "Resistente al agua y a la luz", text: null },
  ],
} as unknown as ProductView;

/** StatsBand envuelve su <Section> (async): se resuelve la sección dentro de su marco. */
async function renderBand(element: ReactElement<Parameters<typeof StatsBand>[0]>) {
  const frame = StatsBand(element.props) as ReactElement<{ children: ReactNode[] }>;
  const [section, ...rest] = frame.props.children as ReactElement[];
  const resolve = section!.type as (props: unknown) => Promise<ReactElement>;
  return render(cloneElement(frame, {}, await resolve(section!.props), ...rest));
}

describe("StatsBand (BD-059, BD-049, BD-087)", () => {
  it("tres lugares con dos frases cada uno, todas en el HTML y con su ícono decorativo", async () => {
    await renderBand(<StatsBand />);
    const section = screen.getByRole("region", { name: "Bolik en pocas palabras" });
    expect(section.dataset.bg).toBe("paper");
    expect(getSectionAppearance).toHaveBeenCalledWith("home.stats");
    const items = within(section).getAllByRole("listitem");
    // Solo el texto: el «60» dibujado no se lee dos veces.
    const phrases = items.map((li) => [...li.querySelectorAll("p")]);
    expect(phrases.map((slot) => slot.map((phrase) => phrase.textContent))).toEqual([
      ["Hecho por manos guatemaltecas", "Planta de reciclaje propia"],
      ["60 años escribiendo con Guatemala", "Del primer trazo a la oficina"],
      ["De generación en generación", "Productos 100% reciclables"],
    ]);
    for (const slot of phrases) {
      expect(slot.map((phrase) => phrase.dataset.set)).toEqual(["0", "1"]);
      for (const phrase of slot) {
        expect(phrase.querySelectorAll("svg[aria-hidden='true']")).toHaveLength(1);
      }
    }
    // En cada tanda, un color por ícono.
    for (const set of [0, 1]) {
      const colors = phrases.map(
        (slot) => /\btext-(green|red|blue)\b/.exec(slot[set]!.innerHTML)?.[1],
      );
      expect(new Set(colors)).toEqual(new Set(["green", "red", "blue"]));
    }
  });

  it("la primera frase de cada lugar es la más larga: es la que se ve al cargar y fija el ancho", () => {
    for (const [first, second] of statsBand.slots) {
      expect(second.text.length).toBeLessThanOrEqual(first.text.length);
    }
  });

  it("un trazo de crayón arriba y otro abajo, decorativos y a todo el ancho; avisan al entrar (A-39)", async () => {
    await renderBand(<StatsBand />);
    const section = screen.getByRole("region", { name: "Bolik en pocas palabras" });
    const edges = [...section.querySelectorAll(".crayon-edge")];
    expect(edges.map((edge) => edge.className)).toEqual([
      "crayon-edge crayon-edge--top",
      "crayon-edge crayon-edge--bottom",
    ]);
    const wrapper = edges[0]!.parentElement!;
    expect(wrapper.getAttribute("aria-hidden")).toBe("true");
    // RevealObserver le pone data-revealed al entrar en pantalla: así se dibujan los dos.
    expect(wrapper.hasAttribute("data-reveal")).toBe(true);
    // Fuera del contenedor de 1280 px.
    expect(wrapper.parentElement).toBe(section);
  });

  it("cada línea de los íconos se puede dibujar y el crayón va fuera de la sección, decorativo (A-24)", async () => {
    const { container } = await renderBand(<StatsBand />);
    const section = screen.getByRole("region", { name: "Bolik en pocas palabras" });
    const lines = [...section.querySelectorAll(".band-icon svg > *")];
    expect(lines.length).toBeGreaterThan(6);
    for (const line of lines) expect(line.getAttribute("pathLength")).toBe("1");
    // Hermano siguiente de la sección: el CSS lo encuentra así y la máscara no lo recorta.
    const crayon = section.nextElementSibling!;
    expect(crayon.classList.contains("band-crayon")).toBe(true);
    expect(crayon.getAttribute("aria-hidden")).toBe("true");
    // La sección, el crayón y el botón de pausa.
    expect(container.querySelector(".stats-band-frame")!.children).toHaveLength(3);
  });

  it("el fondo que elija el admin gana en la home; con appearanceKey vacío no se consulta", async () => {
    getSectionAppearance.mockResolvedValue({ backgroundPreset: "navy", tone: "dark" });
    const { unmount } = await renderBand(<StatsBand />);
    const section = screen.getByRole("region", { name: "Bolik en pocas palabras" });
    expect(section.dataset).toMatchObject({ bg: "navy", tone: "dark" });
    unmount();

    getSectionAppearance.mockClear();
    await renderBand(<StatsBand appearanceKey="" />);
    expect(getSectionAppearance).not.toHaveBeenCalled();
    expect(screen.getByRole("region").dataset.bg).toBe("paper");
  });
});

describe("ProductSpotlight (BD-052)", () => {
  it("nombre, colores con código, presentaciones, beneficios acordados y CTA de docs/17", async () => {
    await renderAsync(<ProductSpotlight product={ultra} />);
    const section = screen.getByRole("region", { name: "Bolik Ultra" });
    expect(within(section).getByRole("heading", { level: 2 }).textContent).toBe("Bolik Ultra");
    expect(within(section).getByText("Nuestro bolígrafo estrella")).toBeTruthy();
    expect(within(section).getByText("Azul · PT00058")).toBeTruthy();
    expect(within(section).getByText("Negro · PT00059")).toBeTruthy();
    expect(within(section).getByText("Blister de 1 · Cajilla de 12")).toBeTruthy();
    // El beneficio en discusión con Mercadeo no sale.
    const benefits = within(section).getByRole("list", { name: "Beneficios" });
    expect(
      within(benefits)
        .getAllByRole("listitem")
        .map((li) => li.textContent),
    ).toEqual(["Punta de última generación", "Resistente al agua y a la luz"]);
    expect(
      within(section)
        .getByRole("link", { name: /^Ver ficha\s*del Bolik Ultra$/ })
        .getAttribute("href"),
    ).toBe("/productos/boligrafos/bolik-ultra");
    expect(within(section).getByRole("link", { name: "Dónde comprar" }).getAttribute("href")).toBe(
      "/donde-comprar",
    );
  });

  it("sin foto, la ilustración; con foto, un <img> con srcset y alt real", async () => {
    const { unmount } = await renderAsync(<ProductSpotlight product={ultra} />);
    expect(document.querySelector("img")).toBeNull();
    // Un bolígrafo por color, con el color de la variante.
    const pens = document.querySelectorAll("[data-illustration='ultra'] g");
    expect(pens).toHaveLength(2);
    unmount();

    await renderAsync(
      <ProductSpotlight
        product={{
          ...ultra,
          image: {
            src: "/media/products/ultra-a1b2c3d4",
            alt: "Bolik Ultra azul",
            width: 1280,
            height: 960,
            blurDataUrl: null,
          },
        }}
      />,
    );
    const img = screen.getByRole("img", { name: "Bolik Ultra azul" });
    expect(img.getAttribute("srcset")).toContain("ultra-a1b2c3d4");
  });
});
