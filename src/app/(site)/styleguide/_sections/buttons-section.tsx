import Link from "next/link";
import {
  catalogIcon,
  quoteIcon,
  removeIcon,
  sendIcon,
  storeIcon,
  whatsappIcon,
  whereToBuyIcon,
  moreIcon,
} from "@/components/icons/action-icons";
import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";
import { SgSection } from "../_components/sg-section";
import { LoadingDemo } from "../_demos/loading-demo";

/**
 * 6 · Botones: variantes × tamaños × estados (cargando y deshabilitado incluidos). Todos llevan
 * ícono (BD-029): al inicio el de su acción; «ver más» y «ver ficha» (navegación genérica), la flecha al final.
 */
export function ButtonsSection() {
  return (
    <SgSection
      id="botones"
      intro="Variantes, tamaños y estados. Cada botón lleva el ícono de su acción (docs/08 §5). Con el teclado se ve el foco."
    >
      <div className="flex flex-col gap-4">
        <h3>Sobre fondo claro</h3>
        <div className="flex flex-wrap items-center gap-4">
          <Button startIcon={<Icon node={quoteIcon} />}>Cotizar</Button>
          <Button variant="dark" startIcon={<Icon node={catalogIcon} />}>
            Ver productos
          </Button>
          <Button variant="outline" startIcon={<Icon node={whereToBuyIcon} />}>
            Dónde comprar
          </Button>
          <Button variant="whatsapp" startIcon={<Icon node={whatsappIcon} />}>
            Escríbenos por WhatsApp
          </Button>
          <Button variant="danger" startIcon={<Icon node={removeIcon} />}>
            Descartar
          </Button>
          <Button variant="link" endIcon={<Icon node={moreIcon} />}>
            Ver todas las tiendas
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-4 rounded-xl bg-navy p-6 text-paper">
        <h3 className="text-paper">Sobre fondo oscuro</h3>
        <div className="flex flex-wrap items-center gap-4">
          <Button variant="accent" startIcon={<Icon node={quoteIcon} />}>
            Cotizar por mayor
          </Button>
          <Button variant="ghost-light" startIcon={<Icon node={storeIcon} />}>
            Ser distribuidor
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <h3>Tamaños</h3>
        <div className="flex flex-wrap items-center gap-4">
          <Button size="sm" startIcon={<Icon node={sendIcon} />}>
            Pequeño (admin)
          </Button>
          <Button startIcon={<Icon node={sendIcon} />}>Mediano</Button>
          <Button size="lg" startIcon={<Icon node={sendIcon} />}>
            Grande
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <h3>Como enlace y deshabilitado</h3>
        <div className="flex flex-wrap items-center gap-4">
          <Button asChild endIcon={<Icon node={moreIcon} />}>
            <Link href="/styleguide/datos">Ver los datos</Link>
          </Button>
          <Button disabled startIcon={<Icon node={sendIcon} />}>
            Deshabilitado
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <h3>Cargando</h3>
        <LoadingDemo />
      </div>

      <div className="flex flex-col gap-4">
        <h3>Ancho completo en móvil</h3>
        <Button block size="lg" startIcon={<Icon node={sendIcon} />}>
          Enviar cotización
        </Button>
      </div>
    </SgSection>
  );
}
