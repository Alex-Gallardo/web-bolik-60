/**
 * Códigos de barras GTIN (EAN-8, UPC-A, EAN-13 y GTIN-14): solo dígitos y con el dígito
 * verificador correcto. Atrapa casi todos los errores de transcripción (cualquier dígito cambiado y
 * la mayoría de los vecinos invertidos; no los que difieren en 5, como 0↔5 o 1↔6) antes de que
 * lleguen a la base (BD-031) o al admin.
 * UPC-A 759364663115: los dígitos se pesan 3, 1, 3, 1… desde la derecha sin contar el último, y el
 * verificador es lo que le falta a la suma para llegar a la siguiente decena.
 */
const GTIN_LENGTHS = new Set([8, 12, 13, 14]);

export function isValidGtin(code: string): boolean {
  if (!/^\d+$/.test(code) || !GTIN_LENGTHS.has(code.length)) return false;
  const digits = [...code].map(Number);
  const check = digits.pop()!;
  const sum = digits
    .reverse()
    .reduce((total, digit, i) => total + digit * (i % 2 === 0 ? 3 : 1), 0);
  return (10 - (sum % 10)) % 10 === check;
}

/**
 * UPC-A de uso interno: GS1 reserva los que empiezan con 2 y con 4 para que cada empresa los use
 * puertas adentro y nunca se los asigna a un producto. Los códigos de ejemplo del seed usan el 4
 * (BD-085): pasan la validación, no chocan con uno real y no se publican como `gtin12`.
 */
export function isInternalUpc(code: string): boolean {
  return /^[24]\d{11}$/.test(code);
}
