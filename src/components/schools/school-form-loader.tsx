"use client";

import type { ComponentProps } from "react";
import { retryableImport } from "@/components/feedback/feedback-store";
import { DeferredForm } from "@/components/forms/deferred-form";
import type { SchoolVisitForm } from "./school-visit-form";

type FormProps = ComponentProps<typeof SchoolVisitForm>;

const load = retryableImport(() => import("./school-visit-form").then((m) => m.SchoolVisitForm));

/** El formulario de /escuelas (BD-076) diferido (BD-105): ver DeferredForm. */
export function SchoolFormLoader(props: FormProps) {
  return (
    <DeferredForm
      load={load}
      props={props}
      whatsappUrl={props.whatsappUrl}
      // Medido (BD-112, con «Al enviar aceptas la Política de privacidad»): 83.5 rem hasta md, donde
      // los campos pasan a dos columnas; 61 rem desde md. (Antes decía sm: el formulario cambia en md.)
      reserve="min-h-[83.5rem] md:min-h-[61rem]"
    />
  );
}
