import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import * as actionIcons from "./action-icons";
import { Icon } from "./icon";
import { iconForHref } from "./route-icon";

describe("Icon (BD-029)", () => {
  it("dibuja los trazos de Lucide como un SVG decorativo de 20 px", () => {
    const { container } = render(<Icon node={actionIcons.quoteIcon} className="size-6" />);
    const svg = container.querySelector("svg")!;
    expect(svg.getAttribute("aria-hidden")).toBe("true");
    expect(svg.getAttribute("focusable")).toBe("false");
    expect(svg.getAttribute("width")).toBe("20");
    expect(svg.getAttribute("stroke-width")).toBe("2");
    expect(svg.getAttribute("class")).toBe("size-6");
    expect(svg.children).toHaveLength(actionIcons.quoteIcon.length);
  });

  it("cada ícono de acción trae trazos y atributos que React entiende (sin guiones)", () => {
    const entries = Object.entries(actionIcons);
    expect(entries.length).toBeGreaterThanOrEqual(30);
    for (const [name, node] of entries) {
      expect(node.length, name).toBeGreaterThan(0);
      for (const [tag, attrs] of node) {
        expect(
          ["path", "circle", "rect", "line", "polyline", "polygon", "ellipse"],
          name,
        ).toContain(tag);
        expect(
          Object.keys(attrs).filter((key) => key.includes("-")),
          name,
        ).toEqual([]);
      }
    }
  });
});

describe("iconForHref (BD-029)", () => {
  it("elige el ícono por la sección del sitio", () => {
    expect(iconForHref("/productos")).toBe(actionIcons.catalogIcon);
    expect(iconForHref("/productos/boligrafos/bolik-ultra")).toBe(actionIcons.catalogIcon);
    expect(iconForHref("/donde-comprar/guatemala")).toBe(actionIcons.whereToBuyIcon);
    expect(iconForHref("/mayoreo#formulario")).toBe(actionIcons.quoteIcon);
    expect(iconForHref("/cotizacion?tipo=colegio")).toBe(actionIcons.quoteIcon);
    expect(iconForHref("/kits-escolares")).toBe(actionIcons.kitsIcon);
    expect(iconForHref("/escuelas")).toBe(actionIcons.schoolIcon);
    expect(iconForHref("/empresas")).toBe(actionIcons.companyIcon);
    expect(iconForHref("/nuestra-historia")).toBe(actionIcons.historyIcon);
    expect(iconForHref("/preguntas-frecuentes")).toBe(actionIcons.faqIcon);
    expect(iconForHref("/contacto")).toBe(actionIcons.mailIcon);
    expect(iconForHref("/buscar?q=ultra")).toBe(actionIcons.searchIcon);
    expect(iconForHref("/")).toBe(actionIcons.homeIcon);
  });

  it("los enlaces de fuera según su protocolo o servicio", () => {
    expect(iconForHref("tel:+50224000000")).toBe(actionIcons.phoneIcon);
    expect(iconForHref("mailto:ventas@example.com")).toBe(actionIcons.mailIcon);
    expect(iconForHref("https://wa.me/50200000000?text=Hola")).toBe(actionIcons.whatsappIcon);
    expect(iconForHref("https://www.google.com/maps/dir/?api=1")).toBe(actionIcons.directionsIcon);
  });

  it("un ancla o una ruta que no es sección lleva la flecha de «ver más»", () => {
    expect(iconForHref("#formulario")).toBe(actionIcons.moreIcon);
    expect(iconForHref("/productosx")).toBe(actionIcons.moreIcon);
    expect(iconForHref("https://example.com")).toBe(actionIcons.moreIcon);
  });
});
