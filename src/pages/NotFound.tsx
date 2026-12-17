import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Compass, Cpu, Headphones, Phone, Wrench } from 'lucide-react';
import { Magnetic, SplitText } from '@/components/motion';
import { DURATION, EASE, useReducedMotion } from '@/lib/motion';

const FLOAT_DIGITS = [
  {
    char: '4',
    yKeyframes: [0, -16, 0],
    rotateKeyframes: [0, -2.5, 0],
    duration: 5.4,
    delay: 0,
  },
  {
    char: '0',
    yKeyframes: [0, 14, 0],
    rotateKeyframes: [0, 3, 0],
    duration: 6.8,
    delay: 0.7,
  },
  {
    char: '4',
    yKeyframes: [0, -14, 0],
    rotateKeyframes: [0, -2, 0],
    duration: 7.6,
    delay: 1.4,
  },
] as const;

const QUICK_LINKS = [
  {
    to: '/services',
    label: 'ATM Services',
    desc: 'Cash management, processing & 24/7 maintenance',
    icon: Wrench,
  },
  {
    to: '/atm-machines',
    label: 'ATM Machines',
    desc: 'Commercial Nautilus Hyosung fleet specs',
    icon: Cpu,
  },
  {
    to: '/contact',
    label: 'Contact Hubs',
    desc: 'Scarborough, Mississauga & Timmins dispatch',
    icon: Headphones,
  },
] as const;

export default function NotFound() {
  const reduced = useReducedMotion();

  return (
    <section
      aria-labelledby="not-found-heading"
      className="relative flex min-h-[86vh] items-center justify-center overflow-hidden bg-background pt-32 pb-20 sm:pt-36 sm:pb-28"
    >
      {/* Slowly drifting mesh-pattern background (GPU transform-only) */}
      <motion.div
        aria-hidden="true"
        animate={
          reduced
            ? undefined
            : {
                x: [0, 24, 0, -24, 0],
                y: [0, -18, -36, -18, 0],
              }
        }
        transition={
          reduced
            ? undefined
            : {
                duration: 28,
                repeat: Infinity,
                ease: EASE.sineInOut,
              }
        }
        className="mesh-pattern pointer-events-none absolute -inset-16 opacity-60"
      />

      {/* Ambient emerald radial glow behind the 404 */}
      <motion.div
        aria-hidden="true"
        animate={
          reduced
            ? undefined
            : {
                scale: [1, 1.08, 1],
                opacity: [0.55, 0.8, 0.55],
              }
        }
        transition={
          reduced
            ? undefined
            : {
                duration: 7.5,
                repeat: Infinity,
                ease: EASE.sineInOut,
              }
        }
        className="pointer-events-none absolute top-1/2 left-1/2 h-[340px] w-[340px] -translate-x-1/2 -translate-y-[62%] rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.28)_0%,rgba(5,150,105,0.12)_45%,transparent_72%)] blur-2xl sm:h-[460px] sm:w-[460px]"
      />

      <div className="relative z-10 mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <div className="inline-flex items-center gap-2">
          <span className="glass-pill-emerald">
            <Compass className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
            <span>Route Offline · Smart Access Solution</span>
          </span>
        </div>

        {/* Giant 404 built with SplitText chars, each char on its own staggered idle float loop */}
        <div
          aria-hidden="true"
          className="mt-6 flex items-center justify-center gap-2 select-none sm:gap-5"
        >
          {FLOAT_DIGITS.map((digit, idx) => (
            <motion.div
              key={`digit-${idx}`}
              animate={
                reduced
                  ? undefined
                  : {
                      y: [...digit.yKeyframes],
                      rotate: [...digit.rotateKeyframes],
                    }
              }
              transition={
                reduced
                  ? undefined
                  : {
                      duration: digit.duration,
                      delay: digit.delay,
                      repeat: Infinity,
                      ease: EASE.sineInOut,
                    }
              }
              className="inline-flex"
            >
              <SplitText
                as="span"
                type="chars"
                trigger="mount"
                delay={0.08 + idx * 0.1}
                className="bg-gradient-to-b from-slate-900 via-emerald-800 to-emerald-600 bg-clip-text font-heading text-[6.5rem] font-black leading-none tracking-tighter text-transparent drop-shadow-[0_12px_28px_rgba(5,150,105,0.18)] sm:text-[9.5rem] lg:text-[11.5rem]"
              >
                {digit.char}
              </SplitText>
            </motion.div>
          ))}
        </div>

        <SplitText
          id="not-found-heading"
          as="h1"
          type="words"
          trigger="mount"
          delay={0.22}
          className="mt-4 font-heading text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl"
        >
          We Couldn’t Locate That Page
        </SplitText>

        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
          The route you followed may have moved or expired, but our Ontario ATM network and support
          hubs are online 24/7.
        </p>

        {/* Primary Magnetic Back to Home CTA */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Magnetic maxDistance={10}>
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 rounded-full bg-emerald-600 px-8 py-4 font-heading text-sm font-bold text-white shadow-lg shadow-emerald-700/25 transition-colors hover:bg-emerald-700 whitespace-nowrap"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to Home</span>
            </Link>
          </Magnetic>

          <Magnetic maxDistance={8}>
            <a
              href="tel:+18449399378"
              aria-label="Call Smart Access Solution toll-free at 1-844-939-9378"
              className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white/90 px-6 py-4 font-heading text-sm font-bold text-slate-800 shadow-xs transition-colors hover:border-emerald-400 hover:text-emerald-700 whitespace-nowrap"
            >
              <Phone className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              <span className="tabular-nums">1-844-939-9378</span>
            </a>
          </Magnetic>
        </div>

        {/* Quick Links to /services, /atm-machines, /contact */}
        <nav
          aria-label="Helpful destinations"
          className="mt-12 grid grid-cols-1 gap-4 text-left sm:grid-cols-3"
        >
          {QUICK_LINKS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.to}
                initial={reduced ? { opacity: 1 } : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: DURATION.base,
                  delay: reduced ? 0 : 0.35 + idx * 0.08,
                  ease: EASE.expoOut,
                }}
              >
                <Link
                  to={item.to}
                  className="glass-panel glass-card-interactive group flex h-full flex-col justify-between rounded-2xl p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80 transition-colors group-hover:bg-emerald-600 group-hover:text-white">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <ArrowRight
                      className="h-4 w-4 text-slate-400 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-emerald-600"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="mt-4">
                    <span className="block font-heading text-base font-bold text-slate-900 group-hover:text-emerald-800">
                      {item.label}
                    </span>
                    <span className="mt-1 block text-xs leading-relaxed text-slate-600">
                      {item.desc}
                    </span>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </nav>
      </div>
    </section>
  );
}
