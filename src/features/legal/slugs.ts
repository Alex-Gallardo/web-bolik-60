/**
 * Las páginas legales (BD-112, docs/06 §3.18), en el orden del pie. Aparte de documents.ts (que
 * trae Zod y el Markdown): proxy.ts las usa para responder un 404 real a cualquier otro slug.
 */
export const LEGAL_SLUGS = ["privacidad", "terminos", "cookies"] as const;
export type LegalSlug = (typeof LEGAL_SLUGS)[number];

export const isLegalSlug = (value: string): value is LegalSlug =>
  (LEGAL_SLUGS as readonly string[]).includes(value);

/** /legal/{algo}: ¿es una ruta legal cuyo slug no existe? (/legal sola no es de aquí). */
export function isUnknownLegalPath(pathname: string): boolean {
  const match = /^\/legal\/([^/]+)\/?$/.exec(pathname);
  return match !== null && !isLegalSlug(decodeURIComponentSafe(match[1]!));
}

function decodeURIComponentSafe(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}
