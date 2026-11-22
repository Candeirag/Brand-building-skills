"use client";

import { useEffect, useRef } from "react";
import { hero, mecanica } from "@/content/site";
import { EASE, gsap, MQ, useGSAP } from "@/lib/gsap";
import type { AnchorId, Garage, GarageFrame } from "@/components/three/garage";
import { WhatsAppButton, WhatsAppLink } from "@/components/ui/WhatsAppButton";

/** Progresso em que cada legenda aparece. */
const HOTSPOT_AT: Record<AnchorId, number> = { oleo: 0.64, freios: 0.74, suspensao: 0.84 };
const FADE = 0.05;
const LIFT_MAX = 1.75;
/** Em celular baixo (até 700 px de altura) o parágrafo sai para a cena caber. */
const SHORT_HIDDEN = "[@media(max-height:700px)_and_(max-width:639px)]:hidden";
const meters = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/**
 * Abertura + mecânica num único palco fixado.
 * Rolando, o texto de abertura sai, o elevador sobe e a câmera desce para baixo do carro;
 * as legendas aparecem presas às peças (óleo, freios, suspensão).
 * Com movimento reduzido: sem palco fixado, a cena fica parada e o texto segue abaixo.
 */
export function Oficina() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const garage = useRef<Garage | null>(null);
  const progress = useRef(0);
  const labels = useRef<Partial<Record<AnchorId, HTMLDivElement | null>>>({});
  const readout = useRef<HTMLSpanElement>(null);
  const gauge = useRef<HTMLSpanElement>(null);

  /* carrega a cena 3D só no navegador, depois do primeiro paint */
  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    let disposed = false;
    let observer: ResizeObserver | null = null;

    const onFrame = ({ anchors, liftHeight, progress: value }: GarageFrame) => {
      anchors.forEach(({ id, x, y, visible }) => {
        const label = labels.current[id];
        if (!label) return;
        const opacity = visible ? Math.min(1, Math.max(0, (value - HOTSPOT_AT[id]) / FADE)) : 0;
        label.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
        label.style.opacity = String(opacity);
        // a legenda vai para o lado em que couber inteira
        const pill = label.lastElementChild as HTMLElement | null;
        const reach = (pill?.offsetWidth ?? 160) + (element.clientWidth < 768 ? 32 : 52);
        const fitsRight = x + reach < element.clientWidth - 8;
        const fitsLeft = x - reach > 8;
        label.dataset.side = fitsRight ? "right" : fitsLeft ? "left" : x > element.clientWidth / 2 ? "left" : "right";
      });
      if (readout.current) readout.current.textContent = `${meters.format(liftHeight)} m`;
      if (gauge.current) gauge.current.style.transform = `scaleY(${(liftHeight / LIFT_MAX).toFixed(3)})`;
    };

    import("@/components/three/garage")
      .then(({ createGarage }) => {
        if (disposed) return;
        const instance = createGarage(element, onFrame);
        garage.current = instance;
        const fit = () => instance.resize(element.clientWidth, element.clientHeight);
        fit();
        instance.setProgress(progress.current);
        observer = new ResizeObserver(fit);
        observer.observe(element);
        element.dataset.ready = "true";
      })
      .catch(() => {
        // Sem WebGL: o texto continua inteiro, só a cena não aparece.
        element.hidden = true;
      });

    return () => {
      disposed = true;
      observer?.disconnect();
      garage.current?.dispose();
      garage.current = null;
    };
  }, []);

  useGSAP(
    () => {
      const media = gsap.matchMedia(root);

      media.add(MQ.motion, () => {
        const state = { progress: 0 };
        const timeline = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: ".oficina-stage",
            start: "top top",
            end: () => `+=${window.innerHeight * 3.2}`,
            pin: true,
            scrub: 0.7,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        timeline
          .to(
            state,
            {
              progress: 1,
              duration: 1,
              onUpdate: () => {
                progress.current = state.progress;
                garage.current?.setProgress(state.progress);
              },
            },
            0,
          )
          .to(".hero-copy", { opacity: 0, y: -40, duration: 0.08, ease: "power1.in" }, 0.03)
          .fromTo(".mecanica-copy", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.1, ease: EASE.soft }, 0.12)
          .fromTo(".lift-meter", { opacity: 0 }, { opacity: 1, duration: 0.06 }, 0.14);

        // entrada da abertura (não depende da rolagem)
        gsap.from(".hero-reveal", { y: 28, opacity: 0, duration: 1.3, ease: EASE.out, stagger: 0.1, delay: 0.15 });

        return () => {
          progress.current = 0;
          garage.current?.setProgress(0);
        };
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="topo" aria-labelledby="hero-titulo" className="relative">
      <div className="oficina-stage studio relative motion-safe:h-svh motion-safe:min-h-[34rem] motion-safe:overflow-hidden">
        {/* palco: canvas + abertura + legendas */}
        <div className="relative h-svh min-h-[34rem] overflow-hidden">
          <canvas ref={canvas} className="scene-canvas absolute inset-0 size-full" aria-hidden="true" />

          <div className="hero-copy px-gutter relative flex max-w-[44rem] flex-col items-start lg:max-w-[44vw] pt-[calc(var(--header)+2rem)] md:pt-[calc(var(--header)+4rem)] lg:pt-[calc(var(--header)+11vh)]">
            <p className="hero-reveal eyebrow text-slate">{hero.eyebrow}</p>
            <h1 id="hero-titulo" className="hero-reveal display mt-4 text-[2.15rem] text-ink sm:text-5xl lg:text-[3.6rem]">
              {hero.title}
            </h1>
            <p className={`hero-reveal mt-5 max-w-[42ch] text-base text-slate md:text-lg ${SHORT_HIDDEN}`}>{hero.text}</p>
            <div className="hero-reveal mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
              <WhatsAppButton>{hero.cta}</WhatsAppButton>
              <span className="eyebrow hidden items-center gap-3 text-slate lg:motion-safe:flex">
                <span className="relative block h-8 w-px overflow-hidden bg-mist" aria-hidden="true">
                  <span className="absolute inset-x-0 top-0 block h-3 animate-[cue_2.2s_var(--ease-cine)_infinite] bg-ink" />
                </span>
                {hero.scrollHint}
              </span>
            </div>
          </div>

          {/* legendas presas às peças do carro */}
          {mecanica.hotspots.map((hotspot) => (
            <div
              key={hotspot.id}
              ref={(element) => {
                labels.current[hotspot.id] = element;
              }}
              data-side="right"
              aria-hidden="true"
              className="group/hot pointer-events-none absolute top-0 left-0 opacity-0 motion-reduce:hidden"
            >
              <span className="absolute -top-2 -left-2 grid size-4 place-items-center rounded-full bg-white shadow-[0_2px_8px_rgb(22_24_28/0.18)]">
                <span className="size-1.5 rounded-full bg-red" />
              </span>
              <span className="absolute top-0 left-3 h-px w-4 bg-ink/40 group-data-[side=left]/hot:right-3 group-data-[side=left]/hot:left-auto md:w-8" />
              <span className="absolute top-0 left-7 -translate-y-1/2 rounded-full bg-white px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-ink shadow-[0_4px_16px_rgb(22_24_28/0.12)] group-data-[side=left]/hot:right-7 group-data-[side=left]/hot:left-auto md:left-12 md:text-sm md:group-data-[side=left]/hot:right-12">
                {hotspot.label}
              </span>
            </div>
          ))}

          {/* medidor da altura do elevador */}
          <div
            className="lift-meter pointer-events-none absolute right-[calc(var(--gutter)+4.75rem)] bottom-[calc(env(safe-area-inset-bottom)+1rem)] flex items-end gap-3 rounded-2xl bg-white/90 px-3.5 py-2 opacity-0 shadow-[0_4px_16px_rgb(22_24_28/0.1)] motion-reduce:hidden"
            aria-hidden="true"
          >
            <div className="text-right">
              <p className="eyebrow text-slate">Elevador</p>
              <span ref={readout} className="tabular mt-1 block text-lg font-semibold text-ink">
                0,00 m
              </span>
            </div>
            <span className="relative block h-10 w-1 overflow-hidden rounded-full bg-mist">
              <span ref={gauge} className="absolute inset-0 origin-bottom scale-y-0 bg-red" />
            </span>
          </div>
        </div>

        {/* texto da mecânica: sobre a cena (com movimento) ou abaixo dela (sem) */}
        <div
          id="mecanica"
          className="mecanica-copy px-gutter motion-safe:pointer-events-none motion-safe:absolute motion-safe:inset-x-0 motion-safe:bottom-0 motion-safe:pb-[calc(env(safe-area-inset-bottom)+6rem)] motion-safe:opacity-0 motion-reduce:py-20 md:motion-safe:pb-14 lg:motion-safe:top-0 lg:motion-safe:bottom-auto lg:motion-safe:flex lg:motion-safe:h-full lg:motion-safe:items-center lg:motion-safe:pb-0"
        >
          <div className="max-w-[30rem] motion-safe:pointer-events-auto lg:motion-safe:max-w-[min(30rem,34vw)] max-lg:motion-safe:rounded-2xl max-lg:motion-safe:bg-paper/92 max-lg:motion-safe:p-5 max-lg:motion-safe:shadow-[0_10px_40px_rgb(22_24_28/0.08)]">
            <p className="eyebrow flex items-center gap-3 text-slate">
              <span className="text-red">{mecanica.number}</span>
              <span className="h-px w-6 bg-mist" aria-hidden="true" />
              {mecanica.name}
            </p>
            <h2 className="display mt-3 text-[1.6rem] text-ink md:text-4xl lg:text-[2.6rem]">{mecanica.title}</h2>
            <p className={`mt-3 text-[0.9375rem] text-slate md:mt-4 md:text-lg motion-safe:[@media(max-height:700px)_and_(max-width:639px)]:hidden`}>{mecanica.text}</p>
            <ul className="mt-5 hidden flex-col gap-2 text-sm font-medium text-ink motion-reduce:flex">
              {mecanica.hotspots.map((hotspot) => (
                <li key={hotspot.id} className="flex items-center gap-3">
                  <span className="size-1.5 rounded-full bg-red" aria-hidden="true" />
                  {hotspot.label}
                </li>
              ))}
            </ul>
            <WhatsAppLink message={mecanica.whatsapp} className="mt-4 md:mt-6">
              {mecanica.cta}
            </WhatsAppLink>
          </div>
        </div>
      </div>
    </section>
  );
}
