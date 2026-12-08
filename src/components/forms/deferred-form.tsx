"use client";

import { useCallback, useEffect, useRef, useState, type ComponentType } from "react";
import { buttonVariants } from "@/components/ui/button-variants";
import { feedback } from "@/content/feedback";
import { Icon } from "@/components/icons/icon";
import { retryIcon, whatsappIcon } from "@/components/icons/action-icons";

type Loader<P> = () => Promise<ComponentType<P>>;

/** Antes de que el formulario entre en pantalla: llega listo y lo que se mueve está fuera de vista. */
const ROOT_MARGIN = "800px";

type DeferredFormProps<P> = {
  /** retryableImport(() => import("…")): una sola descarga (otra si falló), en el archivo del formulario. */
  load: Loader<P>;
  props: P;
  whatsappUrl: string | null;
  /** Alto reservado mientras llega (sin CLS): el del formulario en móvil y desde su punto de quiebre. */
  reserve: string;
};

/**
 * Un formulario público diferido (BD-105, BD-106, docs/12 §2): React Hook Form, la validación y el
 * cliente de Server Actions pesan ~10 KB y pasaban la página de su tope de JS. Está debajo del
 * pliegue: se descarga cuando falta poco para verlo (o al llegar con el ancla del hero). Mientras,
 * el lugar queda reservado con su alto. Sin JavaScript no se puede enviar de todos modos: la página
 * trae su aviso (FormNoScript). Si no llega, el aviso de error del sistema con «Intentar de nuevo»
 * y WhatsApp.
 */
export function DeferredForm<P extends object>({
  load,
  props,
  whatsappUrl,
  reserve,
}: DeferredFormProps<P>) {
  const slot = useRef<HTMLDivElement>(null);
  const [Form, setForm] = useState<ComponentType<P> | null>(null);
  const [failed, setFailed] = useState(false);

  // Solo actualiza el estado cuando llega (o falla) el archivo: nunca dentro del efecto.
  const start = useCallback(() => {
    load().then(
      (component) => setForm(() => component),
      () => setFailed(true),
    );
  }, [load]);
  const retry = () => {
    setFailed(false);
    start();
  };

  useEffect(() => {
    const element = slot.current;
    if (!element || Form) return;
    if (typeof IntersectionObserver === "undefined") {
      start();
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          start();
        }
      },
      { rootMargin: ROOT_MARGIN },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [Form, start]);

  if (Form) return <Form {...props} />;
  const error = feedback.system.genericError;
  return (
    <div ref={slot} className={`js-only ${reserve}`}>
      {failed ? (
        <div role="alert" className="flex flex-col items-start gap-3 rounded-xl bg-paper p-6">
          <p className="font-bold text-heading">{error.title}</p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={retry}
              className={buttonVariants({ variant: "primary" })}
            >
              <Icon node={retryIcon} />
              {error.primary}
            </button>
            {whatsappUrl ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({ variant: "whatsapp" })}
              >
                <Icon node={whatsappIcon} />
                {error.whatsapp}
              </a>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
