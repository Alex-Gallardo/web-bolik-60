"use client";

import { useState, type ReactNode } from "react";
import { EmptyState } from "@/components/feedback/empty-state";
import { InlineAlert } from "@/components/feedback/inline-alert";
import { useFeedback } from "@/components/feedback/use-feedback";
import { Button } from "@/components/ui/button";
import { ChipToggle } from "@/components/ui/chip";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { feedback } from "@/content/feedback";
import { ui } from "@/content/ui";
import { EXAMPLES } from "./examples";
import { Icon } from "@/components/icons/icon";
import { crashIcon, previewIcon, simulateIcon } from "../_components/demo-icons";
import {
  addToQuoteIcon,
  clearIcon,
  copyIcon,
  downloadIcon,
  locateIcon,
  mapIcon,
  removeIcon,
  saveIcon,
  sendIcon,
  uploadIcon,
  whatsappIcon,
} from "@/components/icons/action-icons";

type Row = {
  action: string;
  type: "Toast" | "Dialog" | "Inline" | "Inline + Toast" | "Dialog + Toast" | "Sheet" | "Página";
  textKey: string;
  demo: ReactNode;
  /** Ticket que conecta la pieza final, si no es este. */
  later?: string;
};

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** El error se lanza al renderizar: lo atrapa (site)/error.tsx, como un error real. */
function Thrower({ armed }: { armed: boolean }) {
  if (armed) throw new Error("Error de prueba de la vitrina (BD-024)");
  return null;
}

type FeedbackDemoProps = { productName: string; storeName: string };

/**
 * Cada fila de la matriz de feedback (docs/08 §4) con un ejemplo que funciona y los textos reales
 * de content/feedback.ts. Criterio de aceptación de BD-024.
 */
