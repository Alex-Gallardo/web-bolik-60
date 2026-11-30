/**
 * «Cómo llegar» a la planta en /contacto (BD-111): Google Maps con la razón social y la dirección
 * de los ajustes. Sin coordenadas verificadas de la planta, Maps la busca por nombre y dirección,
 * como las tiendas sin verificar (store-card.tsx).
 */
export function plantDirectionsUrl(legalName: string, address: string): string {
  const place = [legalName, address]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(", ");
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(place)}`;
}
