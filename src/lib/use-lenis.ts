'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useInstrumentStore } from './instrument-store';

gsap.registerPlugin(ScrollTrigger);

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Wires Lenis smooth scroll into GSAP's ticker so ScrollTrigger stays in
 * sync, and mirrors scroll depth into the HUD store.
 *
 * gsap.ticker reports elapsed time in SECONDS; Lenis.raf() expects
 * MILLISECONDS. Skipping the *1000 conversion makes Lenis think almost no
 * time is passing each frame, so scroll input barely moves the page.
 */
export function useLenis() {
  const pathname = usePathname();

  useEffect(() => {
    const setScroll = useInstrumentStore.getState().setScroll;

    if (prefersReducedMotion()) {
      const onScroll = () => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setScroll(max > 0 ? window.scrollY / max : 0, window.scrollY);
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
      return () => window.removeEventListener('scroll', onScroll);
    }

    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
    });

    lenis.on('scroll', (e: { progress: number; scroll: number }) => {
      setScroll(e.progress, e.scroll);
      ScrollTrigger.update();
    });

    function raf(time: number) {
      lenis.raf(time * 1000);
    }
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    // `html, body { height: 100% }` (globals.css) pins the root element's
    // own box size to the viewport, so Lenis's autoResize -- a
    // ResizeObserver watching document.documentElement -- never fires when
    // content height changes (including a full content swap on route
    // navigation, since LenisProvider lives above the router outlet and
    // this instance is scoped per-pathname but content can still settle
    // after mount, e.g. webfont swap). ScrollTrigger already has its own
    // battle-tested "does the page need remeasuring" detection; routing
    // Lenis's resize through ScrollTrigger's refresh event keeps Lenis's
    // scroll limit correct instead of trusting the inert observer.
    const onRefresh = () => lenis.resize();
    ScrollTrigger.addEventListener('refresh', onRefresh);
    ScrollTrigger.refresh();

    return () => {
      ScrollTrigger.removeEventListener('refresh', onRefresh);
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, [pathname]);
}
