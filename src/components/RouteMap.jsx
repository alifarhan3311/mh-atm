import { useRef } from 'react';
import { STEPS } from '@/lib/content';
import { clamp01, useMedia, useReducedMotion } from '@/lib/motion';
import { useScrollProgress } from '@/lib/scroll';
import { Hinge } from './ui';

const ROUTE = 'M-10 235C50 235 80 140 150 140S360 222 450 222 660 140 750 140 960 222 1050 222 1160 120 1210 110';

/** Four stops on a folded road map that opens as you scroll. */
export function RouteMap() {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const wide = useMedia('(min-width: 900px)');
  useScrollProgress(ref, (p) => {
    const panels = ref.current.querySelectorAll('.fold');
    const open = clamp01(p / 0.62);
    const e = 1 - (1 - open) ** 2;
    const stops = ref.current.querySelectorAll('.folds__stops span');
    panels.forEach((el, i) => {
      const angle = (1 - e) * 78 * (i % 2 ? 1 : -1);
      el.style.transform = wide ? `rotateY(${angle}deg)` : 'none';
      el.style.setProperty('--shade', wide ? (1 - e) * (i % 2 ? 0.5 : 0.15) : 0);
      const lit = p > 0.3 + i * 0.16;
      el.classList.toggle('is-lit', lit);
      stops[i].classList.toggle('is-lit', lit);
    });
    ref.current.style.setProperty('--squeeze', wide ? 1 - e : 0);
    ref.current.querySelectorAll('.route').forEach((path) => { path.style.strokeDashoffset = 1 - clamp01((p - 0.22) / 0.62); });
  }, { enabled: !reduced, start: wide ? 'top top' : 'top 60%', end: wide ? 'bottom bottom' : 'bottom 80%' });
  return (
    <section className={`routemap ${reduced ? 'is-still' : ''}`} ref={ref}>
      <div className="routemap__sticky">
        <div className="wrap"><Hinge>Running in 48 hours</Hinge></div>
        <ol className="folds">
          <svg className="folds__route" viewBox="0 0 1200 420" preserveAspectRatio="none" aria-hidden="true">
            <path pathLength="1" className="route route--bed" d={ROUTE} />
            <path pathLength="1" className="route" d={ROUTE} />
          </svg>
          <div className="folds__stops" aria-hidden="true">{STEPS.map((step, i) => <span key={step.title} className={`fold__shield ${reduced ? 'is-lit' : ''}`}>{i + 1}</span>)}</div>
          {STEPS.map((step, i) => (
            <li className={`fold ${reduced ? 'is-lit' : ''}`} key={step.title}>
              <span className="fold__shield">{i + 1}</span>
              <div><h3>{step.title}</h3><strong>{step.when}</strong><p>{step.text}</p></div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
