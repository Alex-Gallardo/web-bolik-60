import { LOGO_READY, type CustomerType, type LogoReady } from "@/lib/constants";

/**
 * Lo del formulario de /cotizacion que no necesita Zod (BD-072): campos, largos y tipos de cliente.
 * Aparte de schema.ts para que la página los use sin descargar `zod/mini` al cargar: el esquema
 * llega con el primer uso del formulario (docs/12 §2).
 */

/** Largos máximos (columnas de QuoteRequest, SQL Server). */
export const QUOTE_FIELD_MAX = {
  organization: 160,
  name: 120,
  department: 40,
  municipality: 80,
  notes: 2000,
} as const;

/** Tipos de cliente que ofrece el formulario (doc 17 §`/cotizacion`); la base acepta más. */
export const QUOTE_FORM_CUSTOMER_TYPES = [
  "libreria",
  "empresa",
  "colegio",
  "otro",
] as const satisfies readonly CustomerType[];

/** «Otro» no pide institución (doc 17: «opcional para "Otro"»). */
export const organizationRequired = (customerType: unknown) => customerType !== "otro";

/**
 * «¿Tienes tu logo listo?» (BD-107, docs/06 §3.11): solo se pregunta y se guarda con «Empresa» o
 * «Colegio o universidad» (las universidades también personalizan: decisión del usuario, 28 nov
 * 2026). Con otro tipo, lo que llegue se descarta.
 */
export const LOGO_CUSTOMER_TYPES = [
  "empresa",
  "colegio",
] as const satisfies readonly CustomerType[];
export const asksLogo = (customerType: unknown) =>
  (LOGO_CUSTOMER_TYPES as readonly unknown[]).includes(customerType);
export const companyLogo = (contact: { customerType: CustomerType; logoReady?: LogoReady }) =>
  asksLogo(contact.customerType) ? contact.logoReady : undefined;

/**
 * Lo que llega del navegador, sin un logo que no corresponde (otro tipo de cliente o un valor que
 * no es de LOGO_READY): es opcional, así que se descarta en lugar de pedir corregir un campo que
 * la persona no ve.
 */
export function withoutStrayLogo(contact: unknown): unknown {
  if (typeof contact !== "object" || contact === null || !("logoReady" in contact)) return contact;
  const { logoReady, ...rest } = contact as Record<string, unknown>;
  const valid = (LOGO_READY as readonly unknown[]).includes(logoReady);
  return valid && asksLogo(rest.customerType) ? contact : rest;
}

/** Campos del formulario, en el orden en que aparecen (el foco va al primero con error). */
export const QUOTE_CONTACT_FIELDS = [
  "customerType",
  "logoReady",
  "organization",
  "name",
  "phone",
  "email",
  "department",
  "municipality",
  "notes",
] as const;

export type QuoteContactField = (typeof QUOTE_CONTACT_FIELDS)[number];
