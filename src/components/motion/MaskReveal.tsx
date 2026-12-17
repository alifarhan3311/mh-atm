import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { cn } from '@/lib/utils';
import { DURATION, EASE, useReducedMotion } from '@/lib/motion';

export type MaskDirection = 'up' | 'down' | 'left' | 'right' | 'diagonal';

export interface MaskRevealProps {
  children: React.ReactNode;
  direction?: MaskDirection;
  delay?: number;
  duration?: number;
  trigger?: 'inView' | 'mount';
  className?: string;
  scaleInner?: boolean;
}

const CLIP_HIDDEN: Record<MaskDirection, string> = {
  up: 'inset(100% 0% 0% 0%)',
  down: 'inset(0% 0% 100% 0%)',
  left: 'inset(0% 100% 0% 0%)',
  right: 'inset(0% 0% 0% 100%)',
  diagonal: 'polygon(0% 100%, 0% 100%, 0% 100%, 0% 100%)',
};

const CLIP_VISIBLE: Record<MaskDirection, string> = {
  up: 'inset(0% 0% 0% 0%)',
  down: 'inset(0% 0% 0% 0%)',
  left: 'inset(0% 0% 0% 0%)',
  right: 'inset(0% 0% 0% 0%)',
  diagonal: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
};

export const MaskReveal: React.FC<MaskRevealProps> = ({
  children,
  direction = 'up',
  delay = 0,
  duration = DURATION.slow,
  trigger = 'inView',
  className,
  scaleInner = true,
}) => {
  const reduced = useReducedMotion();
  // Observe an unclipped outer wrapper so Chromium IntersectionObserver never reports 0% area
  const triggerRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(triggerRef, { once: true, amount: 'some' });
  const [forceVisible, setForceVisible] = useState(trigger === 'mount');

  useEffect(() => {
    if (trigger === 'mount') {
      setForceVisible(true);
      return;
    }
    const checkViewport = () => {
      const el = triggerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight + 60 && rect.bottom > -60) {
        setForceVisible(true);
      }
    };
    const raf = window.requestAnimationFrame(checkViewport);
    const timer = window.setTimeout(checkViewport, 350);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [trigger]);

  const isRevealed = trigger === 'mount' || inView || forceVisible;

  if (reduced) {
    return (
      <div ref={triggerRef} className={className}>
        {children}
      </div>
    );
  }

  return (
    <div ref={triggerRef} className={className}>
      <motion.div
        initial={{ clipPath: CLIP_HIDDEN[direction], opacity: 0.85 }}
        animate={
          isRevealed
            ? { clipPath: CLIP_VISIBLE[direction], opacity: 1 }
            : { clipPath: CLIP_HIDDEN[direction], opacity: 0.85 }
        }
        transition={{
          duration,
          delay,
          ease: EASE.maskEase,
        }}
        className="h-full w-full overflow-hidden rounded-[inherit]"
      >
        {scaleInner ? (
          <motion.div
            initial={{ scale: 1.07 }}
            animate={isRevealed ? { scale: 1 } : { scale: 1.07 }}
            transition={{
              duration: duration * 1.15,
              delay,
              ease: EASE.expoOut,
            }}
            className="h-full w-full"
          >
            {children}
          </motion.div>
        ) : (
          children
        )}
      </motion.div>
    </div>
  );
};
