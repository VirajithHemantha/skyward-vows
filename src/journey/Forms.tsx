import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react';
import { gsap, prefersReducedMotion } from './motion';
import { Art, art, CloudSeam, Heading } from './bits';
import { glideTo } from './smooth';
import { saveToSheet } from './sheet';
import curve from './trailCurve.json';
import { dateLong, deadlineEnd, deadlineLong, names, wedding } from '../wedding.config';

type Status = 'idle' | 'saving' | 'saved' | 'failed';

function Failure({ what }: { what: string }) {
  const { contact } = wedding.rsvp;
  return (
    <p className="form-error" role="alert">
      Your {what} could not be saved. Please check your connection and try again{contact ? `, or reach ${contact}` : ''}.
    </p>
  );
}

/* ---------------------------------------------------------------- RSVP */
export function Rsvp({ guest, guestLimit }: { guest: string; guestLimit: number }) {
  const [name, setName] = useState(guest);
  const [attending, setAttending] = useState<boolean | null>(null);
  const [count, setCount] = useState(1);
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const result = useRef<HTMLDivElement>(null);
  const closed = Date.now() > deadlineEnd.getTime();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (status === 'saving') return;
    setStatus('saving');
    try {
      await saveToSheet('RSVP', {
        fullName: name.trim(), attendance: attending ? 'Attending' : 'Not attending',
        guests: String(attending ? count : 0), message: message.trim(),
      });
      setStatus('saved');
    } catch (error) {
      console.error('RSVP was not saved:', error);
      setStatus('failed');
    }
  };

  useLayoutEffect(() => {
    if (status !== 'saved') return;
    result.current!.focus({ preventScroll: true });
    glideTo(result.current!, true);
    if (prefersReducedMotion()) return;
    const context = gsap.context(() => {
      gsap.timeline({ delay: 0.35 })
        .from('.seal', { scale: 2.1, autoAlpha: 0, rotation: -16, duration: 0.85, ease: 'power3.in' })
        .fromTo('.seal-glow', { scale: 0.4, autoAlpha: 0.9 }, { scale: 1.7, autoAlpha: 0, duration: 1.5, ease: 'power2.out' })
        .fromTo('.seal-shine', { xPercent: -130 }, { xPercent: 130, duration: 1.3, ease: 'power1.inOut' }, '<0.1')
        .from('.saved-text > *', { autoAlpha: 0, y: 18, duration: 1, stagger: 0.2 }, '<');
    }, result);
    return () => context.revert();
  }, [status]);

  return (
    <section className="rsvp" id="rsvp" data-scene>
      <CloudSeam />
      <Heading sub="We would love to have you join our beautiful journey.">Your Boarding Pass<br />to Our Forever</Heading>

      <div className="pass">
        <div className="pass-ticket" data-rise>
          <img src={art('ticket')} alt="" width={1400} height={467} loading="lazy" />
          <div><p className="script">{names}</p><p>{dateLong}</p></div>
        </div>

        <div className="pass-stub" data-rise>
          <dl className="pass-facts">
            <div><dt>Destination</dt><dd>{wedding.venue.name}</dd></div>
            <div><dt>Boarding</dt><dd>{wedding.venue.arrival}</dd></div>
          </dl>

          {status === 'saved' ? (
            <div className="saved" ref={result} tabIndex={-1} role="status">
              <div className="seal-wrap"><span className="seal-glow" /><div className="seal"><img src={art('seal')} alt="" width={560} height={568} /><span className="seal-shine" /></div></div>
              <div className="saved-text">
                <h3>{attending ? 'Your place is sealed' : 'You will be missed'}</h3>
                <p>Thank you for being part of our journey.</p>
                <button type="button" className="text-button" onClick={() => setStatus('idle')}>Change my reply</button>
              </div>
            </div>
          ) : closed ? (
            <p className="pass-closed">Replies closed on {deadlineLong}. Please contact us directly and we will gladly help.</p>
          ) : (
            <form onSubmit={submit}>
              <p className="deadline">Kindly reply by <strong>{deadlineLong}</strong></p>
              <div className="field">
                <label htmlFor="rsvp-name">Guest name</label>
                <input id="rsvp-name" required maxLength={120} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <fieldset className="field">
                <legend>Will you join us?</legend>
                <div className="choices">
                  <label><input type="radio" name="attending" required checked={attending === true} onChange={() => setAttending(true)} /><span>Joyfully attending</span></label>
                  <label><input type="radio" name="attending" checked={attending === false} onChange={() => setAttending(false)} /><span>Unable to attend</span></label>
                </div>
              </fieldset>
              {attending !== false && (
                <div className="field is-count">
                  <span id="count-label">Number of guests<small>Up to {guestLimit}</small></span>
                  <div className="stepper" role="group" aria-labelledby="count-label">
                    <button type="button" aria-label="Fewer guests" disabled={count <= 1} onClick={() => setCount(count - 1)}>−</button>
                    <output aria-live="polite">{count}</output>
                    <button type="button" aria-label="More guests" disabled={count >= guestLimit} onClick={() => setCount(count + 1)}>+</button>
                  </div>
                </div>
              )}
              <div className="field">
                <label htmlFor="rsvp-message">Message for the couple <small>optional</small></label>
                <textarea id="rsvp-message" rows={3} maxLength={600} value={message} onChange={(e) => setMessage(e.target.value)} />
              </div>
              {status === 'failed' && <Failure what="reply" />}
              <button className="gold-button is-wide" disabled={status === 'saving'}>
                {status === 'saving' ? 'Saving your reply…' : attending === false ? 'Send My Reply' : 'Confirm My Attendance'}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------- Wishes */
export function Wishes({ guest }: { guest: string }) {
  const [name, setName] = useState(guest);
  const [wish, setWish] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const stage = useRef<HTMLDivElement>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (status === 'saving') return;
    setStatus('saving');
    try {
      await saveToSheet('WISH', { name: name.trim(), message: wish.trim() });
      setStatus('saved');
    } catch (error) {
      console.error('Wish was not saved:', error);
      setStatus('failed');
    }
  };

  // The wish balloon climbs the golden trail, following its traced centre line.
  useEffect(() => {
    if (status !== 'saved') return;
    const el = stage.current!;
    el.focus({ preventScroll: true });
    glideTo(el, true);
    if (prefersReducedMotion()) return;
    const context = gsap.context(() => {
      const w = el.querySelector('.wish-trail')!.clientWidth, h = el.querySelector('.wish-trail')!.clientHeight;
      const state = { p: 0 };
      const place = () => {
        const at = (1 - state.p) * (curve.length - 1), i = Math.floor(at), t = at - i;
        const a = curve[i], b = curve[Math.min(i + 1, curve.length - 1)];
        gsap.set('.wish-balloon', { x: (a[0] + (b[0] - a[0]) * t) * w, y: (a[1] + (b[1] - a[1]) * t) * h, scale: 1 - state.p * 0.55 });
      };
      place();
      gsap.timeline()
        .from('.wish-trail > img', { autoAlpha: 0, duration: 1.2 })
        .from('.wish-balloon', { autoAlpha: 0, duration: 0.8 }, 0.2)
        .to(state, { p: 1, duration: 7, ease: 'sine.inOut', onUpdate: place }, 0.6)
        .to('.wish-balloon', { autoAlpha: 0, duration: 1.2 }, 6.8)
        .to('.wish-trail > img', { autoAlpha: 0.35, duration: 1.5 }, 6.8)
        .from('.wish-thanks > *', { autoAlpha: 0, y: 16, duration: 1.1, stagger: 0.25 }, 2.4);
    }, stage);
    return () => context.revert();
  }, [status]);

  return (
    <section className="wishes" data-scene>
      <Heading>Send Your Love<br />Across the Sky</Heading>
      <Art name="cloud-3" className="ambient ambient-a" /><Art name="cloud-5" className="ambient ambient-b" />
      {status === 'saved' ? (
        <div className="wish-sent" ref={stage} tabIndex={-1} role="status">
          <div className="wish-trail" aria-hidden="true">
            <Art name="trail" eager />
            <div className="wish-balloon"><div><img src={art('balloon-empty')} alt="" /><svg className="wish-letter" viewBox="0 0 40 28"><rect x=".7" y=".7" width="38.6" height="26.6" rx="1.5" /><path d="M1 2l19 14L39 2" /></svg></div></div>
          </div>
          <div className="wish-thanks">
            <h3>Your wish is on its way</h3>
            <p>Thank you, {name.trim()}. We will treasure your words forever.</p>
            <button type="button" className="text-button" onClick={() => { setWish(''); setStatus('idle'); }}>Send another wish</button>
          </div>
        </div>
      ) : (
        <form className="wish-form" onSubmit={submit}>
          <div className="field"><label htmlFor="wish-name">Your name</label>
            <input id="wish-name" required maxLength={120} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} /></div>
          <div className="field"><label htmlFor="wish-text">Your wish</label>
            <textarea id="wish-text" required rows={4} maxLength={1000} value={wish} onChange={(e) => setWish(e.target.value)} /></div>
          {status === 'failed' && <Failure what="wish" />}
          <button className="gold-button" disabled={status === 'saving'}>{status === 'saving' ? 'Sending…' : 'Release My Wish'}</button>
        </form>
      )}
    </section>
  );
}
