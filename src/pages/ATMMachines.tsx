import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  CreditCard,
  Lock,
  Phone,
  ShieldCheck,
  Wifi,
} from 'lucide-react';

import heroCanadaImg from '@/assets/hero-slider-canada.jpg';
import atmMachine1Img from '@/assets/atm-machine-1.jpg';
import atmMachine2Img from '@/assets/atm-machine-2.jpg';
import hyosungForceImg from '@/assets/Nautilus-Hyosung-Force.png';

import {
  Counter,
  HoverTilt,
  Magnetic,
  MaskReveal,
  Parallax,
  SplitText,
} from '@/components/motion';
import {
  ATM_MACHINE_OPTIONS,
  QuoteRequestSection,
} from '@/components/QuoteRequestSection';
import { scrollToPosition } from '@/lib/lenis';
import { DURATION, EASE, STAGGER, useReducedMotion } from '@/lib/motion';
import { cn } from '@/lib/utils';

interface MachineSpecRow {
  label: string;
  value: string;
}

interface AtmMachineModel {
  id: string;
  number: string;
  name: string;
  shortName: string;
  tagline: string;
  idealFor: string;
  image: string;
  imageAlt: string;
  imagePosition?: string;
  specs: MachineSpecRow[];
}

const ATM_MACHINES: AtmMachineModel[] = [
  {
    id: 'halo-ii',
    number: '01',
    name: 'Nautilus Hyosung Halo II',
    shortName: 'Halo II',
    tagline: 'Compact retail workhorse with illuminated LED bezel and low total cost of ownership.',
    idealFor: 'Convenience · Cafes · Boutique Retail',
    image: atmMachine1Img,
    imageAlt: 'Nautilus Hyosung Halo II freestanding commercial ATM terminal',
    imagePosition: 'center 20%',
    specs: [
      { label: 'Dispenser Capacity', value: '1,000–2,000 Notes' },
      { label: 'Cassette Config', value: '1 Removable (Up to 2)' },
      { label: 'Display Screen', value: '10.1" Wide Color TFT LCD' },
      { label: 'EMV & Contactless', value: 'EMV Chip + NFC Tap Ready' },
      { label: 'Connectivity', value: 'TCP/IP · 4G LTE · Dial-Up' },
      { label: 'Vault Security', value: 'UL-291 Business Hours Safe' },
      { label: 'Footprint (W×D×H)', value: '15.7" × 22.9" × 53.7" (210 lb)' },
      { label: 'ADA Compliance', value: 'Full AODA Audio & Tactile EPP' },
    ],
  },
  {
    id: '2700-ce',
    number: '02',
    name: 'Nautilus Hyosung 2700 CE',
    shortName: '2700 CE',
    tagline: 'Modular multi-denomination retail ATM engineered for high-traffic hospitality and plazas.',
    idealFor: 'Bars & Nightlife · Hotels · Plazas',
    image: atmMachine2Img,
    imageAlt: 'Nautilus Hyosung 2700 CE modular commercial ATM unit',
    imagePosition: 'center center',
    specs: [
      { label: 'Dispenser Capacity', value: '2,000–6,000 Notes' },
      { label: 'Cassette Config', value: '1 to 3 Modular Cassettes' },
      { label: 'Display Screen', value: '10.2" High-Contrast TFT LCD' },
      { label: 'EMV & Contactless', value: 'EMV + NFC + PCI-PTS 3.0' },
      { label: 'Connectivity', value: 'Dual TCP/IP · LTE · Dial-Up' },
      { label: 'Vault Security', value: 'UL-291 Business / Level 1 Opt.' },
      { label: 'Footprint (W×D×H)', value: '15.8" × 23.0" × 54.6" (265 lb)' },
      { label: 'ADA Compliance', value: 'Voice Guidance & Braille EPP' },
    ],
  },
  {
    id: 'force-mx2800se',
    number: '03',
    name: 'Nautilus Hyosung Force MX2800SE',
    shortName: 'Force MX2800SE',
    tagline: 'Flagship touchscreen cash powerhouse built for maximum uptime and armoured cash corridors.',
    idealFor: 'Event Venues · Casinos · 24/7 Hubs',
    image: hyosungForceImg,
    imageAlt: 'Nautilus Hyosung Force MX2800SE flagship stainless steel and obsidian ATM',
    imagePosition: 'center center',
    specs: [
      { label: 'Dispenser Capacity', value: '2,000–6,000 Notes' },
      { label: 'Cassette Config', value: 'Up to 3 Lockable Cassettes' },
      { label: 'Display Screen', value: '12.1" Anti-Glare Touch LCD' },
      { label: 'EMV & Contactless', value: 'EMV + NFC + Anti-Skim Bezel' },
      { label: 'Connectivity', value: 'TLS 1.3 TCP/IP · Dual-SIM LTE' },
      { label: 'Vault Security', value: 'UL-291 Business or Level 1' },
      { label: 'Footprint (W×D×H)', value: '16.9" × 24.4" × 56.3" (315 lb)' },
      { label: 'ADA Compliance', value: 'Full ADA / AODA Reach & Audio' },
    ],
  },
];

