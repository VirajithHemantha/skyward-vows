import { useLayoutEffect, useMemo, useRef, useState } from 'react';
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

/** The drawn trail: a ribbon that swells and thins like a pen stroke, a fine thread winding round it, and gold leaves. */
function ornament(stops: Stop[], height: number, clearStops: boolean) {
  const left: string[] = [], right: string[] = [], sheen: string[] = [], thread: string[] = [];
  const leaves: string[] = [], pearls: { x: number; y: number }[] = [];
  let length = 0, nextLeaf = 70, side = 1, last = { x: xAt(stops, TOP), y: TOP };
  const at = (x: number, y: number) => `${x.toFixed(1)} ${y.toFixed(1)}`;

  for (let y = TOP; y <= height; y += 5) {
    const x = xAt(stops, y);
    length += Math.hypot(x - last.x, y - last.y);
    last = { x, y };
    const dx = xAt(stops, y + 2) - xAt(stops, y - 2), size = Math.hypot(dx, 4);
    const tx = dx / size, ty = 4 / size, nx = ty, ny = -tx; // along, and across, the trail
    const taper = Math.min(1, (y - TOP) / 60, (height - y) / 60);
    const half = 0.5 + taper * (0.6 + 3.5 * Math.sin(length / 58) ** 2);
    left.push(at(x - nx * half, y - ny * half));
    right.push(at(x + nx * half, y + ny * half));
    sheen.push(at(x - nx * half * 0.35, y - ny * half * 0.35));
    const wind = 8.5 * taper * Math.cos(length / 58);
    thread.push(at(x + nx * wind, y + ny * wind));

    // Timeline islands have open arches, so no leaves grow behind them.
    const hidden = clearStops && stops.slice(1, -1).some((s) => Math.abs(s.y - y) < 105);
    if (length > nextLeaf && height - y > 60 && !hidden) {
      const angle = Math.atan2(ty, tx) * 180 / Math.PI;
      leaves.push(`translate(${at(x, y)}) rotate(${(angle + side * 42).toFixed(1)}) scale(1 ${side})`);
      pearls.push({ x: x - nx * side * 12, y: y - ny * side * 12 });
      side = -side;
      nextLeaf = length + 92;
    }
  }
  return { ribbon: `M${left.join('L')}L${right.reverse().join('L')}Z`, sheen: `M${sheen.join('L')}`, thread: `M${thread.join('L')}`, leaves, pearls };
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

  const line = () => {
    let d = '';
    for (let y = TOP; y <= box.h; y += 10) d += `${d ? 'L' : 'M'}${xAt(box.stops, y).toFixed(1)} ${y}`;
    return d;
  };

  const gold = useMemo(() => (box.h ? ornament(box.stops, box.h, !stars) : null), [box, stars]);

  return (
    <div className="trail" ref={root} aria-hidden="true">
      {gold && (
        <>
        <svg width={box.w} height={box.h}><path d={line()} className="trail-ghost" /></svg>
        <div className="trail-window" ref={reveal}><div ref={drawing}>
        <svg width={box.w} height={box.h}>
          <defs>
            <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="0" y2="900" gradientUnits="userSpaceOnUse" spreadMethod="reflect">
              <stop stopColor="#c5a46d" /><stop offset=".5" stopColor="#ecd9ab" /><stop offset="1" stopColor="#a98246" />
            </linearGradient>
          </defs>
          <g fill="none" stroke={`url(#${id}-gold)`}>
            <path d={gold.thread} strokeWidth="1" />
            <g fill={`url(#${id}-gold)`} stroke="none">
              <path d={gold.ribbon} />
              {gold.leaves.map((transform) => (
                <path key={transform} transform={transform} d="M0 0C6-1 8-6 15-7 21-7.500 25-4 29 0 24 2 19 3.500 13 2.500 8 1.700 5 .5 0 0Z" />
              ))}
              {gold.pearls.map((p) => <circle key={p.y} cx={p.x} cy={p.y} r="1.7" />)}
            </g>
            <path d={gold.sheen} stroke="#fff6dc" strokeWidth=".8" opacity=".8" />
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
