import { useEffect, useRef } from 'react';
import { gsap } from '@/lib/scroll';
import { useMedia } from '@/lib/motion';

/** A label that rides with the pointer over anything carrying data-cursor. */
export function Cursor() {
  const ref = useRef(null);
  const enabled = useMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  useEffect(() => {
    if (!enabled) return undefined;
    const el = ref.current;
    const x = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3' });
    const y = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3' });
    const move = (e) => {
      x(e.clientX);
      y(e.clientY);
      const host = e.target.closest?.('[data-cursor]');
      const show = host && !e.target.closest('a, button, input, select, textarea');
      if (show) el.firstChild.textContent = host.dataset.cursor;
      el.classList.toggle('is-on', Boolean(show));
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, [enabled]);
  return enabled ? <div ref={ref} className="cursor" aria-hidden="true"><span /></div> : null;
}
