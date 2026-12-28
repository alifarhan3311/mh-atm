import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { MILESTONES, PHONE, PILLARS, REGIONS, TESTIMONIALS, cityPhoto } from '@/lib/content';
import { LEAF_PATH } from '@/lib/leaf';
import { clamp01, useReducedMotion } from '@/lib/motion';
import { useScrollProgress } from '@/lib/scroll';
import { Button, Hinge, Leaf, Tilt } from '@/components/ui';
import { Ring } from '@/components/Ring';

/** A maple leaf cut out of white grows until the city behind it fills the screen. */
function LeafWindow() {
  const ref = useRef(null);
  const hole = useRef(null);
  const copy = useRef(null);
  const photo = useRef(null);
  const reduced = useReducedMotion();
  useScrollProgress(ref, (p) => {
    const t = clamp01(p / 0.72);
    hole.current.setAttribute('transform', `translate(50 50) rotate(${(1 - t) * -14}) scale(${20 + t ** 3 * 460})`);
    photo.current.style.transform = `scale(${1.35 - t * 0.35})`;
    const show = clamp01((p - 0.62) / 0.18);
    copy.current.style.opacity = show;
    copy.current.style.transform = `perspective(1000px) translateY(${(1 - show) * 90}px) rotateX(${(1 - show) * -40}deg)`;
  }, { enabled: !reduced });
  return (
    <section className={`window ${reduced ? 'is-still' : ''}`} ref={ref}>
      <div className="window__sticky">
        <img ref={photo} src={cityPhoto} alt="Downtown Toronto at dusk, with the CN Tower and a streetcar" />
        {!reduced && (
          <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <mask id="leaf-hole"><rect x="-100" y="-100" width="300" height="300" fill="#fff" /><path ref={hole} d={LEAF_PATH} fill="#000" transform="translate(50 50) scale(20)" /></mask>
            <rect x="-100" y="-100" width="300" height="300" mask="url(#leaf-hole)" className="window__cover" />
          </svg>
        )}
        <div className="window__copy" ref={copy}>
          <h2>100% Canadian owned</h2>
          <p>Our people, our parts and our cash routes are all here in Ontario. Withdrawals settle in Canadian dollars the next business day.</p>
        </div>
      </div>
    </section>
  );
}

/** A road running through the years, lighting each one as you pass. */
function Heritage() {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  useScrollProgress(ref, (p) => {
    ref.current.style.setProperty('--p', p);
    [...ref.current.querySelectorAll('li')].forEach((li, i, all) => {
      const t = clamp01((p - (i - 0.6) / all.length) * all.length * 1.1);
      li.firstChild.style.transform = `perspective(1200px) rotateY(${(1 - t) * (i % 2 ? -55 : 55)}deg)`;
      li.firstChild.style.opacity = 0.15 + t * 0.85;
      li.classList.toggle('is-lit', t > 0.6);
    });
  }, { start: 'top 65%', end: 'bottom 65%', enabled: !reduced });
  return (
    <ol className={`heritage ${reduced ? 'is-still' : ''}`} ref={ref}>
      {MILESTONES.map((m) => <li key={m.year}><div><b>{m.year}</b><h3>{m.title}</h3><p>{m.text}</p></div></li>)}
    </ol>
  );
}

function Voices() {
  const [at, setAt] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduced = useReducedMotion();
  const total = TESTIMONIALS.length;
  useEffect(() => {
    if (paused || reduced) return undefined;
    const timer = setTimeout(() => setAt((at + 1) % total), 7000);
    return () => clearTimeout(timer);
  }, [at, paused, reduced, total]);
  const hold = { onPointerEnter: () => setPaused(true), onPointerLeave: () => setPaused(false), onFocus: () => setPaused(true), onBlur: () => setPaused(false) };
  return (
    <section className="voices" aria-label="What merchants say" {...hold}>
      <div className="wrap">
        <div className="voices__stage">
          {TESTIMONIALS.map((t, i) => {
            const d = (i - at + total) % total;
            return (
              <figure key={t.where} className={d === 0 ? 'is-on' : d === 1 ? 'is-next' : 'is-prev'} inert={d !== 0}>
                <blockquote>{t.quote}</blockquote><figcaption>{t.who}, {t.where}</figcaption>
              </figure>
            );
          })}
        </div>
        <div className="voices__nav">
          <button type="button" onClick={() => setAt((at + total - 1) % total)} aria-label="Previous"><ChevronLeft /></button>
          <button type="button" onClick={() => setAt((at + 1) % total)} aria-label="Next"><ChevronRight /></button>
        </div>
      </div>
    </section>
  );
}

export default function About() {
  return (
    <>
      <section className="ahero">
        <div className="wrap">
          <h1>Canadian owned and Ontario run since 2007</h1>
          <p>Smart Access Solution started with a simple promise: local accountability, reliable cash and terms you can read. It still runs on all three.</p>
        </div>
        <Ring />
      </section>
      <section className="wrap timeline"><Hinge>The road so far</Hinge><Heritage /></section>
      <LeafWindow />
      <section className="wrap pillars">
        <Hinge>What you can hold us to</Hinge>
        <div className="pillars__grid">
          {PILLARS.map((p) => <Tilt key={p.title} className="pillar"><Leaf /><h3>{p.title}</h3><strong>{p.stat}</strong><p>{p.text}</p></Tilt>)}
        </div>
      </section>
      <section className="wrap regions">
        <Hinge>Where we work</Hinge>
        <ul>
          {REGIONS.map((r) => <li key={r.name}><h3>{r.name}</h3><p>{r.cities}</p><div><p>{r.note}</p><strong>Served from {r.hub}</strong></div></li>)}
        </ul>
      </section>
      <Voices />
      <section className="closing">
        <Leaf />
        <Hinge>Let’s look at your space</Hinge>
        <div className="row"><Button tone="white" to="/contact">Book a site assessment</Button><Button tone="ink" href={PHONE.href}>{PHONE.label}</Button></div>
      </section>
    </>
  );
}
