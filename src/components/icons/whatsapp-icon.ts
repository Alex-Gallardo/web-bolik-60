import type { IconNode } from "lucide";

/**
 * WhatsApp (BD-029): Lucide no trae logos de marcas. Globo de conversación con el auricular, el
 * mismo trazo del botón flotante (BD-042). Módulo aparte para que action-icons.ts sea solo
 * reexportaciones (ver allí).
 */
export const whatsappIcon: IconNode = [
  ["path", { d: "M4 20l1.3-3.9A8 8 0 1 1 8 19z" }],
  ["path", { d: "M9 9.5c.3 2 2.5 4.2 4.5 4.5" }],
];
