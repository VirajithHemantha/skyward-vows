import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react';
import { gsap, prefersReducedMotion } from './motion';
import { Art, art, Birds, Petals, RoyalBalloon, Songbird } from './bits';
import { names, wedding } from '../wedding.config';

const PULL_TO_RELEASE = 64;

interface Props {
  /** The guest released the balloon: a user gesture, so music may start. */
  onRelease: () => void;
  /** Clouds fully cover the screen: the hero underneath may begin. */
  onReveal: () => void;
  onDone: () => void;
}

export function Opening({ onRelease, onReveal, onDone }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const rope = useRef<HTMLButtonElement>(null);
  const flight = useRef<gsap.core.Timeline | null>(null);
  const drag = useRef<{ y: number; moved: number } | null>(null);
  const [flying, setFlying] = useState(false);
  const released = useRef(false);

  useEffect(() => () => { flight.current?.kill(); }, []);

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const context = gsap.context(() => {
      gsap.from('.opening-title > *', { autoAlpha: 0, y: 18, duration: 1.4, stagger: 0.28, delay: 0.5, ease: 'power2.out' });
      gsap.from('.opening-action', { autoAlpha: 0, y: 14, duration: 1, delay: 1, ease: 'power2.out' });
    }, root);
    return () => context.revert();
  }, []);

  const finish = useCallback(() => {
    flight.current?.kill();
    onReveal();
    onDone();
  }, [onReveal, onDone]);

  const release = useCallback(() => {
    if (released.current) return;
    released.current = true;
    setFlying(true);
    onRelease();

    const el = root.current!;
    if (prefersReducedMotion()) {
      onReveal();
      flight.current = gsap.timeline({ onComplete: onDone }).to(el, { autoAlpha: 0, duration: 0.6 });
      return;
    }

    const $ = gsap.utils.selector(el);
    const vh = window.innerHeight;
    // The flight ends exactly where the hero's own balloon is waiting.
    const from = $('.opening-rig')[0].getBoundingClientRect();
    const target = document.querySelector('.hero-balloon')!.getBoundingClientRect();
    const landing = {
      y: target.top + target.height / 2 - (from.top + from.height / 2),
      x: target.left + target.width / 2 - (from.left + from.width / 2),
      scale: target.height / from.height,
    };

    gsap.set($('.burst img'), { x: () => gsap.utils.random(-130, 130), y: 0, autoAlpha: 0, rotation: () => gsap.utils.random(0, 360) });

    flight.current = gsap.timeline({ onComplete: onDone })
      // the knot loosens, the rope slips away
      .to($('.opening-title, .opening-action'), { autoAlpha: 0, y: -14, duration: 0.8, overwrite: true }, 0)
      .to($('.opening-rope'), { y: '+=46', rotation: 7, duration: 0.75, ease: 'power1.in' }, 0)
      .to($('.opening-rope'), { y: '+=190', rotation: 24, autoAlpha: 0, duration: 0.9, ease: 'power2.in' }, 0.7)
      .to($('.opening-shadow'), { autoAlpha: 0, scaleX: 0.5, duration: 1.2 }, 0.5)
      // lift-off, then the camera follows
      .to($('.opening-rig'), { y: -0.13 * vh, scale: 0.95, duration: 2.6, ease: 'power1.inOut' }, 0.4)
      .to($('.opening-rig'), { x: '+=14', duration: 1.5, ease: 'sine.inOut', yoyo: true, repeat: 1 }, 0.9)
      .to($('.opening-garden'), { y: 1.2 * vh, duration: 4.1, ease: 'power1.in' }, 0.8)
      // the camera passes between the branches, so they part sideways
      .to($('.opening-branch.is-left'), { xPercent: -115, scale: 1.5, rotation: 10, duration: 2.6, ease: 'power1.in' }, 0.6)
      .to($('.opening-branch.is-right'), { xPercent: 115, scale: 1.5, rotation: -10, duration: 2.6, ease: 'power1.in' }, 0.6)
      .to($('.opening-floral'), { y: 0.7 * vh, duration: 1.8, ease: 'power1.in' }, 0.6)
      .to($('.opening-sky'), { y: 0, duration: 4.4, ease: 'power1.inOut' }, 0.6)
      .to($('.opening-far-cloud'), { y: 0.75 * vh, duration: 3.6, ease: 'power1.in' }, 1)
      .to($('.burst img'), { autoAlpha: 1, duration: 0.5, stagger: 0.09 }, 0.6)
      .to($('.burst img'), { y: () => gsap.utils.random(-0.75, -0.4) * vh, x: '+=random(-60,60)', rotation: '+=random(-200,200)', duration: 3, ease: 'power1.out', stagger: 0.09 }, 0.6)
      .to($('.burst img'), { autoAlpha: 0, duration: 0.8, stagger: 0.05 }, 3)
      .fromTo($('.flight-ribbon'), { autoAlpha: 0, scaleX: 0.5 }, { autoAlpha: 0.95, scaleX: 1, duration: 1.4, ease: 'power2.out' }, 1.2)
      .to($('.flight-ribbon'), { autoAlpha: 0, duration: 0.7 }, 4)
      // one songbird sweeps up past the camera
      .fromTo($('.flight-front'), { autoAlpha: 0, x: '-14vw', y: 0.34 * vh, scale: 0.35, rotation: -8 }, { x: '30vw', y: -0.62 * vh, scale: 1.25, rotation: 7, duration: 2.4, ease: 'power1.in' }, 0.6)
      .to($('.flight-front'), { autoAlpha: 1, duration: 0.4 }, 0.6)
      .fromTo($('.flight-birds'), { autoAlpha: 1, x: '-30vw', y: 0.05 * vh }, { x: '125vw', y: -0.08 * vh, duration: 3.4, ease: 'none' }, 0.9)
      // foreground clouds close, the hero takes over beneath them, and they part
      .fromTo($('.flight-bank.is-left'), { xPercent: -120, y: -0.1 * vh, autoAlpha: 1 }, { xPercent: 0, y: 0, duration: 1.9, ease: 'power1.inOut' }, 2.7)
      .fromTo($('.flight-bank.is-right'), { xPercent: 120, y: -0.1 * vh, autoAlpha: 1 }, { xPercent: 0, y: 0, duration: 1.9, ease: 'power1.inOut' }, 2.7)
      .fromTo($('.flight-mist'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.9, ease: 'power1.in' }, 3.7)
      .to($('.opening-rig'), { ...landing, duration: 1.5, ease: 'sine.inOut' }, 3.5)
      .set($('.opening-world'), { autoAlpha: 0 }, 4.65)
      .call(onReveal, undefined, 4.75)
      .to($('.flight-mist'), { autoAlpha: 0, duration: 1.3, ease: 'power1.out' }, 4.75)
      .to($('.flight-bank.is-left'), { xPercent: -115, y: 0.3 * vh, duration: 1.75, ease: 'power1.in' }, 4.75)
      .to($('.flight-bank.is-right'), { xPercent: 115, y: 0.3 * vh, duration: 1.75, ease: 'power1.in' }, 4.75);
  }, [onRelease, onReveal, onDone]);

  const onPointerDown = (e: PointerEvent) => {
    if (released.current) return;
    drag.current = { y: e.clientY, moved: 0 };
    rope.current!.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: PointerEvent) => {
    if (!drag.current || released.current) return;
    const pull = Math.max(0, e.clientY - drag.current.y);
    drag.current.moved = pull;
    gsap.set(rope.current, { y: Math.min(pull, 110) * 0.75 });
  };
  const onPointerEnd = () => {
    const pulled = drag.current?.moved ?? 0;
    drag.current = null;
    if (released.current) return;
    if (pulled >= PULL_TO_RELEASE) release();
    else gsap.to(rope.current, { y: 0, duration: 0.7, ease: 'power3.out' });
  };

  return (
    <div className="opening" ref={root} data-scene role="region" aria-label="The enchanted garden">
      <div className="opening-world">
        <img className="opening-sky" src={art('sky')} alt="" draggable={false} />
        <div className="opening-far-cloud"><Art name="cloud-3" eager className="drift drift-a" /><Art name="cloud-2" eager className="drift drift-b" /></div>
        <img className="opening-garden" src={art('garden')} alt="" draggable={false} fetchPriority="high" />
        <div className="sunrays" aria-hidden="true" />
        <Birds top={23} delay={-3.5} />
        <div className="opening-branch is-left"><Art name="branch-left" eager /></div>
        <div className="opening-branch is-right"><Art name="branch-right" eager /></div>
      </div>

      <div className="flight-birds"><Birds top={0} /></div>
      <div className="flight-front" aria-hidden="true"><Songbird front /></div>

      <div className="opening-title halo">
        <p className="opening-overline">{wedding.opening.title}</p>
        <p className="script opening-names">{names}</p>
        <p className="opening-sub">{wedding.opening.subtitle}</p>
      </div>

      <div className="opening-shadow" aria-hidden="true" />
      <div className="opening-rig">
        <Art name="ribbon-1" eager className="flight-ribbon is-a" />
        <Art name="ribbon-3" eager className="flight-ribbon is-b" />
        <div className="tethered">
          <button ref={rope} type="button" className="opening-rope" aria-label="Pull the ribbon to open the invitation" disabled={flying}
            onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerEnd} onPointerCancel={onPointerEnd}
            onClick={(e) => { if (e.detail === 0) release(); /* keyboard and assistive technology */ }}>
            <img src={art('rope')} alt="" draggable={false} />
          </button>
          <RoyalBalloon eager />
        </div>
      </div>

      <div className="opening-floral is-left"><Art name="floral-left" eager /></div>
      <div className="opening-floral is-right"><Art name="floral-right" eager /></div>
      <div className="burst" aria-hidden="true">
        {Array.from({ length: 12 }, (_, i) => <img key={i} src={art(`petal-${(i % 6) + 1}`)} alt="" />)}
      </div>
      {!flying && <Petals count={7} />}

      <div className="flight-mist" aria-hidden="true" />
      <div className="flight-bank is-left"><Art name="cloud-bank" eager /></div>
      <div className="flight-bank is-right"><Art name="cloud-bank" eager /></div>

      <div className="opening-action">
        <button type="button" className="gold-button is-light" onClick={release} disabled={flying}>{wedding.opening.button}</button>
      </div>
      <button type="button" className="opening-skip" onClick={() => { if (!released.current) onRelease(); released.current = true; finish(); }}>Skip</button>
    </div>
  );
}
