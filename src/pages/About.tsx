import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useInView } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Activity,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Phone,
  ShieldCheck,
  Star,
  Wrench,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import heroCanadaImg from '@/assets/hero-slider-canada.jpg';
import ontarioShowcaseImg from '@/assets/atm-machines-rental-ontario.png';
import {
  Counter,
  HoverTilt,
  Magnetic,
  MaskReveal,
  Parallax,
  SplitText,
} from '@/components/motion';
import { DURATION, EASE, STAGGER, useReducedMotion } from '@/lib/motion';
import { cn } from '@/lib/utils';

/* =========================================================
   Authentic Ontario Heritage Data
   ========================================================= */

interface MilestoneItem {
  id: string;
  year: number;
  tag: string;
  title: string;
  description: string;
  metricBadge?: {
    value: number;
    suffix: string;
    label: string;
  };
  hubAddress?: string;
}

const HERITAGE_MILESTONES: MilestoneItem[] = [
  {
    id: 'founded-2007',
    year: 2007,
    tag: 'Origins · Ontario',
    title: 'Founded in Ontario',
    description:
      'Smart Access Solution (MH ATM Human Services) launched as a 100% Canadian-owned ATM partner with a straightforward promise: local accountability, reliable cash availability, and transparent merchant economics.',
  },
  {
    id: 'gta-placements-2009',
    year: 2009,
    tag: 'Commercial Growth',
    title: 'Early GTA Retail & Hospitality Placements',
    description:
      'Expanded rapidly across independent convenience stores, neighborhood plazas, restaurants, and entertainment venues throughout Toronto and Peel Region, proving turnkey cash access drives higher in-store basket spend.',
  },
  {
    id: 'interac-2011',
    year: 2011,
    tag: 'National Network',
    title: 'Interac® Membership Achieved',
    description:
      'Secured Interac® network membership and Canadian switching integration, enabling fast transaction approvals, encrypted settlement routing, and direct merchant reporting without third-party brokerage markups.',
  },
  {
    id: 'scarborough-hub-2013',
    year: 2013,
    tag: 'East GTA Operations',
    title: 'Scarborough Operations Hub Opens',
    description:
      'Established our East GTA technical staging and dispatch facility to deliver rapid on-site hardware installs, preventive maintenance, and vault management across Toronto, Durham, and York Region.',
    hubAddress: '3001 Markham Road, Unit #20, Scarborough, ON M1X 1L6',
  },
  {
    id: 'mississauga-hub-2016',
    year: 2016,
    tag: 'West GTA & Golden Horseshoe',
    title: 'Mississauga Logistics Hub Launches',
    description:
      'Opened our West GTA distribution center near Pearson Airport to support high-volume hospitality, fuel stations, and retail corridors across Mississauga, Brampton, Hamilton, and Niagara.',
    hubAddress: '7015 Tranmere Drive, Unit #2, Mississauga, ON L5S 1T7',
  },
  {
    id: 'timmins-hub-2018',
    year: 2018,
    tag: 'Northern Ontario Presence',
    title: 'Timmins & Northern Ontario Expansion',
    description:
      'Built a permanent Northern Ontario service base in Timmins so businesses along Highways 11 and 17 receive the same winter-ready armoured replenishment and technician response times as downtown Toronto.',
    hubAddress: '380 Pine Street South, Timmins, ON P4N 2J9',
  },
  {
    id: 'ten-thousand-2022',
    year: 2022,
    tag: 'Fleet Milestone',
    title: '10,000+ ATMs Deployed Across Ontario',
    description:
      'Crossed 10,000 cumulative ATM placements and lifecycle upgrades province-wide—supporting multi-site fuel retailers, independent grocers, pubs, hotels, and seasonal event venues.',
    metricBadge: {
      value: 10000,
      suffix: '+',
      label: 'Ontario Deployments',
    },
  },
  {
    id: 'pci-pts-2024',
    year: 2024,
    tag: 'Security Benchmark',
    title: 'Level 1 PCI-PTS & Contactless Standard',
    description:
      'Standardized our commercial Nautilus Hyosung fleet around Level 1 PCI-PTS encrypted PIN pads, EMV chip & contactless tap readers, LTE failover telemetry, and UL-291 rated steel vaults.',
  },
];

interface CorePillar {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  highlight: string;
  icon: LucideIcon;
}

const CORE_PILLARS: CorePillar[] = [
  {
    id: 'reliability',
    title: 'Reliability',
    subtitle: '99.6% Fleet Uptime',
    description:
      'Automated low-cash telemetry, dual-path TCP/IP and LTE cellular failover, and proactive parts staging keep your terminal dispensing through weekend peaks and holiday rushes.',
    highlight: '24/7 live health monitoring',
    icon: Activity,
  },
  {
    id: 'compliance',
    title: 'Compliance',
    subtitle: 'Interac® & PCI-PTS',
    description:
      'Every terminal ships certified for Interac® networks with Level 1 PCI-PTS encrypted keypads, EMV Chip & Contactless Tap, ADA/AODA voice guidance, and UL-291 vault security.',
    highlight: 'Audit-ready Canadian ISO',
    icon: ShieldCheck,
  },
  {
    id: 'local-service',
    title: 'Local Service',
    subtitle: '3 Ontario Dispatch Hubs',
    description:
      'No outsourced call centers or cross-border shipping delays. Our own trained Ontario technicians dispatch directly from Scarborough, Mississauga, and Timmins with stocked service vans.',
    highlight: 'Direct regional technicians',
    icon: Wrench,
  },
  {
    id: 'transparent-economics',
    title: 'Transparent Economics',
    subtitle: 'Clear Merchant Splits',
    description:
      'Track every withdrawal, surcharge payout, and vault balance through live portal reporting—paired with clear agreements, zero surprise deductions, and dependable next-business-day settlement.',
    highlight: 'Real-time transaction visibility',
    icon: BarChart3,
  },
];

