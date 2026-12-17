import React, { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { subscribeLenisScroll } from '@/lib/lenis';
import { useReducedMotion } from '@/lib/motion';

export interface MarqueeProps {
  children: React.ReactNode;
  speed?: number; // seconds for one full track cycle (higher = slower)
  direction?: 'left' | 'right';
  pauseOnHover?: boolean;
  className?: string;
}

export const Marquee: React.FC<MarqueeProps> = ({
  children,
  speed = 34,
  direction = 'left',
  pauseOnHover = true,
  className,
}) => {
  const reduced = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const skewContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (reduced) return;

    let targetSkew = 0;
    let currentSkew = 0;
    let rafId = 0;

    const unsubscribe = subscribeLenisScroll(({ velocity }) => {
      // Clamp velocity skew between -6deg and 6deg
      targetSkew = Math.max(-6, Math.min(6, velocity * 0.24));
    });

    const animateSkew = () => {
      currentSkew += (targetSkew - currentSkew) * 0.14;
      targetSkew *= 0.9;
      if (Math.abs(currentSkew) < 0.02) {
        currentSkew = 0;
      }
      if (skewContainerRef.current) {
        skewContainerRef.current.style.transform = `skewX(${currentSkew.toFixed(2)}deg)`;
      }
      rafId = window.requestAnimationFrame(animateSkew);
    };

    rafId = window.requestAnimationFrame(animateSkew);

    return () => {
      unsubscribe();
      window.cancelAnimationFrame(rafId);
    };
  }, [reduced]);

  if (reduced) {
    return (
      <div className={cn('w-full overflow-x-auto', className)}>
        <div className="flex flex-wrap items-center justify-center gap-3 px-4 py-1">
          {children}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'relative w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]',
        className
      )}
      onMouseEnter={() => pauseOnHover && setPaused(true)}
      onMouseLeave={() => pauseOnHover && setPaused(false)}
    >
      <div ref={skewContainerRef} className="will-change-transform">
        <div
          className="flex w-max items-center"
          style={{
            animationName: 'marquee',
            animationDuration: `${speed}s`,
            animationTimingFunction: 'linear',
            animationIterationCount: 'infinite',
            animationDirection: direction === 'right' ? 'reverse' : 'normal',
            animationPlayState: paused ? 'paused' : 'running',
          }}
        >
          <div className="flex shrink-0 items-center gap-4 pr-4">{children}</div>
          <div className="flex shrink-0 items-center gap-4 pr-4" aria-hidden="true">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};
