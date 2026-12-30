import type { CSSProperties, ReactNode } from 'react';
import { wedding } from '../wedding.config';

const A = '/journey/';
export const art = (name: string) => `${A}${name}.webp`;
const vars = (v: Record<string, string | number>) => v as CSSProperties;

/** Purely decorative picture. */
export function Art({ name, className = '', eager, style, w, h }: {
  name: string; className?: string; eager?: boolean; style?: CSSProperties; w?: number; h?: number;
}) {
  return <img src={art(name)} alt="" aria-hidden="true" draggable={false} decoding="async" width={w} height={h}
    loading={eager ? 'eager' : 'lazy'} className={className} style={style} />;
}

/** The one royal balloon, with the couple's initials rendered on its blank crest. */
export function RoyalBalloon({ small, eager, className = '' }: { small?: boolean; eager?: boolean; className?: string }) {
  return (
    <div className={`royal ${className}`}>
      <img src={art(small ? 'balloon-sm' : 'balloon')} alt={small ? '' : `${wedding.bride.name} and ${wedding.groom.name} in the basket of an ivory and gold hot air balloon`}
        width={small ? 197 : 655} height={small ? 360 : 1200} draggable={false} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} />
      {!small && <span className="royal-crest" aria-hidden="true">{wedding.bride.name[0]}<i>&amp;</i>{wedding.groom.name[0]}</span>}
    </div>
  );
}

/** The couple's initials in a single gold circle. */
export function Monogram({ className = '' }: { className?: string }) {
  return (
    <div className={`monogram ${className}`} aria-hidden="true">
      <span>{wedding.bride.name[0]}<i>&amp;</i>{wedding.groom.name[0]}</span>
    </div>
  );
}

export function Flourish({ className = '' }: { className?: string }) {
  return (
    <svg className={`flourish ${className}`} viewBox="0 0 220 24" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true">
      <path d="M100 12C84 2 70 4 66 11c-3 6 6 9 8 4 2-6-10-9-24-5C36 14 20 15 2 12M120 12c16-10 30-8 34-1 3 6-6 9-8 4-2-6 10-9 24-5 14 4 30 5 48 2" />
      <path d="M110 4c2 5 4 7 8 8-4 1-6 3-8 8-2-5-4-7-8-8 4-1 6-3 8-8z" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function Heading({ children, sub }: { children: ReactNode; sub?: ReactNode }) {
  return (
    <header className="heading">
      <h2 data-rise>{children}</h2>
      <Flourish />
      {sub && <p data-rise>{sub}</p>}
    </header>
  );
}

/** Fixed, hand-placed values: petals never re-shuffle on re-render. */
const PETALS = [
  [6, 13, 0, 1, 20], [22, 17, -9, 2, 15], [38, 15, -4, 3, 18], [54, 19, -14, 4, 14],
  [68, 14, -7, 5, 20], [83, 18, -2, 6, 16], [94, 16, -11, 2, 13], [47, 21, -17, 1, 12],
];
export function Petals({ count = 5 }: { count?: number }) {
  return (
    <div className="petals" aria-hidden="true">
      {PETALS.slice(0, count).map(([left, duration, delay, kind, size], i) => (
        <span key={i} style={vars({ left: `${left}%`, '--t': `${duration}s`, '--d': `${delay}s` })}>
          <img src={art(`petal-${kind}`)} alt="" width={size} height={size} style={{ width: size, height: 'auto' }} />
        </span>
      ))}
    </div>
  );
}

export function Dove({ className = '', style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg className={`dove ${className}`} style={style} viewBox="0 0 80 60" aria-hidden="true">
      <g className="dove-far"><path d="M40 33C40 20 46 8 60 2c0 6-1 9-3 12 3-1 4-1 6-1-2 5-4 7-7 9 2 0 3 0 5 1-4 6-10 10-17 12z" fill="#dfe3e8" /></g>
      <path d="M74 31c-4-5-9-5-13-2-7 5-15 5-24 4-9 0-17 2-27 1 3 3 6 4 9 4-4 2-8 3-13 3 8 5 21 4 31 3 13 0 23-3 29-9 2-2 4-3 8-4z" fill="#fff" />
      <g className="dove-near"><path d="M46 36C41 24 32 12 14 6c1 5 3 8 5 10-3-1-5-1-7 0 3 4 6 6 9 8-2 0-4 0-6 1 6 7 16 12 26 14z" fill="#fbfaf7" /></g>
    </svg>
  );
}

/** A small flock that crosses the scene now and then. */
export function Doves({ top = 20, delay = 0 }: { top?: number; delay?: number }) {
  return (
    <div className="doves" aria-hidden="true" style={vars({ top: `${top}%`, '--d': `${delay}s` })}>
      <Dove /><Dove style={{ width: 24, margin: '26px 0 0 14px' }} />
    </div>
  );
}

/** Soft clouds laid over the seam between two sections, so one sky becomes the next. */
export function CloudSeam({ flip }: { flip?: boolean }) {
  return (
    <div className={`seam ${flip ? 'is-flipped' : ''}`} aria-hidden="true">
      <Art name="cloud-4" className="seam-a" w={700} h={310} />
      <Art name="cloud-1" className="seam-b" w={700} h={300} />
      <Art name="cloud-5" className="seam-c" w={700} h={250} />
    </div>
  );
}