interface OntarioRegion {
  id: string;
  name: string;
  hub: string;
  cities: string;
  note: string;
  accent: 'emerald' | 'blue' | 'amber';
}

const ONTARIO_REGIONS: OntarioRegion[] = [
  {
    id: 'gta',
    name: 'Greater Toronto Area (GTA)',
    hub: 'Scarborough & Mississauga Hubs',
    cities: 'Toronto · Scarborough · Mississauga · Brampton · Markham · Vaughan',
    note: 'Same-day technician dispatch, scheduled armoured cash loads, and high-foot-traffic retail support.',
    accent: 'emerald',
  },
  {
    id: 'golden-horseshoe',
    name: 'Golden Horseshoe',
    hub: 'West GTA Hub',
    cities: 'Oakville · Burlington · Hamilton · St. Catharines · Niagara Falls',
    note: 'Daily highway corridor routes serving hospitality venues, plazas, and tourism cash demand.',
    accent: 'blue',
  },
  {
    id: 'eastern-ontario',
    name: 'Eastern Ontario',
    hub: 'East GTA Hub',
    cities: 'Oshawa · Belleville · Kingston · Ottawa Valley · Peterborough',
    note: 'Dedicated eastern routes with wireless LTE failover and preventive seasonal servicing.',
    accent: 'emerald',
  },
  {
    id: 'southwestern-ontario',
    name: 'Southwestern Ontario',
    hub: 'West GTA Hub',
    cities: 'Kitchener-Waterloo · Guelph · London · Sarnia · Windsor',
    note: 'Full turnkey placement and merchant-loaded fleet support across university and border cities.',
    accent: 'blue',
  },
  {
    id: 'central-ontario',
    name: 'Central Ontario',
    hub: 'East & West GTA Hubs',
    cities: 'Barrie · Orillia · Collingwood · Muskoka · Kawartha Lakes',
    note: 'Year-round reliability engineered for summer resort surges and winter weekend traffic.',
    accent: 'emerald',
  },
  {
    id: 'northern-ontario',
    name: 'Northern Ontario',
    hub: 'Timmins Hub',
    cities: 'Timmins · Sudbury · North Bay · Sault Ste. Marie · Kapuskasing',
    note: 'Local northern dispatch on Pine Street South ensuring dependable service in every season.',
    accent: 'amber',
  },
];

interface MerchantTestimonial {
  id: string;
  quote: string;
  name: string;
  initials: string;
  business: string;
  category: string;
  city: string;
  yearsPartner: string;
}

const MERCHANT_TESTIMONIALS: MerchantTestimonial[] = [
  {
    id: 'convenience',
    quote:
      'Since Smart Access Solution placed our Hyosung Halo II five years ago, we have never missed a Friday night cash rush. Their Mississauga crew reloads before the cassette dips low and our monthly commission arrives like clockwork.',
    name: 'Harpreet Gill',
    initials: 'HG',
    business: 'Meadowvale Express Convenience',
    category: 'Convenience Store',
    city: 'Mississauga, ON',
    yearsPartner: 'Partner since 2019',
  },
  {
    id: 'restaurant',
    quote:
      'Having an in-house ATM lowered our credit card processing fees almost immediately and gave dinner guests an effortless way to tip in cash. Whenever we need receipt paper or a quick checkup, a Scarborough technician is here the same afternoon.',
    name: 'Elena Papadopoulos',
    initials: 'EP',
    business: 'Danforth Hearth & Grill',
    category: 'Restaurant & Lounge',
    city: 'Scarborough, ON',
    yearsPartner: 'Partner since 2021',
  },
  {
    id: 'gas-station',
    quote:
      'Up north, national ATM brokers leave you waiting a week for parts in January. Because SAS operates right out of Timmins, our forecourt ATM stays online through -35°C storms and keeps highway drivers stopping at our pumps.',
    name: 'Marc-André Tremblay',
    initials: 'MT',
    business: 'Pine Street Fuels & Variety',
    category: 'Gas Station & Forecourt',
    city: 'Timmins, ON',
    yearsPartner: 'Partner since 2018',
  },
];

/* =========================================================
   Sub-components
   ========================================================= */

/** Draws every Lucide SVG stroke (path/line/circle/rect/polyline/polygon) on viewport entry */
const DrawnLucideIcon: React.FC<{
  icon: LucideIcon;
  className?: string;
}> = ({ icon: Icon, className }) => {
  const reduced = useReducedMotion();
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(wrapperRef, { once: true, amount: 0.45 });

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const shapes = el.querySelectorAll<SVGGeometryElement>(
      'path, circle, rect, line, polyline, polygon'
    );
    if (!shapes.length) return;

    if (reduced) {
      shapes.forEach((shape) => {
        shape.style.strokeDasharray = 'none';
        shape.style.strokeDashoffset = '0';
      });
      return;
    }

    if (!inView) {
      shapes.forEach((shape) => {
        const length = typeof shape.getTotalLength === 'function' ? shape.getTotalLength() : 80;
        const len = Math.max(12, Math.ceil(length));
        shape.style.strokeDasharray = `${len}`;
        shape.style.strokeDashoffset = `${len}`;
      });
      return;
    }

    const tween = gsap.to(shapes, {
      strokeDashoffset: 0,
      duration: DURATION.slow,
      stagger: 0.09,
      ease: EASE.gsapExpoOut,
    });

    return () => {
      tween.kill();
    };
  }, [inView, reduced]);

  return (
    <div ref={wrapperRef} className="inline-flex items-center justify-center">
      <Icon className={className} strokeWidth={1.85} aria-hidden="true" />
    </div>
  );
};

