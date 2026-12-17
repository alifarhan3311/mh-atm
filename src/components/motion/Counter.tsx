import React, { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';
import { cn } from '@/lib/utils';
import { DURATION, useReducedMotion } from '@/lib/motion';

export interface CounterProps {
  value: number;
  startValue?: number;
  prefix?: string;
  suffix?: string;
  useGrouping?: boolean;
  duration?: number;
  className?: string;
  locale?: string;
}

export const Counter: React.FC<CounterProps> = ({
  value,
  startValue = 0,
  prefix = '',
  suffix = '',
  useGrouping = true,
  duration = DURATION.cinematic,
  className,
  locale = 'en-CA',
}) => {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });

  const [displayValue, setDisplayValue] = useState<number>(reduced ? value : startValue);
  const [completed, setCompleted] = useState<boolean>(reduced);

  useEffect(() => {
    if (reduced) {
      setDisplayValue(value);
      setCompleted(true);
      return;
    }
    if (!inView) return;

    let rafId = 0;
    const startTime = performance.now();
    const durationMs = Math.max(400, duration * 1000);
    const delta = value - startValue;

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      // ExpoOut easing curve: 1 - 2^(-10 * t)
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const nextVal = Math.round(startValue + delta * eased);
      setDisplayValue(nextVal);

      if (progress < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        setDisplayValue(value);
        setCompleted(true);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [inView, value, startValue, duration, reduced]);

  const formatted = new Intl.NumberFormat(locale, {
    useGrouping,
    maximumFractionDigits: 0,
  }).format(displayValue);

  return (
    <span
      ref={ref}
      className={cn(
        'relative inline-flex items-baseline tabular-nums transition-[text-shadow,color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
        completed && !reduced && 'text-emerald-700 [text-shadow:0_0_24px_rgba(16,185,129,0.42)]',
        className
      )}
    >
      {completed && !reduced && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-3 -inset-y-1 -z-10 rounded-full bg-emerald-400/20 blur-xl animate-glow"
        />
      )}
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
};