interface ComparisonRow {
  spec: string;
  halo: { text?: string; counter?: { value: number; suffix?: string; useGrouping?: boolean } };
  ce2700: { text?: string; counter?: { value: number; suffix?: string; useGrouping?: boolean } };
  force: { text?: string; counter?: { value: number; suffix?: string; useGrouping?: boolean } };
}

const COMPARISON_ROWS: ComparisonRow[] = [
  {
    spec: 'Max Note Capacity',
    halo: { counter: { value: 2000, suffix: ' notes', useGrouping: true } },
    ce2700: { counter: { value: 6000, suffix: ' notes', useGrouping: true } },
    force: { counter: { value: 6000, suffix: ' notes', useGrouping: true } },
  },
  {
    spec: 'Max Cassettes',
    halo: { counter: { value: 2, suffix: ' cassettes', useGrouping: false } },
    ce2700: { counter: { value: 3, suffix: ' cassettes', useGrouping: false } },
    force: { counter: { value: 3, suffix: ' cassettes', useGrouping: false } },
  },
  {
    spec: 'Display Size',
    halo: { text: '10.1" Color TFT LCD' },
    ce2700: { text: '10.2" Color TFT LCD' },
    force: { text: '12.1" Anti-Glare Touch LCD' },
  },
  {
    spec: 'EMV & Contactless Tap',
    halo: { text: 'EMV Dip + NFC Tap' },
    ce2700: { text: 'EMV Dip + NFC Tap' },
    force: { text: 'EMV + NFC + Anti-Skim' },
  },
  {
    spec: 'Connectivity',
    halo: { text: 'TCP/IP · LTE · Dial-Up' },
    ce2700: { text: 'Dual TCP/IP · LTE · Dial-Up' },
    force: { text: 'TLS 1.3 TCP/IP · Dual-SIM LTE' },
  },
  {
    spec: 'Vault Certification',
    halo: { text: 'UL-291 Business Hours' },
    ce2700: { text: 'UL-291 Business Hours / L1' },
    force: { text: 'UL-291 Business Hours / Level 1' },
  },
  {
    spec: 'Unit Weight',
    halo: { counter: { value: 210, suffix: ' lbs', useGrouping: false } },
    ce2700: { counter: { value: 265, suffix: ' lbs', useGrouping: false } },
    force: { counter: { value: 315, suffix: ' lbs', useGrouping: false } },
  },
  {
    spec: 'ADA / AODA Compliance',
    halo: { text: 'Full Audio & Tactile EPP' },
    ce2700: { text: 'Full Audio & Tactile EPP' },
    force: { text: 'Full Audio, Reach & Touch' },
  },
];

const COMPLIANCE_PILLS = [
  { label: 'Interac® Member', icon: CreditCard, variant: 'emerald' as const },
  { label: 'Level 1 PCI-PTS', icon: ShieldCheck, variant: 'default' as const },
  { label: 'EMV Chip & Contactless Tap', icon: Wifi, variant: 'emerald' as const },
  { label: 'UL-291 Vaults', icon: Lock, variant: 'default' as const },
];

