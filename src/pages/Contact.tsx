import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  Navigation,
  Phone,
  PhoneCall,
  Send,
  ShieldCheck,
} from 'lucide-react';
import heroContactSvg from '@/assets/hero-contact.svg';
import { Magnetic, MaskReveal, SplitText } from '@/components/motion';
import { scrollToPosition } from '@/lib/lenis';
import { DURATION, EASE, STAGGER, useReducedMotion } from '@/lib/motion';
import { cn } from '@/lib/utils';

/* =========================================================
   Exact Ontario Hub & Contact Constants
   ========================================================= */

type HubId = 'scarborough' | 'mississauga' | 'timmins';

interface OntarioHub {
  id: HubId;
  tabLabel: string;
  regionLabel: string;
  title: string;
  street: string;
  cityPostal: string;
  fullAddress: string;
  corridor: string;
  hours: string;
  dispatchNote: string;
  cardTheme: string;
  badgeTheme: string;
  pinTheme: string;
  dotTheme: string;
  mapEmbedSrc: string;
  mapExternalUrl: string;
  mapTitle: string;
}

const ONTARIO_HUBS: OntarioHub[] = [
  {
    id: 'scarborough',
    tabLabel: 'Scarborough',
    regionLabel: 'East GTA Hub',
    title: 'East GTA — Scarborough',
    street: '3001 Markham Road, Unit #20',
    cityPostal: 'Scarborough, ON M1X 1L6',
    fullAddress: '3001 Markham Road, Unit #20, Scarborough, ON M1X 1L6',
    corridor: 'Toronto · Scarborough · Markham · Durham · Eastern Ontario',
    hours: 'Mon – Fri 8:30 AM – 6:00 PM · 24/7 Live Technician Dispatch',
    dispatchNote: 'Primary East GTA staging warehouse, fleet prep & rapid armored routing.',
    cardTheme: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    badgeTheme: 'bg-white/90 text-emerald-800 border-emerald-200/90',
    pinTheme: 'bg-emerald-600 text-white shadow-emerald-600/30',
    dotTheme: 'bg-emerald-500',
    mapEmbedSrc:
      'https://maps.google.com/maps?q=3001%20Markham%20Road%2C%20Unit%2020%2C%20Scarborough%2C%20ON%20M1X%201L6&t=&z=14&ie=UTF8&iwloc=&output=embed',
    mapExternalUrl:
      'https://www.google.com/maps/search/?api=1&query=3001+Markham+Road+Unit+20+Scarborough+ON+M1X+1L6',
    mapTitle: 'Smart Access Solution East GTA Hub — 3001 Markham Road, Unit #20, Scarborough',
  },
  {
    id: 'mississauga',
    tabLabel: 'Mississauga',
    regionLabel: 'West GTA Hub',
    title: 'West GTA — Mississauga',
    street: '7015 Tranmere Drive, Unit #2',
    cityPostal: 'Mississauga, ON L5S 1T7',
    fullAddress: '7015 Tranmere Drive, Unit #2, Mississauga, ON L5S 1T7',
    corridor: 'Mississauga · Brampton · Oakville · Hamilton · Southwestern Ontario',
    hours: 'Mon – Fri 8:30 AM – 6:00 PM · 24/7 Live Technician Dispatch',
    dispatchNote: 'Pearson corridor operations center supporting West GTA & Golden Horseshoe.',
    cardTheme: 'bg-blue-50 text-blue-800 border-blue-200',
    badgeTheme: 'bg-white/90 text-blue-800 border-blue-200/90',
    pinTheme: 'bg-blue-600 text-white shadow-blue-600/30',
    dotTheme: 'bg-blue-500',
    mapEmbedSrc:
      'https://maps.google.com/maps?q=7015%20Tranmere%20Drive%2C%20Unit%202%2C%20Mississauga%2C%20ON%20L5S%201T7&t=&z=14&ie=UTF8&iwloc=&output=embed',
    mapExternalUrl:
      'https://www.google.com/maps/search/?api=1&query=7015+Tranmere+Drive+Unit+2+Mississauga+ON+L5S+1T7',
    mapTitle: 'Smart Access Solution West GTA Hub — 7015 Tranmere Drive, Unit #2, Mississauga',
  },
  {
    id: 'timmins',
    tabLabel: 'Timmins',
    regionLabel: 'Northern Ontario Hub',
    title: 'Northern Ontario — Timmins',
    street: '380 Pine Street South',
    cityPostal: 'Timmins, ON P4N 2J9',
    fullAddress: '380 Pine Street South, Timmins, ON P4N 2J9',
    corridor: 'Timmins · Sudbury · North Bay · Sault Ste. Marie · Hwy 11/17',
    hours: 'Mon – Fri 8:30 AM – 5:30 PM · 24/7 Winter-Ready Dispatch',
    dispatchNote: 'Dedicated northern field base ensuring rapid year-round cash & parts response.',
    cardTheme: 'bg-amber-50 text-amber-800 border-amber-200',
    badgeTheme: 'bg-white/90 text-amber-800 border-amber-200/90',
    pinTheme: 'bg-amber-600 text-white shadow-amber-600/30',
    dotTheme: 'bg-amber-500',
    mapEmbedSrc:
      'https://maps.google.com/maps?q=380%20Pine%20Street%20South%2C%20Timmins%2C%20ON%20P4N%202J9&t=&z=15&ie=UTF8&iwloc=&output=embed',
    mapExternalUrl:
      'https://www.google.com/maps/search/?api=1&query=380+Pine+Street+South+Timmins+ON+P4N+2J9',
    mapTitle: 'Smart Access Solution Northern Ontario Hub — 380 Pine Street South, Timmins',
  },
];

