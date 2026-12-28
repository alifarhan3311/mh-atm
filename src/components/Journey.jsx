import { useRef, useState } from 'react';
import { Stage } from '@/three/Stage';
import force from '@/assets/force.webp';
import { scrollTo, useScrollProgress } from '@/lib/scroll';
import { clamp01, smooth } from '@/lib/motion';
import { Button } from './ui';

const CHAPTERS = [
  { season: 'Fall', side: 'left', title: 'Ontario’s premier ATM and cash partner', text: 'We place, fill and service ATMs in businesses across the province. You collect a share of every withdrawal.' },
  { season: 'Winter', side: 'left', title: 'A screen anyone can follow', text: 'Large, clear prompts in English and French, 99.8% uptime and monitoring around the clock.' },
  { season: 'Spring', side: 'right', title: 'Tap, chip or PIN', text: 'Customers pay the way they already do. Every reader is Level 1 PCI-PTS certified.' },
  { season: 'Summer', side: 'left', title: 'Cash out, surcharge in', text: 'Each withdrawal earns you a fee. It arrives by direct deposit in Canadian dollars every month.' },
  { season: 'Northern night', side: 'right', title: 'Locked, insured and never empty', text: 'A UL-291 vault, insured cash and crews who refill it before it runs low, at -35°C if that’s the day.' },
];
const LAST = CHAPTERS.length - 1;

/** The opening scene: one ATM, five seasons, driven by the scroll. */
export function Journey() {
  const ref = useRef(null);
  const frame = useRef(null);
  const scene = useRef(null);
  const progress = useRef(0);
  const [active, setActive] = useState(0);
  const [earned, setEarned] = useState(false);
  const timer = useRef(0);

  useScrollProgress(ref, (p) => {
    // The final stretch lets the scene shrink away as a card.
    const travel = clamp01(p / 0.94);
    const leave = smooth(clamp01((p - 0.94) / 0.06));
    progress.current = travel;
    scene.current?.setProgress(travel);
    setActive(Math.round(travel * LAST));
    frame.current.style.setProperty('--leave', leave);
    frame.current.querySelectorAll('.chapter').forEach((el, i) => {
      const d = travel * LAST - i;
      const seen = clamp01(1.9 - Math.abs(d) * 3.6);
      el.style.opacity = seen;
      el.style.visibility = seen > 0.02 ? 'visible' : 'hidden';
      el.style.transform = `perspective(1100px) translateY(${-d * 130}px) rotateX(${d * 50}deg)`;
    });
  });

  const jump = (i) => {
    const el = ref.current;
    scrollTo(el.offsetTop + (el.offsetHeight - window.innerHeight) * 0.94 * (i / LAST));
  };
  const tap = () => {
    scene.current?.tap();
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setEarned(true);
      timer.current = setTimeout(() => setEarned(false), 3200);
    }, 1100);
  };

  return (
    <section className="journey" ref={ref} aria-label="Meet the machine">
      <div className={`journey__frame is-${active}`} ref={frame}>
        <Stage
          scene="seasons" fallback={force}
          label="A 3D bank machine on a lakeshore with the Toronto skyline behind it, moving through the seasons"
          onReady={(handle) => { scene.current = handle; handle.setProgress(progress.current); }}
        />
        {CHAPTERS.map((chapter, i) => <div key={chapter.season} className={`haze haze--${i} ${active === i ? 'is-on' : ''}`} aria-hidden="true" />)}
        {CHAPTERS.map((chapter, i) => {
          const Heading = i ? 'h2' : 'h1';
          return (
            <div key={chapter.season} className={`chapter chapter--${chapter.side} ${i === 0 ? 'chapter--first' : ''} ${i === LAST ? 'chapter--night' : ''}`} style={i ? { opacity: 0, visibility: 'hidden' } : undefined}>
              <Heading>{chapter.title}</Heading>
              <p>{chapter.text}</p>
              {i === 0 && (
                <div className="row">
                  <Button onClick={() => scrollTo('#quote')}>Request free placement</Button>
                  <Button tone="white" onClick={() => scrollTo('#simulator')}>Estimate your revenue</Button>
                </div>
              )}
              {i === 2 && <Button onClick={tap}>Try a tap</Button>}
              {i === 3 && <Button onClick={() => scrollTo('#simulator')}>Estimate your revenue</Button>}
            </div>
          );
        })}
        <p className={`earned ${earned ? 'is-on' : ''}`} role="status">{earned ? '+$3.25 earned' : ''}</p>
        <nav className="seasons" aria-label="Seasons">
          {CHAPTERS.map((chapter, i) => (
            <button key={chapter.season} type="button" aria-current={active === i ? 'step' : undefined} onClick={() => jump(i)}><i /><span>{chapter.season}</span></button>
          ))}
        </nav>
      </div>
    </section>
  );
}
