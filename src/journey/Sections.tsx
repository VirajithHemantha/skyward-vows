import { useEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger, prefersReducedMotion, useMotion } from './motion';
import { Art, art, Birds, CloudSeam, Flourish, Heading, Monogram, Petals, RoyalBalloon } from './bits';
import { glideTo } from './smooth';
import { Trail } from './Trail';
import { dateDots, dateFull, dateLong, names, wedding } from '../wedding.config';

/** Before a scrubbed scene begins, render its opening frame instead of the plain layout. */
function holdStart(self: ScrollTrigger) {
  if (self.progress === 0) self.animation?.progress(1, true).progress(0, true);
}

/* ---------------------------------------------------------------- Hero */
export function Hero({ playing, settled }: { playing: boolean; settled: boolean }) {
  const root = useRef<HTMLElement>(null);

  useMotion(root, () => {
    if (!playing) {
      gsap.set('[data-hero]', { autoAlpha: 0, y: 26 });
      return;
    }
    gsap.fromTo('[data-hero]', { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: 1.5, stagger: 0.32, delay: 0.7, ease: 'power2.out' });
  }, [playing]);

  useMotion(root, () => {
    if (!settled) return;
    gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: 0.6 } })
      .to('.hero-balloon', { y: () => -0.32 * window.innerHeight, ease: 'none' }, 0)
      .to('.hero-text', { y: () => 0.1 * window.innerHeight, ease: 'none' }, 0)
      .to('.hero-sky', { yPercent: 9, ease: 'none' }, 0)
      .to('.hero-near', { y: () => -0.12 * window.innerHeight, ease: 'none' }, 0);
  }, [settled]);

  return (
    <section className="hero" ref={root} data-scene>
      <img className="hero-sky" src={art('sky')} alt="" />
      <div className="sunrays is-hero" aria-hidden="true" />
      <div className="hero-clouds" aria-hidden="true">
        <Art name="cloud-2" eager className="drift drift-a" /><Art name="cloud-5" eager className="drift drift-b" />
      </div>
      {playing && <Birds top={36} delay={-1.5} leftward />}
      <div className="hero-text halo">
        <div data-hero><Monogram /></div>
        <p className="hero-overline" data-hero>{wedding.hero.overline}</p>
        <h1 className="script" data-hero tabIndex={-1}>{names}</h1>
        <p className="hero-tagline" data-hero>{wedding.hero.tagline}</p>
        <p className="hero-date" data-hero>{dateLong}</p>
        <p className="hero-venue" data-hero>{wedding.venue.name}</p>
      </div>
      <div className="hero-balloon" style={{ visibility: settled ? 'visible' : 'hidden' }}>
        <div className={settled ? 'sway' : ''}><RoyalBalloon eager /></div>
      </div>
      <div className="hero-near" aria-hidden="true"><Art name="cloud-1" eager /><Art name="cloud-4" eager /></div>
      <Petals count={4} />
      <a className="scroll-cue" href="#invitation" data-hero
        onClick={(e) => { e.preventDefault(); glideTo(document.getElementById('invitation')!); }}>Scroll Down<span aria-hidden="true" /></a>
    </section>
  );
}

