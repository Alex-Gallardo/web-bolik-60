/**
 * Un ícono por acción (docs/08 §5, BD-029): la misma acción lleva el mismo ícono en todo el sitio.
 * Solo reexportaciones de `lucide` (cada ícono es su propio módulo, sin efectos): un componente
 * cliente se lleva únicamente los trazos que importa. Con constantes propias (`export const x = Y`)
 * este archivo sería un módulo con código y Turbopack metería todos los que usa algún componente
 * cliente en el mismo chunk. Se dibujan con <Icon node={…} />.
 */
export {
  /** Cotizar, «Mi cotización», ir a /cotizacion o /mayoreo. */
  ClipboardList as quoteIcon,
  /** Agregar un producto, un kit o el pedido mínimo a la cotización. */
  ClipboardPlus as addToQuoteIcon,
  /** Ver productos, el catálogo o una categoría. */
  LayoutGrid as catalogIcon,
  /** Dónde comprar, ver tiendas o una tienda. */
  MapPin as whereToBuyIcon,
  /** Una librería o un punto de venta en línea. */
  Store as storeIcon,
  /** Cómo llegar (abre la ruta en el mapa). */
  Navigation as directionsIcon,
  /** Usar mi ubicación. */
  LocateFixed as locateIcon,
  /** Ver el mapa. */
  Map as mapIcon,
  /** Llamar por teléfono. */
  Phone as phoneIcon,
  /** Escribir un correo. */
  Mail as mailIcon,
  /** Enviar un formulario. */
  Send as sendIcon,
  /** Subir una imagen o un archivo (admin). */
  Upload as uploadIcon,
  /** Guardar (admin). */
  Save as saveIcon,
  /** Buscar. */
  Search as searchIcon,
  /** Filtrar o ver los filtros. */
  SlidersHorizontal as filterIcon,
  /** Limpiar los filtros o la búsqueda. */
  RotateCcw as clearIcon,
  /** Bolik en tu escuela. */
  School as schoolIcon,
  /** Kits escolares. */
  Backpack as kitsIcon,
  /** Empresas y personalizados. */
  Building2 as companyIcon,
  /** Nuestra historia. */
  History as historyIcon,
  /** Preguntas frecuentes. */
  CircleHelp as faqIcon,
  /** Copiar un texto (el mensaje de WhatsApp). */
  Copy as copyIcon,
  /** Descargar (PDF, ficha técnica). */
  Download as downloadIcon,
  /** Reintentar o recargar. */
  RotateCw as retryIcon,
  /** Volver al inicio. */
  House as homeIcon,
  /** Confirmar. */
  Check as confirmIcon,
  /** Cancelar o cerrar. */
  X as cancelIcon,
  /** Quitar o vaciar. */
  Trash2 as removeIcon,
  /** Deshacer (volver a agregar lo que se quitó). */
  Undo2 as undoIcon,
  /** Entrar al admin. */
  LogIn as loginIcon,
  /** Salir del admin. */
  LogOut as logoutIcon,
  /** Ver más o seguir a otra página (va al final del texto). */
  ArrowRight as moreIcon,
  /** Hecho por manos guatemaltecas (franja de marca, BD-059; no es un botón). */
  HandHeart as handmadeIcon,
  /** De generación en generación (franja de marca, BD-059; no es un botón). */
  Users as generationsIcon,
  /** Planta de reciclaje propia (franja de marca, BD-087; no es un botón). */
  Factory as plantIcon,
  /** Del primer trazo a la oficina (franja de marca, BD-087; no es un botón). */
  Pencil as strokeIcon,
  /** Productos 100% reciclables (franja de marca, BD-087; no es un botón). */
  Recycle as recycleIcon,
  /** Universidades (nota de público de la home, BD-086). */
  GraduationCap as universityIcon,
  /** Distribuidores (nota de público de la home, BD-086). */
  Truck as distributorIcon,
} from "lucide";

/** WhatsApp: Lucide no trae logos de marcas (whatsapp-icon.ts). */
export { whatsappIcon } from "./whatsapp-icon";