/** Subtle stylized Canadian Maple Leaf background watermark */
const MapleLeafWatermark: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 240 240"
    fill="currentColor"
    aria-hidden="true"
    className={className}
  >
    <path d="M120 12 L136 58 L166 44 L156 86 L196 76 L184 106 L220 116 L176 146 L184 170 L132 162 L126 226 L114 226 L108 162 L56 170 L64 146 L20 116 L56 106 L44 76 L84 86 L74 44 L104 58 Z" />
  </svg>
);

/** Word-by-word upward-exit / upward-enter mask swap for testimonial quotes */
const WordMaskQuote: React.FC<{ text: string; reduced: boolean }> = ({ text, reduced }) => {
  const words = text.split(/\s+/).filter(Boolean);

  if (reduced) {
    return (
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: DURATION.fast }}
        className="font-heading text-xl font-semibold leading-relaxed text-slate-900 sm:text-2xl lg:text-[1.65rem]"
      >
        “{text}”
      </motion.p>
    );
  }

  return (
    <motion.p
      initial="hidden"
      animate="visible"
      exit="exit"
      aria-label={text}
      className="font-heading text-xl font-semibold leading-relaxed text-slate-900 sm:text-2xl lg:text-[1.65rem]"
    >
      <span
        aria-hidden="true"
        className="inline-block overflow-hidden align-bottom pb-[0.06em] mr-[0.12em] text-emerald-600"
      >
        <motion.span
          className="inline-block"
          variants={{
            hidden: { y: '115%', opacity: 0 },
            visible: {
              y: '0%',
              opacity: 1,
              transition: { duration: DURATION.base * 0.75, ease: EASE.expoOut },
            },
            exit: {
              y: '-115%',
              opacity: 0,
              transition: { duration: DURATION.fast * 0.75, ease: EASE.maskEase },
            },
          }}
        >
          “
        </motion.span>
      </span>
      {words.map((word, idx) => (
        <span
          key={`${idx}-${word}`}
          aria-hidden="true"
          className="inline-block overflow-hidden align-bottom pb-[0.06em] mr-[0.26em] last:mr-0"
        >
          <motion.span
            className="inline-block will-change-transform"
            variants={{
              hidden: { y: '115%', opacity: 0 },
              visible: {
                y: '0%',
                opacity: 1,
                transition: {
                  duration: DURATION.base * 0.75,
                  delay: Math.min(idx * 0.018, 0.48),
                  ease: EASE.expoOut,
                },
              },
              exit: {
                y: '-115%',
                opacity: 0,
                transition: {
                  duration: DURATION.fast * 0.72,
                  delay: Math.min(idx * 0.008, 0.16),
                  ease: EASE.maskEase,
                },
              },
            }}
          >
            {word}
            {idx === words.length - 1 ? '”' : ''}
          </motion.span>
        </span>
      ))}
    </motion.p>
  );
};

/* =========================================================
   About Page
   ========================================================= */

