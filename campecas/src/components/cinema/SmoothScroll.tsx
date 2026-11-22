"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { gsap, MQ, ScrollTrigger } from "@/lib/gsap";

type ScrollContextValue = {
  /** Rola até um ponto, suave quando o Lenis está ativo. */
  scrollTo: (target: number | string | HTMLElement) => void;
};

const ScrollContext = createContext<ScrollContextValue | null>(null);

export function useSmoothScroll() {
  const value = useContext(ScrollContext);
  if (!value) throw new Error("useSmoothScroll precisa estar dentro de <SmoothScroll>");
  return value;
}

/**
 * Rolagem suave (Lenis) sincronizada com o ticker do GSAP e o ScrollTrigger.
 * Com prefers-reduced-motion o Lenis nem é criado: a rolagem é a nativa.
 */
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);

  // As fontes mudam a altura dos textos: se ainda estiverem chegando, recalcula os gatilhos.
  useEffect(() => {
    if (document.fonts.status === "loaded") return;
    let active = true;
    document.fonts.ready.then(() => {
      if (active) ScrollTrigger.refresh();
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (window.matchMedia(MQ.reduced).matches) return;

    const lenis = new Lenis({ anchors: { offset: -64 }, autoRaf: false, lerp: 0.1 });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const scrollTo = useCallback((target: number | string | HTMLElement) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: typeof target === "number" ? 0 : -64 });
      return;
    }
    if (typeof target === "number") {
      window.scrollTo({ top: target });
      return;
    }
    const element = typeof target === "string" ? document.querySelector(target) : target;
    element?.scrollIntoView();
  }, []);

  const value = useMemo(() => ({ scrollTo }), [scrollTo]);

  return <ScrollContext.Provider value={value}>{children}</ScrollContext.Provider>;
}
