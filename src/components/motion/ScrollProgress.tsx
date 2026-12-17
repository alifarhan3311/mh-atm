import React, { useEffect, useRef } from 'react';
import { subscribeLenisScroll } from '@/lib/lenis';
import { useReducedMotion } from '@/lib/motion';

export const ScrollProgress: React.FC = () => {
  const reduced = useReducedMotion();
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (reduced) return;

    const unsubscribe = subscribeLenisScroll(({ progress }) => {
      if (barRef.current) {
        const clamped = Math.max(0, Math.min(1, progress));
        barRef.current.style.transform = `scaleX(${clamped})`;
      }
    });

    return () => {
      unsubscribe();
    };
  }, [reduced]);

  if (reduced) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 right-0 top-0 z-[80] h-[2px] bg-transparent"
    >
      <div
        ref={barRef}
        className="h-full w-full origin-left bg-gradient-to-r from-emerald-500 via-emerald-400 to-emerald-600 shadow-[0_0_8px_rgba(16,185,129,0.55)]"
        style={{ transform: 'scaleX(0)' }}
      />
    </div>
  );
};
