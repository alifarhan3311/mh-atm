import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Mail, Menu, Phone, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { lockScroll, scrollToPosition, subscribeLenisScroll, unlockScroll } from '@/lib/lenis';
import { DURATION, EASE, STAGGER, useReducedMotion } from '@/lib/motion';
import { Magnetic } from '@/components/motion';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'ATM Machines', to: '/atm-machines' },
  { label: 'Services', to: '/services' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
] as const;

export const Navbar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const reduced = useReducedMotion();

  const [compact, setCompact] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const drawerRef = useRef<HTMLDivElement | null>(null);
  const lastScrollRef = useRef(0);

  // Subscribe strictly to Lenis scroll updates (no window scroll listener)
  useEffect(() => {
    const unsubscribe = subscribeLenisScroll(({ scroll, direction }) => {
      const isPastTop = scroll > 64;
      setScrolled(isPastTop);

      if (scroll > 110 && (direction === 1 || scroll > lastScrollRef.current + 4)) {
        setCompact(true);
      } else if (direction === -1 || scroll <= 90) {
        setCompact(false);
      }
      lastScrollRef.current = scroll;
    });

    return unsubscribe;
  }, []);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  // Lock Lenis + trap focus + ESC handler when mobile drawer is open
  useEffect(() => {
    if (!mobileOpen) {
      unlockScroll();
      return;
    }

    lockScroll();

    const drawerEl = drawerRef.current;
    const focusableSelector =
      'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

    const focusTimer = window.setTimeout(() => {
      const first = drawerEl?.querySelector<HTMLElement>(focusableSelector);
      first?.focus();
    }, 60);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        menuButtonRef.current?.focus();
        return;
      }

      if (e.key === 'Tab' && drawerEl) {
        const focusables = Array.from(drawerEl.querySelectorAll<HTMLElement>(focusableSelector));
        if (focusables.length === 0) return;

        const firstEl = focusables[0];
        const lastEl = focusables[focusables.length - 1];

        if (e.shiftKey && document.activeElement === firstEl) {
          e.preventDefault();
          lastEl.focus();
        } else if (!e.shiftKey && document.activeElement === lastEl) {
          e.preventDefault();
          firstEl.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      unlockScroll();
    };
  }, [mobileOpen]);

  const handleQuoteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    setMobileOpen(false);
    if (location.pathname === '/') {
      scrollToPosition('#quote-form', { offset: -96 });
    } else {
      navigate('/#quote-form');
    }
  };

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 pointer-events-none">
        {/* Top Utility Ribbon — slate-900, tucks smoothly when scrolled into compact pill */}
        <div
          className={cn(
            'pointer-events-auto bg-slate-900 text-slate-200 border-b border-slate-800/80 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] overflow-hidden',
            compact ? 'max-h-0 opacity-0 -translate-y-full border-b-0' : 'max-h-12 opacity-100 translate-y-0'
          )}
        >
          <div className="mx-auto flex h-10 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 text-xs">
            <div className="flex items-center gap-4 sm:gap-6 min-w-0">
              <a
                href="tel:+18449399378"
                aria-label="Call Smart Access Solution toll-free at 1-844-939-9378"
                className="inline-flex items-center gap-1.5 font-medium text-slate-200 transition-colors hover:text-emerald-400 whitespace-nowrap"
              >
                <Phone className="h-3.5 w-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
                <span className="tabular-nums">1-844-939-9378</span>
              </a>
              <a
                href="mailto:info@mhatm.ca"
                aria-label="Email Smart Access Solution at info@mhatm.ca"
                className="hidden sm:inline-flex items-center gap-1.5 font-medium text-slate-300 transition-colors hover:text-emerald-400 whitespace-nowrap"
              >
                <Mail className="h-3.5 w-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
                <span>info@mhatm.ca</span>
              </a>
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-full bg-red-500/20 px-3 py-0.5 text-[11px] font-heading font-semibold tracking-wide text-red-300 border border-red-500/30 whitespace-nowrap shrink-0">
              <span aria-hidden="true">🍁</span>
              <span>100% Canadian Owned &amp; Operated</span>
            </div>
          </div>
        </div>

        {/* Main Frosted Navigation Bar — morphs into compact pill on scroll down */}
        <div
          className={cn(
            'transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
            compact ? 'px-4 pt-3 sm:px-6' : 'px-0 pt-0'
          )}
        >
          <div
            className={cn(
              'pointer-events-auto mx-auto transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
              compact
                ? 'max-w-5xl rounded-full bg-white/88 backdrop-blur-xl border border-slate-200/90 shadow-[0_14px_38px_-12px_rgba(15,23,42,0.18)] px-5 sm:px-6'
                : cn(
                    'max-w-full rounded-none bg-white/95 backdrop-blur-md border-b border-slate-200/80',
                    scrolled && 'shadow-[0_10px_30px_-14px_rgba(15,23,42,0.12)]'
                  )
            )}
          >
            <div
              className={cn(
                'mx-auto flex items-center justify-between gap-6 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]',
                compact ? 'h-14 max-w-none px-0' : 'h-[72px] max-w-7xl px-4 sm:px-6 lg:px-8'
              )}
            >
              {/* Brand Mark */}
              <Link
                to="/"
                className="group inline-flex items-center gap-3 whitespace-nowrap shrink-0 focus-visible:rounded-lg"
                aria-label="Smart Access Solution — Home"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-600 to-emerald-800 text-xs font-heading font-extrabold tracking-wider text-white shadow-sm shadow-emerald-700/25 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105">
                  SAS
                </span>
                <span className="font-heading text-base sm:text-lg font-extrabold tracking-tight text-slate-900">
                  Smart Access <span className="text-emerald-600">Solution</span>
                </span>
              </Link>

              {/* Desktop Navigation Links */}
              <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-7">
                {NAV_LINKS.map((item) => {
                  const isActive =
                    item.to === '/'
                      ? location.pathname === '/'
                      : location.pathname.startsWith(item.to);

                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      className={cn(
                        'group relative py-2 text-sm font-heading font-semibold tracking-tight transition-colors duration-200 whitespace-nowrap shrink-0',
                        isActive ? 'text-emerald-700' : 'text-slate-600 hover:text-slate-900'
                      )}
                    >
                      <span>{item.label}</span>

                      {/* Hover left-to-right wipe underline */}
                      {!isActive && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 rounded-full bg-emerald-500 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100"
                        />
                      )}

                      {/* Persistent active route underline morphing via layoutId */}
                      {isActive && (
                        <motion.span
                          layoutId="navbar-active-underline"
                          aria-hidden="true"
                          transition={
                            reduced
                              ? { duration: 0.01 }
                              : { type: 'spring', stiffness: 420, damping: 32 }
                          }
                          className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-emerald-600"
                        />
                      )}
                    </Link>
                  );
                })}
              </nav>

              {/* Desktop Primary Action */}
              <div className="hidden lg:flex items-center shrink-0">
                <Magnetic maxDistance={9}>
                  <a
                    href="#quote-form"
                    onClick={handleQuoteClick}
                    className={cn(
                      'group inline-flex items-center gap-2 rounded-full bg-emerald-600 font-heading font-semibold text-white shadow-sm shadow-emerald-700/20 transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-emerald-700 hover:shadow-md hover:shadow-emerald-700/30 whitespace-nowrap shrink-0',
                      compact ? 'px-4 py-2 text-xs' : 'px-5 py-2.5 text-sm'
                    )}
                  >
                    <span>Request Quote</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </a>
                </Magnetic>
              </div>

              {/* Mobile Drawer Toggle */}
              <button
                ref={menuButtonRef}
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
                aria-expanded={mobileOpen}
                aria-controls="mobile-nav-drawer"
                className="inline-flex lg:hidden h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-800 transition-colors hover:border-emerald-300 hover:text-emerald-700 cursor-pointer"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Full-Screen Drawer behind diagonal clip-path mask */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav-drawer"
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            initial={
              reduced
                ? { opacity: 0 }
                : {
                    clipPath: 'polygon(100% 0%, 100% 0%, 100% 100%, 100% 100%)',
                    opacity: 0.96,
                  }
            }
            animate={
              reduced
                ? { opacity: 1 }
                : {
                    clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
                    opacity: 1,
                  }
            }
            exit={
              reduced
                ? { opacity: 0 }
                : {
                    clipPath: 'polygon(100% 0%, 100% 0%, 100% 100%, 80% 100%)',
                    opacity: 0.9,
                  }
            }
            transition={{
              duration: reduced ? DURATION.fast : 0.65,
              ease: EASE.maskEase,
            }}
            className="fixed inset-0 z-[75] flex flex-col justify-between bg-slate-950 text-white px-6 py-6 sm:px-10"
          >
            {/* Subtle emerald ambient glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-emerald-600/20 blur-3xl"
            />

            {/* Drawer Top Bar */}
            <div className="relative z-10 flex items-center justify-between">
              <Link
                to="/"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center gap-3"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 text-xs font-heading font-extrabold tracking-wider text-white">
                  SAS
                </span>
                <span className="font-heading text-base font-extrabold tracking-tight text-white">
                  Smart Access <span className="text-emerald-400">Solution</span>
                </span>
              </Link>

              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  menuButtonRef.current?.focus();
                }}
                aria-label="Close navigation menu"
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-slate-200 transition-colors hover:border-emerald-500 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Staggered Links from Right */}
            <nav aria-label="Mobile navigation" className="relative z-10 flex flex-col gap-3 my-auto">
              {NAV_LINKS.map((item, idx) => {
                const isActive =
                  item.to === '/'
                    ? location.pathname === '/'
                    : location.pathname.startsWith(item.to);

                return (
                  <motion.div
                    key={item.to}
                    initial={reduced ? { opacity: 0 } : { opacity: 0, x: 48 }}
                    animate={reduced ? { opacity: 1 } : { opacity: 1, x: 0 }}
                    exit={reduced ? { opacity: 0 } : { opacity: 0, x: 24 }}
                    transition={{
                      duration: DURATION.base,
                      delay: reduced ? 0 : 0.14 + idx * STAGGER.words,
                      ease: EASE.expoOut,
                    }}
                  >
                    <Link
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        'group flex items-center justify-between border-b border-slate-800/80 py-3.5 font-heading text-2xl sm:text-3xl font-bold tracking-tight transition-colors',
                        isActive ? 'text-emerald-400' : 'text-white hover:text-emerald-300'
                      )}
                    >
                      <span>{item.label}</span>
                      <ArrowRight
                        className="h-5 w-5 text-emerald-500 transition-transform duration-200 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </Link>
                  </motion.div>
                );
              })}
            </nav>

            {/* Drawer Footer Contact + CTA */}
            <motion.div
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 20 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
              transition={{ duration: DURATION.base, delay: reduced ? 0 : 0.42, ease: EASE.expoOut }}
              className="relative z-10 space-y-4 pt-4 border-t border-slate-800"
            >
              <div className="flex flex-wrap items-center gap-4 text-sm text-slate-300">
                <a href="tel:+18449399378" className="inline-flex items-center gap-2 hover:text-emerald-400">
                  <Phone className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                  <span className="tabular-nums">1-844-939-9378</span>
                </a>
                <a href="tel:+14374102121" className="inline-flex items-center gap-2 hover:text-emerald-400">
                  <Phone className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                  <span className="tabular-nums">(437) 410-2121</span>
                </a>
                <a href="mailto:info@mhatm.ca" className="inline-flex items-center gap-2 hover:text-emerald-400">
                  <Mail className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                  <span>info@mhatm.ca</span>
                </a>
              </div>

              <a
                href="#quote-form"
                onClick={handleQuoteClick}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 font-heading text-sm font-bold text-white transition-colors hover:bg-emerald-500"
              >
                <span>Request Free Placement Quote</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
