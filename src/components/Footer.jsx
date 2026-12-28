import { useRef } from 'react';
import { EMAIL, HUBS, NAV, PHONE, PHONE_LOCAL } from '@/lib/content';
import { clamp01, useReducedMotion } from '@/lib/motion';
import { useScrollProgress } from '@/lib/scroll';
import { GoLink } from './Transition';
import { Leaf, Roll } from './ui';

/** A deterministic row of pines along the top edge. */
const treeline = (seed, base, height) => {
  let d = `M0 200V${base}`;
  let x = 0;
  for (let i = 0; x < 1600; i++) {
    const w = 22 + ((i * seed) % 17);
    const h = height * (0.55 + ((i * seed * 7) % 45) / 100);
    d += `L${x + w * 0.2} ${base - h * 0.3}L${x + w * 0.14} ${base - h * 0.3}L${x + w * 0.38} ${base - h * 0.66}L${x + w * 0.32} ${base - h * 0.66}L${x + w / 2} ${base - h}L${x + w * 0.68} ${base - h * 0.66}L${x + w * 0.62} ${base - h * 0.66}L${x + w * 0.86} ${base - h * 0.3}L${x + w * 0.8} ${base - h * 0.3}L${x + w} ${base}`;
    x += w * 0.86;
  }
  return `${d}V200Z`;
};
const BACK = treeline(11, 150, 120);
const FRONT = treeline(13, 180, 95);

export function Footer() {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  useScrollProgress(ref, (p) => {
    ref.current.style.setProperty('--p', p);
    ref.current.querySelectorAll('.footer__word i').forEach((el, i) => {
      const t = clamp01(p * 2.2 - 0.75 - i * 0.045);
      el.style.transform = `translateY(${(1 - t) ** 2 * 100}%) rotateX(${(1 - t) * -80}deg)`;
    });
  }, { start: 'top bottom', end: 'bottom bottom', enabled: !reduced });
  return (
    <footer className="footer" ref={ref}>
      <svg className="footer__trees" viewBox="0 0 1600 200" preserveAspectRatio="none" aria-hidden="true">
        <path className="t1" d={BACK} /><path className="t2" d={FRONT} />
      </svg>
      <div className="footer__body">
        <div className="wrap footer__cols">
          <div className="footer__lead">
            <p>Ontario’s ATM and cash partner since 2007. Canadian owned and operated.</p>
            <a href={PHONE.href}><Roll>{PHONE.label}</Roll></a>
            <a href={PHONE_LOCAL.href}><Roll>{PHONE_LOCAL.label}</Roll></a>
            <a href={`mailto:${EMAIL}`}><Roll>{EMAIL}</Roll></a>
          </div>
          <nav aria-label="Footer">
            {NAV.map((item) => <GoLink key={item.to} to={item.to}><Roll>{item.label}</Roll></GoLink>)}
            <GoLink to="/#quote"><Roll>Request a quote</Roll></GoLink>
          </nav>
          <div className="footer__hubs">
            {HUBS.map((hub) => <p key={hub.id}><strong>{hub.city}</strong>{hub.street}<br />{hub.postal}</p>)}
          </div>
        </div>
        <p className="footer__word" aria-hidden="true">
          {'Smart'.split('').map((c, i) => <span key={i}><i>{c}</i></span>)}<Leaf />{'Access'.split('').map((c, i) => <span key={i + 9}><i>{c}</i></span>)}
        </p>
        <p className="wrap footer__legal">© {new Date().getFullYear()} Smart Access Solution (MH ATM Human Services). Interac® is a trademark of Interac Corp.</p>
      </div>
    </footer>
  );
}
