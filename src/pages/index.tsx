import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  Building2,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  CreditCard,
  Lock,
  ShieldCheck,
  Wifi,
} from 'lucide-react';

import heroCanadaImg from '@/assets/hero-slider-canada.jpg';
import slider1Img from '@/assets/slider-1.png';
import slider2Img from '@/assets/slider-2.png';
import slider3Img from '@/assets/slider-3.png';
import atmTurnkeyImg from '@/assets/atm.png';
import hyosungForceImg from '@/assets/Nautilus-Hyosung-Force.png';
import atmMachine1Img from '@/assets/atm-machine-1.jpg';
import ontarioShowcaseImg from '@/assets/atm-machines-rental-ontario.png';

import {
  Counter,
  HoverTilt,
  Magnetic,
  Marquee,
  MaskReveal,
  Parallax,
  ScrollScrubText,
  SplitText,
} from '@/components/motion';
import {
  HorizontalProgramsStage,
  type RevenueProgramItem,
} from '@/components/home/HorizontalProgramsStage';
import {
  RevenueSimulator,
  type RevenueEstimatePayload,
} from '@/components/home/RevenueSimulator';
import { OntarioHubRadar } from '@/components/home/OntarioHubRadar';
import { DeploymentTimeline } from '@/components/home/DeploymentTimeline';
import { QuoteRequestSection } from '@/components/QuoteRequestSection';
import { scrollToPosition, subscribeLenisScroll } from '@/lib/lenis';
import { DURATION, EASE, STAGGER, useReducedMotion } from '@/lib/motion';
import { cn } from '@/lib/utils';

const SLIDE_DURATION_MS = 6000;

interface HeroSlide {
  id: string;
  code: string;
  badge: string;
  badgeVariant: 'canada' | 'emerald';
  headline: string;
  subtitle: string;
  primaryCta: string;
  secondaryCta: string;
  image: string;
  previewImage: string;
  previewCaption: string;
  previewStat: string;
  imageAlt: string;
  objectPosition: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'ontario-leader',
    code: '01',
    badge: '🍁 #1 ATM OPERATOR IN ONTARIO, CANADA',
    badgeVariant: 'canada',
    headline: 'Ontario’s Premier ATM Placement & Cash Partner',
    subtitle:
      'Turnkey ATM installation, insured cash management, and 24/7 province-wide servicing for retail, hospitality, and commercial venues since 2007.',
    primaryCta: 'Request Free Placement',
    secondaryCta: 'Simulate Your Revenue',
    image: heroCanadaImg,
    previewImage: atmTurnkeyImg,
    previewCaption: 'Turnkey Placement · $0 Hardware Cost',
    previewStat: '99.8% Uptime',
    imageAlt: 'Downtown Toronto financial corridor with illuminated retail ATM vestibule at dusk',
    objectPosition: 'center center',
  },
  {
    id: 'turnkey-revenue',
    code: '02',
    badge: 'INTERAC® & EMV CONTACTLESS READY',
    badgeVariant: 'emerald',
    headline: 'Zero-Cost Hardware. Monthly Surcharge Revenue.',
    subtitle:
      'We supply, bolt, stock, and maintain commercial Hyosung ATMs at zero capital outlay — driving on-site cash spend and recurring passive income.',
    primaryCta: 'Model Monthly Payout',
    secondaryCta: 'Compare 3 Programs',
    image: slider2Img,
    previewImage: hyosungForceImg,
    previewCaption: 'Nautilus Hyosung Force · EMV Tap',
    previewStat: 'Up to 100% Share',
    imageAlt: 'Modern Ontario boutique market interior featuring a freestanding stainless retail ATM',
    objectPosition: 'center center',
  },
  {
    id: 'ontario-network',
    code: '03',
    badge: '🇨🇦 OVER 10,000+ ATMS DEPLOYED',
    badgeVariant: 'canada',
    headline: 'Three Ontario Hubs. Rapid 24/7 Dispatch.',
    subtitle:
      'Operated locally from Scarborough, Mississauga, and Timmins with real-time wireless vault telemetry and certified technicians on call.',
    primaryCta: 'Partner With SAS',
    secondaryCta: 'Explore Dispatch Map',
    image: slider3Img,
    previewImage: ontarioShowcaseImg,
    previewCaption: 'East GTA · West GTA · Northern ON',
    previewStat: '3 Dispatch Hubs',
    imageAlt: 'Smart Access Solution Ontario commercial logistics and cash operations centre at golden hour',
    objectPosition: 'center center',
  },
  {
    id: 'pci-security',
    code: '04',
    badge: 'LEVEL 1 PCI-PTS · UL-291 VAULTS',
    badgeVariant: 'emerald',
    headline: 'Bank-Grade Security Built for Modern Retail',
    subtitle:
      'Encrypted stainless PIN pads, EMV chip and contactless tap readers, and armoured replenishment engineered for uninterrupted 99.8% uptime.',
    primaryCta: 'Get a Custom Quote',
    secondaryCta: 'Compare Programs',
    image: slider1Img,
    previewImage: atmMachine1Img,
    previewCaption: 'UL-291 Vault · PCI-PTS Encrypted',
    previewStat: 'Insured Cash',
    imageAlt: 'Architectural glass vestibule with emerald accent illumination in Ontario business district',
    objectPosition: 'right top',
  },
];

