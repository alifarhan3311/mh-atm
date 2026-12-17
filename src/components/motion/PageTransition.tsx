import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DURATION, EASE, useReducedMotion } from '@/lib/motion';
import { scrollToPosition } from '@/lib/lenis';

export interface PageTransitionProps {
  routeKey: string;
  children: React.ReactNode;
}

export const PageTransition: React.FC<PageTransitionProps> = ({ routeKey, children }) => {
  const reduced = useReducedMotion();

  const handleExitComplete = () => {
    scrollToPosition(0, { immediate: true });
  };

  const handleEnterComplete = () => {
    if (!reduced) {
      window.requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });
    }
  };

  if (reduced) {
    return (
      <AnimatePresence mode="wait" initial={false} onExitComplete={handleExitComplete}>
        <motion.div
          key={routeKey}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: DURATION.fast }}
        >
          {children}
        </motion.div>
      </AnimatePresence>
    );
  }

  return (
    <AnimatePresence mode="wait" initial={false} onExitComplete={handleExitComplete}>
      <motion.div
        key={routeKey}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: DURATION.fast, ease: EASE.expoOut }}
        onAnimationComplete={(definition) => {
          if (definition === 'animate' || (typeof definition === 'object' && definition !== null && 'opacity' in definition && definition.opacity === 1)) {
            handleEnterComplete();
          }
        }}
        className="relative"
      >
        {children}

        {/* Exit emerald wipe panel rising from bottom */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[85] flex items-center justify-center bg-gradient-to-br from-emerald-600 via-emerald-700 to-emerald-900 origin-bottom"
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 0 }}
          exit={{ scaleY: 1 }}
          transition={{ duration: 0.45, ease: EASE.maskEase }}
        >
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            exit={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: 0.12, ease: EASE.expoOut }}
            className="flex flex-col items-center gap-2 text-white"
          >
            <span className="font-heading text-4xl font-black tracking-[0.18em]">SAS</span>
            <span className="text-xs font-heading font-semibold uppercase tracking-[0.28em] text-emerald-200">
              Smart Access Solution
            </span>
          </motion.div>
        </motion.div>

        {/* Enter emerald wipe panel clearing upward */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[85] flex items-center justify-center bg-gradient-to-br from-emerald-600 via-emerald-700 to-emerald-900 origin-top"
          initial={{ scaleY: 1 }}
          animate={{ scaleY: 0 }}
          exit={{ scaleY: 0 }}
          transition={{ duration: 0.55, ease: EASE.maskEase }}
        >
          <div className="flex flex-col items-center gap-2 text-white">
            <span className="font-heading text-4xl font-black tracking-[0.18em]">SAS</span>
            <span className="text-xs font-heading font-semibold uppercase tracking-[0.28em] text-emerald-200">
              Smart Access Solution
            </span>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