/* =========================================================
   Sub-components: Facility Card, Direct Row, Form Field
   ========================================================= */

interface FacilityCardProps {
  hub: OntarioHub;
  index: number;
  isSelected: boolean;
  reduced: boolean;
  onViewOnMap: (hubId: HubId) => void;
}

const FacilityCard: React.FC<FacilityCardProps> = ({
  hub,
  index,
  isSelected,
  reduced,
  onViewOnMap,
}) => {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const isExpanded = hovered || focused || isSelected;

  return (
    <motion.article
      initial={reduced ? { opacity: 1 } : { opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{
        duration: reduced ? 0.01 : DURATION.base,
        delay: reduced ? 0 : index * STAGGER.cards,
        ease: EASE.expoOut,
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={() => setFocused(false)}
      className={cn(
        'relative flex flex-col justify-between rounded-3xl border p-6 sm:p-7 shadow-sm transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]',
        hub.cardTheme,
        !reduced && 'hover:-translate-y-2 hover:shadow-xl',
        isSelected && 'ring-2 ring-emerald-500/60 ring-offset-2 ring-offset-background'
      )}
    >
      <div>
        {/* Top Row: Region Pill + Drop-and-Settle Map Pin */}
        <div className="flex items-start justify-between gap-3">
          <span
            className={cn(
              'inline-flex items-center gap-2 rounded-full border px-3 py-1 font-heading text-[11px] font-extrabold uppercase tracking-[0.14em]',
              hub.badgeTheme
            )}
          >
            <span className={cn('h-2 w-2 rounded-full', hub.dotTheme)} />
            {hub.regionLabel}
          </span>

          <motion.div
            animate={
              reduced
                ? { y: 0, scale: 1 }
                : hovered
                  ? { y: [0, -9, 2, 0], scale: [1, 1.14, 0.96, 1] }
                  : { y: 0, scale: 1 }
            }
            transition={
              hovered
                ? { duration: 0.48, ease: EASE.backOut }
                : { duration: 0.18, ease: EASE.expoOut }
            }
            className={cn(
              'flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl shadow-md',
              hub.pinTheme
            )}
          >
            <MapPin className="h-5 w-5" aria-hidden="true" />
          </motion.div>
        </div>

        <h3 className="mt-5 font-heading text-xl font-extrabold tracking-tight sm:text-2xl">
          {hub.title}
        </h3>

        <p className="mt-2 text-sm font-semibold opacity-90">{hub.street}</p>
        <p className="text-sm font-medium opacity-80">{hub.cityPostal}</p>

        {/* Smooth Framer Motion height: auto + opacity Address & Dispatch Expansion */}
        <motion.div
          initial={false}
          animate={
            reduced
              ? { height: 'auto', opacity: 1 }
              : isExpanded
                ? { height: 'auto', opacity: 1 }
                : { height: 0, opacity: 0 }
          }
          transition={{
            duration: isExpanded ? DURATION.fast * 1.1 : DURATION.fast * 0.65,
            ease: EASE.expoOut,
          }}
          className="overflow-hidden"
        >
          <div className="mt-4 space-y-2.5 border-t border-current/15 pt-4 text-xs leading-relaxed">
            <p className="font-semibold opacity-95">{hub.dispatchNote}</p>
            <div className="flex items-start gap-2 opacity-85">
              <Building2 className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{hub.corridor}</span>
            </div>
            <div className="flex items-start gap-2 opacity-85">
              <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{hub.hours}</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Bottom Action: Activate Map Tab & Smooth-Scroll via Lenis */}
      <div className="mt-6 flex items-center justify-between gap-3 border-t border-current/15 pt-4">
        <button
          type="button"
          onClick={() => onViewOnMap(hub.id)}
          className="group/btn inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 font-heading text-xs font-extrabold shadow-xs ring-1 ring-current/15 transition-all duration-200 hover:bg-white cursor-pointer"
        >
          <Navigation className="h-3.5 w-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5" />
          <span>View on map</span>
        </button>

        <a
          href={hub.mapExternalUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${hub.title} in Google Maps`}
          className="inline-flex items-center gap-1 text-xs font-bold opacity-80 transition-opacity hover:opacity-100"
        >
          <span>Directions</span>
          <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
      </div>
    </motion.article>
  );
};

interface DirectContactRowProps {
  href: string;
  label: string;
  value: string;
  sublabel: string;
  icon: React.ReactNode;
  reduced: boolean;
}

const DirectContactRow: React.FC<DirectContactRowProps> = ({
  href,
  label,
  value,
  sublabel,
  icon,
  reduced,
}) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <Magnetic maxDistance={8} className="block w-full">
      <a
        href={href}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="group flex items-center justify-between gap-4 rounded-2xl border border-emerald-200/75 bg-white/85 px-4 py-3.5 shadow-xs backdrop-blur-md transition-[border-color,box-shadow,background-color] duration-200 hover:border-emerald-400 hover:bg-white hover:shadow-md"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <motion.span
            animate={
              reduced
                ? { y: 0, scale: 1 }
                : isHovered
                  ? { y: -4, scale: 1.09 }
                  : { y: 0, scale: 1 }
            }
            transition={
              isHovered
                ? { duration: 0.34, ease: EASE.backOut }
                : { duration: 0.14, ease: EASE.expoOut }
            }
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80 transition-colors duration-200 group-hover:bg-emerald-600 group-hover:text-white group-hover:ring-emerald-600"
          >
            {icon}
          </motion.span>
          <div className="min-w-0">
            <span className="block font-heading text-[10px] font-extrabold uppercase tracking-[0.14em] text-emerald-700">
              {label}
            </span>
            <span className="block truncate font-heading text-base font-extrabold text-slate-900 tabular-nums sm:text-lg">
              {value}
            </span>
            <span className="block truncate text-xs text-slate-500">{sublabel}</span>
          </div>
        </div>
        <ArrowRight
          className="h-4 w-4 shrink-0 text-emerald-600 transition-transform duration-200 group-hover:translate-x-1"
          aria-hidden="true"
        />
      </a>
    </Magnetic>
  );
};

interface ContactUnderlineFieldProps {
  id: string;
  label: string;
  type?: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  error?: string;
  autoComplete?: string;
  multiline?: boolean;
}

const ContactUnderlineField: React.FC<ContactUnderlineFieldProps> = ({
  id,
  label,
  type = 'text',
  value,
  onChange,
  required = false,
  error,
  autoComplete,
  multiline = false,
}) => {
  const [focused, setFocused] = useState(false);
  const reduced = useReducedMotion();
  const isFloated = focused || value.trim().length > 0;

  return (
    <div className="relative pt-4">
      <div className="relative">
        <label
          htmlFor={id}
          className={cn(
            'pointer-events-none absolute left-0 origin-left font-heading font-semibold transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]',
            isFloated
              ? '-top-4 text-[11px] uppercase tracking-[0.12em] text-emerald-700'
              : multiline
                ? 'top-2 text-sm text-slate-500'
                : 'top-2 text-sm text-slate-500'
          )}
        >
          {label}
          {required && <span className="ml-0.5 text-emerald-600">*</span>}
        </label>

        {multiline ? (
          <textarea
            id={id}
            name={id}
            rows={3}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            required={required}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${id}-error` : undefined}
            className="w-full resize-none bg-transparent pb-2.5 pt-2 text-sm sm:text-base font-medium text-slate-900 focus:outline-none"
          />
        ) : (
          <input
            id={id}
            name={id}
            type={type}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            required={required}
            autoComplete={autoComplete}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${id}-error` : undefined}
            className="w-full bg-transparent pb-2.5 pt-2 text-sm sm:text-base font-medium text-slate-900 focus:outline-none"
          />
        )}

        {/* Base subtle underline */}
        <span
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute right-0 bottom-0 left-0 h-[1.5px]',
            error ? 'bg-red-400' : 'bg-slate-300'
          )}
        />
        {/* Animated emerald focus underline drawing from left */}
        <span
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute right-0 bottom-0 left-0 h-[2px] origin-left bg-emerald-600 transition-transform duration-350 ease-[cubic-bezier(0.16,1,0.3,1)]',
            focused ? 'scale-x-100' : 'scale-x-0'
          )}
        />
      </div>

      {/* Reserved fixed-height error slot so validation errors slide in with ZERO layout jump */}
      <div className="min-h-[1.25rem] overflow-hidden pt-1">
        <AnimatePresence mode="wait">
          {error && (
            <motion.p
              id={`${id}-error`}
              key={error}
              role="alert"
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: EASE.expoOut }}
              className="text-xs font-semibold text-red-600"
            >
              {error}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

/* =========================================================
   Contact Page
   ========================================================= */

interface ContactFormState {
  name: string;
  businessName: string;
  email: string;
  phone: string;
  preferredHub: string;
  message: string;
}

export default function Contact() {
  const reduced = useReducedMotion();
  const pageRef = useRef<HTMLDivElement | null>(null);

  const [activeHubId, setActiveHubId] = useState<HubId>('scarborough');
  const [iframeLoaded, setIframeLoaded] = useState(false);

  const [form, setForm] = useState<ContactFormState>({
    name: '',
    businessName: '',
    email: '',
    phone: '',
    preferredHub: ONTARIO_HUBS[0].title,
    message: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof ContactFormState, string>>>({});
  const [submitPhase, setSubmitPhase] = useState<'idle' | 'loading' | 'check'>('idle');
  const [submitted, setSubmitted] = useState(false);

  const activeHub = useMemo(
    () => ONTARIO_HUBS.find((h) => h.id === activeHubId) ?? ONTARIO_HUBS[0],
    [activeHubId]
  );

  // Page-scoped ScrollTrigger lifecycle & mount refresh
  useEffect(() => {
    const pageEl = pageRef.current;
    if (!pageEl) return;

    const rafId = window.requestAnimationFrame(() => {
      if (!reduced) {
        ScrollTrigger.refresh();
      }
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      ScrollTrigger.getAll().forEach((trigger) => {
        const triggerEl = trigger.trigger;
        if (triggerEl && pageEl.contains(triggerEl)) {
          trigger.kill();
        }
      });
    };
  }, [reduced]);

  // Refresh ScrollTrigger whenever active map tab switches or iframe finishes loading
  useEffect(() => {
    if (reduced) return;
    const timer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 120);
    return () => window.clearTimeout(timer);
  }, [activeHubId, iframeLoaded, reduced]);

  const handleSelectMapTab = useCallback((hubId: HubId) => {
    if (hubId !== activeHubId) {
      setIframeLoaded(false);
      setActiveHubId(hubId);
    }
    const matched = ONTARIO_HUBS.find((h) => h.id === hubId);
    if (matched) {
      setForm((prev) => ({ ...prev, preferredHub: matched.title }));
    }
  }, [activeHubId]);

  const handleViewOnMap = useCallback(
    (hubId: HubId) => {
      handleSelectMapTab(hubId);
      scrollToPosition('#ontario-hub-maps', { offset: -96 });
    },
    [handleSelectMapTab]
  );

  const formCompletionPct = useMemo(() => {
    const checks = [
      form.name.trim().length > 1,
      form.businessName.trim().length > 1,
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()),
      form.phone.replace(/\D/g, '').length >= 10,
      form.message.trim().length >= 8,
    ];
    return Math.round((checks.filter(Boolean).length / checks.length) * 100);
  }, [form]);

  const updateField = <K extends keyof ContactFormState>(key: K, value: ContactFormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitPhase !== 'idle') return;

    const nextErrors: Partial<Record<keyof ContactFormState, string>> = {};
    if (form.name.trim().length < 2) nextErrors.name = 'Please enter your full name.';
    if (form.businessName.trim().length < 2) {
      nextErrors.businessName = 'Please enter your business or venue name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid business email address.';
    }
    if (form.phone.replace(/\D/g, '').length < 10) {
      nextErrors.phone = 'Please enter a valid 10-digit Ontario phone number.';
    }
    if (form.message.trim().length < 8) {
      nextErrors.message = 'Please share a brief note about your location or ATM request.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitPhase('loading');
    window.setTimeout(() => {
      setSubmitPhase('check');
      window.setTimeout(() => {
        setSubmitted(true);
        setSubmitPhase('idle');
      }, reduced ? 80 : 650);
    }, reduced ? 80 : 750);
  };

  const handleReset = () => {
    setForm({
      name: '',
      businessName: '',
      email: '',
      phone: '',
      preferredHub: activeHub.title,
      message: '',
    });
    setErrors({});
    setSubmitted(false);
    setSubmitPhase('idle');
  };

  return (
    <div ref={pageRef} className="relative overflow-x-clip bg-background text-foreground">
      {/* =========================================================
          1. HERO — Badge + SplitText + Floating 6s hero-contact.svg
         ========================================================= */}
      <section
        aria-label="Contact Smart Access Solution"
        className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-white via-slate-50/75 to-background pt-[132px] pb-16 lg:pt-[152px] lg:pb-24"
      >
        <div
          aria-hidden="true"
          className="mesh-pattern pointer-events-none absolute inset-0 opacity-50"
        />

        <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Left Hero Copy */}
          <div className="space-y-6 lg:col-span-6">
            <motion.div
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.9 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: DURATION.base * 0.85, ease: EASE.backOut }}
            >
              <span className="glass-pill-red font-heading text-xs font-bold tracking-[0.06em]">
                🍁 3 Ontario Regional Hubs & 24/7 Dispatch
              </span>
            </motion.div>

            <SplitText
              as="h1"
              type="words"
              trigger="mount"
              delay={0.08}
              stagger={0.055}
              className="font-heading text-4xl font-black leading-[1.08] tracking-tight text-slate-900 sm:text-5xl lg:text-[3.35rem]"
            >
              Direct Ontario ATM Support — No Outsourced Call Centres
            </SplitText>

            <motion.p
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
              transition={{ duration: DURATION.base, delay: 0.25, ease: EASE.expoOut }}
              className="max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg"
            >
              Connect directly with our placement specialists and dispatch engineers in Scarborough,
              Mississauga, or Timmins for turnkey installations, cash logistics, and 24/7 hardware
              support.
            </motion.p>

            <motion.div
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
              transition={{ duration: DURATION.base, delay: 0.36, ease: EASE.expoOut }}
              className="flex flex-wrap items-center gap-4 pt-1"
            >
              <Magnetic maxDistance={10}>
                <button
                  type="button"
                  onClick={() => scrollToPosition('#contact-form-section', { offset: -96 })}
                  className="inline-flex items-center gap-2.5 rounded-full bg-emerald-600 px-7 py-3.5 font-heading text-sm font-bold text-white shadow-lg shadow-emerald-700/20 transition-colors hover:bg-emerald-700 whitespace-nowrap cursor-pointer"
                >
                  <span>Send Direct Message</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </Magnetic>

              <Magnetic maxDistance={8}>
                <a
                  href="tel:+18449399378"
                  aria-label="Call Smart Access Solution toll-free at 1-844-939-9378"
                  className="inline-flex items-center gap-2.5 rounded-full border border-slate-300 bg-white px-6 py-3.5 font-heading text-sm font-bold text-slate-800 shadow-xs transition-colors hover:border-emerald-400 hover:text-emerald-700 whitespace-nowrap"
                >
                  <Phone className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  <span className="tabular-nums">1-844-939-9378</span>
                </a>
              </Magnetic>
            </motion.div>
          </div>

          {/* Right Frosted-Glass Facility Card floating on a 6s loop, revealed with MaskReveal */}
          <div className="lg:col-span-6">
            <motion.div
              animate={reduced ? undefined : { y: [0, -10, 0] }}
              transition={
                reduced
                  ? undefined
                  : {
                      duration: 6,
                      repeat: Infinity,
                      ease: EASE.sineInOut,
                    }
              }
              className="glass-panel relative overflow-hidden rounded-[2rem] p-4 shadow-[0_28px_70px_-28px_rgba(15,23,42,0.22)] sm:p-5"
            >
              <MaskReveal
                direction="diagonal"
                trigger="mount"
                duration={DURATION.slow}
                className="rounded-2xl"
              >
                <div className="relative overflow-hidden rounded-2xl bg-slate-950">
                  <img
                    src={heroContactSvg}
                    alt="Ontario three-hub ATM dispatch network spanning Scarborough, Mississauga, and Timmins"
                    width={1200}
                    height={600}
                    loading="lazy"
                    className="aspect-[16/10] w-full object-cover object-center"
                  />

                  {/* Subtle frosted overlay callouts identifying the 3 hubs */}
                  <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-5 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-slate-950/70 px-3 py-1 font-heading text-[11px] font-bold uppercase tracking-[0.14em] text-emerald-300 backdrop-blur-md">
                        <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                        Live Ontario Dispatch Network
                      </span>
                      <span className="rounded-full border border-white/15 bg-slate-950/65 px-3 py-1 font-heading text-[11px] font-semibold text-slate-200 backdrop-blur-md">
                        Since 2007
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      {ONTARIO_HUBS.map((hub) => (
                        <div
                          key={hub.id}
                          className="rounded-xl border border-white/15 bg-slate-950/70 px-3 py-2 backdrop-blur-md"
                        >
                          <div className="flex items-center gap-1.5">
                            <span className={cn('h-2 w-2 rounded-full', hub.dotTheme)} />
                            <span className="font-heading text-[11px] font-bold text-white">
                              {hub.tabLabel}
                            </span>
                          </div>
                          <span className="mt-0.5 block truncate text-[10px] text-slate-300">
                            {hub.regionLabel}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </MaskReveal>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 px-1 text-xs">
                <span className="inline-flex items-center gap-1.5 font-heading font-bold text-slate-800">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  Interac® Member · Level 1 PCI-PTS
                </span>
                <span className="font-semibold text-emerald-700">100% Canadian Owned</span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* =========================================================
          2. THREE COLOUR-CODED FACILITY CARDS
         ========================================================= */}
      <section aria-labelledby="ontario-hubs-heading" className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <span className="glass-pill-emerald">Provincial Dispatch Facilities</span>
              <SplitText
                id="ontario-hubs-heading"
                as="h2"
                type="words"
                className="mt-4 font-heading text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl"
              >
                Three Regional Ontario Operations Hubs
              </SplitText>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-slate-600 sm:text-base">
              Hover or focus any facility card to expand dispatch corridors and hours, or jump
              straight to its interactive location map below.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {ONTARIO_HUBS.map((hub, idx) => (
              <FacilityCard
                key={hub.id}
                hub={hub}
                index={idx}
                isSelected={activeHubId === hub.id}
                reduced={reduced}
                onViewOnMap={handleViewOnMap}
              />
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          3. PHONE / EMAIL CARD + TABBED GOOGLE MAPS EMBEDS
         ========================================================= */}
      <section
        id="ontario-hub-maps"
        aria-labelledby="hub-maps-heading"
        className="border-y border-slate-200/80 bg-section-alt py-16 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            {/* Left Column: Direct Phone & Email Card (glass-panel-emerald) */}
            <div className="lg:col-span-5">
              <div className="glass-panel-emerald rounded-3xl p-6 shadow-lg shadow-emerald-950/[0.04] sm:p-8">
                <span className="glass-pill-emerald">Direct Ontario Lines</span>
                <SplitText
                  as="h2"
                  type="words"
                  className="mt-4 font-heading text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl"
                >
                  Speak With Our Team Anytime
                </SplitText>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  Reach our commercial placement desk for new ATM installations or our 24/7
                  technical dispatch line for immediate service requests.
                </p>

                <div className="mt-6 space-y-3.5">
                  <DirectContactRow
                    href="tel:+18449399378"
                    label="Toll-Free Across Ontario"
                    value="1-844-939-9378"
                    sublabel="24/7 Live Dispatch & Merchant Support"
                    icon={<PhoneCall className="h-5 w-5" aria-hidden="true" />}
                    reduced={reduced}
                  />
                  <DirectContactRow
                    href="tel:+14374102121"
                    label="Direct / GTA Office"
                    value="(437) 410-2121"
                    sublabel="Scarborough & Mississauga Placement Desk"
                    icon={<Phone className="h-5 w-5" aria-hidden="true" />}
                    reduced={reduced}
                  />
                  <DirectContactRow
                    href="mailto:info@mhatm.ca"
                    label="Commercial Inquiries & Quotes"
                    value="info@mhatm.ca"
                    sublabel="Same-Business-Day Proposal Turnaround"
                    icon={<Mail className="h-5 w-5" aria-hidden="true" />}
                    reduced={reduced}
                  />
                </div>

                <div className="mt-6 rounded-2xl border border-emerald-200/80 bg-white/70 px-4 py-3.5 text-xs text-slate-700">
                  <p className="font-heading font-bold text-emerald-800">
                    Active Compliance & Sponsorship
                  </p>
                  <p className="mt-1 leading-relaxed text-slate-600">
                    Interac® Member · Level 1 PCI-PTS · EMV Chip & Contactless Tap · UL-291 Vaults
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column: 3 Tabbed Lazy-Mounted Google Maps Embeds */}
            <div className="lg:col-span-7">
              <div className="glass-panel overflow-hidden rounded-3xl p-5 shadow-lg shadow-slate-900/[0.05] sm:p-7">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-heading text-[11px] font-extrabold uppercase tracking-[0.16em] text-emerald-700">
                      Interactive Hub Locator
                    </p>
                    <h2
                      id="hub-maps-heading"
                      className="mt-1 font-heading text-xl font-extrabold text-slate-900 sm:text-2xl"
                    >
                      {activeHub.title}
                    </h2>
                  </div>

                  {/* Morphing layoutId Tab Selector */}
                  <div
                    role="tablist"
                    aria-label="Select Ontario facility map"
                    className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100/90 p-1"
                  >
                    {ONTARIO_HUBS.map((hub) => {
                      const isActive = hub.id === activeHubId;
                      return (
                        <button
                          key={hub.id}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          aria-controls={`map-panel-${hub.id}`}
                          onClick={() => handleSelectMapTab(hub.id)}
                          className={cn(
                            'relative rounded-full px-3.5 py-1.5 font-heading text-xs font-bold transition-colors whitespace-nowrap cursor-pointer',
                            isActive ? 'text-white' : 'text-slate-600 hover:text-slate-900'
                          )}
                        >
                          {isActive && (
                            <motion.span
                              layoutId="contact-map-active-tab"
                              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                              className="absolute inset-0 rounded-full bg-emerald-600 shadow-sm shadow-emerald-700/25"
                            />
                          )}
                          <span className="relative z-10">{hub.tabLabel}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Lazy-Mounted Map Panel — ONLY the active iframe exists in the DOM */}
                <div className="mt-5">
                  <AnimatePresence
                    mode="wait"
                    onExitComplete={() => {
                      if (!reduced) {
                        ScrollTrigger.refresh();
                      }
                    }}
                  >
                    <motion.div
                      key={activeHub.id}
                      id={`map-panel-${activeHub.id}`}
                      role="tabpanel"
                      initial={reduced ? { opacity: 0 } : { opacity: 0, x: 16 }}
                      animate={reduced ? { opacity: 1 } : { opacity: 1, x: 0 }}
                      exit={reduced ? { opacity: 0 } : { opacity: 0, x: -16 }}
                      transition={{ duration: DURATION.fast, ease: EASE.expoOut }}
                      className="space-y-4"
                    >
                      <div className="relative h-[360px] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 sm:h-[420px]">
                        {/* Shimmer Skeleton while iframe loads */}
                        {!iframeLoaded && (
                          <div
                            aria-hidden="true"
                            className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-100"
                          >
                            <div className="absolute inset-0 -skew-x-12 bg-gradient-to-r from-transparent via-white/70 to-transparent animate-shimmer" />
                            <div className="relative z-10 flex flex-col items-center gap-2 text-slate-500">
                              <MapPin className="h-6 w-6 text-emerald-600" />
                              <span className="font-heading text-xs font-bold uppercase tracking-[0.14em]">
                                Loading {activeHub.tabLabel} Map…
                              </span>
                            </div>
                          </div>
                        )}

                        <iframe
                          key={activeHub.id}
                          src={activeHub.mapEmbedSrc}
                          title={activeHub.mapTitle}
                          width="100%"
                          height="420"
                          loading="lazy"
                          referrerPolicy="no-referrer-when-downgrade"
                          onLoad={() => setIframeLoaded(true)}
                          className={cn(
                            'h-full w-full border-0 transition-opacity duration-300',
                            iframeLoaded ? 'opacity-100' : 'opacity-0'
                          )}
                        />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-50 px-4 py-3 text-xs ring-1 ring-slate-200/80">
                        <div className="flex items-center gap-2 text-slate-700">
                          <span className={cn('h-2.5 w-2.5 rounded-full', activeHub.dotTheme)} />
                          <span className="font-semibold">{activeHub.fullAddress}</span>
                        </div>
                        <a
                          href={activeHub.mapExternalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 font-heading font-bold text-emerald-700 hover:text-emerald-800 whitespace-nowrap"
                        >
                          <span>Open in Google Maps</span>
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          4. CHOREOGRAPHED CONTACT FORM (Local State Only)
         ========================================================= */}
      <section
        id="contact-form-section"
        aria-labelledby="contact-form-heading"
        className="relative py-20 sm:py-28"
      >
        <div
          aria-hidden="true"
          className="mesh-pattern pointer-events-none absolute inset-0 opacity-40"
        />

        <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="glass-pill-emerald">Start a Conversation</span>
            <SplitText
              id="contact-form-heading"
              as="h2"
              type="words"
              className="mt-4 font-heading text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl"
            >
              Send Your Inquiry to Our Ontario Desk
            </SplitText>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
              Tell us about your venue, preferred regional hub, or existing ATM fleet. A Smart
              Access Solution specialist will respond directly—no obligation.
            </p>
          </div>

          <div className="glass-panel relative mt-10 overflow-hidden rounded-[2rem] p-7 shadow-[0_28px_70px_-28px_rgba(15,23,42,0.14)] sm:p-10 lg:p-12">
            {/* Live Form Completion Top Progress Bar */}
            <div
              aria-hidden="true"
              className="absolute top-0 right-0 left-0 h-1 bg-slate-200/80"
            >
              <motion.div
                className="h-full w-full origin-left bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-400"
                initial={false}
                animate={{ scaleX: (submitted ? 100 : formCompletionPct) / 100 }}
                transition={{ duration: reduced ? 0.01 : DURATION.fast, ease: EASE.expoOut }}
              />
            </div>

            <AnimatePresence mode="wait">
              {submitted ? (
                <motion.div
                  key="contact-success"
                  initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 12 }}
                  animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                  transition={{ duration: DURATION.base * 0.8, ease: EASE.expoOut }}
                  className="py-8 text-center"
                >
                  {/* Emerald Checkmark + Ripple + Particle Burst */}
                  <div className="relative mx-auto mb-6 flex h-20 w-20 items-center justify-center">
                    {!reduced && (
                      <>
                        <motion.span
                          initial={{ scale: 0.6, opacity: 0.7 }}
                          animate={{ scale: 2.1, opacity: 0 }}
                          transition={{ duration: 0.9, ease: EASE.expoOut }}
                          className="pointer-events-none absolute inset-0 rounded-full border-2 border-emerald-400"
                        />
                        {Array.from({ length: 8 }).map((_, pIdx) => {
                          const angle = (pIdx / 8) * Math.PI * 2;
                          return (
                            <motion.span
                              key={pIdx}
                              initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                              animate={{
                                x: Math.cos(angle) * 44,
                                y: Math.sin(angle) * 44,
                                scale: 0,
                                opacity: 0,
                              }}
                              transition={{ duration: 0.75, ease: EASE.expoOut }}
                              className="pointer-events-none absolute h-2 w-2 rounded-full bg-emerald-500"
                            />
                          );
                        })}
                      </>
                    )}
                    <div className="relative z-10 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg shadow-emerald-600/35">
                      <CheckCircle2 className="h-8 w-8" />
                    </div>
                  </div>

                  <h3 className="font-heading text-2xl font-extrabold text-slate-900 sm:text-3xl">
                    Message Received by Our {form.preferredHub.split('—')[1]?.trim() || 'Ontario'}{' '}
                    Team
                  </h3>
                  <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-slate-600 sm:text-base">
                    Thank you, <span className="font-semibold text-slate-900">{form.name}</span>.
                    We have logged your inquiry for{' '}
                    <span className="font-semibold text-slate-900">{form.businessName}</span> and
                    routed it to <span className="font-semibold text-emerald-700">{form.preferredHub}</span>.
                  </p>

                  <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
                    <Magnetic maxDistance={8}>
                      <button
                        type="button"
                        onClick={handleReset}
                        className="rounded-full bg-emerald-600 px-6 py-3 font-heading text-xs font-extrabold text-white shadow-md shadow-emerald-700/20 transition-colors hover:bg-emerald-700 cursor-pointer"
                      >
                        Send Another Inquiry
                      </button>
                    </Magnetic>
                    <a
                      href="tel:+18449399378"
                      className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-5 py-3 font-heading text-xs font-bold text-slate-800 hover:border-emerald-400 hover:text-emerald-700"
                    >
                      <Phone className="h-3.5 w-3.5 text-emerald-600" />
                      <span>Urgent? Call 1-844-939-9378</span>
                    </a>
                  </div>
                </motion.div>
              ) : (
                <motion.form
                  key="contact-form-fields"
                  onSubmit={handleSubmit}
                  noValidate
                  initial={{ opacity: 1 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: DURATION.fast, ease: EASE.expoOut }}
                  className="space-y-4"
                >
                  <div className="mb-2 flex items-center justify-between text-xs font-heading font-semibold text-slate-500">
                    <span>Direct Dispatch Form</span>
                    <span className="text-emerald-700 tabular-nums">
                      {formCompletionPct}% Ready
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
                    <motion.div
                      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
                      whileInView={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 'some' }}
                      transition={{ duration: DURATION.base, delay: 0.04, ease: EASE.expoOut }}
                    >
                      <ContactUnderlineField
                        id="contact-name"
                        label="Full Name"
                        value={form.name}
                        onChange={(v) => updateField('name', v)}
                        required
                        autoComplete="name"
                        error={errors.name}
                      />
                    </motion.div>

                    <motion.div
                      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
                      whileInView={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 'some' }}
                      transition={{ duration: DURATION.base, delay: 0.1, ease: EASE.expoOut }}
                    >
                      <ContactUnderlineField
                        id="contact-business"
                        label="Business / Venue Name"
                        value={form.businessName}
                        onChange={(v) => updateField('businessName', v)}
                        required
                        autoComplete="organization"
                        error={errors.businessName}
                      />
                    </motion.div>

                    <motion.div
                      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
                      whileInView={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 'some' }}
                      transition={{ duration: DURATION.base, delay: 0.16, ease: EASE.expoOut }}
                    >
                      <ContactUnderlineField
                        id="contact-email"
                        label="Business Email"
                        type="email"
                        value={form.email}
                        onChange={(v) => updateField('email', v)}
                        required
                        autoComplete="email"
                        error={errors.email}
                      />
                    </motion.div>

                    <motion.div
                      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
                      whileInView={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 'some' }}
                      transition={{ duration: DURATION.base, delay: 0.22, ease: EASE.expoOut }}
                    >
                      <ContactUnderlineField
                        id="contact-phone"
                        label="Phone Number"
                        type="tel"
                        value={form.phone}
                        onChange={(v) => updateField('phone', v)}
                        required
                        autoComplete="tel"
                        error={errors.phone}
                      />
                    </motion.div>
                  </div>

                  {/* Preferred Hub Select (3 Ontario Hubs) */}
                  <motion.div
                    initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
                    whileInView={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{ duration: DURATION.base, delay: 0.28, ease: EASE.expoOut }}
                    className="relative pt-3 pb-2"
                  >
                    <label
                      htmlFor="contact-preferred-hub"
                      className="block font-heading text-[11px] font-bold uppercase tracking-[0.12em] text-emerald-700"
                    >
                      Preferred Ontario Hub
                    </label>
                    <select
                      id="contact-preferred-hub"
                      name="preferredHub"
                      value={form.preferredHub}
                      onChange={(e) => {
                        const val = e.target.value;
                        updateField('preferredHub', val);
                        const match = ONTARIO_HUBS.find((h) => h.title === val);
                        if (match && match.id !== activeHubId) {
                          setIframeLoaded(false);
                          setActiveHubId(match.id);
                        }
                      }}
                      className="mt-1.5 w-full border-b border-slate-300 bg-transparent pt-1 pb-2.5 text-sm font-medium text-slate-900 focus:border-emerald-600 focus:outline-none sm:text-base cursor-pointer"
                    >
                      {ONTARIO_HUBS.map((hub) => (
                        <option key={hub.id} value={hub.title}>
                          {hub.title} ({hub.street})
                        </option>
                      ))}
                    </select>
                  </motion.div>

                  {/* Message Field */}
                  <motion.div
                    initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
                    whileInView={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{ duration: DURATION.base, delay: 0.34, ease: EASE.expoOut }}
                  >
                    <ContactUnderlineField
                      id="contact-message"
                      label="How can we help your Ontario venue?"
                      value={form.message}
                      onChange={(v) => updateField('message', v)}
                      required
                      multiline
                      error={errors.message}
                    />
                  </motion.div>

                  {/* Submit Row */}
                  <div className="flex flex-col gap-4 pt-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs text-slate-500">
                      Direct routing to{' '}
                      <span className="font-semibold text-slate-700">info@mhatm.ca</span> · Same-day
                      Ontario response.
                    </p>

                    <Magnetic maxDistance={10}>
                      <button
                        type="submit"
                        disabled={submitPhase !== 'idle'}
                        className={cn(
                          'relative overflow-hidden rounded-full px-8 py-3.5 font-heading text-sm font-bold text-white shadow-lg transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] whitespace-nowrap cursor-pointer',
                          submitPhase === 'check'
                            ? 'scale-[1.03] bg-emerald-500 shadow-emerald-500/40'
                            : 'bg-emerald-600 shadow-emerald-700/25 hover:bg-emerald-700'
                        )}
                      >
                        {submitPhase === 'loading' && (
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 -skew-x-12 bg-gradient-to-r from-transparent via-white/35 to-transparent animate-shimmer"
                          />
                        )}
                        {submitPhase === 'check' && !reduced && (
                          <motion.span
                            aria-hidden="true"
                            initial={{ scale: 0.2, opacity: 0.7 }}
                            animate={{ scale: 2.6, opacity: 0 }}
                            transition={{ duration: 0.6, ease: EASE.expoOut }}
                            className="pointer-events-none absolute inset-0 rounded-full bg-white/40"
                          />
                        )}

                        <span className="relative z-10 inline-flex items-center gap-2">
                          {submitPhase === 'idle' && (
                            <>
                              <Send className="h-4 w-4" aria-hidden="true" />
                              <span>Send Inquiry</span>
                            </>
                          )}
                          {submitPhase === 'loading' && <span>Routing to Hub…</span>}
                          {submitPhase === 'check' && (
                            <>
                              <Check className="h-4 w-4" aria-hidden="true" />
                              <span>Sent!</span>
                            </>
                          )}
                        </span>
                      </button>
                    </Magnetic>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>
    </div>
  );
}