const KINETIC_MARQUEE_WORDS = [
  { text: 'INTERAC® MEMBER', solid: false },
  { text: '10,000+ DEPLOYED', solid: true },
  { text: 'LEVEL 1 PCI-PTS', solid: false },
  { text: 'UL-291 VAULTS', solid: true },
  { text: 'EMV CHIP & TAP', solid: false },
  { text: '24/7 ONTARIO DISPATCH', solid: true },
] as const;

const TRUST_ITEMS = [
  { label: 'Interac® Member Network', icon: CreditCard, accent: 'emerald' },
  { label: 'Level 1 PCI-PTS Certified', icon: ShieldCheck, accent: 'default' },
  { label: 'EMV Chip & Contactless Tap', icon: Wifi, accent: 'emerald' },
  { label: 'UL-291 Business-Hour Vaults', icon: Lock, accent: 'default' },
  { label: '100% Canadian Owned & Operated', icon: Building2, accent: 'emerald' },
  { label: '24/7 Live Technical Dispatch', icon: Clock, accent: 'default' },
] as const;

const REVENUE_PROGRAMS: RevenueProgramItem[] = [
  {
    id: 'turnkey-placement',
    number: '01',
    shortLabel: 'Turnkey Placement',
    metricTag: '$0 Capital Outlay',
    title: 'Turnkey Free Placement',
    subtitle: 'Zero upfront cost · Fully managed by SAS',
    description:
      'Ideal for high-traffic retail stores, hotels, bars, and transit hubs that want hands-off surcharge income without tying up working capital.',
    image: atmTurnkeyImg,
    imageAlt: 'Modern matte-black and brushed stainless retail ATM on architectural concrete plinth',
    highlights: [
      'Free commercial ATM delivery, anchoring & wireless setup',
      '100% insured cash loading & armored vault replenishment',
      '24/7 live telemetry, receipt paper & on-site maintenance included',
    ],
    revenueNote: 'Monthly automated surcharge revenue share direct to your business account.',
    ctaLabel: 'Select Turnkey Placement',
    selectValue: 'Turnkey Free Placement',
  },
  {
    id: 'merchant-cash-load',
    number: '02',
    shortLabel: 'Merchant Cash Load',
    metricTag: 'Up to 80% Share',
    title: 'Merchant Cash Load',
    subtitle: 'Higher commission share · Store-funded vault',
    description:
      'Recycle your daily register cash directly into your ATM vault to capture a substantially larger share of every surcharge fee while cutting bank deposit trips.',
    image: hyosungForceImg,
    imageAlt: 'Nautilus Hyosung Force stainless and obsidian freestanding ATM in emerald-lit alcove',
    highlights: [
      'Hardware, installation & Interac® processing supplied by SAS',
      'Next-business-day direct electronic settlement for dispensed cash',
      'Real-time online portal with low-cash alerts & monthly statements',
    ],
    revenueNote: 'Capture up to 80% of surcharge revenue with zero equipment purchase cost.',
    ctaLabel: 'Choose Cash-Load Program',
    selectValue: 'Merchant Cash Load',
  },
  {
    id: 'own-atm',
    number: '03',
    shortLabel: 'Own ATM (100%)',
    metricTag: '100% Surcharge Kept',
    title: 'Own ATM & Keep 100%',
    subtitle: 'Full hardware ownership · Maximum ROI',
    description:
      'Purchase a brand-new EMV chip and contactless ATM outright with wholesale Canadian processing and keep every dollar of customer surcharge fees.',
    image: atmMachine1Img,
    imageAlt: 'Close-up architectural view of commercial EMV contactless ATM terminal',
    imagePosition: 'center 25%',
    highlights: [
      'Direct distributor pricing on Nautilus Hyosung & Genmega models',
      'Keep 100% of your surcharge revenue with transparent processing',
      'Full factory warranty backed by Ontario field technicians',
    ],
    revenueNote: 'Typical payback window of 6–10 months in qualified Ontario venues.',
    ctaLabel: 'Request Purchase Pricing',
    selectValue: 'Own ATM & Keep 100%',
  },
];

