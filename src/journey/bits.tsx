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

/** One songbird whose wings flap from the shoulder. It always faces right; `front` faces the viewer. */
export function Songbird({ front }: { front?: boolean }) {
  return (
    <div className={`songbird ${front ? 'is-front' : ''}`}>
      {front ? (
        <><Art name="bird-front-left" className="front-left" eager /><Art name="bird-front-right" className="front-right" eager /><Art name="bird-front-body" eager /></>
      ) : (
        <><Art name="bird-wing-far" className="wing-far" eager /><Art name="bird-body" eager /><Art name="bird-wing-near" className="wing-near" eager /></>
      )}
    </div>
  );
}

/** Two songbirds that cross the scene now and then, in either direction. */
export function Birds({ top = 20, delay = 0, leftward }: { top?: number; delay?: number; leftward?: boolean }) {
  return (
    <div className={`birds ${leftward ? 'is-leftward' : ''}`} aria-hidden="true" style={vars({ top: `${top}%`, '--d': `${delay}s` })}>
      <div className={`bird ${leftward ? '' : 'is-far'}`}><Songbird /></div>
      <div className={`bird ${leftward ? 'is-far' : ''}`}><Songbird /></div>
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
