import type { Route } from "next";
import Link from "next/link";
import { privacyNotice as t } from "@/content/forms";

/**
 * «Al enviar aceptas la Política de privacidad.» debajo del botón de enviar de los formularios
 * públicos (BD-112): cotización, escuelas, distribuidores y contacto. Sin casilla (decisión del
 * usuario). El enlace mide 44 px de alto para tocarlo con el dedo.
 */
export function PrivacyNotice() {
  return (
    <p className="text-center text-sm text-muted">
      {t.before}{" "}
      <Link
        href={t.href as Route}
        prefetch={false}
        className="inline-flex min-h-11 items-center font-bold text-accent-text underline underline-offset-4"
      >
        {t.link}
      </Link>
      .
    </p>
  );
}
