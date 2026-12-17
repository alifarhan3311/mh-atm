import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { scrollToPosition, subscribeLenisScroll } from '@/lib/lenis';
import { DURATION, EASE, useReducedMotion } from '@/lib/motion';

export const ScrollToTop: React.FC = () => {
  const { pathname, hash } = useLocation();
  const reduced = useReducedMotion();
  const [showButton, setShowButton] = useState(false);

  useEffect(() => {
    if (hash) {
      const timer = window.setTimeout(() => {
        scrollToPosition(hash, { offset: -96 });
      }, 120);
      return () => window.clearTimeout(timer);
    }

    scrollToPosition(0, { immediate: true });
    if (!reduced) {
      const raf = window.requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });
      return () => window.cancelAnimationFrame(raf);
    }
  }, [pathname, hash, reduced]);

  useEffect(() => {
    if (reduced) return;
    const unsubscribe = subscribeLenisScroll(({ scroll }) => {
      setShowButton(scroll > 420);
    });
    return unsubscribe;
  }, [reduced]);

  return (
    <AnimatePresence>
      {showButton && (
        <motion.button
          type="button"
          onClick={() => scrollToPosition(0)}
          aria-label="Back to top"
          initial={{ opacity: 0, y: 16, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.9 }}
          transition={{ duration: DURATION.fast, ease: EASE.expoOut }}
          className="fixed bottom-6 right-6 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-emerald-500/30 bg-white/90 text-emerald-700 shadow-lg shadow-slate-900/10 backdrop-blur-md transition-colors duration-200 hover:bg-emerald-600 hover:text-white cursor-pointer"
        >
          <ArrowUp className="h-4 w-4" aria-hidden="true" />
        </motion.button>
      )}
    </AnimatePresence>
  );
};

export default ScrollToTop;
