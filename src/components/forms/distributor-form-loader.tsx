"use client";

import type { ComponentProps } from "react";
import { retryableImport } from "@/components/feedback/feedback-store";
import { DeferredForm } from "./deferred-form";
import type { DistributorForm } from "./distributor-form";

type FormProps = ComponentProps<typeof DistributorForm>;

const load = retryableImport(() => import("./distributor-form").then((m) => m.DistributorForm));

/** «Quiero ser distribuidor» (BD-076) diferido en /mayoreo (BD-106): ver DeferredForm. */
export function DistributorFormLoader(props: FormProps) {
  return (
    <DeferredForm
      load={load}
      props={props}
      whatsappUrl={props.whatsappUrl}
      // Medido (BD-106): 73.5 rem hasta md, donde los campos pasan a dos columnas; 51 rem desde md.
      reserve="min-h-[73.5rem] md:min-h-[51rem]"
    />
  );
}
