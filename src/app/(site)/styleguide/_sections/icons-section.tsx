import type { IconNode } from "lucide";
import type { ReactNode } from "react";
import { ToneIcon } from "@/components/feedback/tone-icon";
import {
  addToQuoteIcon,
  cancelIcon,
  catalogIcon,
  clearIcon,
  companyIcon,
  confirmIcon,
  copyIcon,
  directionsIcon,
  downloadIcon,
  faqIcon,
  filterIcon,
  historyIcon,
  homeIcon,
  kitsIcon,
  locateIcon,
  loginIcon,
  logoutIcon,
  mailIcon,
  mapIcon,
  moreIcon,
  phoneIcon,
  quoteIcon,
  removeIcon,
  retryIcon,
  saveIcon,
  schoolIcon,
  searchIcon,
  sendIcon,
  storeIcon,
  undoIcon,
  uploadIcon,
  whatsappIcon,
  whereToBuyIcon,
} from "@/components/icons/action-icons";
import { Icon } from "@/components/icons/icon";
import { Pending } from "../_components/pending";
import { SgSection } from "../_components/sg-section";

/** Trazo común de los íconos propios: 24 px, línea de 2.5, puntas redondas, color del texto. */
function Glyph({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      className="size-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

/** Íconos en línea que ya usa el sitio (los paths son los mismos de cada componente). */
const ICONS: { name: string; use: string; icon: ReactNode }[] = [
  { name: "Éxito", use: "Toasts y avisos", icon: <ToneIcon tone="success" className="size-6" /> },
  {
    name: "Información",
    use: "Toasts y avisos",
    icon: <ToneIcon tone="info" className="size-6" />,
  },
  {
    name: "Advertencia",
    use: "Toasts y sin conexión",
    icon: <ToneIcon tone="warning" className="size-6" />,
  },
  { name: "Error", use: "Toasts y avisos", icon: <ToneIcon tone="error" className="size-6" /> },
  {
    name: "Cerrar",
    use: "Dialog y Sheet",
    icon: (
      <Glyph>
        <path d="m6 6 12 12M18 6 6 18" />
      </Glyph>
    ),
  },
  {
    name: "Más / abrir",
    use: "Acordeón (rota a ×)",
    icon: (
      <Glyph>
        <path d="M12 5v14M5 12h14" />
      </Glyph>
    ),
  },
  {
    name: "Flecha",
    use: "Tarjetas por público y botones",
    icon: (
      <Glyph>
        <path d="M5 12h14m-6-6 6 6-6 6" />
      </Glyph>
    ),
  },
];

/** Íconos de los botones (BD-029, docs/08 §5): uno por acción, de Lucide salvo WhatsApp. */
const ACTIONS: { name: string; use: string; node: IconNode }[] = [
  { name: "Cotizar", use: "Mi cotización, mayoreo", node: quoteIcon },
  { name: "Agregar a mi cotización", use: "Ficha, kits, mayoreo", node: addToQuoteIcon },
  { name: "Enviar", use: "Formularios", node: sendIcon },
  { name: "Ver productos", use: "Catálogo y categorías", node: catalogIcon },
  { name: "Dónde comprar", use: "Tiendas y departamentos", node: whereToBuyIcon },
  { name: "Comprar en / distribuidor", use: "Tiendas en línea", node: storeIcon },
  { name: "Cómo llegar", use: "Mapa de la tienda", node: directionsIcon },
  { name: "Usar mi ubicación", use: "Dónde comprar", node: locateIcon },
  { name: "Ver mapa", use: "Dónde comprar", node: mapIcon },
  { name: "WhatsApp", use: "Contacto (trazo propio)", node: whatsappIcon },
  { name: "Llamar", use: "Tiendas y contacto", node: phoneIcon },
  { name: "Escribir", use: "Contacto", node: mailIcon },
  { name: "Buscar", use: "Buscador y filtros", node: searchIcon },
  { name: "Filtros", use: "Catálogo", node: filterIcon },
  { name: "Limpiar filtros", use: "Catálogo y tiendas", node: clearIcon },
  { name: "Confirmar / aplicar", use: "Diálogos y filtros", node: confirmIcon },
  { name: "Cancelar", use: "Diálogos", node: cancelIcon },
  { name: "Quitar / descartar", use: "Cotización y diálogos", node: removeIcon },
  { name: "Deshacer", use: "Cotización", node: undoIcon },
  { name: "Copiar", use: "Mensaje de WhatsApp", node: copyIcon },
  { name: "Reintentar", use: "Errores", node: retryIcon },
  { name: "Inicio", use: "404", node: homeIcon },
  { name: "Escuelas", use: "Bolik en tu escuela", node: schoolIcon },
  { name: "Kits escolares", use: "Kits", node: kitsIcon },
  { name: "Empresas", use: "Personalizados", node: companyIcon },
  { name: "Nuestra historia", use: "Historia", node: historyIcon },
  { name: "Preguntas frecuentes", use: "FAQ", node: faqIcon },
  { name: "Descargar", use: "Ficha técnica en PDF", node: downloadIcon },
  { name: "Guardar", use: "Admin", node: saveIcon },
  { name: "Subir imagen", use: "Admin", node: uploadIcon },
  { name: "Entrar", use: "Admin", node: loginIcon },
  { name: "Salir", use: "Admin", node: logoutIcon },
  { name: "Ver más", use: "Al final, enlaces de texto", node: moreIcon },
];

/** 13 · Íconos: los de los botones (uno por acción) y los propios en uso. */
export function IconsSection() {
  return (
    <SgSection
      id="iconos"
      intro="Siempre junto a un texto o con nombre accesible: el ícono solo nunca es el único indicador."
    >
      <h3>Botones: uno por acción</h3>
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
        {ACTIONS.map((item) => (
          <li
            key={item.name}
            className="flex items-center gap-3 rounded-lg border-2 border-line p-4 text-ink"
          >
            <Icon node={item.node} className="size-6" />
            <span className="flex flex-col">
              <span className="font-bold">{item.name}</span>
              <span className="text-sm text-muted">{item.use}</span>
            </span>
          </li>
        ))}
      </ul>
      <h3>Propios del sitio</h3>
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
        {ICONS.map((item) => (
          <li
            key={item.name}
            className="flex items-center gap-3 rounded-lg border-2 border-line p-4 text-ink"
          >
            {item.icon}
            <span className="flex flex-col">
              <span className="font-bold">{item.name}</span>
              <span className="text-sm text-muted">{item.use}</span>
            </span>
          </li>
        ))}
      </ul>
      <Pending what="Íconos de beneficios" ticket="BD-062" />
    </SgSection>
  );
}