/* ---------------------------------------------------------- Invitation */
export function Invitation({ guest }: { guest: string }) {
  return (
    <section className="invite" id="invitation" data-scene>
      <CloudSeam />
      <div className="invite-art" aria-hidden="true"><i /><i /></div>
      <div className="invite-text">
        {guest && <p className="invite-guest" data-rise>Dear <strong>{guest}</strong></p>}
        <p data-rise>Together with their families</p>
        <p className="invite-parents" data-rise>{wedding.bride.parents}</p>
        <p className="invite-and" data-rise>and</p>
        <p className="invite-parents" data-rise>{wedding.groom.parents}</p>
        <p data-rise>request the pleasure of your company<br />to celebrate the marriage of</p>
        <p className="script invite-names" data-rise>{names}</p>
        <Flourish />
        <p className="invite-date" data-rise>{dateFull}</p>
        <p className="invite-venue" data-rise>{wedding.venue.name}</p>
        <p className="invite-close" data-rise>Your presence will make our special day even more meaningful.</p>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------- Couple */
export function Couple() {
  const root = useRef<HTMLElement>(null);
  useMotion(root, () => {
    const st = { trigger: '.couple-stage', start: 'top 92%', end: 'top 18%', scrub: 1 };
    gsap.fromTo('.pair.is-bride', { x: () => -0.36 * window.innerWidth, y: 70, rotation: -5 }, { x: 0, y: 0, rotation: 0, ease: 'power1.out', scrollTrigger: st });
    gsap.fromTo('.pair.is-groom', { x: () => 0.36 * window.innerWidth, y: 110, rotation: 5 }, { x: 0, y: 0, rotation: 0, ease: 'power1.out', scrollTrigger: st });
    gsap.fromTo('.heart-trail path', { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.heart-trail', start: 'top 95%', end: 'top 50%', scrub: 1 } });
  });

  const person = (key: 'bride' | 'groom', role: string) => (
    <figure className={`pair is-${key}`}>
      <div className="sway">
        <div className="pair-frame">
          <img className="pair-photo" src={wedding[key].photo} alt={wedding[key].fullName} loading="lazy" />
          <Art name={`frame-${key}`} w={key === 'bride' ? 468 : 431} h={960} />
        </div>
      </div>
      <figcaption><span>{role}</span><strong>{wedding[key].fullName}</strong></figcaption>
    </figure>
  );

  return (
    <section className="couple" ref={root} data-scene>
      <Heading>Two Journeys, One Love</Heading>
      <Art name="cloud-3" className="ambient ambient-a" /><Art name="cloud-2" className="ambient ambient-b" />
      <div className="couple-stage">
        {person('bride', 'The Bride')}
        {person('groom', 'The Groom')}
        <svg className="heart-trail" viewBox="0 0 400 110" fill="none" aria-hidden="true">
          <path pathLength={1} d="M4 40C60 86 130 96 200 92 160 66 146 46 158 30c11-14 34-9 42 10 8-19 31-24 42-10 12 16-2 36-42 62 70 4 140-6 196-52" />
        </svg>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------- Story */
export function Story() {
  const path = useRef<HTMLDivElement>(null);
  useMotion(path, () => {
    gsap.utils.toArray<HTMLElement>('.milestone').forEach((el) => {
      const q = gsap.utils.selector(el);
      gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 78%' } })
        .from(q('.milestone-frame'), { autoAlpha: 0, y: 46, duration: 1.4, ease: 'power2.out' })
        .fromTo(q('.veil-l'), { xPercent: 0 }, { xPercent: -75, autoAlpha: 0, duration: 2.2, ease: 'power1.inOut' }, 0.2)
        .fromTo(q('.veil-r'), { xPercent: 0 }, { xPercent: 75, autoAlpha: 0, duration: 2.2, ease: 'power1.inOut' }, 0.2)
        .from(q('.milestone-text > *'), { autoAlpha: 0, y: 18, duration: 1, stagger: 0.18 }, 0.7);
      gsap.fromTo(q('.milestone-photo img'), { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  });
  return (
    <section className="story" data-scene>
      <Heading>A Journey Together</Heading>
      <Art name="cloud-5" className="ambient ambient-b" /><Art name="cloud-3" className="ambient ambient-c" />
      <div className="story-path" data-trail ref={path}>
        <Trail id="story" stars sway={[0.87, 0.13]} wideSway={[0.53, 0.47]} />
        {wedding.story.map((m) => (
          <article className="milestone" key={m.title} data-stop>
            <div className="milestone-frame">
              <div className="gilt is-oval"><div className="milestone-photo"><img src={m.photo} alt={m.title} loading="lazy" /></div></div>
              <Art name="floral-left" className="milestone-floral" />
              <Art name="cloud-1" className="veil-l" /><Art name="cloud-4" className="veil-r" />
            </div>
            <div className="milestone-text"><h3>{m.title}</h3><p>{m.text}</p></div>
          </article>
        ))}
      </div>
    </section>
  );
}

/* ----------------------------------------------------------- Countdown */
const target = new Date(wedding.startsAt).getTime();
const remaining = () => Math.max(0, Math.floor((target - Date.now()) / 1000));

export function Countdown() {
  const [left, setLeft] = useState(remaining);
  useEffect(() => {
    const timer = setInterval(() => setLeft(remaining()), 1000);
    return () => clearInterval(timer);
  }, []);
  const units: [string, number][] = [
    ['Days', Math.floor(left / 86400)], ['Hours', Math.floor(left / 3600) % 24],
    ['Minutes', Math.floor(left / 60) % 60], ['Seconds', left % 60],
  ];
  return (
    <section className="countdown" data-scene>
      <CloudSeam flip />
      <img className="section-sky" src={art('sky')} alt="" loading="lazy" />
      <div className="sunrays is-hero" aria-hidden="true" />
      <Art name="cloud-5" className="ambient ambient-a" /><Art name="cloud-1" className="ambient ambient-b" />
      {left > 0 ? (
        <>
          <div className="halo"><Heading>Until Our Forever Begins</Heading></div>
          <div className="count-fleet" role="timer" aria-label={`${units[0][1]} days until the wedding`}>
            {units.map(([label, value], i) => (
              <div className="count" key={label} aria-hidden="true">
                <div className={`sway sway-${i}`}>
                  <Art name="balloon-count" w={391} h={640} />
                  <b>{String(value).padStart(2, '0')}</b>
                  <span>{label}</span>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="count-arrived halo">
          <Monogram />
          <h2>Our forever begins today</h2>
          <p>The day we have dreamed of is here. Thank you for celebrating it with us.</p>
        </div>
      )}
    </section>
  );
}

/* ------------------------------------------------------------ Timeline */
export function Timeline() {
  const path = useRef<HTMLOListElement>(null);
  useMotion(path, () => {
    gsap.utils.toArray<HTMLElement>('.event').forEach((el) => {
      const q = gsap.utils.selector(el);
      gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 80%' } })
        .from(q('.island'), { autoAlpha: 0, y: 60, scale: 0.92, duration: 1.6, ease: 'power2.out' })
        .fromTo(q('.island-cloud'), { autoAlpha: 1, y: -30 }, { autoAlpha: 0, y: 26, x: 40, duration: 2.2, ease: 'power1.inOut' }, 0.1)
        .from(q('.event-text > *'), { autoAlpha: 0, y: 16, duration: 0.9, stagger: 0.16 }, 0.5);
    });
  });
  return (
    <section className="timeline" data-scene>
      <CloudSeam />
      <Heading sub={dateFull}>Journey Through the Sky</Heading>
      <Art name="cloud-4" className="ambient ambient-b" /><Art name="cloud-3" className="ambient ambient-c" />
      <div className="timeline-path">
        <ol ref={path} data-trail>
          <li className="trail-holder" role="presentation"><Trail id="timeline" sway={[0.27, 0.73]} wideSway={[0.3, 0.7]} /></li>
          {wedding.timeline.map((e, i) => (
            <li className="event" key={e.title} data-stop>
              <div className="island">
                <div className={`sway sway-${i % 4}`}>
                  <img src={e.image} alt="" loading="lazy" />
                  {e.balloon && <Art name="balloon-sm" className="island-balloon" />}
                </div>
                <Art name="cloud-1" className="island-cloud" />
              </div>
              <div className="event-text"><p>{e.time}</p><h3>{e.title}</h3></div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------- Venue */
export function Venue() {
  const root = useRef<HTMLElement>(null);
  useMotion(root, () => {
    const vh = () => window.innerHeight;
    gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.landing', start: 'top top', end: 'bottom bottom', scrub: 0.8, invalidateOnRefresh: true, onRefresh: (self) => holdStart(self) } })
      .fromTo('.landing-balloon', { y: () => -0.27 * vh(), x: () => (window.innerWidth > window.innerHeight ? 0.3 : -0.27) * window.innerWidth, scale: 1.05 }, { y: () => -0.12 * vh(), x: () => (window.innerWidth > window.innerHeight ? 0.16 : -0.16) * window.innerWidth, duration: 4 }, 0)
      .to('.landing-balloon', { y: 0, x: 0, scale: () => (window.innerWidth > window.innerHeight ? 0.8 : 0.62), duration: 5, ease: 'sine.inOut' }, 4)
      .fromTo('.landing-bank.is-left', { xPercent: 0 }, { xPercent: -110, y: () => -0.25 * vh(), duration: 4.5 }, 1)
      .fromTo('.landing-bank.is-right', { xPercent: 0 }, { xPercent: 110, y: () => -0.25 * vh(), duration: 4.5 }, 1)
      .fromTo('.landing-hills', { y: () => 0.35 * vh(), autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 3 }, 1.4)
      .fromTo('.landing-hotel', { y: () => 0.3 * vh(), autoAlpha: 0, scale: 1.12 }, { y: 0, autoAlpha: 1, scale: 1, duration: 3.6 }, 4)
      .fromTo('.landing-hotel img', { objectPosition: '0% 50%' }, { objectPosition: 'var(--pan) 50%', duration: 4 }, 5.2)
      .fromTo('.landing-title', { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.2 }, 6.2)
      .fromTo('.landing-title > *', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1.4, stagger: 0.5 }, 6.4)
      .to({}, { duration: 0.8 });
  });
  return (
    <section className="venue" ref={root}>
      <div className="landing" data-scene>
        <div className="landing-view">
          <img className="section-sky" src={art('sky')} alt="" loading="lazy" />
          <div className="landing-title halo"><h2>Our Wedding Destination</h2><p className="landing-name">{wedding.venue.name}</p></div>
          <Art name="hills" className="landing-hills" />
          <div className="landing-hotel"><img src={wedding.venue.photo} alt={`${wedding.venue.name}, seen from the fountain`} loading="lazy" /></div>
          <div className="landing-balloon"><div className="sway"><RoyalBalloon /></div></div>
          <div className="landing-bank is-left"><Art name="cloud-bank" /></div>
          <div className="landing-bank is-right"><Art name="cloud-bank" /></div>
        </div>
      </div>
      <div className="venue-details">
        <p className="venue-date" data-rise>{dateLong}</p>
        <p data-rise>Guest Arrival — {wedding.venue.arrival}</p>
        <div data-rise><a className="gold-button" href={wedding.venue.mapsUrl} target="_blank" rel="noopener noreferrer">Get Directions</a></div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------- Finale */
export function Finale() {
  const root = useRef<HTMLElement>(null);
  useMotion(root, () => {
    gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: root.current, start: 'top 40%', end: 'bottom bottom', scrub: 1, onRefresh: (self) => holdStart(self) } })
      .fromTo('.finale-balloon', { y: () => 0.24 * window.innerHeight, scale: 1.5 }, { y: 0, scale: 0.42, duration: 5, ease: 'sine.inOut' }, 0)
      .fromTo('.finale-sky', { scale: 1.12 }, { scale: 1, duration: 5 }, 0)
      .fromTo('.finale-cloud.is-left', { xPercent: 10 }, { xPercent: -45, duration: 5 }, 0)
      .fromTo('.finale-cloud.is-right', { xPercent: -10 }, { xPercent: 45, duration: 5 }, 0)
      .fromTo('.finale-top > *', { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, stagger: 0.5, duration: 1 }, 1.4)
      .fromTo('.finale-end > *', { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, stagger: 0.4, duration: 0.8 }, 3.6);
  });
  return (
    <>
    <footer className="finale" ref={root} data-scene>
      <CloudSeam flip />
      <div className="finale-view">
        <img className="finale-sky" src={art('sunset')} alt="" loading="lazy" />
        <div className="sunrays is-dusk" aria-hidden="true" />
        <Birds top={42} delay={-2.5} />
        <div className="finale-balloon">
          <div className="sway">
            <Art name="ribbon-5" className="finale-ribbon is-a" /><Art name="ribbon-4" className="finale-ribbon is-b" />
            <img src={art('balloon-rear')} alt="The couple, seen from behind, drifting towards the horizon in their balloon" loading="lazy" />
          </div>
        </div>
        <Art name="cloud-5" className="finale-cloud is-left" /><Art name="cloud-1" className="finale-cloud is-right" />
        <div className="finale-top">
          <h2>And so, our forever begins…</h2>
          <p className="script">{names}</p>
          <p className="finale-date">{dateDots}</p>
        </div>
        <div className="finale-end">
          <p>Thank you for being part of our beautiful journey.</p>
          <Monogram />
        </div>
      </div>
    </footer>
    <p className="credit">
      Want a beautiful wedding website like this? Create yours with{' '}
      <a href="https://wa.me/94707819074" target="_blank" rel="noreferrer">invitemint</a>
    </p>
    </>
  );
}

/** Rises text gently into place, and pauses looping animation in scenes that are off screen. */
export function useAmbient() {
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((e) => e.target.classList.toggle('is-live', e.isIntersecting));
    }, { rootMargin: '80px' });
    document.querySelectorAll('[data-scene]').forEach((el) => observer.observe(el));

    if (prefersReducedMotion()) return () => observer.disconnect();
    const context = gsap.context(() => {
      // opacity only: hidden fields must stay reachable by keyboard and screen readers
      gsap.set('[data-rise]', { opacity: 0, y: 26 });
      ScrollTrigger.batch('[data-rise]', {
        start: 'top 90%', once: true,
        onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1.3, stagger: 0.16, ease: 'power2.out' }),
      });
    });
    return () => { observer.disconnect(); context.revert(); };
  }, []);
}
