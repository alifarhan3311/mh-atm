import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { cn } from '@/lib/utils';
import { useReducedMotion } from '@/lib/motion';

export interface ParallaxProps {
  children: React.ReactNode;
  speed?: number; // 0.1 to 0.4 recommended
  scale?: number; // optional subtle scale scrub e.g. 1.06
  className?: string;
  direction?: 'up' | 'down';
}

export const Parallax: React.FC<ParallaxProps> = ({
  children,
  speed = 0.2,
  scale,
  className,
  direction = 'up',
}) => {
  const reduced = useReducedMotion();
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (reduced || !wrapperRef.current || !innerRef.current) {
      return;
    }

    const wrapper = wrapperRef.current;
    const inner = innerRef.current;
    const clampedSpeed = Math.max(0.05, Math.min(0.45, speed));
    const travel = clampedSpeed * 120 * (direction === 'up' ? -1 : 1);

    const ctx = gsap.context(() => {
      gsap.fromTo(
        inner,
        {
          y: -travel * 0.45,
          scale: scale ? scale : 1,
        },
        {
          y: travel * 0.55,
          scale: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: wrapper,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    }, wrapper);

    return () => ctx.revert();
  }, [reduced, speed, scale, direction]);

  return (
    <div ref={wrapperRef} className={cn('relative', className)}>
      <div ref={innerRef} className="h-full w-full">
        {children}
      </div>
    </div>
  );
};
