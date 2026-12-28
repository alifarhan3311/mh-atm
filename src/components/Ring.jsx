import { useEffect, useRef } from 'react';
import { PHOTOS } from '@/lib/content';
import { gsap } from '@/lib/scroll';
import { useReducedMotion } from '@/lib/motion';

/** Drag-to-spin ring of photos seen from inside, with momentum. */
export function Ring() {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    const box = ref.current;
    const axis = box.firstChild;
    const cards = [...axis.children];
    const step = 360 / cards.length;
    const s = { angle: 0, v: 0, held: false, x: 0, w: 0 };
    const place = () => {
      const width = cards[0].offsetWidth;
      const radius = (width * 1.06) / 2 / Math.tan((step / 2) * (Math.PI / 180));
      if (width !== s.w) {
        s.w = width;
        cards.forEach((card, i) => { card.style.transform = `translate(-50%,-50%) rotateY(${i * step}deg) translateZ(${-radius}px)`; });
      }
      axis.style.transform = `translateZ(${radius * 0.3}px) rotateX(${s.held ? -2 : 0}deg) rotateY(${s.angle}deg)`;
      box.style.setProperty('--skew', `${gsap.utils.clamp(-6, 6, s.v * 0.05)}deg`);
    };
    const tick = (_, delta) => {
      const dt = Math.min(delta, 50) / 1000;
      if (!s.held) {
        s.angle += (s.v + (reduced ? 0 : 4)) * dt;
        s.v *= Math.exp(-dt * 2.4);
      }
      place();
    };
    const down = (e) => {
      if (e.button) return;
      Object.assign(s, { held: true, x: e.clientX, v: 0 });
      box.setPointerCapture(e.pointerId);
    };
    const move = (e) => {
      if (!s.held) return;
      const dx = e.clientX - s.x;
      s.x = e.clientX;
      s.angle -= dx * 0.09;
      s.v = -dx * 5;
    };
    const up = () => { s.held = false; };
    const key = (e) => {
      if (e.key === 'ArrowLeft') s.v = -90;
      if (e.key === 'ArrowRight') s.v = 90;
    };
    box.addEventListener('pointerdown', down);
    box.addEventListener('pointermove', move);
    box.addEventListener('pointerup', up);
    box.addEventListener('pointercancel', up);
    box.addEventListener('keydown', key);
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      box.removeEventListener('pointerdown', down);
      box.removeEventListener('pointermove', move);
      box.removeEventListener('pointerup', up);
      box.removeEventListener('pointercancel', up);
      box.removeEventListener('keydown', key);
    };
  }, [reduced]);
  return (
    <div className="ring" ref={ref} data-cursor="Drag" tabIndex={0} role="group" aria-label="Photos of our work. Use the left and right arrow keys to turn.">
      <div className="ring__axis">
        {PHOTOS.map((p) => <figure key={p.label}><img src={p.image} alt={p.label} draggable="false" /><figcaption>{p.label}</figcaption></figure>)}
      </div>
    </div>
  );
}