const SHOWCASE_PILLS = [
  '🍁 Ontario ATM Network Operations',
  '🇨🇦 Official Service Provider',
  'Active in GTA & Beyond',
] as const;

export const HomePage: React.FC = () => {
  const reduced = useReducedMotion();

  /* =========================================================
     1. Hero Slider + Scroll-Driven Cinema Frame Morph
     ========================================================= */
  const [activeSlide, setActiveSlide] = useState(0);
  const [isHeroHovered, setIsHeroHovered] = useState(false);
  const [slideProgress, setSlideProgress] = useState(0);
  const [scrollCueVisible, setScrollCueVisible] = useState(true);
  const [tapPingCount, setTapPingCount] = useState(0);
  const [tapToastActive, setTapToastActive] = useState(false);

  const triggerTapDemo = () => {
    setTapPingCount((c) => c + 1);
    setTapToastActive(true);
    window.setTimeout(() => setTapToastActive(false), 1800);
  };

  const heroOuterRef = useRef<HTMLElement | null>(null);
  const heroFrameRef = useRef<HTMLDivElement | null>(null);
  const heroParallaxRef = useRef<HTMLDivElement | null>(null);
  const heroDarkenRef = useRef<HTMLDivElement | null>(null);

  const progressRef = useRef(0);
  const lastFrameRef = useRef<number | null>(null);

  const goToSlide = useCallback((nextIndex: number) => {
    const normalized = (nextIndex + HERO_SLIDES.length) % HERO_SLIDES.length;
    setActiveSlide(normalized);
    progressRef.current = 0;
    setSlideProgress(0);
    lastFrameRef.current = null;
  }, []);

  useEffect(() => {
    if (reduced) {
      setSlideProgress(1);
      return;
    }

    let rafId = 0;
    const tick = (now: number) => {
      if (isHeroHovered) {
        lastFrameRef.current = now;
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      if (lastFrameRef.current === null) {
        lastFrameRef.current = now;
      }

      const delta = now - lastFrameRef.current;
      lastFrameRef.current = now;

      const nextProgress = progressRef.current + delta / SLIDE_DURATION_MS;
      if (nextProgress >= 1) {
        progressRef.current = 0;
        setSlideProgress(0);
        setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
      } else {
        progressRef.current = nextProgress;
        setSlideProgress(nextProgress);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isHeroHovered, reduced]);

  useEffect(() => {
    const unsubscribe = subscribeLenisScroll(({ progress, scroll }) => {
      setScrollCueVisible(progress < 0.1 && scroll < 260);
    });
    return unsubscribe;
  }, []);

  // Scroll-away Cinema Scale-Down (Apple/Awwwards Reel Frame) + Parallax + Darkening Scrim
  useEffect(() => {
    if (
      reduced ||
      !heroOuterRef.current ||
      !heroFrameRef.current ||
      !heroParallaxRef.current ||
      !heroDarkenRef.current
    ) {
      return;
    }

    const ctx = gsap.context(() => {
      // Morph the whole hero into a rounded cinema frame as you scroll away
      gsap.to(heroFrameRef.current, {
        scale: 0.94,
        borderRadius: '32px',
        ease: 'none',
        scrollTrigger: {
          trigger: heroOuterRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });

      gsap.to(heroParallaxRef.current, {
        yPercent: -18,
        ease: 'none',
        scrollTrigger: {
          trigger: heroOuterRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });

      gsap.fromTo(
        heroDarkenRef.current,
        { opacity: 0 },
        {
          opacity: 0.72,
          ease: 'none',
          scrollTrigger: {
            trigger: heroOuterRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    }, heroOuterRef);

    return () => ctx.revert();
  }, [reduced]);

  /* =========================================================
     Quote Request Pre-Selection State (synced to shared QuoteRequestSection)
     ========================================================= */
  const [selectedProgram, setSelectedProgram] = useState<string>('Turnkey Free Placement');
  const [prefilledNotes, setPrefilledNotes] = useState<string>('');

  const handleSelectProgram = useCallback((programName: string) => {
    setSelectedProgram(programName);
    scrollToPosition('#quote-form', { offset: -96 });
  }, []);

  const handleLockEstimate = useCallback((payload: RevenueEstimatePayload) => {
    setSelectedProgram(payload.program);
    setPrefilledNotes(
      `Estimated ~${payload.dailyTx} daily withdrawals at $${payload.surcharge.toFixed(2)} surcharge (~$${payload.monthlyIncome.toLocaleString('en-CA')}/mo projected).`
    );
    scrollToPosition('#quote-form', { offset: -96 });
  }, []);

  const currentSlide = HERO_SLIDES[activeSlide];

  return (
    <div className="relative">
      {/* =====================================================================
          1. CINEMA-FRAMED EDITORIAL HERO — Scroll Scale-Morph + 3D Preview Stage
         ===================================================================== */}
      <section
        ref={heroOuterRef}
        aria-label="Smart Access Solution featured showcase"
        onMouseEnter={() => setIsHeroHovered(true)}
        onMouseLeave={() => setIsHeroHovered(false)}
        className="relative bg-background"
      >
        <div
          ref={heroFrameRef}
          className="relative min-h-[95vh] w-full overflow-hidden bg-slate-950 pt-[112px] origin-top will-change-transform"
        >
          <div
            ref={heroParallaxRef}
            className="relative flex min-h-[calc(95vh-112px)] w-full flex-col justify-between"
          >
            {/* Background Image Stack with Crossfade + Ken Burns (1.08 -> 1) */}
            <div className="pointer-events-none absolute -inset-x-0 -top-[112px] bottom-0 z-0 overflow-hidden">
              <AnimatePresence mode="sync">
                <motion.div
                  key={currentSlide.id}
                  initial={reduced ? { opacity: 1 } : { opacity: 0.45, scale: 1.08 }}
                  animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{
                    opacity: { duration: DURATION.slow, ease: EASE.expoOut },
                    scale: { duration: SLIDE_DURATION_MS / 1000, ease: [0.16, 1, 0.3, 1] },
                  }}
                  className="absolute inset-0 will-change-transform"
                >
                  <img
                    src={currentSlide.image}
                    alt={currentSlide.imageAlt}
                    width={1920}
                    height={1080}
                    loading="eager"
                    referrerPolicy="no-referrer"
                    style={{ objectPosition: currentSlide.objectPosition }}
                    className="h-full w-full object-cover"
                  />
                </motion.div>
              </AnimatePresence>

              {/* Editorial Contrast Scrims + Subtle Emerald Laser Grid */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-slate-950/92 via-slate-950/75 to-slate-950/45"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-slate-950/35"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 opacity-[0.06]"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, #34d399 1px, transparent 1px), linear-gradient(to bottom, #34d399 1px, transparent 1px)',
                  backgroundSize: '64px 64px',
                }}
              />
            </div>

            {/* Scroll-Away --hero-overlay Darkening Layer */}
            <div
              ref={heroDarkenRef}
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-0 -top-[112px] bottom-0 z-20 opacity-0"
              style={{ backgroundColor: 'hsl(var(--hero-overlay))' }}
            />

            {/* Asymmetric Split Cinema Stage: Left Headline + Right 3D Floating Hardware Card */}
            <div className="relative z-10 mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-16">
              {/* Left Kinetic Editorial Column */}
              <div className="lg:col-span-7">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentSlide.id}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    className="space-y-6"
                  >
                    <motion.div
                      variants={{
                        hidden: reduced ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.92 },
                        visible: {
                          opacity: 1,
                          y: 0,
                          scale: 1,
                          transition: { duration: DURATION.base, ease: EASE.backOut },
                        },
                        exit: { opacity: 0, y: -8, transition: { duration: 0.22 } },
                      }}
                    >
                      <span
                        className={cn(
                          'inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-heading text-xs font-bold tracking-[0.12em] backdrop-blur-md border',
                          currentSlide.badgeVariant === 'canada'
                            ? 'bg-red-500/20 text-red-100 border-red-400/35'
                            : 'bg-emerald-500/20 text-emerald-100 border-emerald-400/35'
                        )}
                      >
                        {currentSlide.badge}
                      </span>
                    </motion.div>

                    <SplitText
                      key={`headline-${currentSlide.id}`}
                      as="h1"
                      type="words"
                      trigger="mount"
                      delay={0.08}
                      stagger={0.055}
                      text={currentSlide.headline}
                      className="font-heading text-3xl sm:text-5xl lg:text-[3.65rem] font-black leading-[1.06] tracking-tight text-white"
                    />

                    <motion.p
                      variants={{
                        hidden: reduced ? { opacity: 0 } : { opacity: 0, y: 18 },
                        visible: {
                          opacity: 1,
                          y: 0,
                          transition: { duration: DURATION.base, delay: 0.26, ease: EASE.expoOut },
                        },
                        exit: { opacity: 0, transition: { duration: 0.2 } },
                      }}
                      className="max-w-xl text-base sm:text-lg leading-relaxed text-slate-200/90"
                    >
                      {currentSlide.subtitle}
                    </motion.p>

                    <motion.div
                      variants={{
                        hidden: { opacity: 0 },
                        visible: {
                          opacity: 1,
                          transition: { delayChildren: 0.36, staggerChildren: 0.12 },
                        },
                        exit: { opacity: 0, transition: { duration: 0.2 } },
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
                            <span>{currentSlide.primaryCta}</span>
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
                        <button
                          type="button"
                          onClick={() => scrollToPosition('#revenue-simulator', { offset: -96 })}
                          className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-3.5 font-heading text-sm font-semibold text-white backdrop-blur-md transition-all duration-200 hover:bg-white/20 hover:border-emerald-400/50 whitespace-nowrap cursor-pointer"
                        >
                          <span>{currentSlide.secondaryCta}</span>
                        </button>
                      </motion.div>
                    </motion.div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Right 3D Tilting Showcase Shutter Frame with Interactive Tap Test (Desktop) */}
              <div className="hidden lg:block lg:col-span-5">
                <HoverTilt maxTilt={6}>
                  <div
                    data-cursor="view"
                    onClick={triggerTapDemo}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        triggerTapDemo();
                      }
                    }}
                    aria-label="Test contactless Interac tap transaction preview"
                    className="group relative overflow-hidden rounded-[1.75rem] border border-white/15 bg-slate-900/65 p-3 backdrop-blur-xl shadow-[0_32px_80px_-24px_rgba(0,0,0,0.75)] cursor-pointer"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-slate-950">
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={`preview-${currentSlide.id}`}
                          initial={
                            reduced
                              ? { opacity: 0 }
                              : { clipPath: 'inset(0% 0% 100% 0%)', scale: 1.1 }
                          }
                          animate={
                            reduced
                              ? { opacity: 1 }
                              : { clipPath: 'inset(0% 0% 0% 0%)', scale: 1 }
                          }
                          exit={
                            reduced
                              ? { opacity: 0 }
                              : { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.04 }
                          }
                          transition={{ duration: 0.72, ease: EASE.maskEase }}
                          className="h-full w-full"
                        >
                          <img
                            src={currentSlide.previewImage}
                            alt={currentSlide.previewCaption}
                            width={800}
                            height={600}
                            loading="eager"
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
                          />
                        </motion.div>
                      </AnimatePresence>

                      {/* Interactive Tap Ripple Feedback Toast */}
                      <AnimatePresence>
                        {tapToastActive && (
                          <motion.div
                            key={`tap-${tapPingCount}`}
                            initial={{ opacity: 0, y: -12, scale: 0.92 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -8, scale: 0.95 }}
                            transition={{ duration: 0.3, ease: EASE.backOut }}
                            className="absolute left-4 right-4 top-4 z-20 flex items-center justify-between rounded-xl border border-emerald-400/50 bg-slate-950/90 px-3.5 py-2.5 text-xs text-white shadow-lg shadow-emerald-500/20 backdrop-blur-md"
                          >
                            <span className="inline-flex items-center gap-2 font-heading font-bold text-emerald-300">
                              <Check className="h-3.5 w-3.5 stroke-[3]" aria-hidden="true" />
                              Interac® Tap Approved
                            </span>
                            <span className="font-heading font-extrabold text-white tabular-nums">
                              +$3.25 Earned
                            </span>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/85 via-transparent to-transparent"
                      />

                      <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
                        <div>
                          <span className="block font-heading text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-400">
                            Featured Spec · {currentSlide.code} · Click to Test Tap
                          </span>
                          <span className="mt-0.5 block font-heading text-sm font-bold text-white">
                            {currentSlide.previewCaption}
                          </span>
                        </div>
                        <span className="rounded-full bg-emerald-500/20 border border-emerald-400/40 px-3 py-1 font-heading text-xs font-extrabold text-emerald-200 backdrop-blur-md whitespace-nowrap">
                          {currentSlide.previewStat}
                        </span>
                      </div>
                    </div>
                  </div>
                </HoverTilt>
              </div>
            </div>

            {/* Hero Bottom Controls: 4 Progress Bars + Prev/Next + Vertical SCROLL Cue */}
            <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                <div className="w-full max-w-md space-y-2">
                  <div className="flex items-center justify-between text-xs font-heading font-semibold text-slate-300">
                    <span className="tabular-nums tracking-wider text-emerald-400">
                      0{activeSlide + 1} / 0{HERO_SLIDES.length}
                    </span>
                    <span className="truncate pl-4 text-slate-300/80">
                      {isHeroHovered ? 'Paused' : currentSlide.previewCaption}
                    </span>
                  </div>

                  <div className="grid grid-cols-4 gap-2" role="tablist" aria-label="Hero slides">
                    {HERO_SLIDES.map((slide, index) => {
                      const isCurrent = index === activeSlide;
                      const isCompleted = index < activeSlide;
                      const fillScale = isCurrent ? slideProgress : isCompleted ? 1 : 0;

                      return (
                        <button
                          key={slide.id}
                          type="button"
                          role="tab"
                          aria-selected={isCurrent}
                          aria-label={`View slide ${index + 1}: ${slide.headline}`}
                          onClick={() => goToSlide(index)}
                          className="group relative py-2 cursor-pointer focus-visible:rounded"
                        >
                          <span className="block h-[3px] w-full overflow-hidden rounded-full bg-white/25 transition-colors group-hover:bg-white/40">
                            <span
                              className="block h-full w-full origin-left rounded-full bg-emerald-400"
                              style={{ transform: `scaleX(${fillScale})` }}
                            />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-6 sm:justify-end">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => goToSlide(activeSlide - 1)}
                      aria-label="Previous slide"
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-slate-900/60 text-white backdrop-blur-md transition-colors hover:border-emerald-400 hover:bg-emerald-500 hover:text-slate-950 cursor-pointer"
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => goToSlide(activeSlide + 1)}
                      aria-label="Next slide"
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-slate-900/60 text-white backdrop-blur-md transition-colors hover:border-emerald-400 hover:bg-emerald-500 hover:text-slate-950 cursor-pointer"
                    >
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => scrollToPosition('#trust-strip', { offset: -80 })}
                    aria-label="Scroll to overview"
                    style={{
                      opacity: scrollCueVisible ? 1 : 0,
                      transform: scrollCueVisible ? 'translateY(0)' : 'translateY(10px)',
                      transition: `opacity 0.4s ${EASE.cssExpoOut}, transform 0.4s ${EASE.cssExpoOut}`,
                    }}
                    className={cn(
                      'hidden md:flex flex-col items-center gap-2 text-slate-200/90 hover:text-emerald-300 cursor-pointer',
                      !scrollCueVisible && 'pointer-events-none'
                    )}
                  >
                    <span className="font-heading text-[10px] font-bold tracking-[0.34em] [writing-mode:vertical-rl]">
                      SCROLL
                    </span>
                    <motion.span
                      animate={reduced ? undefined : { y: [0, 6, 0] }}
                      transition={{ duration: 1.8, repeat: Infinity, ease: EASE.sineInOut }}
                    >
                      <ChevronDown className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                    </motion.span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. DUAL-TRACK VELOCITY-SKEWED KINETIC TRUST STRIP
         ===================================================================== */}
      <section
        id="trust-strip"
        aria-label="Compliance and network credentials"
        className="relative z-10 space-y-5 border-b border-slate-200/80 bg-white/90 py-8 backdrop-blur-md overflow-hidden"
      >
        {/* Row 1: Monumental Kinetic Editorial Display Words (Left) */}
        <Marquee speed={32} direction="left" pauseOnHover>
          {KINETIC_MARQUEE_WORDS.map((item) => (
            <span
              key={item.text}
              className="inline-flex items-center gap-6 px-3 font-heading text-2xl sm:text-4xl font-black uppercase tracking-tight"
            >
              <span
                style={
                  item.solid
                    ? undefined
                    : {
                        color: 'transparent',
                        WebkitTextStroke: '1.25px #0f172a',
                      }
                }
                className={item.solid ? 'text-emerald-600' : ''}
              >
                {item.text}
              </span>
              <span aria-hidden="true" className="text-emerald-500/50 text-xl">
                ✦
              </span>
            </span>
          ))}
        </Marquee>

        {/* Row 2: Frosted Glass Compliance Pills (Opposing Direction Right) */}
        <Marquee speed={38} direction="right" pauseOnHover>
          {TRUST_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className={cn(
                  item.accent === 'emerald' ? 'glass-pill-emerald' : 'glass-pill',
                  'py-2 px-4 text-xs sm:text-sm font-heading'
                )}
              >
                <Icon
                  className={cn(
                    'h-4 w-4 shrink-0',
                    item.accent === 'emerald' ? 'text-emerald-700' : 'text-slate-600'
                  )}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </div>
            );
          })}
        </Marquee>
      </section>

      {/* =====================================================================
          3. SCROLL-SCRUBBED MANIFESTO + RADIAL-RING GLOWING STATS BAND
         ===================================================================== */}
      <section aria-label="Ontario ATM infrastructure manifesto and key metrics" className="relative py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Scroll-Scrubbed Word-by-Word Illumination Statement */}
          <div className="max-w-5xl">
            <p className="font-heading text-xs font-bold uppercase tracking-[0.22em] text-emerald-700">
              Built for Uninterrupted Cash Flow
            </p>
            <ScrollScrubText
              as="h2"
              text="Since 2007, Smart Access Solution has engineered Ontario’s most reliable retail ATM infrastructure — turning idle square footage into recurring surcharge revenue backed by 24/7 local dispatch."
              highlightWords={['2007', 'Smart', 'Access', 'Ontario’s', 'recurring', 'surcharge', 'revenue', '24/7']}
              className="mt-4 font-heading text-2xl sm:text-4xl lg:text-[2.95rem] font-extrabold"
            />
          </div>

          {/* Sculptural Stats Row with Animated SVG Progress Rings */}
          <div className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                id: 'founded',
                value: 2007,
                startValue: 1995,
                useGrouping: false,
                suffix: '',
                ringPct: 92,
                label: 'Founded in Ontario',
                detail: 'Continuous Canadian ownership & operation',
              },
              {
                id: 'deployed',
                value: 10000,
                startValue: 0,
                useGrouping: true,
                suffix: '+',
                ringPct: 98,
                label: 'ATMs Deployed',
                detail: 'Across retail, hospitality & commercial plazas',
              },
              {
                id: 'hubs',
                value: 3,
                startValue: 0,
                useGrouping: false,
                suffix: '',
                ringPct: 78,
                label: 'Ontario Hubs',
                detail: 'Scarborough · Mississauga · Timmins',
              },
              {
                id: 'dispatch',
                value: 24,
                startValue: 0,
                useGrouping: false,
                suffix: '/7',
                ringPct: 100,
                label: 'Live Dispatch',
                detail: 'Real-time wireless vault & uptime monitoring',
              },
            ].map((stat, idx) => {
              const radius = 20;
              const circumference = 2 * Math.PI * radius;
              const dashOffset = circumference * (1 - stat.ringPct / 100);

              return (
                <motion.div
                  key={stat.id}
                  initial={reduced ? { opacity: 0 } : { opacity: 0, y: 26 }}
                  whileInView={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{
                    duration: DURATION.base,
                    delay: reduced ? 0 : idx * STAGGER.cards,
                    ease: EASE.expoOut,
                  }}
                  className="glass-panel glass-card-interactive relative overflow-hidden rounded-3xl p-6 sm:p-7"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="font-heading text-4xl sm:text-[2.6rem] font-black tracking-tight text-slate-900">
                      <Counter
                        value={stat.value}
                        startValue={stat.startValue}
                        useGrouping={stat.useGrouping}
                        suffix={stat.suffix}
                        duration={stat.id === 'hubs' ? 0.9 : DURATION.cinematic}
                      />
                    </div>

                    {/* Animated Radial Progress Accent */}
                    <svg
                      width="48"
                      height="48"
                      viewBox="0 0 48 48"
                      className="shrink-0 -rotate-90"
                      aria-hidden="true"
                    >
                      <circle
                        cx="24"
                        cy="24"
                        r={radius}
                        fill="none"
                        stroke="#e2e8f0"
                        strokeWidth="3"
                      />
                      <motion.circle
                        cx="24"
                        cy="24"
                        r={radius}
                        fill="none"
                        stroke="#059669"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        initial={{ strokeDashoffset: reduced ? dashOffset : circumference }}
                        whileInView={{ strokeDashoffset: dashOffset }}
                        viewport={{ once: true, amount: 0.35 }}
                        transition={{
                          duration: 1.3,
                          delay: 0.15 + idx * 0.1,
                          ease: EASE.expoOut,
                        }}
                      />
                    </svg>
                  </div>

                  <p className="mt-4 font-heading text-sm font-bold text-slate-900">
                    {stat.label}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{stat.detail}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          4. INTERACTIVE ONTARIO ATM REVENUE SIMULATOR
         ===================================================================== */}
      <section
        id="revenue-simulator"
        aria-label="Interactive ATM revenue calculator"
        className="relative pb-20 sm:pb-28"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevenueSimulator onLockEstimate={handleLockEstimate} />
        </div>
      </section>

      {/* =====================================================================
          5. PINNED HORIZONTAL CINEMA GALLERY — Business Revenue Programs
         ===================================================================== */}
      <HorizontalProgramsStage
        programs={REVENUE_PROGRAMS}
        onSelectProgram={handleSelectProgram}
      />

      {/* =====================================================================
          5B. SCROLL-DRAWN 4-STEP EMERALD LASER DEPLOYMENT TIMELINE
         ===================================================================== */}
      <DeploymentTimeline />

      {/* =====================================================================
          6. CANADIAN SHOWCASE + INTERACTIVE ONTARIO HUB RADAR MAP
         ===================================================================== */}
      <section aria-labelledby="canadian-showcase-heading" className="relative py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="glass-panel-canada relative overflow-hidden rounded-[2rem] p-7 sm:p-10 lg:p-14 shadow-[0_24px_60px_-28px_rgba(15,23,42,0.12)]">
            <div aria-hidden="true" className="mesh-pattern pointer-events-none absolute inset-0 opacity-45" />

            {/* Faint Maple Leaf SVG floating at 8s floatSlow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-10 -top-10 z-0 opacity-[0.07] animate-float"
            >
              <svg width="380" height="380" viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M120 14L137 64L168 50L155 96L196 86L179 116L218 128L174 152L184 176L134 166L131 224H109L106 166L56 176L66 152L22 128L61 116L44 86L85 96L72 50L103 64L120 14Z"
                  fill="#dc2626"
                />
              </svg>
            </div>

            <div className="relative z-10 grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
              {/* Left Narrative + Interactive Ontario Hub Radar */}
              <div className="lg:col-span-6 space-y-6">
                <div className="flex flex-wrap items-center gap-2.5">
                  {SHOWCASE_PILLS.map((pill, index) => (
                    <motion.span
                      key={pill}
                      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.88 }}
                      whileInView={reduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
                      viewport={{ once: true, amount: 0.35 }}
                      transition={{
                        duration: DURATION.base,
                        delay: reduced ? 0 : index * 0.12,
                        ease: EASE.backOut,
                      }}
                      className="glass-pill-red font-heading text-xs"
                    >
                      {pill}
                    </motion.span>
                  ))}
                </div>

                <SplitText
                  id="canadian-showcase-heading"
                  as="h2"
                  type="words"
                  trigger="scroll"
                  text="100% Canadian Owned. Dispatching Across Ontario."
                  className="font-heading text-3xl sm:text-4xl font-extrabold leading-[1.12] tracking-tight text-slate-900"
                />

                <p className="text-sm sm:text-base leading-relaxed text-slate-600">
                  Explore our three regional operations hubs below. Local teams in Scarborough,
                  Mississauga, and Timmins keep cash vaults loaded and retail terminals running at
                  peak uptime.
                </p>

                <OntarioHubRadar />
              </div>

              {/* Right Diagonal Clip-Path Reveal + Speed 0.2 Parallax Photography */}
              <div className="lg:col-span-6 lg:sticky lg:top-28 space-y-5">
                <div data-cursor="view" className="relative overflow-hidden rounded-3xl shadow-xl shadow-slate-900/12">
                  <MaskReveal direction="diagonal" duration={DURATION.slow} className="rounded-3xl">
                    <Parallax speed={0.2} scale={1.06}>
                      <img
                        src={ontarioShowcaseImg}
                        alt="Freestanding Smart Access ATM installed in a sunlit Toronto commercial atrium"
                        width={1200}
                        height={900}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="aspect-[4/3] w-full object-cover"
                      />
                    </Parallax>
                  </MaskReveal>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-2xl border border-slate-200/80 bg-white/85 p-4 backdrop-blur-sm">
                    <span className="block font-heading text-xs font-bold uppercase tracking-wider text-red-700">
                      Canadian Settlement
                    </span>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      Direct CAD electronic settlement into any major Canadian business bank account.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-200/80 bg-white/85 p-4 backdrop-blur-sm">
                    <span className="block font-heading text-xs font-bold uppercase tracking-wider text-emerald-700">
                      In-House Technicians
                    </span>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      Dedicated Ontario field fleet stocked with certified Hyosung &amp; Genmega parts.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          7. QUOTE REQUEST FORM — #quote-form (Shared Component)
         ===================================================================== */}
      <QuoteRequestSection
        id="quote-form"
        selectedProgram={selectedProgram}
        prefilledNotes={prefilledNotes}
        onProgramChange={setSelectedProgram}
      />
    </div>
  );
};

export default HomePage;
