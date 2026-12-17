import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { Parallax } from '@/components/motion';
import { DURATION, EASE, STAGGER, useReducedMotion } from '@/lib/motion';

const QUICK_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'ATM Machines', to: '/atm-machines' },
  { label: 'ATM Services', to: '/services' },
  { label: 'About SAS', to: '/about' },
  { label: 'Contact & Dispatch', to: '/contact' },
  { label: 'Request Quote', to: '/#quote-form' },
] as const;

const ONTARIO_HUBS = [
  {
    region: 'East GTA — Scarborough',
    address: '3001 Markham Road, Unit #20, Scarborough, ON M1X 1L6',
    pinClass: 'text-emerald-400',
  },
  {
    region: 'West GTA — Mississauga',
    address: '7015 Tranmere Drive, Unit #2, Mississauga, ON L5S 1T7',
    pinClass: 'text-blue-400',
  },
  {
    region: 'Northern Ontario — Timmins',
    address: '380 Pine Street South, Timmins, ON P4N 2J9',
    pinClass: 'text-amber-400',
  },
] as const;

export const Footer: React.FC = () => {
  const reduced = useReducedMotion();
  const year = new Date().getFullYear();

  const colVariants = {
    hidden: reduced ? { opacity: 0 } : { opacity: 0, y: 24 },
    visible: (index: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        duration: reduced ? DURATION.fast : DURATION.base,
        delay: reduced ? 0 : index * STAGGER.cards,
        ease: EASE.expoOut,
      },
    }),
  };

  return (
    <footer className="relative overflow-hidden bg-slate-900 text-slate-300 border-t border-slate-800">
      {/* Giant low-opacity outlined "SMART ACCESS" wordmark parallaxing behind content */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-14 z-0 flex justify-center overflow-hidden select-none"
      >
        <Parallax speed={0.22} direction="up" className="w-full text-center">
          <span
            className="block font-heading text-[15vw] sm:text-[13vw] lg:text-[11.5vw] font-black uppercase leading-none tracking-[0.06em] whitespace-nowrap"
            style={{
              color: 'transparent',
              WebkitTextStroke: '1.5px rgba(148, 163, 184, 0.11)',
            }}
          >
            SMART ACCESS
          </span>
        </Parallax>
      </div>

      {/* Main 3-Column Grid */}
      <div className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Column 1: Brand */}
          <motion.div
            custom={0}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={colVariants}
            className="lg:col-span-4 space-y-5"
          >
            <Link to="/" className="inline-flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-800 font-heading text-sm font-black tracking-wider text-white ring-1 ring-emerald-400/35">
                SAS
              </span>
              <div>
                <span className="block font-heading text-lg font-extrabold tracking-tight text-white">
                  Smart Access Solution
                </span>
                <span className="block text-xs font-medium text-emerald-400">
                  MH ATM Human Services
                </span>
              </div>
            </Link>

            <p className="text-sm leading-relaxed text-slate-400 max-w-sm">
              Ontario&apos;s trusted ATM placement, armored cash management, and 24/7 technical
              servicing partner since 2007. Engineered for maximum uptime and retail revenue across
              the province.
            </p>

            <div className="flex items-start gap-2.5 rounded-xl border border-slate-800 bg-slate-950/60 p-3.5 text-xs text-slate-400">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
              <span className="leading-relaxed">
                Interac® Member · Level 1 PCI-PTS · EMV Chip &amp; Contactless Tap · UL-291 Vaults
              </span>
            </div>
          </motion.div>

          {/* Column 2: Quick Navigation */}
          <motion.div
            custom={1}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={colVariants}
            className="lg:col-span-3 space-y-5"
          >
            <h2 className="font-heading text-sm font-bold uppercase tracking-[0.14em] text-white">
              Quick Navigation
            </h2>
            <ul className="space-y-2.5">
              {QUICK_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="group inline-flex items-center gap-1.5 text-sm text-slate-400 transition-colors duration-200 hover:text-emerald-400"
                  >
                    <span>{link.label}</span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 opacity-0 -translate-x-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Column 3: Ontario Facilities & Contact */}
          <motion.div
            custom={2}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={colVariants}
            className="lg:col-span-5 space-y-5"
          >
            <h2 className="font-heading text-sm font-bold uppercase tracking-[0.14em] text-white">
              Ontario Facilities &amp; Contact
            </h2>

            <div className="space-y-3.5">
              {ONTARIO_HUBS.map((hub) => (
                <div key={hub.region} className="flex items-start gap-3">
                  <MapPin
                    className={`mt-0.5 h-4 w-4 shrink-0 ${hub.pinClass}`}
                    aria-hidden="true"
                  />
                  <div className="text-sm leading-snug">
                    <p className="font-heading font-semibold text-white">{hub.region}</p>
                    <p className="text-slate-400">{hub.address}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 pt-3 border-t border-slate-800 text-sm">
              <a
                href="tel:+18449399378"
                aria-label="Call Smart Access Solution toll-free at 1-844-939-9378"
                className="inline-flex items-center gap-2 font-medium text-slate-200 transition-colors hover:text-emerald-400"
              >
                <Phone className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                <span className="tabular-nums">1-844-939-9378</span>
              </a>
              <a
                href="tel:+14374102121"
                aria-label="Call Smart Access Solution direct GTA line at 437-410-2121"
                className="inline-flex items-center gap-2 font-medium text-slate-200 transition-colors hover:text-emerald-400"
              >
                <Phone className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                <span className="tabular-nums">(437) 410-2121</span>
              </a>
              <a
                href="mailto:info@mhatm.ca"
                aria-label="Email Smart Access Solution at info@mhatm.ca"
                className="inline-flex items-center gap-2 font-medium text-slate-200 transition-colors hover:text-emerald-400"
              >
                <Mail className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                <span>info@mhatm.ca</span>
              </a>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Bottom Legal & Canadian Ownership Bar */}
      <div className="relative z-10 bg-slate-950 border-t border-slate-800/80">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-5 sm:flex-row sm:px-6 lg:px-8 text-xs text-slate-400">
          <p>
            &copy; {year} Smart Access Solution — MH ATM Human Services. All rights reserved.
          </p>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-red-500/15 px-3 py-1 font-heading font-semibold text-red-300 border border-red-500/25">
            <span aria-hidden="true">🍁</span>
            <span>Canadian Owned &amp; Operated</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
