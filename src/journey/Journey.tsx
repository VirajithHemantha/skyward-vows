import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import '@fontsource/marcellus/latin-400.css';
import '@fontsource/eb-garamond/latin-400.css';
import '@fontsource/federo/latin-400.css';
import './journey.css';
import { ScrollTrigger } from './motion';
import { startSmoothScroll, warmUpImages } from './smooth';
import { Opening } from './Opening';
import { Countdown, Couple, Finale, Hero, Invitation, Story, Timeline, useAmbient, Venue } from './Sections';
import { Gallery } from './Gallery';
import { Rsvp, Wishes } from './Forms';
import { wedding } from '../wedding.config';
import { parseInviteQuery } from '../utils/inviteLink';

function useMusic() {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const play = useCallback(() => {
    if (!wedding.music.src) return;
    if (!audio.current) {
      audio.current = new Audio(encodeURI(wedding.music.src));
      audio.current.loop = true;
      audio.current.volume = wedding.music.volume;
      audio.current.onplay = () => setPlaying(true);
      audio.current.onpause = () => setPlaying(false);
    }
    audio.current.play().catch(() => setPlaying(false));
  }, []);
  const toggle = useCallback(() => { if (audio.current && !audio.current.paused) audio.current.pause(); else play(); }, [play]);
  useEffect(() => () => audio.current?.pause(), []);
  return { playing, play, toggle };
}

export function Journey() {
  const [revealed, setRevealed] = useState(false);
  const [arrived, setArrived] = useState(false);
  const { playing, play, toggle } = useMusic();

  const { guest, guestLimit } = useMemo(() => {
    const { name, prefix, guests } = parseInviteQuery(window.location.search);
    return { guest: `${prefix} ${name}`.trim().replace(/\s+/g, ' '), guestLimit: guests ?? wedding.rsvp.defaultGuestLimit };
  }, []);

  useAmbient();
  useEffect(warmUpImages, []);

  useEffect(() => {
    history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('is-grounded', !arrived);
    if (!arrived) return;
    document.querySelector<HTMLElement>('.hero h1')?.focus({ preventScroll: true });
    const stopSmoothScroll = startSmoothScroll();
    // Keep scroll scenes aligned if the page height changes (forms, late pictures).
    let timer = 0;
    const observer = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = window.setTimeout(() => ScrollTrigger.refresh(), 200);
    });
    observer.observe(document.querySelector('.journey')!);
    return () => { stopSmoothScroll(); observer.disconnect(); clearTimeout(timer); };
  }, [arrived]);

  const reveal = useCallback(() => setRevealed(true), []);
  const arrive = useCallback(() => setArrived(true), []);

  return (
    <>
      <main className="journey" inert={!arrived}>
        <Hero playing={revealed} settled={arrived} />
        <Invitation guest={guest} />
        <Couple />
        <Story />
        <Countdown />
        <Timeline />
        <Gallery />
        <Venue />
        <Rsvp guest={guest} guestLimit={guestLimit} />
        <Wishes guest={guest} />
        <Finale />
      </main>
      {!arrived && <Opening onRelease={play} onReveal={reveal} onDone={arrive} />}
      {revealed && wedding.music.src && (
        <button type="button" className={`music ${playing ? 'is-playing' : ''}`} onClick={toggle} aria-pressed={playing} aria-label="Background music">
          <i /><i /><i /><i />
        </button>
      )}
    </>
  );
}
