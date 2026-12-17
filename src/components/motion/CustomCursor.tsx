import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '@/lib/motion';

export const CustomCursor: React.FC = () => {
  const reduced = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState<'default' | 'view' | 'interactive'>('default');
  const [visible, setVisible] = useState(false);

  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (reduced || typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      setEnabled(false);
      return;
    }

    const finePointer = window.matchMedia('(pointer: fine) and (hover: hover)').matches;
    setEnabled(finePointer);
  }, [reduced]);

  useEffect(() => {
    if (!enabled) return;

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let rafId = 0;

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      setVisible(true);

      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-cursor="view"]')) {
        setMode('view');
      } else if (target?.closest('a, button, input, select, textarea, [role="button"]')) {
        setMode('interactive');
      } else {
        setMode('default');
      }
    };

    const onMouseLeave = () => {
      setVisible(false);
    };

    const tick = () => {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[90] overflow-hidden"
      style={{
        opacity: visible ? 1 : 0,
        transition: 'opacity 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      {/* Sleek lagging emerald halo ring */}
      <div
        ref={ringRef}
        className={`fixed left-0 top-0 flex items-center justify-center rounded-full backdrop-blur-[2px] transition-[width,height,background-color,border-color] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          mode === 'view'
            ? 'h-12 w-12 border border-emerald-400/90 bg-slate-950/70 text-[9px] font-heading font-extrabold tracking-[0.18em] text-emerald-300 shadow-[0_0_24px_rgba(16,185,129,0.35)]'
            : mode === 'interactive'
              ? 'h-9 w-9 border border-emerald-500/80 bg-emerald-500/10'
              : 'h-7 w-7 border border-emerald-600/40 bg-transparent'
        }`}
      >
        {mode === 'view' ? 'VIEW' : null}
      </div>

      {/* Crisp micro emerald center dot */}
      <div
        ref={dotRef}
        className={`fixed left-0 top-0 rounded-full bg-emerald-500 transition-[width,height,opacity] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          mode === 'view'
            ? 'h-1 w-1 opacity-0'
            : mode === 'interactive'
              ? 'h-2 w-2 opacity-100'
              : 'h-1.5 w-1.5 opacity-95'
        }`}
      />
    </div>
  );
};