const ATMMachinesPage: React.FC = () => {
  const reduced = useReducedMotion();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialModelFromQuery = searchParams.get('model');
  const resolvedInitialModel =
    initialModelFromQuery &&
    (ATM_MACHINE_OPTIONS as readonly string[]).includes(initialModelFromQuery)
      ? initialModelFromQuery
      : ATM_MACHINES[0].name;

  const [selectedMachine, setSelectedMachine] = useState<string>(resolvedInitialModel);
  const [activeIndex, setActiveIndex] = useState(0);
  const [maxVisitedIndex, setMaxVisitedIndex] = useState(0);
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );

  const pageRef = useRef<HTMLDivElement | null>(null);
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const heroBgRef = useRef<HTMLDivElement | null>(null);
  const pinSectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const progressFillRef = useRef<HTMLDivElement | null>(null);
  const horizontalTriggerRef = useRef<ScrollTrigger | null>(null);
  const specTableBodyRef = useRef<HTMLTableSectionElement | null>(null);
  const specTableInView = useInView(specTableBodyRef, { once: true, amount: 0.08 });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 1024px)');
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // Refresh ScrollTrigger after mount and kill every page trigger on unmount
  useEffect(() => {
    if (reduced) return;
    const raf = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    const rootEl = pageRef.current;
    return () => {
      window.cancelAnimationFrame(raf);
      ScrollTrigger.getAll().forEach((trigger) => {
        const node = trigger.trigger as Node | null;
        if (!rootEl || !node || rootEl.contains(node)) {
          trigger.kill();
        }
      });
    };
  }, [reduced]);

  // 1. Hero scrubbed zoom-out (scale 1.12 -> 1) tied to scroll
  useEffect(() => {
    if (reduced || !heroSectionRef.current || !heroBgRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        heroBgRef.current,
        { scale: 1.12 },
        {
          scale: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: heroSectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    }, heroSectionRef);

    return () => ctx.revert();
  }, [reduced]);

  // 2. Desktop (lg+) pinned horizontal scroll:
  //    Uses start: 'bottom bottom' so the ENTIRE card down to its bottom CTA is 100% visible
  //    BEFORE horizontal scrolling begins, even on compact laptop screens!
  useEffect(() => {
    if (reduced || !isDesktop || !pinSectionRef.current || !trackRef.current) return;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px)', () => {
      const section = pinSectionRef.current!;
      const track = trackRef.current!;
      const totalCards = ATM_MACHINES.length;
      const targetXPercent = -((totalCards - 1) * 100);

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'bottom bottom',
          end: () => `+=${(totalCards - 1) * Math.max(760, window.innerWidth * 0.72)}`,
          pin: true,
          scrub: 0.65,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            horizontalTriggerRef.current = self;
            if (progressFillRef.current) {
              progressFillRef.current.style.transform = `scaleX(${self.progress})`;
            }
            const nextIdx = Math.min(totalCards - 1, Math.round(self.progress * (totalCards - 1)));
            setActiveIndex(nextIdx);
            setMaxVisitedIndex((prev) => Math.max(prev, nextIdx));
          },
        },
      });

      horizontalTriggerRef.current = tl.scrollTrigger ?? null;

      tl.to(
        track,
        {
          xPercent: targetXPercent,
          ease: 'none',
        },
        0
      );

      // Independent speed ghost number parallax behind cards
      const ghosts = section.querySelectorAll<HTMLElement>('[data-ghost-num]');
      if (ghosts.length > 0) {
        tl.fromTo(
          ghosts,
          { x: 80 },
          {
            x: -100,
            ease: 'none',
          },
          0
        );
      }

      // Inner image parallax cleanly synced inside the horizontal timeline (never clips or vanishes!)
      const innerImages = section.querySelectorAll<HTMLElement>('[data-inner-parallax]');
      if (innerImages.length > 0) {
        tl.fromTo(
          innerImages,
          { xPercent: -5, scale: 1.09 },
          {
            xPercent: 5,
            scale: 1.09,
            ease: 'none',
          },
          0
        );
      }

      return () => {
        horizontalTriggerRef.current = null;
        tl.kill();
      };
    });

    return () => mm.revert();
  }, [reduced, isDesktop]);

  const jumpToMachine = useCallback((idx: number) => {
    const st = horizontalTriggerRef.current;
    if (!st || ATM_MACHINES.length <= 1) return;
    const progress = idx / (ATM_MACHINES.length - 1);
    const targetY = st.start + (st.end - st.start) * progress;
    scrollToPosition(targetY);
  }, []);

  const handleQuoteForMachine = useCallback(
    (modelName: string) => {
      setSelectedMachine(modelName);
      setSearchParams({ model: modelName }, { replace: true });
      scrollToPosition('#quote-form', { offset: -96 });
    },
    [setSearchParams]
  );

  return (
    <div ref={pageRef} className="relative bg-background text-foreground">
      {/* =====================================================================
          1. HERO — Full-bleed Scrubbed Zoom-Out (1.12 -> 1)
         ===================================================================== */}
      <section
        ref={heroSectionRef}
        aria-label="Certified Canadian commercial ATM fleet"
        className="relative flex min-h-[84vh] w-full items-center overflow-hidden bg-slate-950 pt-[124px] pb-20"
      >
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          <div ref={heroBgRef} className="h-full w-full will-change-transform">
            <img
              src={heroCanadaImg}
              alt="Ontario commercial retail corridor served by Smart Access Solution ATM fleet"
              width={1920}
              height={1080}
              loading="eager"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-slate-950/92 via-slate-950/76 to-slate-950/48"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-slate-950/35"
          />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-6">
            <motion.div
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.92 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: DURATION.base, ease: EASE.backOut }}
            >
              <span className="glass-pill-red border-red-400/35 bg-red-500/20 text-red-100 font-heading text-xs font-bold tracking-[0.1em]">
                🍁 Certified Canadian Commercial ATM Fleet
              </span>
            </motion.div>

            <SplitText
              as="h1"
              type="chars"
              trigger="mount"
              delay={0.08}
              stagger={0.022}
              text="Engineered Hardware Built for Non-Stop Ontario Cash Flow"
              className="font-heading text-3xl sm:text-5xl lg:text-[3.5rem] font-black leading-[1.08] tracking-tight text-white"
            />

            <SplitText
              as="p"
              type="words"
              trigger="mount"
              delay={0.28}
              stagger={0.03}
              text="Every Nautilus Hyosung terminal we deploy is Interac®-certified, EMV contactless ready, and backed by 24/7 Ontario field service."
              className="max-w-2xl text-base sm:text-lg leading-relaxed text-slate-200/95 font-body"
            />

            <motion.div
              initial="hidden"
              animate="visible"
              variants={{
                hidden: { opacity: 0 },
                visible: {
                  opacity: 1,
                  transition: { delayChildren: 0.45, staggerChildren: STAGGER.cards },
                },
              }}
              className="flex flex-wrap items-center gap-4 pt-2"
            >
              <motion.div
                variants={{
                  hidden: reduced ? { opacity: 0 } : { opacity: 0, y: 18 },
                  visible: {
                    opacity: 1,
                    y: 0,
                    transition: { duration: DURATION.base, ease: EASE.expoOut },
                  },
                }}
              >
                <Magnetic maxDistance={10}>
                  <button
                    type="button"
                    onClick={() => scrollToPosition('#quote-form', { offset: -96 })}
                    className="group inline-flex items-center gap-2.5 rounded-full bg-emerald-500 px-7 py-3.5 font-heading text-sm font-extrabold text-slate-950 shadow-xl shadow-emerald-500/25 transition-all duration-200 hover:bg-emerald-400 whitespace-nowrap cursor-pointer"
                  >
                    <span>Request a Quote</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </button>
                </Magnetic>
              </motion.div>

              <motion.div
                variants={{
                  hidden: reduced ? { opacity: 0 } : { opacity: 0, y: 18 },
                  visible: {
                    opacity: 1,
                    y: 0,
                    transition: { duration: DURATION.base, ease: EASE.expoOut },
                  },
                }}
              >
                <Magnetic maxDistance={10}>
                  <a
                    href="tel:+18449399378"
                    className="inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-white/10 px-6 py-3.5 font-heading text-sm font-bold text-white backdrop-blur-md transition-all duration-200 hover:border-emerald-400/60 hover:bg-white/20 whitespace-nowrap"
                  >
                    <Phone className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                    <span className="tabular-nums">Call 1-844-939-9378</span>
                  </a>
                </Magnetic>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. HARDWARE SHOWCASE — 3 Machines
             Desktop (lg+): Full-card visible down to bottom, THEN pinned horizontal glide
             Mobile (< lg): Staggered vertical stack (no pinning)
         ===================================================================== */}
      <section
        ref={pinSectionRef}
        aria-labelledby="hardware-fleet-heading"
        className="relative overflow-x-clip bg-slate-50 border-b border-slate-200/80 py-14 lg:min-h-screen lg:flex lg:flex-col lg:justify-center lg:pt-[88px] lg:pb-8"
      >
        <div aria-hidden="true" className="mesh-pattern pointer-events-none absolute inset-0 opacity-50" />

        {/* Compact Top Header + Single-Row Tabs + Emerald Progress Rail */}
        <div className="relative z-20 mx-auto w-full max-w-7xl shrink-0 px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="font-heading text-[11px] font-bold uppercase tracking-[0.22em] text-emerald-700">
                Commercial ATM Lineup
              </p>
              <SplitText
                id="hardware-fleet-heading"
                as="h2"
                type="words"
                trigger="scroll"
                text="Three Flagship Nautilus Hyosung Models"
                className="mt-1 font-heading text-2xl sm:text-3xl font-extrabold leading-[1.12] tracking-tight text-slate-900"
              />
            </div>

            {isDesktop && !reduced && (
              <div
                className="flex shrink-0 flex-nowrap items-center gap-1.5 rounded-full border border-slate-200 bg-white/95 p-1 shadow-xs backdrop-blur-md"
                role="tablist"
                aria-label="ATM hardware models"
              >
                {ATM_MACHINES.map((machine, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={machine.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => jumpToMachine(idx)}
                      className={cn(
                        'relative inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-heading text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0',
                        isActive ? 'text-white' : 'text-slate-600 hover:text-slate-900'
                      )}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="machine-active-pill"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-full bg-emerald-600 shadow-sm shadow-emerald-600/30"
                        />
                      )}
                      <span className="relative z-10 tabular-nums opacity-80">
                        {machine.number}
                      </span>
                      <span className="relative z-10">{machine.shortName}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {isDesktop && !reduced && (
            <div className="mt-3.5 flex items-center gap-4">
              <span className="font-heading text-xs font-extrabold text-emerald-700 tabular-nums whitespace-nowrap">
                0{activeIndex + 1} / 0{ATM_MACHINES.length}
              </span>
              <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-slate-200">
                <div
                  ref={progressFillRef}
                  className="h-full w-full origin-left bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-400 shadow-[0_0_10px_rgba(16,185,129,0.5)]"
                  style={{ transform: 'scaleX(0)' }}
                />
              </div>
              <span className="font-heading text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 whitespace-nowrap">
                Scroll Horizontally →
              </span>
            </div>
          )}
        </div>

        {/* Horizontal Track (lg+) / Staggered Vertical Stack (< lg) */}
        <div className="relative z-10 mt-5 overflow-x-clip py-2">
          <div
            ref={trackRef}
            className={cn(
              isDesktop && !reduced
                ? 'flex w-full items-stretch will-change-transform'
                : 'mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 sm:px-6 lg:px-8'
            )}
          >
            {ATM_MACHINES.map((machine, idx) => {
              // Reveal immediately once reached in horizontal glide (or always visible on reduced motion)
              const isCardRevealed = reduced || !isDesktop || idx <= maxVisitedIndex + 1;

              return (
                <div
                  key={machine.id}
                  className={cn(
                    'relative shrink-0',
                    isDesktop && !reduced ? 'w-full px-4 sm:px-6 lg:px-8' : 'w-full'
                  )}
                >
                  <motion.div
                    initial={!isDesktop && !reduced ? { opacity: 0, y: 28 } : undefined}
                    whileInView={!isDesktop && !reduced ? { opacity: 1, y: 0 } : undefined}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      duration: DURATION.base,
                      delay: idx * STAGGER.cards,
                      ease: EASE.expoOut,
                    }}
                    className="relative mx-auto w-full max-w-7xl"
                  >
                    {/* Ghost Number (01 / 02 / 03) parallaxing independently behind the card */}
                    <span
                      data-ghost-num
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-8 right-2 lg:-top-10 lg:right-6 z-0 select-none font-heading text-[8rem] lg:text-[11rem] font-black leading-none tracking-tighter text-slate-900/[0.055] will-change-transform"
                    >
                      {machine.number}
                    </span>

                    <HoverTilt maxTilt={4} className="relative z-10">
                      <article
                        data-cursor="view"
                        className="glass-panel glass-card-interactive grid grid-cols-1 overflow-hidden rounded-[1.5rem] lg:grid-cols-12 shadow-[0_24px_60px_-28px_rgba(15,23,42,0.14)]"
                      >
                        {/* Left Visual Frame: Always crisp & decoded, inner parallax synced cleanly */}
                        <div className="relative flex items-center justify-center overflow-hidden bg-slate-100 p-3 sm:p-4 lg:col-span-5">
                          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-200/50 lg:aspect-auto lg:h-[390px]">
                            {isDesktop && !reduced ? (
                              <motion.div
                                initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
                                animate={
                                  isCardRevealed
                                    ? { clipPath: 'inset(0% 0% 0% 0%)' }
                                    : { clipPath: 'inset(100% 0% 0% 0%)' }
                                }
                                transition={{ duration: DURATION.slow, ease: EASE.maskEase }}
                                className="h-full w-full overflow-hidden"
                              >
                                <div
                                  data-inner-parallax
                                  className="h-full w-full will-change-transform"
                                >
                                  <img
                                    src={machine.image}
                                    alt={machine.imageAlt}
                                    width={1200}
                                    height={900}
                                    loading="eager"
                                    referrerPolicy="no-referrer"
                                    style={
                                      machine.imagePosition
                                        ? { objectPosition: machine.imagePosition }
                                        : undefined
                                    }
                                    className="h-full w-full object-cover"
                                  />
                                </div>
                              </motion.div>
                            ) : (
                              <MaskReveal direction="up" className="h-full w-full">
                                <Parallax speed={0.15} scale={1.06} className="h-full w-full">
                                  <img
                                    src={machine.image}
                                    alt={machine.imageAlt}
                                    width={1200}
                                    height={900}
                                    loading="eager"
                                    referrerPolicy="no-referrer"
                                    style={
                                      machine.imagePosition
                                        ? { objectPosition: machine.imagePosition }
                                        : undefined
                                    }
                                    className="h-full w-full object-cover"
                                  />
                                </Parallax>
                              </MaskReveal>
                            )}

                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-transparent"
                            />
                            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                              <span className="rounded-full bg-slate-950/80 border border-white/15 px-3 py-1 font-heading text-[11px] font-bold text-white backdrop-blur-md">
                                Model {machine.number} · {machine.shortName}
                              </span>
                              <span className="rounded-full bg-emerald-500/25 border border-emerald-400/40 px-2.5 py-1 font-heading text-[11px] font-bold text-emerald-100 backdrop-blur-md">
                                In Stock · ON
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Right Spec Breakdown — Compact 2-column grid so full card + CTA fits cleanly on every viewport */}
                        <div className="flex flex-col justify-between p-5 sm:p-6 lg:col-span-7 lg:p-7">
                          <div>
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-heading text-[11px] font-extrabold uppercase tracking-[0.18em] text-emerald-700 tabular-nums">
                                Fleet {machine.number} · Commercial Series
                              </span>
                              <span className="text-xs font-medium text-muted-foreground">
                                {machine.idealFor}
                              </span>
                            </div>

                            <h3 className="mt-1.5 font-heading text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900">
                              {machine.name}
                            </h3>
                            <p className="mt-1 text-xs sm:text-sm leading-relaxed text-slate-600">
                              {machine.tagline}
                            </p>

                            {/* 2-Column Compact Spec Rows revealing line-by-line (.08s stagger) */}
                            <dl className="mt-4 grid grid-cols-1 gap-x-6 gap-y-2 border-y border-slate-200/80 py-3 sm:grid-cols-2">
                              {machine.specs.map((row, rIdx) => (
                                <motion.div
                                  key={row.label}
                                  initial={reduced ? { opacity: 0 } : { opacity: 0, x: -10 }}
                                  animate={
                                    isCardRevealed
                                      ? { opacity: 1, x: 0 }
                                      : { opacity: 0, x: -10 }
                                  }
                                  transition={{
                                    duration: DURATION.fast,
                                    delay: reduced ? 0 : rIdx * 0.08,
                                    ease: EASE.expoOut,
                                  }}
                                  className="flex items-baseline justify-between gap-2 border-b border-slate-100 pb-1.5 last:border-b-0 sm:[&:nth-last-child(-n+2)]:border-b-0 sm:[&:nth-last-child(-n+2)]:pb-0 text-xs"
                                >
                                  <dt className="text-muted-foreground shrink-0">{row.label}</dt>
                                  <dd className="font-heading font-semibold text-slate-900 text-right">
                                    {row.value}
                                  </dd>
                                </motion.div>
                              ))}
                            </dl>
                          </div>

                          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                            <span className="text-xs font-medium text-slate-500">
                              Free Placement · Merchant Cash Load · Outright Purchase
                            </span>

                            <Magnetic maxDistance={8}>
                              <button
                                type="button"
                                onClick={() => handleQuoteForMachine(machine.name)}
                                className="group inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 font-heading text-xs sm:text-sm font-bold text-white shadow-sm shadow-emerald-700/20 transition-all duration-200 hover:bg-emerald-700 whitespace-nowrap cursor-pointer"
                              >
                                <span>Quote {machine.shortName}</span>
                                <ArrowRight
                                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                                  aria-hidden="true"
                                />
                              </button>
                            </Magnetic>
                          </div>
                        </div>
                      </article>
                    </HoverTilt>
                  </motion.div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          3. HARDWARE SPEC COMPARISON TABLE — Clip-Path Row Wipe + Sticky Header + Counter
         ===================================================================== */}
      <section
        aria-labelledby="spec-comparison-heading"
        className="relative bg-white py-20 sm:py-28 border-b border-slate-200/80"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="font-heading text-xs font-bold uppercase tracking-[0.22em] text-emerald-700">
                Side-by-Side Technical Matrix
              </p>
              <SplitText
                id="spec-comparison-heading"
                as="h2"
                type="words"
                trigger="scroll"
                text="Compare Commercial ATM Specifications"
                className="mt-2 font-heading text-3xl sm:text-4xl font-extrabold leading-[1.12] tracking-tight text-slate-900"
              />
            </div>

            <p className="max-w-md text-sm sm:text-base text-slate-600">
              Match vault capacity, dispenser scale, and touchscreen ergonomics to your venue&apos;s
              daily withdrawal volume.
            </p>
          </div>

          <div className="glass-panel overflow-hidden rounded-3xl shadow-[0_20px_50px_-24px_rgba(15,23,42,0.1)]">
            <div className="max-h-[540px] overflow-auto">
              <table className="w-full min-w-[720px] border-collapse text-left">
                <thead className="sticky top-0 z-20 bg-slate-900 text-white shadow-sm">
                  <tr>
                    <th
                      scope="col"
                      className="px-6 py-4 font-heading text-xs font-bold uppercase tracking-[0.16em] text-slate-300"
                    >
                      Specification
                    </th>
                    <th scope="col" className="px-6 py-4 font-heading text-sm font-extrabold">
                      Hyosung Halo II
                    </th>
                    <th scope="col" className="px-6 py-4 font-heading text-sm font-extrabold">
                      Hyosung 2700 CE
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-4 font-heading text-sm font-extrabold text-emerald-300"
                    >
                      Hyosung Force MX2800SE
                    </th>
                  </tr>
                </thead>
                <tbody
                  ref={specTableBodyRef}
                  className="divide-y divide-slate-200/80 bg-white text-sm"
                >
                  {COMPARISON_ROWS.map((row, idx) => (
                    <motion.tr
                      key={row.spec}
                      initial={
                        reduced
                          ? { opacity: 0 }
                          : { clipPath: 'inset(0% 100% 0% 0%)', opacity: 0.7 }
                      }
                      animate={
                        specTableInView
                          ? reduced
                            ? { opacity: 1 }
                            : { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }
                          : reduced
                            ? { opacity: 0 }
                            : { clipPath: 'inset(0% 100% 0% 0%)', opacity: 0.7 }
                      }
                      transition={{
                        duration: DURATION.base,
                        delay: reduced ? 0 : idx * 0.06,
                        ease: EASE.maskEase,
                      }}
                      className="transition-colors hover:bg-emerald-50/45"
                    >
                      <th
                        scope="row"
                        className="px-6 py-4 font-medium text-muted-foreground whitespace-nowrap"
                      >
                        {row.spec}
                      </th>

                      {[row.halo, row.ce2700, row.force].map((cell, cIdx) => (
                        <td
                          key={`${row.spec}-${cIdx}`}
                          className={cn(
                            'px-6 py-4 font-heading font-semibold text-slate-900 tabular-nums',
                            cIdx === 2 && 'bg-emerald-50/35'
                          )}
                        >
                          {cell.counter ? (
                            <Counter
                              value={cell.counter.value}
                              suffix={cell.counter.suffix}
                              useGrouping={cell.counter.useGrouping}
                              duration={DURATION.slow}
                            />
                          ) : (
                            cell.text
                          )}
                        </td>
                      ))}
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col items-start justify-between gap-4 border-t border-slate-200 bg-slate-50/90 px-6 py-4 sm:flex-row sm:items-center">
              <span className="glass-pill-red font-heading text-xs">
                🍁 100% Canadian Owned
              </span>
              <p className="text-xs text-slate-600">
                All terminals ship pre-programmed for Interac® &amp; EMV compliance across Ontario.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          4. COMPLIANCE STRIP — Stagger-Revealing Glass Pills
         ===================================================================== */}
      <section
        aria-label="Network security and regulatory compliance"
        className="relative bg-background py-14"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-center gap-3.5 sm:gap-4">
            {COMPLIANCE_PILLS.map((pill, idx) => {
              const Icon = pill.icon;
              return (
                <motion.div
                  key={pill.label}
                  initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.94 }}
                  whileInView={reduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, amount: 0.35 }}
                  transition={{
                    duration: DURATION.base,
                    delay: reduced ? 0 : idx * STAGGER.cards,
                    ease: EASE.expoOut,
                  }}
                  className={cn(
                    pill.variant === 'emerald' ? 'glass-pill-emerald' : 'glass-pill',
                    'px-5 py-2.5 font-heading text-xs sm:text-sm'
                  )}
                >
                  <Icon
                    className={cn(
                      'h-4 w-4 shrink-0',
                      pill.variant === 'emerald' ? 'text-emerald-700' : 'text-slate-600'
                    )}
                    aria-hidden="true"
                  />
                  <span>{pill.label}</span>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          5. QUOTE FORM — #quote-form (Shared Component + Machine Model Selector)
         ===================================================================== */}
      <QuoteRequestSection
        id="quote-form"
        kicker="Hardware & Placement Proposal"
        heading="Request Pricing for Your Ontario Venue"
        description="Select your preferred Nautilus Hyosung terminal and placement tier. Our Scarborough, Mississauga, and Timmins specialists deliver within 48 hours of site approval."
        selectedMachine={selectedMachine}
        showMachineSelect
        onMachineChange={(model) => {
          setSelectedMachine(model);
          setSearchParams({ model }, { replace: true });
        }}
      />
    </div>
  );
};

export default ATMMachinesPage;
