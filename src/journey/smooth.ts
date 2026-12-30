import Lenis from 'lenis';
import { gsap, prefersReducedMotion, ScrollTrigger } from './motion';

let active: Lenis | null = null;

/** Glides to an element; `centre` places it mid-screen. */
export function glideTo(target: HTMLElement, centre = false) {
  const { top, height } = target.getBoundingClientRect();
  const y = top + window.scrollY - (centre ? Math.max(0, (window.innerHeight - height) / 2) : 0);
  if (active) active.scrollTo(y, { duration: 1.4, force: true });
  else window.scrollTo({ top: y, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
}

/** Eased wheel scrolling on computers. Phones keep their own touch scrolling, which is already the smoothest. */
export function startSmoothScroll() {
  if (prefersReducedMotion() || !window.matchMedia('(pointer: fine)').matches) return () => {};
  const lenis = new Lenis({ lerp: 0.11 });
  active = lenis;
  const tick = (time: number) => lenis.raf(time * 1000);
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(tick);
  return () => { gsap.ticker.remove(tick); lenis.destroy(); active = null; };
}

/**
 * While the guest enjoys the garden, quietly fetch and decode every later picture
 * in page order, so nothing pops in while scrolling.
 */
export function warmUpImages() {
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  if (saveData) return () => {};
  let stopped = false;
  const queue = [...document.querySelectorAll<HTMLImageElement>('.journey img[loading="lazy"]')];
  const next = async (): Promise<void> => {
    const img = queue.shift();
    if (!img || stopped) return;
    img.loading = 'eager';
    await img.decode().catch(() => {});
    return next();
  };
  const begin = () => { new Image().src = '/journey/invite.webp'; for (let i = 0; i < 4; i++) next(); };
  if (document.readyState === 'complete') begin();
  else window.addEventListener('load', begin, { once: true });
  return () => { stopped = true; window.removeEventListener('load', begin); };
}
