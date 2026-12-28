import { useRef } from 'react';
import { PROGRAMS } from '@/lib/content';
import { clamp01, useReducedMotion } from '@/lib/motion';
import { useScrollProgress } from '@/lib/scroll';
import { Button, Hinge } from './ui';

/** Sticky cards; each one tips backwards as the next slides over it. */
export function ProgramStack({ onChoose }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  useScrollProgress(ref, () => {
    const cards = [...ref.current.children];
    cards.forEach((card, i) => {
      const next = cards[i + 1];
      const covered = next ? clamp01(1 - (next.getBoundingClientRect().top - 90) / (window.innerHeight * 0.85)) : 0;
      card.firstChild.style.transform = covered ? `perspective(1400px) rotateX(${covered * -16}deg) translateZ(${covered * -160}px) translateY(${covered * -5}%)` : 'none';
      card.firstChild.style.filter = covered ? `brightness(${1 - covered * 0.35})` : 'none';
    });
  }, { start: 'top bottom', end: 'bottom top', enabled: !reduced });
  return (
    <section className="programs wrap" id="programs">
      <Hinge>Three ways to earn from it</Hinge>
      <div className="deck" ref={ref}>
        {PROGRAMS.map((p) => (
          <div className="deck__slot" key={p.id}>
            <article className={`bill bill--${p.id}`}>
              <div className="bill__face">
                <h3>{p.name}</h3>
                <p className="bill__figure">{p.figure}<span>{p.caption}</span></p>
              </div>
              <div className="bill__window"><img src={p.image} alt="" loading="lazy" /></div>
              <div className="bill__copy">
                <p>{p.text}</p>
                <ul>{p.points.map((point) => <li key={point}>{point}</li>)}</ul>
                <Button tone="white" onClick={() => onChoose(p.name)}>{p.cta}</Button>
              </div>
            </article>
          </div>
        ))}
      </div>
    </section>
  );
}
