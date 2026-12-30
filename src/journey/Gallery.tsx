import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { gsap, useMotion } from './motion';
import { Art, Heading } from './bits';
import { wedding } from '../wedding.config';

const photos = wedding.gallery;

export function Gallery() {
  const root = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState<number | null>(null);
  const open = index !== null;

  useMotion(root, () => {
    gsap.utils.toArray<HTMLElement>('.hung').forEach((el) => {
      gsap.from(el, { opacity: 0, y: 60, duration: 1.5, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
    });
    gsap.utils.toArray<HTMLElement>('.gallery-column').forEach((el, i) => {
      gsap.fromTo(el, { y: i % 2 ? 50 : 0 }, { y: i % 2 ? -50 : 0, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 1 } });
    });
  });

  useEffect(() => {
    if (open && !dialog.current!.open) dialog.current!.showModal();
  }, [open]);

  const step = (by: number) => setIndex((i) => (i === null ? i : (i + by + photos.length) % photos.length));
  const close = () => dialog.current?.close();

  const swipe = useRef<{ x: number; y: number } | null>(null);
  const endSwipe = (e: PointerEvent) => {
    if (!swipe.current) return;
    const dx = e.clientX - swipe.current.x, dy = e.clientY - swipe.current.y;
    swipe.current = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
    else if (dy > 90) close();
  };

  return (
    <section className="gallery" ref={root} data-scene>
      <Heading>Memories Above the Clouds</Heading>
      <Art name="cloud-5" className="ambient ambient-a" /><Art name="cloud-4" className="ambient ambient-b" /><Art name="cloud-3" className="ambient ambient-c" />
      <div className="motes" aria-hidden="true">{Array.from({ length: 9 }, (_, i) => <i key={i} />)}</div>
      <div className="gallery-wall">
        {[0, 1, 2, 3].map((column) => (
          <div className="gallery-column" key={column}>
            {photos.map((p, i) => i % 4 === column && (
              <div className="hung" key={p.src}>
                <div className={`sway sway-${i % 4}`}>
                  <span className="hung-cord" aria-hidden="true" />
                  <button type="button" className={`gilt is-${p.shape}`} onClick={() => setIndex(i)} aria-label={`Open photograph: ${p.alt}`}>
                    <span className="gilt-window" style={{ aspectRatio: p.ratio }}><img src={p.src} alt={p.alt} loading="lazy" style={{ objectPosition: p.focus }} /></span>
                  </button>
                  <Art name={i % 2 ? 'ribbon-4' : 'ribbon-1'} className="hung-ribbon" />
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>

      <dialog ref={dialog} className="lightbox" data-lenis-prevent aria-label="Photograph" onClose={() => setIndex(null)}
        onKeyDown={(e) => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); }}
        onClick={(e) => { if (e.target === dialog.current) close(); }}>
        {open && (
          <>
            <div className="lightbox-stage" onPointerDown={(e) => { swipe.current = { x: e.clientX, y: e.clientY }; }} onPointerUp={endSwipe} onPointerCancel={() => { swipe.current = null; }}>
              <img key={index} src={photos[index].src} alt={photos[index].alt} draggable={false} />
            </div>
            <p className="lightbox-caption" aria-live="polite">{photos[index].alt}</p>
            <button type="button" className="lightbox-close" onClick={close} aria-label="Close">
              <svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19" /></svg>
            </button>
            <button type="button" className="lightbox-prev" onClick={() => step(-1)} aria-label="Previous photograph">
              <svg viewBox="0 0 24 24"><path d="M15 4l-8 8 8 8" /></svg>
            </button>
            <button type="button" className="lightbox-next" onClick={() => step(1)} aria-label="Next photograph">
              <svg viewBox="0 0 24 24"><path d="M9 4l8 8-8 8" /></svg>
            </button>
          </>
        )}
      </dialog>
    </section>
  );
}