export function FeedbackDemo({ productName, storeName }: FeedbackDemoProps) {
  const { toast, dialog } = useFeedback();
  const [count, setCount] = useState(0);
  const [qty, setQty] = useState(2);
  const [lineVisible, setLineVisible] = useState(true);
  const [sending, setSending] = useState(false);
  const [name, setName] = useState("");
  const [nameError, setNameError] = useState<string>();
  const [shake, setShake] = useState(0);
  const [color, setColor] = useState<(typeof EXAMPLES.colors)[number]>(EXAMPLES.colors[0]);
  const [progress, setProgress] = useState<number | null>(null);
  const [crash, setCrash] = useState(false);

  const removeLine = () => {
    setLineVisible(false);
    toast(feedback.quote.removed(productName), { onAction: () => setLineVisible(true) });
  };

  const retrySend = () =>
    dialog(feedback.quote.failed, {
      kind: "error",
      onPrimary: async () => {
        await wait(1200);
        dialog(feedback.quote.sent(EXAMPLES.quoteFolio), { kind: "success" });
      },
    });

  const locate = async (result: "ok" | "denied" | "far") => {
    toast(feedback.stores.locating, { id: "stores-locate" });
    await wait(1200);
    const message = {
      ok: feedback.stores.located(EXAMPLES.storesFound),
      denied: feedback.stores.locationDenied,
      far: feedback.stores.noneNearby,
    }[result];
    toast(message, { id: "stores-locate" });
  };

  const upload = async () => {
    for (let p = 0; p <= 100; p += 25) {
      setProgress(p);
      await wait(250);
    }
    setProgress(null);
    toast(feedback.admin.uploadOk);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EXAMPLES.whatsappMessage(productName));
      toast(feedback.whatsapp.copied);
    } catch {
      toast(feedback.whatsapp.copyFailed);
    }
  };

  const rows: Row[] = [
    {
      action: "Agregar a cotización",
      type: "Toast",
      textKey: "quote.added",
      demo: (
        <div className="flex items-center gap-3">
          <Button
            startIcon={<Icon node={addToQuoteIcon} />}
            onClick={() => {
              setCount((n) => n + 1);
              // «Ver cotización» abrirá el drawer (BD-071); aquí cierra el aviso.
              toast(feedback.quote.added(productName, 2, "cajillas"), { onAction: () => {} });
            }}
          >
            Agregar a cotización
          </Button>
          <span
            key={count}
            aria-hidden="true"
            className="badge-pop grid size-8 place-items-center rounded-full bg-yellow text-sm font-bold text-ink"
          >
            {count}
          </span>
        </div>
      ),
    },
    {
      action: "Cambiar cantidad",
      type: "Inline",
      textKey: "—",
      demo: (
        <Field id="demo-qty" label="Cajillas">
          <QuantityStepper value={qty} onChange={setQty} />
        </Field>
      ),
    },
    {
      action: "Quitar línea",
      type: "Toast",
      textKey: "quote.removed",
      later: "BD-071 (colapso A-36)",
      demo: lineVisible ? (
        <div className="flex items-center justify-between gap-3 rounded-md border-2 border-line px-4 py-2">
          <span>{productName}</span>
          <Button
            startIcon={<Icon node={removeIcon} />}
            variant="link"
            size="sm"
            onClick={removeLine}
          >
            Quitar
          </Button>
        </div>
      ) : (
        <p className="text-sm text-muted">Línea quitada: usa «Deshacer» en el aviso.</p>
      ),
    },
    {
      action: "Enviar cotización (cargando)",
      type: "Inline",
      textKey: "quote.sending",
      demo: (
        <Button
          startIcon={<Icon node={sendIcon} />}
          loading={sending}
          loadingText={feedback.quote.sending.title}
          onClick={async () => {
            setSending(true);
            await wait(1500);
            setSending(false);
          }}
        >
          Enviar cotización
        </Button>
      ),
    },
    {
      action: "Cotización enviada",
      type: "Dialog",
      textKey: "quote.sent",
      demo: (
        <Button
          startIcon={<Icon node={previewIcon} />}
          onClick={() => dialog(feedback.quote.sent(EXAMPLES.quoteFolio), { kind: "success" })}
        >
          Ver diálogo de éxito
        </Button>
      ),
    },
    {
      action: "Error al enviar",
      type: "Dialog",
      textKey: "quote.failed",
      demo: (
        <Button startIcon={<Icon node={previewIcon} />} variant="outline" onClick={retrySend}>
          Ver diálogo de error
        </Button>
      ),
    },
    {
      action: "Formulario con errores",
      type: "Inline + Toast",
      textKey: "forms.invalid",
      demo: (
        <form
          noValidate
          className="flex flex-col gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            if (name.trim()) {
              setNameError(undefined);
              return;
            }
            setNameError(feedback.forms.errors.required);
            setShake((n) => n + 1);
            document.getElementById("demo-name")?.focus();
            toast(feedback.forms.invalid);
          }}
        >
          <Field id="demo-name" label="Tu nombre" required error={nameError} shakeKey={shake}>
            <Input value={name} onChange={(event) => setName(event.target.value)} />
          </Field>
          <Button
            startIcon={<Icon node={sendIcon} />}
            type="submit"
            variant="outline"
            className="self-start"
          >
            Enviar vacío
          </Button>
        </form>
      ),
    },
    {
      action: "Límite de envíos",
      type: "Dialog",
      textKey: "forms.rateLimited",
      demo: (
        <Button
          startIcon={<Icon node={previewIcon} />}
          variant="outline"
          onClick={() => dialog(feedback.forms.rateLimited, { kind: "error" })}
        >
          Ver diálogo de límite
        </Button>
      ),
    },
    {
      action: "Solicitud de visita escolar",
      type: "Dialog",
      textKey: "forms.schoolSent",
      demo: (
        <Button
          startIcon={<Icon node={previewIcon} />}
          variant="accent"
          onClick={() =>
            dialog(feedback.forms.schoolSent(EXAMPLES.schoolFolio, EXAMPLES.schoolName), {
              kind: "success",
              celebrate: true,
            })
          }
        >
          Ver diálogo festivo
        </Button>
      ),
    },
    {
      action: "Solicitud de distribuidor",
      type: "Dialog",
      textKey: "forms.distributorSent",
      demo: (
        <Button
          startIcon={<Icon node={previewIcon} />}
          variant="outline"
          onClick={() =>
            dialog(feedback.forms.distributorSent(EXAMPLES.distributorFolio), { kind: "success" })
          }
        >
          Ver diálogo de distribuidor
        </Button>
      ),
    },
    {
      action: "Mensaje de contacto",
      type: "Dialog",
      textKey: "forms.contactSent",
      demo: (
        <Button
          startIcon={<Icon node={previewIcon} />}
          variant="outline"
          onClick={() => dialog(feedback.forms.contactSent, { kind: "success" })}
        >
          Ver diálogo de contacto
        </Button>
      ),
    },
    {
      action: "Error al enviar una solicitud o un mensaje",
      type: "Dialog",
      textKey: "forms.failed",
      demo: (
        <Button
          startIcon={<Icon node={previewIcon} />}
          variant="outline"
          onClick={() => {
            const { title, body, primary, secondary, primaryIcon, secondaryIcon } =
              feedback.forms.failed;
            dialog(
              { title, body, primary, secondary, primaryIcon, secondaryIcon },
              { kind: "error" },
            );
          }}
        >
          Ver error de solicitud
        </Button>
      ),
    },
    {
      action: "Abrir WhatsApp",
      type: "Sheet",
      textKey: "whatsapp.opened",
      later: "BD-025 (Sheet) y BD-067 (vista previa)",
      demo: (
        <div className="flex flex-col gap-3">
          <p className="rounded-md bg-soft p-3 text-sm [overflow-wrap:anywhere]">
            {EXAMPLES.whatsappMessage(productName)}
          </p>
          <Button
            startIcon={<Icon node={whatsappIcon} />}
            variant="whatsapp"
            className="self-start"
            onClick={() => toast(feedback.whatsapp.opened)}
          >
            Abrir WhatsApp
          </Button>
        </div>
      ),
    },
    {
      action: "Copiar mensaje",
      type: "Toast",
      textKey: "whatsapp.copied / copyFailed",
      demo: (
        <Button startIcon={<Icon node={copyIcon} />} variant="outline" onClick={() => void copy()}>
          Copiar mensaje
        </Button>
      ),
    },
    {
      action: "Cambiar color en ficha",
      type: "Inline",
      textKey: "catalog.colorChanged",
      later: "ficha de producto (crossfade de la imagen)",
      demo: (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-2">
            {EXAMPLES.colors.map((c) => (
              <ChipToggle
                key={c.sku}
                line="escritura"
                pressed={color.sku === c.sku}
                onClick={() => setColor(c)}
              >
                {c.name}
              </ChipToggle>
            ))}
          </div>
          <p aria-live="polite" className="text-sm font-bold">
            {feedback.catalog.colorChanged(color.name, color.sku).title}
          </p>
        </div>
      ),
    },
    {
      action: "Buscar sin resultados",
      type: "Inline",
      textKey: "catalog.noResults",
      demo: (
        <EmptyState
          illustration="no-results"
          headingLevel={4}
          {...feedback.catalog.noResults(EXAMPLES.searchQuery)}
        />
      ),
    },
    {
      action: "Filtros sin resultados",
      type: "Inline",
      textKey: "catalog.filtersEmpty",
      demo: (
        <EmptyState
          illustration="empty"
          headingLevel={4}
          title={feedback.catalog.filtersEmpty.title}
        >
          <Button startIcon={<Icon node={clearIcon} />} variant="outline" size="sm">
            {feedback.catalog.filtersEmpty.action}
          </Button>
        </EmptyState>
      ),
    },
    {
      action: "Dónde comprar: buscar una tienda sin resultados",
      type: "Inline",
      textKey: "stores.filtersEmpty",
      demo: (
        <EmptyState
          illustration="empty"
          headingLevel={4}
          title={feedback.stores.filtersEmpty.title}
        >
          <Button startIcon={<Icon node={clearIcon} />} variant="outline" size="sm">
            {feedback.stores.filtersEmpty.action}
          </Button>
        </EmptyState>
      ),
    },
    {
      action: "Dónde comprar: departamento sin tiendas",
      type: "Inline",
      textKey: "stores.noneInDepartment",
      demo: (
        <EmptyState
          illustration="empty"
          headingLevel={4}
          {...feedback.stores.noneInDepartment("Izabal")}
        />
      ),
    },
    {
      action: "Descargar PDF",
      type: "Toast",
      textKey: "catalog.pdfReady",
      demo: (
        <Button
          startIcon={<Icon node={downloadIcon} />}
          variant="outline"
          onClick={() => toast(feedback.catalog.pdfReady)}
        >
          Descargar ficha técnica
        </Button>
      ),
    },
    {
      action: "Usar mi ubicación",
      type: "Toast",
      textKey: "stores.*",
      demo: (
        <div className="flex flex-wrap gap-3">
          <Button
            startIcon={<Icon node={locateIcon} />}
            variant="outline"
            onClick={() => void locate("ok")}
          >
            Con permiso
          </Button>
          <Button
            startIcon={<Icon node={locateIcon} />}
            variant="outline"
            onClick={() => void locate("denied")}
          >
            Sin permiso
          </Button>
          <Button
            startIcon={<Icon node={locateIcon} />}
            variant="outline"
            onClick={() => void locate("far")}
          >
            Lejos de las tiendas
          </Button>
        </div>
      ),
    },
    {
      action: "Dónde comprar: el mapa no cargó",
      type: "Inline + Toast",
      textKey: "stores.mapFailed",
      demo: (
        <div className="flex flex-col items-start gap-3">
          <p className="grid h-32 w-full place-items-center rounded-xl bg-soft px-6 text-center text-muted">
            {feedback.stores.mapFailed.title}
          </p>
          <Button
            startIcon={<Icon node={mapIcon} />}
            variant="outline"
            onClick={() => toast(feedback.stores.mapFailed)}
          >
            Ver mapa (móvil)
          </Button>
        </div>
      ),
    },
    {
      action: "Sin conexión / reconexión",
      type: "Toast",
      textKey: "system.offline / system.online",
      demo: (
        <div className="flex flex-wrap gap-3">
          <Button
            startIcon={<Icon node={simulateIcon} />}
            variant="outline"
            onClick={() => window.dispatchEvent(new Event("offline"))}
          >
            Simular sin conexión
          </Button>
          <Button
            startIcon={<Icon node={simulateIcon} />}
            variant="outline"
            onClick={() => window.dispatchEvent(new Event("online"))}
          >
            Simular reconexión
          </Button>
        </div>
      ),
    },
    {
      action: "Error inesperado",
      type: "Página",
      textKey: "system.genericError",
      demo: (
        <>
          <Thrower armed={crash} />
          <Button
            startIcon={<Icon node={crashIcon} />}
            variant="danger"
            onClick={() => setCrash(true)}
          >
            Provocar un error
          </Button>
        </>
      ),
    },
    {
      action: "Admin: guardar",
      type: "Toast",
      textKey: "admin.saved",
      later: "panel admin (enlace «Ver en el sitio»)",
      demo: (
        <Button
          startIcon={<Icon node={saveIcon} />}
          onClick={() => toast(feedback.admin.saved, { onAction: () => {} })}
        >
          Guardar
        </Button>
      ),
    },
    {
      action: "Admin: eliminar",
      type: "Dialog + Toast",
      textKey: "admin.confirmDelete / admin.deleted",
      demo: (
        <Button
          startIcon={<Icon node={removeIcon} />}
          variant="danger"
          onClick={() =>
            dialog(feedback.admin.confirmDelete(`la tienda ${storeName}`), {
              kind: "confirm",
              destructive: true,
              onPrimary: () =>
                toast(feedback.admin.deleted("Punto de venta"), { onAction: () => {} }),
            })
          }
        >
          Eliminar tienda
        </Button>
      ),
    },
    {
      action: "Admin: subir imagen",
      type: "Inline + Toast",
      textKey: "admin.uploadOk",
      demo: (
        <div className="flex flex-col gap-3">
          <Button
            startIcon={<Icon node={uploadIcon} />}
            variant="outline"
            className="self-start"
            loading={progress !== null}
            loadingText={ui.loading.uploading}
            onClick={() => void upload()}
          >
            Subir imagen
          </Button>
          <div
            role="progressbar"
            aria-label={ui.loading.uploadProgress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress ?? 0}
            className="h-2 overflow-hidden rounded-full bg-soft"
          >
            <div
              className="h-full origin-left bg-blue transition-transform duration-(--dur-base) ease-(--ease-out)"
              style={{ transform: `scaleX(${(progress ?? 0) / 100})` }}
            />
          </div>
        </div>
      ),
    },
    {
      action: "Admin: falta alt",
      type: "Inline",
      textKey: "admin.altMissing",
      demo: <InlineAlert {...feedback.admin.altMissing} />,
    },
    {
      action: "Admin: sesión vencida",
      type: "Toast",
      textKey: "admin.sessionExpired",
      later: "panel admin (redirección al login)",
      demo: (
        <Button
          startIcon={<Icon node={simulateIcon} />}
          variant="outline"
          onClick={() => toast(feedback.admin.sessionExpired)}
        >
          Simular sesión vencida
        </Button>
      ),
    },
  ];

  return (
    <ol data-testid="matriz-feedback" className="grid gap-4 lg:grid-cols-2">
      {rows.map((row) => (
        <li
          key={row.action}
          data-row={row.action}
          className="flex flex-col gap-4 rounded-lg border-2 border-line bg-paper p-5"
        >
          <div className="flex flex-col gap-1">
            <h3 className="text-lg leading-tight">{row.action}</h3>
            <p className="text-sm text-muted">
              {row.type} · <code>{row.textKey}</code>
              {row.later ? <> · pieza final: {row.later}</> : null}
            </p>
          </div>
          {row.demo}
        </li>
      ))}
    </ol>
  );
}
