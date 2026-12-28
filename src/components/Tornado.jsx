import { useEffect, useRef } from 'react';
import { PHOTOS } from '@/lib/content';
import { gsap, useScrollProgress } from '@/lib/scroll';
import { useReducedMotion } from '@/lib/motion';

const CARDS = [...PHOTOS, ...PHOTOS];

/** Photos climbing a helix. It turns by itself, and faster as you scroll. */
export function Tornado() {
  const ref = useRef(null);
  const scroll = useRef(0);
  const reduced = useReducedMotion();
  useScrollProgress(ref, (p) => { scroll.current = p; }, { start: 'top bottom', end: 'bottom top' });
  useEffect(() => {
    const cards = [...ref.current.querySelectorAll('figure')];
    let turn = 0;
    let eased = 0;
    let visible = true;
    const observer = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    observer.observe(ref.current);
    const tick = (_, delta) => {
      if (!visible) return;
      turn += reduced ? 0 : delta * 0.0045;
      eased += (scroll.current - eased) * (reduced ? 1 : 0.1);
      const { clientWidth, clientHeight } = ref.current;
      const radius = Math.max(clientWidth * 0.46, 330);
      cards.forEach((card, i) => {
        const t = ((i / cards.length + eased * 0.45) % 1 + 1) % 1;
        const angle = i * 47 + turn + eased * 420;
        const facing = Math.cos((angle * Math.PI) / 180);
        card.style.transform = `translate(-50%,-50%) translateY(${(0.5 - t) * clientHeight * 1.7}px) rotateY(${angle}deg) translateZ(${radius * (0.7 + t * 0.45)}px)`;
        card.style.opacity = Math.min(1, Math.sin(t * Math.PI) * 4);
        card.style.filter = `brightness(${0.62 + facing * 0.38})`;
      });
    };
    tick(0, 0);
    gsap.ticker.add(tick);
    return () => {
      observer.disconnect();
      gsap.ticker.remove(tick);
    };
  }, [reduced]);
  return (
    <div className="tornado" ref={ref} aria-hidden="true">
      <div className="tornado__axis">{CARDS.map((photo, i) => <figure key={i}><img src={photo.image} alt="" /></figure>)}</div>
    </div>
  );
}
