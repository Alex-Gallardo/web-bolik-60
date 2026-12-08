import {
  AppWindow,
  Bug,
  Eye,
  FlaskConical,
  MessageSquare,
  PanelRight,
  Play,
  Pointer,
} from "lucide";

/**
 * Íconos de los botones que solo existen en /styleguide (BD-029): ver un aviso, reproducir una
 * animación, simular un estado. Los de acciones reales salen de components/icons/action-icons.ts.
 */
export const previewIcon = Eye;
export const playIcon = Play;
export const simulateIcon = FlaskConical;
export const sheetIcon = PanelRight;
export const dialogIcon = AppWindow;
export const popoverIcon = MessageSquare;
export const pressIcon = Pointer;
export const crashIcon = Bug;
