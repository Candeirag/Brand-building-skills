"use client";

import { useRef } from "react";
import { useReveal } from "@/lib/reveal";
import { WhatsAppLink } from "@/components/ui/WhatsAppButton";

type ServicoProps = {
  id: string;
  number: string;
  name: string;
  title: string;
  text: string;
  cta: string;
  whatsapp: string;
  /** Aviso da prévia: a cena 3D desta seção ainda vai ser feita. */
  next?: string;
  tone?: "paper" | "silver";
};

/**
 * Seção de serviço sem cena 3D (lanternagem e pintura, autopeças).
 * Na versão final cada uma ganha sua cena; por enquanto, o texto definitivo
 * e um quadro reservado para o 3D.
 */
export function Servico({ id, number, name, title, text, cta, whatsapp, next, tone = "paper" }: ServicoProps) {
  const root = useRef<HTMLElement>(null);
  useReveal(root);

  return (
    <section
      ref={root}
      id={id}
      aria-labelledby={`${id}-titulo`}
      className={`px-gutter py-24 lg:py-36 ${tone === "paper" ? "bg-paper" : "bg-silver"}`}
    >
      <div className="grid gap-x-12 gap-y-10 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-5">
          <p data-reveal className="eyebrow flex items-center gap-3 text-slate">
            <span className="text-red">{number}</span>
            <span className="h-px w-6 bg-mist" aria-hidden="true" />
            {name}
          </p>
          <h2 id={`${id}-titulo`} data-reveal className="display mt-3 text-[1.9rem] text-ink md:text-5xl">
            {title}
          </h2>
          <p data-reveal className="mt-4 max-w-[44ch] text-base text-slate md:text-lg">
            {text}
          </p>
          <div data-reveal>
            <WhatsAppLink message={whatsapp} className="mt-6">
              {cta}
            </WhatsAppLink>
          </div>
        </div>

        {next && (
          <div data-reveal className="lg:col-span-6 lg:col-start-7">
            <div className="studio relative flex aspect-[4/3] items-end overflow-hidden rounded-3xl border border-mist p-6 md:p-8">
              <span
                className="display pointer-events-none absolute -top-4 right-4 text-[9rem] leading-none text-white select-none md:text-[13rem]"
                aria-hidden="true"
              >
                {number}
              </span>
              <p className="relative max-w-[34ch] rounded-2xl bg-white/85 px-4 py-3 text-sm text-slate">
                <span className="eyebrow mb-1 block text-red">Prévia</span>
                {next}
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
