import { useLayoutEffect, useRef, useState } from 'react';
import { gsap, prefersReducedMotion } from './motion';
import { RoyalBalloon } from './bits';

/** Where the line starts, leaving room for the balloon below the section heading. */
const TOP = 90;

interface Stop { x: number; y: number }

/** Smooth sideways swing between stops; x as a function of y keeps the balloon exactly on the line. */
function xAt(stops: Stop[], y: number) {
  let i = 0;
  while (i < stops.length - 2 && y > stops[i + 1].y) i++;
  const a = stops[i], b = stops[i + 1];
  // Swing across only in the gap between stops, clear of their words.
  const t = Math.min(1, Math.max(0, ((y - a.y) / (b.y - a.y || 1) - 0.2) / 0.6));
  return a.x + (b.x - a.x) * t * t * t * (t * (6 * t - 15) + 10);
}

/**
 * Golden trail that runs through every [data-stop] in the nearest [data-trail], drawn as the
 * guest scrolls, with the royal balloon travelling along it.
 * `sway` holds the horizontal position (0-1) at even and odd stops.
 */
export function Trail({ sway, wideSway, id, stars }: {
  stars?: boolean; sway: [number, number]; wideSway: [number, number]; id: string;
}) {
  const [box, setBox] = useState({ w: 0, h: 0, stops: [] as Stop[] });
  const reveal = useRef<HTMLDivElement>(null);
  const drawing = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const traveller = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = root.current!.closest<HTMLElement>('[data-trail]')!;
    const measure = () => {
      const w = el.clientWidth, h = el.clientHeight;
      const [even, odd] = w >= 720 ? wideSway : sway;
      const stops = [...el.querySelectorAll<HTMLElement>('[data-stop]')].map((node, i) => ({
        x: (i % 2 ? odd : even) * w, y: node.offsetTop + node.offsetHeight / 2,
      }));
      setBox({ w, h, stops: [{ x: w / 2, y: TOP }, ...stops, { x: w / 2, y: h }] });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (!box.h) return;
    const draw = (y: number) => {
      reveal.current!.style.transform = `translate3d(0, ${y - box.h}px, 0)`;
      drawing.current!.style.transform = `translate3d(0, ${box.h - y}px, 0)`;
    };
    const place = (p: number) => {
      const y = TOP + p * (box.h - TOP);
      // A clipping window slides down while the drawing inside stays put: transforms only, so nothing repaints.
      draw(y);
      if (traveller.current) traveller.current.style.transform = `translate3d(${xAt(box.stops, y)}px, ${y}px, 0)`;
    };
    if (prefersReducedMotion()) {
      place(0);
      draw(box.h);
      return;
    }
    const state = { p: 0 };
    place(0);
    const tween = gsap.to(state, {
      p: 1, ease: 'none', onUpdate: () => place(state.p),
      scrollTrigger: { trigger: root.current, start: 'top 62%', end: 'bottom 62%', scrub: 0.9 },
    });
    return () => { tween.scrollTrigger?.kill(); tween.kill(); };
  }, [box]);

  const line = (shift: number) => {
    let d = '';
    for (let y = TOP; y <= box.h; y += 10) d += `${d ? 'L' : 'M'}${(xAt(box.stops, y) + shift).toFixed(1)} ${y}`;
    return d;
  };

  return (
    <div className="trail" ref={root} aria-hidden="true">
      {box.h > 0 && (
        <>
        <svg width={box.w} height={box.h}><path d={line(0)} className="trail-ghost" /></svg>
        <div className="trail-window" ref={reveal}><div ref={drawing}>
        <svg width={box.w} height={box.h}>
          <defs>
            <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="0" y2="900" gradientUnits="userSpaceOnUse" spreadMethod="reflect">
              <stop stopColor="#c5a46d" /><stop offset=".5" stopColor="#ecd9ab" /><stop offset="1" stopColor="#a98246" />
            </linearGradient>
          </defs>
          <g fill="none" stroke={`url(#${id}-gold)`}>
            <path d={line(0)} strokeWidth="2.4" />
            <path d={line(9)} strokeWidth="2.2" strokeDasharray=".1 9" strokeLinecap="round" />
            {stars && box.stops.slice(1, -1).map((s, i) => (
              <path key={i} transform={`translate(${s.x} ${s.y})`} stroke="none" fill="#d9bb7c"
                d="M0-13C1.5-3 3-1.5 13 0 3 1.5 1.5 3 0 13-1.5 3-3 1.5-13 0-3-1.5-1.5-3 0-13z" />
            ))}
          </g>
        </svg>
        </div></div>
        </>
      )}
      <div ref={traveller} className="trail-balloon"><div className="sway"><RoyalBalloon small /></div></div>
    </div>
  );
}
