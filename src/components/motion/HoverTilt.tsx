import React, { useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { EASE, useReducedMotion } from '@/lib/motion';

export interface HoverTiltProps {
  children: React.ReactNode;
  maxTilt?: number; // max 6deg
  className?: string;
  glareClassName?: string;
}

export const HoverTilt: React.FC<HoverTiltProps> = ({
  children,
  maxTilt = 6,
  className,
  glareClassName,
}) => {
  const reduced = useReducedMotion();
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [hovered, setHovered] = useState(false);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50 });

  const clampedMax = Math.min(6, Math.max(1, maxTilt));

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || e.pointerType === 'touch' || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const xPct = (e.clientX - rect.left) / rect.width;
    const yPct = (e.clientY - rect.top) / rect.height;

    const rotateY = (xPct - 0.5) * 2 * clampedMax;
    const rotateX = (0.5 - yPct) * 2 * clampedMax;

    setTilt({
      rotateX,
      rotateY,
      glareX: xPct * 100,
      glareY: yPct * 100,
    });
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || e.pointerType === 'touch') return;
    setHovered(true);
  };

  const handlePointerLeave = () => {
    setHovered(false);
    setTilt({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50 });
  };

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div
      ref={cardRef}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={cn('relative [perspective:1000px]', className)}
    >
      <div
        className="relative h-full w-full"
        style={{
          transformStyle: 'preserve-3d',
          transform: hovered
            ? `rotateX(${tilt.rotateX.toFixed(2)}deg) rotateY(${tilt.rotateY.toFixed(2)}deg) translate3d(0, -5px, 0)`
            : 'rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)',
          // Enter is smooth & deliberate; exit is faster and distinct
          transition: hovered
            ? `transform 0.22s ${EASE.cssExpoOut}`
            : `transform 0.16s ${EASE.cssPower4Out}`,
        }}
      >
        {children}

        {/* Moving specular glare highlight */}
        <div
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-200',
            glareClassName
          )}
          style={{
            opacity: hovered ? 1 : 0,
            background: `radial-gradient(420px circle at ${tilt.glareX}% ${tilt.glareY}%, rgba(16, 185, 129, 0.14), rgba(255, 255, 255, 0.24) 24%, transparent 64%)`,
          }}
        />
      </div>
    </div>
  );
};
