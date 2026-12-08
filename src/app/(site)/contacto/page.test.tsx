import { isValidElement, type ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ImageView } from "@/server/data/types";

// /contacto (BD-111) sin fuente real: ajustes y mapa del estado. La página (async, de servidor) no
// se renderiza: se recorre el árbol que devuelve.
const state = vi.hoisted(() => ({
  whatsappNumber: null as string | null,
  map: null as ImageView | null,
}));
vi.mock("@/server/data/content", () => ({
  getSiteSettings: async () => ({
    phone: "+502 6628 2600",
    address: "6a. Avenida 6-31, zona 2, San José Villa Nueva, Guatemala",
    businessHours: "Lunes a viernes, 7:30 a 16:30",
    legalName: "Industrias Bolik, S.A.",
    whatsappNumber: state.whatsappNumber,
  }),
  getContactMapImage: async () => state.map,
}));
// El formulario va directo (no diferido): su Server Action no se ejecuta aquí.
vi.mock("@/features/contact/actions", () => ({ submitContact: vi.fn() }));

const { default: ContactPage } = await import("./page");
const { ContactForm } = await import("@/components/forms/contact-form");
const { FormNoScript } = await import("@/components/forms/form-noscript");
const { ui } = await import("@/content/ui");
const { Icon } = await import("@/components/icons/icon");
const { directionsIcon } = await import("@/components/icons/action-icons");

type El = { type: unknown; props: Record<string, unknown> };
function find(node: ReactNode, match: (el: El) => boolean): El[] {
  const out: El[] = [];
  const walk = (n: ReactNode): void => {
    if (Array.isArray(n)) return n.forEach(walk);
    if (!isValidElement(n)) return;
    const el = n as unknown as El;
    if (match(el)) out.push(el);
    walk(el.props.children as ReactNode);
  };
  walk(node);
  return out;
}
const href = (prefix: string) => (el: El) => String(el.props.href ?? "").startsWith(prefix);

beforeEach(() => {
  state.whatsappNumber = null;
  state.map = null;
});

describe("/contacto (BD-111)", () => {
  it("los accesos rápidos de doc 17, el formulario y los datos con teléfono y Cómo llegar", async () => {
    const tree = await ContactPage();
    expect(find(tree, href("/cotizacion"))).toHaveLength(1);
    expect(find(tree, href("/escuelas"))).toHaveLength(1);
    // El formulario de BD-076 (directo: está a la vista) y su aviso sin JS.
    expect(find(tree, (el) => el.type === ContactForm)).toHaveLength(1);
    expect(find(tree, (el) => el.type === FormNoScript)).toHaveLength(1);
    expect(find(tree, href("tel:+50266282600"))).toHaveLength(1);
    const [maps] = find(tree, href("https://www.google.com/maps/dir/"));
    expect(maps!.props["data-event"]).toBe("maps_click");
    expect(maps!.props.target).toBe("_blank");
    // El primer hijo es el ícono de «Cómo llegar» (BD-029); después, el texto.
    const [icon, ...rest] = maps!.props.children as ReactNode[];
    expect(isValidElement(icon) && icon.type === Icon).toBe(true);
    expect((icon as unknown as El).props.node).toBe(directionsIcon);
    expect(rest.filter((c) => typeof c === "string")).toContain(ui.cards.directions);
  });

  it("WhatsApp solo con número", async () => {
    expect(find(await ContactPage(), href("https://wa.me/"))).toEqual([]);
    state.whatsappNumber = "5555 1234";
    expect(find(await ContactPage(), href("https://wa.me/"))).toHaveLength(1);
  });

  it("sin imagen del mapa no hay <img> (ni hueco); con ella, una imagen con su alt y srcset", async () => {
    expect(find(await ContactPage(), (el) => el.type === "img")).toEqual([]);
    state.map = {
      src: "/media/contacto/mapa-planta-0a1b2c3d",
      alt: "Mapa de la planta de Bolik en Villa Nueva",
      width: 1200,
      height: 800,
      blurDataUrl: null,
    };
    const [img] = find(await ContactPage(), (el) => el.type === "img");
    expect(img!.props.alt).toBe("Mapa de la planta de Bolik en Villa Nueva");
    expect(img!.props.loading).toBe("lazy");
    expect(String(img!.props.srcSet)).toContain("mapa-planta-0a1b2c3d");
  });

  it("ContactPage hacia la organización", async () => {
    const [ld] = find(await ContactPage(), (el) => {
      const data = el.props.data as { "@type"?: string } | undefined;
      return data?.["@type"] === "ContactPage";
    });
    expect(ld).toBeTruthy();
  });
});
