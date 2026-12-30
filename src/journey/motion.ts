import { useLayoutEffect, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

export { gsap, ScrollTrigger };

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Runs GSAP code scoped to `ref`, only for guests who welcome motion, and cleans up after itself. */
export function useMotion(ref: RefObject<HTMLElement | null>, setup: () => void, deps: unknown[] = []) {
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const context = gsap.context(setup, ref);
    return () => context.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
