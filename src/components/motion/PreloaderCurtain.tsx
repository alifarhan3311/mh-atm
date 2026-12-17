import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { EASE, useReducedMotion } from '@/lib/motion';

export const PreloaderCurtain: React.FC = () => {
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    return sessionStorage.getItem('sas_preloader_seen') !== '1';
  });
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    if (!visible || reduced) {
      setVisible(false);
      return;
    }

    let rafId = 0;
    const duration = 950;
    const start = performance.now();

    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // Smooth expo-out acceleration curve
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -8 * t);
      setPercent(Math.min(100, Math.round(eased * 100)));

      if (t < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        window.setTimeout(() => {
          sessionStorage.setItem('sas_preloader_seen', '1');
          setVisible(false);
        }, 160);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [visible, reduced]);

  if (reduced) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          aria-hidden="true"
          className="fixed inset-0 z-[100] flex flex-col justify-between overflow-hidden pointer-events-auto"
          initial={{ opacity: 1 }}
          exit={{ opacity: 1, transition: { duration: 0.72 } }}
        >
          {/* Top Split Shutter */}
          <motion.div
            initial={{ y: '0%' }}
            exit={{ y: '-100%' }}
            transition={{ duration: 0.72, ease: EASE.maskEase }}
            className="relative flex flex-1 flex-col justify-end bg-slate-950 px-6 pb-8 sm:px-12"
          >
            <div className="mx-auto flex w-full max-w-7xl items-end justify-between gap-6">
              <div className="flex items-center gap-3.5">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 font-heading text-sm font-black tracking-widest text-white shadow-lg shadow-emerald-500/30">
                  SAS
                </span>
                <div>
                  <span className="block font-heading text-base sm:text-lg font-extrabold tracking-tight text-white">
                    Smart Access Solution
                  </span>
                  <span className="block font-heading text-[11px] font-semibold uppercase tracking-[0.22em] text-emerald-400">
                    Ontario ATM Network · Est. 2007
                  </span>
                </div>
              </div>

              <span className="font-heading text-5xl sm:text-7xl font-black tracking-tighter text-white tabular-nums">
                {String(percent).padStart(2, '0')}
                <span className="text-emerald-400">%</span>
              </span>
            </div>
          </motion.div>

          {/* Center Emerald Laser Progress Seam */}
          <motion.div
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
            className="relative z-10 h-[2px] w-full bg-slate-800"
          >
            <div
              className="h-full origin-left bg-gradient-to-r from-emerald-400 via-emerald-300 to-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.9)]"
              style={{ transform: `scaleX(${percent / 100})` }}
            />
          </motion.div>

          {/* Bottom Split Shutter */}
          <motion.div
            initial={{ y: '0%' }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.72, ease: EASE.maskEase }}
            className="relative flex flex-1 items-start bg-slate-950 px-6 pt-8 sm:px-12"
          >
            <div className="mx-auto flex w-full max-w-7xl items-center justify-between text-xs font-heading font-semibold uppercase tracking-[0.2em] text-slate-400">
              <span>Interac® · PCI-PTS · UL-291</span>
              <span className="text-red-300">🍁 100% Canadian Owned</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
