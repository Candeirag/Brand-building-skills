"use client";

import { useRef } from "react";
import { contato, isPlaceholder, site } from "@/content/site";
import { useReveal } from "@/lib/reveal";
import { hasWhatsApp, whatsappUrl } from "@/lib/whatsapp";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";

const hasAddress = !isPlaceholder(site.address);
const hasInstagram = !isPlaceholder(site.instagram);
const mapQuery = encodeURIComponent(`${site.fullName}, ${site.address}`);
const value = "text-lg font-medium text-ink";
const valueLink = `${value} underline decoration-red decoration-2 underline-offset-4 transition-opacity duration-300 hover:opacity-70`;

/** Contato: WhatsApp em destaque, telefones, endereço, horário e mapa. */
export function Contato() {
  const root = useRef<HTMLElement>(null);
  useReveal(root);

  return (
    <section ref={root} id="contato" aria-labelledby="contato-titulo" className="px-gutter bg-silver py-24 lg:py-36">
      <div className="grid gap-x-12 gap-y-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 id="contato-titulo" data-reveal className="display text-[2.2rem] text-ink md:text-6xl">
            {contato.title}
          </h2>
          <p data-reveal className="mt-4 max-w-[40ch] text-base text-slate md:text-lg">
            {contato.text}
          </p>
          <div data-reveal className="mt-8">
            <WhatsAppButton>{contato.cta}</WhatsAppButton>
          </div>

          <dl className="mt-12 grid gap-x-8 gap-y-8 sm:grid-cols-2">
            <div data-reveal>
              <dt className="eyebrow text-slate">Telefones</dt>
              <dd className="mt-2 flex flex-col items-start gap-1.5">
                {hasWhatsApp && (
                  <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className={valueLink}>
                    {site.whatsapp.display}
                    <span className="sr-only"> (WhatsApp, abre em nova aba)</span>
                  </a>
                )}
                <a href={`tel:${site.phone.number}`} className={valueLink}>
                  {site.phone.display}
                </a>
              </dd>
            </div>
            <div data-reveal>
              <dt className="eyebrow text-slate">Horário</dt>
              <dd className={`${value} mt-2`}>{site.hours}</dd>
            </div>
            <div data-reveal>
              <dt className="eyebrow text-slate">Endereço</dt>
              <dd className="mt-2">
                <address className={`${value} not-italic`}>{site.address}</address>
              </dd>
            </div>
            <div data-reveal>
              <dt className="eyebrow text-slate">Instagram</dt>
              <dd className="mt-2">
                {hasInstagram ? (
                  <a
                    href={`https://www.instagram.com/${site.instagram.replace(/^@/, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={valueLink}
                  >
                    {site.instagram}
                    <span className="sr-only"> (abre em nova aba)</span>
                  </a>
                ) : (
                  <span className={value}>{site.instagram}</span>
                )}
              </dd>
            </div>
          </dl>
        </div>

        <div data-reveal className="lg:col-span-6 lg:col-start-7">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-mist bg-paper lg:aspect-auto lg:h-full lg:min-h-[28rem]">
            {hasAddress ? (
              <iframe
                title={`Mapa: como chegar à ${site.name}`}
                src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="absolute inset-0 size-full border-0 grayscale-[0.6]"
              />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-6 text-center">
                <p className="eyebrow text-slate">Mapa do Google</p>
                <p className="max-w-[34ch] text-sm text-slate">
                  Aparece aqui assim que o endereço real for preenchido em src/content/site.ts.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
