"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
} from "react";
import Lenis from "lenis";

type SmoothScrollContextValue = {
  scrollToTarget: (selector: string) => void;
};

const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  scrollToTarget: () => {},
});

export function useSmoothScroll() {
  return useContext(SmoothScrollContext);
}

export function SmoothScrollProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const lenisRef = useRef<Lenis | null>(null);

  const scrollToTarget = useCallback((selector: string) => {
    const clean = selector.trim();
    if (!clean) return;

    let top = 0;
    if (clean !== "#" && clean !== "#hero" && clean !== "#top") {
      const el = clean.startsWith("#")
        ? document.getElementById(clean.slice(1))
        : document.querySelector<HTMLElement>(clean);
      if (!el) return;
      top = Math.max(
        0,
        Math.round(el.getBoundingClientRect().top + window.scrollY - 84)
      );
    }

    if (lenisRef.current) {
      lenisRef.current.scrollTo(top, { duration: 1.0, force: true });
    } else {
      window.scrollTo({ top, behavior: "smooth" });
    }
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let rafId = 0;
    let lenis: Lenis | null = null;

    if (!prefersReduced) {
      lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.3,
      });
      lenisRef.current = lenis;

      const raf = (time: number) => {
        lenis?.raf(time);
        rafId = window.requestAnimationFrame(raf);
      };
      rafId = window.requestAnimationFrame(raf);
    }

    function handleAnchorClick(event: MouseEvent) {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href) return;
      event.preventDefault();
      scrollToTarget(href);
    }

    function handleCustomScroll(event: Event) {
      const custom = event as CustomEvent<{ target?: string }>;
      if (custom.detail?.target) {
        scrollToTarget(custom.detail.target);
      }
    }

    document.addEventListener("click", handleAnchorClick);
    window.addEventListener("smooth-scroll-to", handleCustomScroll);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      document.removeEventListener("click", handleAnchorClick);
      window.removeEventListener("smooth-scroll-to", handleCustomScroll);
      lenis?.destroy();
      lenisRef.current = null;
    };
  }, [scrollToTarget]);

  return (
    <SmoothScrollContext.Provider value={{ scrollToTarget }}>
      {children}
    </SmoothScrollContext.Provider>
  );
}
