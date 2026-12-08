import type { Route } from "next";
import { getImageProps } from "next/image";
import Link from "next/link";
import { ContactForm } from "@/components/forms/contact-form";
import { FormNoScript } from "@/components/forms/form-noscript";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Section } from "@/components/layout/section";
import { buttonVariants } from "@/components/ui/button-variants";
import { breadcrumbsText } from "@/content/breadcrumbs";
import { contactPage as t } from "@/content/contact";
import { footerText } from "@/content/footer";
import { finalCta } from "@/content/home";
import { ui } from "@/content/ui";
import { plantDirectionsUrl } from "@/features/contact/directions";
import { JsonLd, contactPageJsonLd } from "@/features/seo/jsonld";
import { buildMetadata } from "@/features/seo/metadata";
import { formatPhone, toInternationalPhone } from "@/lib/format";
import { whatsappEventData } from "@/lib/whatsapp-event";
import { whatsappMessage, whatsappUrl } from "@/lib/whatsapp";
import { getContactMapImage, getSiteSettings } from "@/server/data/content";
import { Icon } from "@/components/icons/icon";
import { directionsIcon, moreIcon, phoneIcon, whatsappIcon } from "@/components/icons/action-icons";

const PATH = "/contacto";

export const metadata = buildMetadata({
  title: t.metaTitle,
  description: t.metaDescription,
  path: PATH,
});

const h2 = "font-display text-[length:var(--fs-h2)] font-extrabold";

/**
 * Contacto (docs/06 §3.15, BD-111). Estática.
 *
 * Hero (migas, h1 «Hablemos» y la descripción de doc 17) con los accesos rápidos a cotización y
 * escuelas. «Escríbenos»: el formulario de BD-076, directo (no diferido: es lo principal y está
 * a la vista), con su aviso sin JS. «Visítanos»: razón social, dirección, teléfono, horario y WhatsApp de los ajustes (los del
 * pie: NAP idéntico, docs/10 §11), «Cómo llegar» a Google Maps y el mapa estático de la planta si
 * hay imagen (ajuste contact_map_image): una imagen, sin librerías de mapa. JSON-LD: BreadcrumbList
 * y ContactPage hacia la organización.
 */
export default async function ContactPage() {
  const [settings, map] = await Promise.all([getSiteSettings(), getContactMapImage()]);
  const whatsapp = settings.whatsappNumber
    ? whatsappUrl(settings.whatsappNumber, whatsappMessage({ context: "general" }))
    : null;
  const tel = toInternationalPhone(settings.phone);

  // La última miga es la página actual, con el texto de su h1 (BD-093, seo.spec.ts).
  const crumbs = [breadcrumbsText.home, { name: t.title, path: PATH }];

  return (
    <>
      <Section background="soft" spacing="sm">
        <div className="flex max-w-3xl flex-col gap-5">
          <Breadcrumbs crumbs={crumbs} />
          <h1 className="font-display text-[length:var(--fs-h1)] leading-tight font-extrabold">
            {t.title}
          </h1>
          <p className="text-[length:var(--fs-lead)]">{t.metaDescription}</p>
          <ul className="mt-2 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-x-8">
            {t.shortcuts.map((shortcut) => (
              <li key={shortcut.href} className="flex flex-wrap items-center gap-x-2">
                <span className="font-bold text-heading">{shortcut.question}</span>
                <Link
                  href={shortcut.href as Route}
                  prefetch={false}
                  className={buttonVariants({ variant: "link" })}
                >
                  {shortcut.label}
                  <Icon node={moreIcon} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section background="paper">
        <div className="grid gap-12 lg:grid-cols-[3fr_2fr] lg:gap-16">
          <section aria-labelledby="contacto-formulario" className="flex min-w-0 flex-col gap-4">
            <h2 id="contacto-formulario" className={h2}>
              {t.formTitle}
            </h2>
            <FormNoScript whatsappUrl={whatsapp} whatsappNumber={settings.whatsappNumber} />
            {/*
              Directo, no diferido: va justo debajo del hero y se descargaría al cargar de todos
              modos. Así llega en el HTML, sin hueco ni CLS (tope propio de 170 KB, BD-111).
            */}
            <ContactForm whatsappUrl={whatsapp} />
          </section>

          <section aria-labelledby="contacto-visitanos" className="flex min-w-0 flex-col gap-5">
            <h2 id="contacto-visitanos" className={h2}>
              {t.visitTitle}
            </h2>
            <address className="flex flex-col gap-1 not-italic">
              <span className="font-bold text-heading">{settings.legalName}</span>
              <span>{settings.address}</span>
              {tel ? (
                <a
                  href={`tel:+${tel}`}
                  aria-label={footerText.call(formatPhone(settings.phone))}
                  className={buttonVariants({ variant: "link", className: "w-fit tnum" })}
                >
                  <Icon node={phoneIcon} />
                  {formatPhone(settings.phone)}
                </a>
              ) : (
                <span>{settings.phone}</span>
              )}
              <span>{settings.businessHours}</span>
            </address>
            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
              <a
                href={plantDirectionsUrl(settings.legalName, settings.address)}
                target="_blank"
                rel="noopener noreferrer"
                data-event="maps_click"
                className={buttonVariants({ variant: "outline", block: true })}
              >
                <Icon node={directionsIcon} />
                {ui.cards.directions}
                <span className="sr-only">{` ${ui.cards.newTab}`}</span>
              </a>
              {whatsapp ? (
                <a
                  href={whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonVariants({ variant: "whatsapp", block: true })}
                  {...whatsappEventData("general")}
                >
                  <Icon node={whatsappIcon} />
                  {finalCta.whatsapp}
                  <span className="sr-only">{` ${ui.cards.newTab}`}</span>
                </a>
              ) : null}
            </div>
            {map ? (
              // Mapa estático (criterio: sin librerías de mapa): una imagen con los atributos de
              // next/image (getImageProps, como el póster de /nuestra-historia: sin el JS del
              // componente Image). Diferida y sin priority: no es el LCP.
              // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
              <img
                {...getImageProps({
                  src: map.src,
                  alt: map.alt,
                  width: map.width,
                  height: map.height,
                  sizes: "(min-width: 1280px) 480px, (min-width: 1024px) 40vw, 100vw",
                }).props}
                className="h-auto w-full rounded-xl border-2 border-line"
              />
            ) : null}
          </section>
        </div>
      </Section>

      <JsonLd
        data={contactPageJsonLd({ name: t.title, description: t.metaDescription, path: PATH })}
      />
    </>
  );
}