export default function About() {
  const reduced = useReducedMotion();
  const pageRef = useRef<HTMLDivElement | null>(null);
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const heroBgRef = useRef<HTMLImageElement | null>(null);
  const timelineContainerRef = useRef<HTMLDivElement | null>(null);
  const timelineLineRef = useRef<HTMLDivElement | null>(null);
  const regionsGridRef = useRef<HTMLDivElement | null>(null);
  const closingCtaRef = useRef<HTMLDivElement | null>(null);

  const [activeSlide, setActiveSlide] = useState(0);
  const [isSliderPaused, setIsSliderPaused] = useState(false);

  const goNextSlide = useCallback(() => {
    setActiveSlide((prev) => (prev + 1) % MERCHANT_TESTIMONIALS.length);
  }, []);

  const goPrevSlide = useCallback(() => {
    setActiveSlide(
      (prev) => (prev - 1 + MERCHANT_TESTIMONIALS.length) % MERCHANT_TESTIMONIALS.length
    );
  }, []);

  // Auto-advance testimonials every 7 seconds (pauses on hover/focus)
  useEffect(() => {
    if (isSliderPaused) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % MERCHANT_TESTIMONIALS.length);
    }, 7000);
    return () => window.clearInterval(timer);
  }, [isSliderPaused, activeSlide]);

  // GSAP ScrollTrigger choreography: hero parallax, scrubbed timeline line, milestone dots, closing CTA scale
  useEffect(() => {
    const pageEl = pageRef.current;
    if (!pageEl) return;

    const ctx = gsap.context(() => {
      // 1. Hero scrubbed parallax
      if (!reduced && heroSectionRef.current && heroBgRef.current) {
        gsap.fromTo(
          heroBgRef.current,
          { scale: 1.12, yPercent: -5 },
          {
            scale: 1,
            yPercent: 7,
            ease: 'none',
            scrollTrigger: {
              trigger: heroSectionRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      } else if (heroBgRef.current) {
        gsap.set(heroBgRef.current, { scale: 1, yPercent: 0 });
      }

      // 2. Heritage Timeline — vertical emerald spine drawn via ScrollTrigger scrub
      if (timelineContainerRef.current && timelineLineRef.current) {
        if (reduced) {
          gsap.set(timelineLineRef.current, { scaleY: 1, transformOrigin: 'top center' });
        } else {
          gsap.fromTo(
            timelineLineRef.current,
            { scaleY: 0, transformOrigin: 'top center' },
            {
              scaleY: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: timelineContainerRef.current,
                start: 'top 72%',
                end: 'bottom 78%',
                scrub: true,
              },
            }
          );
        }

        // Milestone dots pop in (scale 0 -> 1, backOut) as the line reaches each milestone
        const dots = timelineContainerRef.current.querySelectorAll<HTMLElement>(
          '[data-milestone-dot]'
        );
        dots.forEach((dot) => {
          if (reduced) {
            gsap.set(dot, { scale: 1, opacity: 1 });
          } else {
            gsap.fromTo(
              dot,
              { scale: 0, opacity: 0 },
              {
                scale: 1,
                opacity: 1,
                duration: DURATION.base * 0.85,
                ease: EASE.gsapBackOut,
                scrollTrigger: {
                  trigger: dot,
                  start: 'top 74%',
                  once: true,
                },
              }
            );
          }
        });

        // Subtle alternating horizontal slide-in for timeline cards paired with MaskReveal
        const cards = timelineContainerRef.current.querySelectorAll<HTMLElement>(
          '[data-milestone-card]'
        );
        cards.forEach((card) => {
          const side = card.dataset.milestoneSide;
          if (reduced) {
            gsap.set(card, { x: 0, opacity: 1 });
          } else {
            gsap.fromTo(
              card,
              { x: side === 'left' ? -36 : 36, opacity: 0 },
              {
                x: 0,
                opacity: 1,
                duration: DURATION.base,
                ease: EASE.gsapExpoOut,
                clearProps: 'transform',
                scrollTrigger: {
                  trigger: card,
                  start: 'top 86%',
                  once: true,
                },
              }
            );
          }
        });
      }

      // 2b. Ontario Coverage — 6 region tiles clip-path stagger (.1s) driven on unclipped grid
      if (regionsGridRef.current) {
        const tiles = regionsGridRef.current.querySelectorAll<HTMLElement>('[data-region-tile]');
        if (tiles.length) {
          if (reduced) {
            gsap.set(tiles, { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, y: 0 });
          } else {
            gsap.fromTo(
              tiles,
              { clipPath: 'inset(100% 0% 0% 0%)', opacity: 0.7, y: 20 },
              {
                clipPath: 'inset(0% 0% 0% 0%)',
                opacity: 1,
                y: 0,
                duration: DURATION.base,
                stagger: 0.1,
                ease: EASE.gsapMaskEase,
                clearProps: 'clipPath,transform',
                scrollTrigger: {
                  trigger: regionsGridRef.current,
                  start: 'top 86%',
                  once: true,
                },
              }
            );
          }
        }
      }

      // 3. Closing CTA emerald panel scales 0.96 -> 1 on viewport entry
      if (closingCtaRef.current) {
        if (reduced) {
          gsap.set(closingCtaRef.current, { scale: 1, opacity: 1 });
        } else {
          gsap.fromTo(
            closingCtaRef.current,
            { scale: 0.96, opacity: 0.85 },
            {
              scale: 1,
              opacity: 1,
              duration: DURATION.slow * 0.85,
              ease: EASE.gsapExpoOut,
              scrollTrigger: {
                trigger: closingCtaRef.current,
                start: 'top 86%',
                once: true,
              },
            }
          );
        }
      }
    }, pageEl);

    // Refresh ScrollTrigger once layout & fonts settle
    const rafId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    const fontsReady = document.fonts?.ready;
    if (fontsReady) {
      fontsReady.then(() => {
        ScrollTrigger.refresh();
      });
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      ctx.revert();
      // Kill only triggers scoped to this page so Footer parallax stays intact
      ScrollTrigger.getAll().forEach((trigger) => {
        const triggerEl = trigger.trigger;
        if (triggerEl && pageEl.contains(triggerEl)) {
          trigger.kill();
        }
      });
    };
  }, [reduced]);

  const currentTestimonial = MERCHANT_TESTIMONIALS[activeSlide];

  return (
    <div ref={pageRef} className="relative overflow-x-clip bg-background text-foreground">
      {/* =========================================================
          1. HERO — Full-bleed hero-slider-canada.jpg + Scrubbed Parallax
         ========================================================= */}
      <section
        ref={heroSectionRef}
        aria-label="About Smart Access Solution"
        className="relative flex min-h-[76vh] items-center overflow-hidden bg-slate-950 pt-28 pb-16 sm:pt-36 sm:pb-20"
      >
        <img
          ref={heroBgRef}
          src={heroCanadaImg}
          alt="Ontario commercial cityscape and Canadian ATM infrastructure"
          width={1600}
          height={900}
          loading="lazy"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-55"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-slate-950/75 via-slate-950/60 to-slate-950/88"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,rgba(16,185,129,0.22),transparent_52%),radial-gradient(circle_at_85%_20%,rgba(220,38,38,0.18),transparent_48%)]"
        />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl">
            {/* Canadian Red Heritage Badge */}
            <motion.div
              initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.88, y: 12 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: DURATION.base * 0.8, ease: EASE.backOut }}
              className="mb-6 inline-flex items-center gap-2 rounded-full bg-red-600/90 px-4 py-1.5 font-heading text-xs font-bold tracking-wide text-white shadow-lg shadow-red-900/30 ring-1 ring-red-400/50 backdrop-blur-md sm:text-sm"
            >
              <span>🍁 Proudly Canadian • Serving All Ontario Since 2007</span>
            </motion.div>

            <SplitText
              as="h1"
              type="chars"
              trigger="mount"
              stagger={0.024}
              delay={0.08}
              className="font-heading text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl"
            >
              Built in Ontario. Trusted Across Every Mile.
            </SplitText>

            <SplitText
              as="p"
              type="words"
              trigger="mount"
              stagger={0.032}
              delay={0.35}
              className="mt-6 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg"
            >
              For nearly two decades, Smart Access Solution (MH ATM Human Services) has paired
              commercial-grade Nautilus Hyosung hardware with local Ontario cash management and
              direct technician dispatch from Scarborough, Mississauga, and Timmins.
            </SplitText>

            {/* Quick Hero Heritage Metrics */}
            <motion.div
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 20 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
              transition={{ duration: DURATION.base, delay: 0.55, ease: EASE.expoOut }}
              className="mt-10 grid max-w-3xl grid-cols-1 gap-4 sm:grid-cols-3"
            >
              <div className="rounded-2xl border border-white/15 bg-white/10 px-5 py-4 backdrop-blur-md">
                <div className="font-heading text-2xl font-extrabold text-white sm:text-3xl">
                  <Counter
                    value={2007}
                    startValue={1995}
                    useGrouping={false}
                    className="!text-white [text-shadow:none]"
                  />
                </div>
                <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-emerald-300">
                  Founded in Ontario
                </p>
              </div>

              <div className="rounded-2xl border border-white/15 bg-white/10 px-5 py-4 backdrop-blur-md">
                <div className="font-heading text-2xl font-extrabold text-white sm:text-3xl">
                  <Counter
                    value={10000}
                    startValue={0}
                    suffix="+"
                    className="!text-white [text-shadow:none]"
                  />
                </div>
                <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-emerald-300">
                  ATMs Deployed
                </p>
              </div>

              <div className="rounded-2xl border border-white/15 bg-white/10 px-5 py-4 backdrop-blur-md">
                <div className="font-heading text-2xl font-extrabold text-white sm:text-3xl">
                  <Counter
                    value={3}
                    startValue={0}
                    className="!text-white [text-shadow:none]"
                  />{' '}
                  <span className="text-lg font-bold text-slate-200">Hubs</span>
                </div>
                <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-emerald-300">
                  Scarborough · Mississauga · Timmins
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* =========================================================
          2. HERITAGE TIMELINE — Scrubbed Vertical Emerald Line
         ========================================================= */}
      <section
        aria-labelledby="heritage-timeline-heading"
        className="relative py-20 sm:py-28 lg:py-32"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 mesh-pattern opacity-45"
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="glass-pill-emerald">Our Heritage Timeline · 2007 – Present</span>
            <SplitText
              id="heritage-timeline-heading"
              as="h2"
              type="words"
              className="mt-5 font-heading text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl"
            >
              Nearly Two Decades of Canadian ATM Leadership
            </SplitText>
            <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
              Follow how a locally founded Ontario ATM operator grew into a three-hub provincial
              infrastructure partner trusted by thousands of independent merchants.
            </p>
          </div>

          {/* Scrubbed Timeline Container */}
          <div ref={timelineContainerRef} className="relative mt-16 lg:mt-20">
            {/* Static subtle track behind the drawn emerald line */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 bottom-0 left-5 w-[3px] -translate-x-1/2 rounded-full bg-slate-200/90 lg:left-1/2"
            />
            {/* Drawn emerald line driven by ScrollTrigger scrub (renders fully drawn if reduced motion) */}
            <div
              ref={timelineLineRef}
              aria-hidden="true"
              className="pointer-events-none absolute top-0 bottom-0 left-5 w-[3px] -translate-x-1/2 rounded-full bg-gradient-to-b from-emerald-500 via-emerald-600 to-emerald-400 shadow-[0_0_16px_rgba(16,185,129,0.55)] will-change-transform lg:left-1/2"
              style={{ transformOrigin: 'top center' }}
            />

            <ol className="relative space-y-10 sm:space-y-12 lg:space-y-16">
              {HERITAGE_MILESTONES.map((milestone, idx) => {
                const isLeftDesktop = idx % 2 === 0;
                return (
                  <li
                    key={milestone.id}
                    className="relative grid grid-cols-1 items-center lg:grid-cols-2 lg:gap-16"
                  >
                    {/* Milestone Dot anchored on the spine */}
                    <div
                      data-milestone-dot
                      aria-hidden="true"
                      className="absolute top-7 left-5 z-10 flex h-6 w-6 -translate-x-1/2 items-center justify-center rounded-full border-[3px] border-white bg-emerald-600 shadow-[0_0_0_5px_rgba(16,185,129,0.22)] lg:top-1/2 lg:left-1/2 lg:-translate-y-1/2"
                    >
                      <span className="h-2 w-2 rounded-full bg-white" />
                    </div>

                    {/* Desktop alternating column placement */}
                    <div
                      data-milestone-card
                      data-milestone-side={isLeftDesktop ? 'left' : 'right'}
                      className={cn(
                        'pl-14 lg:pl-0',
                        isLeftDesktop
                          ? 'lg:col-start-1 lg:pr-10 lg:text-right'
                          : 'lg:col-start-2 lg:pl-10 lg:text-left'
                      )}
                    >
                      <MaskReveal
                        direction={isLeftDesktop ? 'right' : 'left'}
                        scaleInner={false}
                        duration={DURATION.base}
                      >
                        <article className="glass-panel glass-card-interactive relative rounded-2xl p-6 shadow-sm sm:p-7">
                          <div
                            className={cn(
                              'flex flex-wrap items-center gap-3',
                              isLeftDesktop ? 'lg:justify-end' : 'lg:justify-start'
                            )}
                          >
                            <span className="font-heading text-3xl font-black tracking-tight text-emerald-700 sm:text-4xl">
                              <Counter
                                value={milestone.year}
                                startValue={Math.max(2000, milestone.year - 12)}
                                useGrouping={false}
                                duration={DURATION.slow}
                              />
                            </span>
                            <span className="rounded-full bg-emerald-50 px-3 py-1 font-heading text-[11px] font-bold uppercase tracking-[0.12em] text-emerald-800 ring-1 ring-emerald-200/80">
                              {milestone.tag}
                            </span>
                          </div>

                          <h3 className="mt-3 font-heading text-xl font-bold text-slate-900 sm:text-2xl">
                            {milestone.title}
                          </h3>

                          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base">
                            {milestone.description}
                          </p>

                          {milestone.hubAddress && (
                            <div
                              className={cn(
                                'mt-4 inline-flex items-center gap-2 rounded-xl bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 ring-1 ring-slate-200/80',
                                isLeftDesktop && 'lg:flex-row-reverse'
                              )}
                            >
                              <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                              <span>{milestone.hubAddress}</span>
                            </div>
                          )}

                          {milestone.metricBadge && (
                            <div
                              className={cn(
                                'mt-4 inline-flex items-center gap-2.5 rounded-xl bg-emerald-50/90 px-4 py-2 ring-1 ring-emerald-200',
                                isLeftDesktop && 'lg:flex-row-reverse'
                              )}
                            >
                              <span className="font-heading text-lg font-extrabold text-emerald-700">
                                <Counter
                                  value={milestone.metricBadge.value}
                                  suffix={milestone.metricBadge.suffix}
                                  duration={DURATION.cinematic}
                                />
                              </span>
                              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-900/80">
                                {milestone.metricBadge.label}
                              </span>
                            </div>
                          )}
                        </article>
                      </MaskReveal>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </section>

      {/* =========================================================
          3. HERITAGE SHOWCASE — glass-panel-canada
         ========================================================= */}
      <section aria-labelledby="canadian-heritage-heading" className="py-12 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="glass-panel-canada relative overflow-hidden rounded-3xl p-7 shadow-xl shadow-red-950/[0.04] sm:p-10 lg:p-14">
            {/* Faint floating Maple Leaf watermark behind */}
            <MapleLeafWatermark className="pointer-events-none absolute -top-12 -right-12 h-80 w-80 text-red-600/[0.055] animate-float sm:h-[26rem] sm:w-[26rem]" />
            <MapleLeafWatermark className="pointer-events-none absolute -bottom-16 left-8 h-56 w-56 text-red-600/[0.04] animate-float" />

            <div className="relative z-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
              {/* Left Narrative Column */}
              <div className="lg:col-span-6">
                {/* Flag & compliance badges spring in sequentially */}
                <div className="flex flex-wrap items-center gap-3">
                  <motion.span
                    initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.8, y: 12 }}
                    whileInView={reduced ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.4 }}
                    transition={{ duration: DURATION.base * 0.75, delay: 0.05, ease: EASE.backOut }}
                    className="glass-pill-red"
                  >
                    🍁 Canadian Registered ATM ISO
                  </motion.span>
                  <motion.span
                    initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.8, y: 12 }}
                    whileInView={reduced ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.4 }}
                    transition={{ duration: DURATION.base * 0.75, delay: 0.2, ease: EASE.backOut }}
                    className="glass-pill-emerald"
                  >
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
                    Level 1 PCI-PTS
                  </motion.span>
                </div>

                <SplitText
                  id="canadian-heritage-heading"
                  as="h2"
                  type="words"
                  className="mt-6 font-heading text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl"
                >
                  100% Canadian Owned. Engineered for Ontario Commerce.
                </SplitText>

                <p className="mt-5 text-base leading-relaxed text-slate-700">
                  Unlike out-of-province resellers that hand off installations to anonymous
                  subcontractors, Smart Access Solution controls the entire ATM lifecycle inside
                  Ontario—from Nautilus Hyosung fleet procurement and Interac® switching to vault
                  replenishment and emergency field diagnostics.
                </p>

                <p className="mt-4 text-base leading-relaxed text-slate-600">
                  Whether your store runs on a single high-traffic corner in Scarborough or spans
                  multiple fuel and hospitality locations across Northern Ontario, you always speak
                  directly with a Canadian operations team that knows your corridor.
                </p>

                <ul className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {[
                    'Interac® Member Network Switching',
                    'EMV Chip & Contactless Tap Ready',
                    'UL-291 Business Hours & Level 1 Vaults',
                    'Next-Business-Day Merchant Settlements',
                  ].map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2.5 text-sm font-semibold text-slate-800"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Right Showcase Image: Diagonal Clip-Path Reveal + Parallax speed={0.2} */}
              <div className="lg:col-span-6">
                <MaskReveal
                  direction="diagonal"
                  duration={DURATION.slow}
                  className="rounded-2xl shadow-2xl shadow-slate-900/12 ring-1 ring-white/80"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-slate-100">
                    <Parallax speed={0.2} className="h-full w-full">
                      <img
                        src={ontarioShowcaseImg}
                        alt="Smart Access Solution commercial ATM fleet installed across Ontario venues"
                        width={1200}
                        height={900}
                        loading="lazy"
                        className="h-[115%] w-full -translate-y-[6%] object-cover object-center"
                      />
                    </Parallax>
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent p-5">
                      <p className="font-heading text-xs font-bold uppercase tracking-[0.16em] text-emerald-300">
                        Ontario Commercial Fleet
                      </p>
                      <p className="mt-1 text-sm font-semibold text-white">
                        Turnkey placement, armoured cash loading & 24/7 dispatch since 2007
                      </p>
                    </div>
                  </div>
                </MaskReveal>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          4. CORE PILLARS — Stroke-Drawing Lucide Icons + HoverTilt
         ========================================================= */}
      <section
        aria-labelledby="core-pillars-heading"
        className="relative py-20 sm:py-28"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="glass-pill">Our Operating Standards</span>
            <SplitText
              id="core-pillars-heading"
              as="h2"
              type="words"
              className="mt-5 font-heading text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl"
            >
              Four Pillars Behind Every Terminal We Deploy
            </SplitText>
            <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
              Hardware is only half the equation. Long-term surcharge revenue depends on uptime,
              network security, local technicians, and transparent reporting.
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {CORE_PILLARS.map((pillar, idx) => (
              <motion.div
                key={pillar.id}
                initial={reduced ? { opacity: 1 } : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: reduced ? 0.01 : DURATION.base,
                  delay: reduced ? 0 : idx * STAGGER.cards,
                  ease: EASE.expoOut,
                }}
                className="h-full"
              >
                <HoverTilt maxTilt={7} className="h-full">
                  <article className="glass-panel glass-card-interactive flex h-full flex-col rounded-2xl p-6 sm:p-7">
                    <div className="flex items-center justify-between">
                      <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-50 to-emerald-100/80 text-emerald-700 ring-1 ring-emerald-200/80">
                        <DrawnLucideIcon icon={pillar.icon} className="h-6 w-6" />
                      </div>
                      <span className="font-heading text-xs font-bold uppercase tracking-[0.14em] text-slate-400">
                        0{idx + 1}
                      </span>
                    </div>

                    <p className="mt-6 font-heading text-[11px] font-bold uppercase tracking-[0.14em] text-emerald-700">
                      {pillar.subtitle}
                    </p>
                    <h3 className="mt-1.5 font-heading text-xl font-bold text-slate-900">
                      {pillar.title}
                    </h3>
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600">
                      {pillar.description}
                    </p>

                    <div className="mt-6 border-t border-slate-200/80 pt-4 text-xs font-semibold text-slate-800">
                      {pillar.highlight}
                    </div>
                  </article>
                </HoverTilt>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          5. ONTARIO COVERAGE — 6 Regions with Clip-Path Stagger
         ========================================================= */}
      <section
        aria-labelledby="ontario-coverage-heading"
        className="relative bg-section-alt py-20 sm:py-28"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <span className="glass-pill-emerald">🍁 Full Geographic Coverage</span>
              <SplitText
                id="ontario-coverage-heading"
                as="h2"
                type="words"
                className="mt-5 font-heading text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl"
              >
                Province-Wide Dispatch Across Six Ontario Regions
              </SplitText>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-slate-600 sm:text-base">
              Supported directly from our Scarborough, Mississauga, and Timmins hubs so every
              corridor receives rapid installs and dependable cash service.
            </p>
          </div>

          <div
            ref={regionsGridRef}
            className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {ONTARIO_REGIONS.map((region) => {
              const dotClass =
                region.accent === 'blue'
                  ? 'bg-blue-500'
                  : region.accent === 'amber'
                    ? 'bg-amber-500'
                    : 'bg-emerald-500';

              return (
                <article
                  key={region.id}
                  data-region-tile
                  className="group relative flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white/90 p-6 shadow-sm backdrop-blur-md transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 hover:border-emerald-400/80 hover:shadow-[0_22px_42px_-16px_rgba(16,185,129,0.28)]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 font-heading text-[11px] font-bold uppercase tracking-[0.13em] text-slate-500">
                        <span className={cn('h-2 w-2 rounded-full', dotClass)} />
                        {region.hub}
                      </span>
                      <MapPin className="h-4 w-4 text-slate-400 transition-colors duration-300 group-hover:text-emerald-600" />
                    </div>

                    <h3 className="mt-3 font-heading text-xl font-bold text-slate-900 transition-colors duration-300 group-hover:text-emerald-800">
                      {region.name}
                    </h3>

                    <p className="mt-2 text-xs font-semibold text-emerald-700/90">
                      {region.cities}
                    </p>

                    <p className="mt-3 text-sm leading-relaxed text-slate-600">{region.note}</p>
                  </div>

                  <div
                    aria-hidden="true"
                    className="mt-5 h-[2px] w-10 rounded-full bg-slate-200 transition-all duration-300 group-hover:w-20 group-hover:bg-emerald-500"
                  />
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================
          6. TESTIMONIALS — 3 Ontario Merchants (7s Auto-Slider)
         ========================================================= */}
      <section
        aria-labelledby="merchant-testimonials-heading"
        className="relative py-20 sm:py-28"
      >
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="glass-pill-emerald">Ontario Merchant Voices</span>
            <SplitText
              id="merchant-testimonials-heading"
              as="h2"
              type="words"
              className="mt-5 font-heading text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl"
            >
              Trusted by Store Owners Across Ontario
            </SplitText>
          </div>

          <div
            onMouseEnter={() => setIsSliderPaused(true)}
            onMouseLeave={() => setIsSliderPaused(false)}
            onFocusCapture={() => setIsSliderPaused(true)}
            onBlurCapture={() => setIsSliderPaused(false)}
            className="glass-panel-emerald relative mt-12 overflow-hidden rounded-3xl p-7 shadow-xl shadow-emerald-950/[0.05] sm:p-10 lg:p-14"
          >
            {/* Subtle top bar: slide counter & pause indicator */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-emerald-200/70 pb-5">
              {/* 5-star rating in text-yellow-400 staggering star-by-star on slide change */}
              <div
                key={`stars-${currentTestimonial.id}`}
                aria-label="5 out of 5 stars"
                className="flex items-center gap-1 text-yellow-400"
              >
                {Array.from({ length: 5 }).map((_, starIdx) => (
                  <motion.span
                    key={starIdx}
                    initial={reduced ? { opacity: 1 } : { scale: 0.3, opacity: 0, rotate: -20 }}
                    animate={reduced ? { opacity: 1 } : { scale: 1, opacity: 1, rotate: 0 }}
                    transition={{
                      duration: DURATION.fast,
                      delay: reduced ? 0 : starIdx * 0.08,
                      ease: EASE.backOut,
                    }}
                    className="inline-flex"
                  >
                    <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                  </motion.span>
                ))}
                <span className="ml-2 font-heading text-xs font-bold uppercase tracking-[0.14em] text-emerald-800">
                  {currentTestimonial.category}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={goPrevSlide}
                  aria-label="Previous merchant testimonial"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-emerald-200 bg-white/80 text-slate-700 transition-colors hover:border-emerald-500 hover:text-emerald-700 cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={goNextSlide}
                  aria-label="Next merchant testimonial"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-emerald-200 bg-white/80 text-slate-700 transition-colors hover:border-emerald-500 hover:text-emerald-700 cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Word-mask swap quote container */}
            <div className="min-h-[190px] py-8 sm:min-h-[165px]">
              <AnimatePresence mode="wait">
                <motion.div key={currentTestimonial.id}>
                  <WordMaskQuote text={currentTestimonial.quote} reduced={reduced} />
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Author row with rotating initials avatar + SplitText name */}
            <div className="flex flex-col items-start justify-between gap-6 border-t border-emerald-200/70 pt-6 sm:flex-row sm:items-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`author-${currentTestimonial.id}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: DURATION.fast }}
                  className="flex items-center gap-4"
                >
                  <motion.div
                    initial={reduced ? { opacity: 1 } : { rotate: -90, scale: 0.7, opacity: 0 }}
                    animate={reduced ? { opacity: 1 } : { rotate: 0, scale: 1, opacity: 1 }}
                    exit={reduced ? { opacity: 0 } : { rotate: 90, scale: 0.7, opacity: 0 }}
                    transition={{ duration: DURATION.base * 0.75, ease: EASE.backOut }}
                    className="flex h-13 w-13 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-600 to-emerald-800 font-heading text-base font-extrabold text-white shadow-md shadow-emerald-700/25 ring-4 ring-white"
                  >
                    {currentTestimonial.initials}
                  </motion.div>

                  <div>
                    <SplitText
                      as="div"
                      type="words"
                      trigger="mount"
                      stagger={0.04}
                      className="font-heading text-base font-bold text-slate-900 sm:text-lg"
                    >
                      {currentTestimonial.name}
                    </SplitText>
                    <p className="text-sm font-medium text-slate-600">
                      {currentTestimonial.business} ·{' '}
                      <span className="font-semibold text-emerald-700">
                        {currentTestimonial.city}
                      </span>
                    </p>
                    <p className="text-xs text-slate-500">{currentTestimonial.yearsPartner}</p>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Dot indicators with layoutId active pill */}
              <div
                role="tablist"
                aria-label="Choose merchant testimonial"
                className="flex items-center gap-2 rounded-full bg-white/85 px-2.5 py-2 ring-1 ring-emerald-200/80"
              >
                {MERCHANT_TESTIMONIALS.map((item, idx) => {
                  const isActive = idx === activeSlide;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`View testimonial from ${item.name}`}
                      onClick={() => setActiveSlide(idx)}
                      className="relative flex h-3 items-center justify-center rounded-full px-1 cursor-pointer focus-visible:outline-emerald-600"
                    >
                      {isActive ? (
                        <motion.span
                          layoutId="about-testimonial-active-pill"
                          transition={{
                            type: 'spring',
                            stiffness: 380,
                            damping: 30,
                          }}
                          className="block h-2.5 w-8 rounded-full bg-emerald-600"
                        />
                      ) : (
                        <span className="block h-2.5 w-2.5 rounded-full bg-slate-300 transition-colors hover:bg-emerald-400" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          7. CLOSING CTA — Emerald Gradient Panel Scaling 0.96 -> 1
         ========================================================= */}
      <section aria-labelledby="about-closing-cta-heading" className="pb-24 pt-6 sm:pb-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div
            ref={closingCtaRef}
            className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-800 via-emerald-700 to-teal-700 px-7 py-14 text-white shadow-2xl shadow-emerald-950/20 sm:px-12 sm:py-16 lg:px-16 lg:py-20"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-emerald-400/20 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-teal-300/15 blur-3xl"
            />

            <div className="relative z-10 flex flex-col items-start justify-between gap-10 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 font-heading text-xs font-bold uppercase tracking-[0.14em] text-emerald-100 ring-1 ring-white/25 backdrop-blur-md">
                  🍁 Partner With an Ontario Original
                </span>
                <SplitText
                  id="about-closing-cta-heading"
                  as="h2"
                  type="words"
                  className="mt-5 font-heading text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl"
                >
                  Ready to Turn Foot Traffic Into Reliable Cash Revenue?
                </SplitText>
                <p className="mt-4 max-w-xl text-base leading-relaxed text-emerald-50/90 sm:text-lg">
                  Speak directly with our Ontario placement specialists for a no-obligation venue
                  assessment, hardware recommendation, and surcharge revenue forecast.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <Magnetic maxDistance={10}>
                  <Link
                    to="/contact"
                    className="inline-flex items-center gap-2.5 rounded-full bg-white px-7 py-4 font-heading text-sm font-extrabold text-emerald-900 shadow-lg shadow-emerald-950/20 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-emerald-50 whitespace-nowrap"
                  >
                    <span>Book a Site Assessment</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Magnetic>

                <Magnetic maxDistance={8}>
                  <a
                    href="tel:+18449399378"
                    aria-label="Call Smart Access Solution toll-free at 1-844-939-9378"
                    className="inline-flex items-center gap-2.5 rounded-full border border-white/35 bg-white/10 px-6 py-4 font-heading text-sm font-bold text-white backdrop-blur-md transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-white/20 whitespace-nowrap"
                  >
                    <Phone className="h-4 w-4 text-emerald-200" aria-hidden="true" />
                    <span>1-844-939-9378</span>
                  </a>
                </Magnetic>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
