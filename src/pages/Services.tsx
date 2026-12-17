import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  MapPin,
  Phone,
  ShieldCheck,
  X,
} from 'lucide-react';

import serviceCashImg from '@/assets/images/service_cash_management_1797516399781.jpg';
import serviceProcessingImg from '@/assets/images/service_transaction_processing_1797516399438.jpg';
import serviceEquipmentImg from '@/assets/images/service_equipment_supplies_1797516401743.jpg';
import serviceTelecomImg from '@/assets/images/service_telecommunications_1797516399923.jpg';
import serviceMaintenanceImg from '@/assets/images/service_maintenance_1797516402188.jpg';

import {
  HoverTilt,
  Magnetic,
  MaskReveal,
  Parallax,
  SplitText,
} from '@/components/motion';
import { QuoteRequestSection } from '@/components/QuoteRequestSection';
import { lockScroll, scrollToPosition, unlockScroll } from '@/lib/lenis';
import { DURATION, EASE, STAGGER, useReducedMotion } from '@/lib/motion';
import { cn } from '@/lib/utils';

interface ServicePillar {
  id: string;
  number: string;
  title: string;
  shortTitle: string;
  tagline: string;
  summary: string;
  fullDescription: string;
  image: string;
  imageAlt: string;
  bullets: string[];
  modalCapabilities: string[];
  whatsIncluded: string[];
  serviceOptionValue: string;
}

const SERVICE_PILLARS: ServicePillar[] = [
  {
    id: 'cash-management',
    number: '01',
    title: 'Cash Management',
    shortTitle: 'Cash Mgmt',
    tagline: 'Insured vault replenishment, dynamic cash forecasting & zero-outage scheduling.',
    summary:
      'Keep every dispenser stocked through weekend peaks and seasonal rushes without pulling staff away from customers or carrying cash-in-transit liability.',
    fullDescription:
      'Smart Access Solution manages complete armored cash-in-transit logistics, live vault forecasting, and reconciliation across Ontario. Our automated low-cash telemetry anticipates demand spikes before vaults run dry, keeping your ATM earning continuously.',
    image: serviceCashImg,
    imageAlt: 'Smart Access Solution armored ATM cash management and vault forecasting illustration',
    bullets: [
      '100% insured cash loading & armored replenishment routes',
      'Predictive low-cash telemetry prevents weekend stockouts',
      'Automated next-business-day settlement & audit-ready reporting',
    ],
    modalCapabilities: [
      'Full vault cash supply with zero merchant capital required on turnkey placements',
      'Dynamic cash-load forecasting based on day-of-week and seasonal transaction curves',
      'Flexible hybrid merchant cash-load option for venues recycling register cash',
      'Real-time vault balance portal with automated low-threshold alerts',
      'End-to-end cash reconciliation with transparent monthly statements',
    ],
    whatsIncluded: [
      'Fully insured vault cash float & transit coverage',
      'Scheduled & emergency peak-weekend cash fills',
      'Online merchant settlement & balance dashboard',
    ],
    serviceOptionValue: 'Cash Management',
  },
  {
    id: 'transaction-processing',
    number: '02',
    title: 'Transaction Processing',
    shortTitle: 'Processing',
    tagline: 'Direct Canadian Interac® switching, EMV chip security & next-day CAD EFT settlement.',
    summary:
      'Fast, reliable authorization for Interac®, Visa, Mastercard, Plus, and Cirrus cardholders with sub-second routing and rock-solid uptime.',
    fullDescription:
      'As an established Canadian ATM operator since 2007, SAS routes transactions over redundant PCI-PTS certified Canadian switching infrastructure. Every approved withdrawal settles electronically straight into your business bank account with full transparency.',
    image: serviceProcessingImg,
    imageAlt: 'Interac and EMV ATM transaction processing network illustration',
    bullets: [
      'Direct Interac®, Visa, Mastercard, Plus & Cirrus acceptance',
      'Next-business-day CAD EFT deposits straight to your bank',
      'Level 1 PCI-PTS encrypted PIN & EMV contactless compliance',
    ],
    modalCapabilities: [
      'High-speed Canadian network switching with sub-second authorization times',
      'Full EMV chip-and-PIN plus NFC contactless tap card support',
      'Customizable on-screen surcharge disclosures & multilingual prompts (EN/FR)',
      'Real-time web portal tracking hourly withdrawals, fees, and settlements',
      'Zero hidden statement fees or surprise processor markups',
    ],
    whatsIncluded: [
      'Interac® & international card network sponsorship',
      'Automated daily CAD settlement & monthly tax summaries',
      '24/7 merchant reporting portal access',
    ],
    serviceOptionValue: 'Transaction Processing',
  },
  {
    id: 'equipment-supplies',
    number: '03',
    title: 'Equipment and Supplies',
    shortTitle: 'Equipment',
    tagline: 'Certified Nautilus Hyosung ATMs, UL-291 vaults & automatic thermal receipt restocking.',
    summary:
      'From anchoring a brand-new contactless Hyosung terminal to keeping high-grade thermal receipt paper and signage stocked, we supply every piece.',
    fullDescription:
      'We stock commercial-grade Nautilus Hyosung terminals, UL-291 business-hour and Level 1 vaults, illuminated ATM toppers, window signage, and OEM thermal receipt rolls directly in our Ontario warehouses for immediate deployment.',
    image: serviceEquipmentImg,
    imageAlt: 'Commercial ATM hardware, UL-291 safe, and thermal receipt supplies illustration',
    bullets: [
      'Commercial Nautilus Hyosung Halo II, 2700 CE & Force MX2800SE',
      'High-visibility LED toppers, window decals & floor anchoring included',
      'Automatic heavy-duty thermal receipt paper replenishment',
    ],
    modalCapabilities: [
      'New EMV chip & NFC contactless hardware staged and pre-programmed in Ontario',
      'Heavy-duty steel floor bolting & security anchoring by in-house installers',
      'Custom illuminated LED toppers and storefront ATM signage to boost walk-ins',
      'Bulk OEM thermal receipt paper rolls shipped or restocked during visits',
      'Direct distributor replacement parts stocked locally for zero backorder wait',
    ],
    whatsIncluded: [
      'Pre-staged EMV / NFC terminal & floor-bolt installation',
      'Illuminated ATM signage & storefront visibility kit',
      'Continuous thermal receipt paper & consumable supply',
    ],
    serviceOptionValue: 'Equipment and Supplies',
  },
  {
    id: 'telecommunications',
    number: '04',
    title: 'Telecommunications',
    shortTitle: 'Telecom',
    tagline: 'Encrypted 4G LTE cellular wireless modems, TLS 1.3 TCP/IP & dual-path failover.',
    summary:
      'No dedicated phone line or store Wi-Fi trenching required. Our encrypted cellular routers deliver bank-grade connectivity anywhere in Ontario.',
    fullDescription:
      'Modern retail ATMs demand fast, tamper-proof communications that never piggyback on vulnerable store Wi-Fi. SAS equips terminals with managed Canadian 4G LTE wireless boxes and encrypted TLS 1.3 TCP/IP failover for uninterrupted approvals.',
    image: serviceTelecomImg,
    imageAlt: 'Encrypted wireless LTE ATM telecommunications and signal monitoring illustration',
    bullets: [
      'Plug-and-play encrypted 4G LTE cellular wireless — zero phone line needed',
      'TLS 1.3 encrypted TCP/IP with automatic carrier failover',
      'Continuous heartbeat telemetry flags signal drops instantaneously',
    ],
    modalCapabilities: [
      'Dedicated commercial Canadian LTE cellular data plans managed by SAS',
      'PCI-compliant hardware VPN tunneling isolated from store POS networks',
      'Multi-carrier SIM failover ensuring uptime in dense downtown or northern sites',
      'High-gain external antenna kits for basement lounges and concrete plazas',
      '24/7 automated heartbeat polling with instant dispatch alerts on offline status',
    ],
    whatsIncluded: [
      'Managed commercial 4G LTE wireless router & SIM plan',
      'End-to-end PCI-compliant TLS 1.3 encryption setup',
      'Live connectivity monitoring & remote reboot capability',
    ],
    serviceOptionValue: 'Telecommunications',
  },
  {
    id: 'maintenance',
    number: '05',
    title: 'Maintenance',
    shortTitle: 'Maintenance',
    tagline: '24/7 live dispatch, preventative cassette calibration & local Ontario field technicians.',
    summary:
      'When a bill jams or a sensor needs calibration, you speak directly with our Ontario dispatch desk — backed by certified technicians on the road.',
    fullDescription:
      'Downtime costs surcharge revenue and customer trust. Our in-house technicians operate directly out of Scarborough, Mississauga, and Timmins with vans stocked with dispensers, keypads, card readers, and power supplies for rapid first-visit resolution.',
    image: serviceMaintenanceImg,
    imageAlt: '24/7 Ontario ATM technical maintenance and rapid field dispatch illustration',
    bullets: [
      '24/7 Ontario technical dispatch & proactive remote diagnostics',
      'Preventative dispenser cleaning & bill-sensor calibration',
      'In-house certified technicians — zero third-party call centres',
    ],
    modalCapabilities: [
      'Same-day on-site technical response across Greater Toronto & Northern hubs',
      'Remote telemetry diagnostics resolving over 60% of resets without downtime',
      'Preventative maintenance visits covering pick rollers, belts & card readers',
      'Full parts-and-labour coverage included under turnkey & managed plans',
      'Direct phone access to senior Canadian ATM technicians 365 days a year',
    ],
    whatsIncluded: [
      '24/7 live technical support & automated fault alerts',
      'Preventative cleaning & firmware security updates',
      'Rapid on-site repair with locally stocked OEM parts',
    ],
    serviceOptionValue: 'Maintenance',
  },
];

/* Animated SVG Emerald Checkmark that draws its stroke cleanly on reveal */
const DrawingCheckIcon: React.FC<{ active: boolean; delay?: number; reduced: boolean }> = ({
  active,
  delay = 0,
  reduced,
}) => (
  <svg
    viewBox="0 0 20 20"
    fill="none"
    className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
    aria-hidden="true"
  >
    <circle cx="10" cy="10" r="8.5" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" />
    <motion.path
      d="M6.2 10.3L8.8 12.9L14 7.4"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      initial={reduced ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0.4 }}
      animate={
        reduced || active
          ? { pathLength: 1, opacity: 1 }
          : { pathLength: 0, opacity: 0.4 }
      }
      transition={{
        duration: DURATION.fast,
        delay: reduced ? 0 : delay,
        ease: EASE.expoOut,
      }}
    />
  </svg>
);

const ServicesPage: React.FC = () => {
  const reduced = useReducedMotion();

  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedService, setSelectedService] = useState<string>(
    SERVICE_PILLARS[0].serviceOptionValue
  );
  const [modalPillar, setModalPillar] = useState<ServicePillar | null>(null);
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );

  const pageRef = useRef<HTMLDivElement | null>(null);
  const pinSectionRef = useRef<HTMLElement | null>(null);
  const progressRailRef = useRef<HTMLDivElement | null>(null);
  const pinTriggerRef = useRef<ScrollTrigger | null>(null);
  const modalDialogRef = useRef<HTMLDivElement | null>(null);
  const lastTriggerElRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 1024px)');
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // ScrollTrigger refresh after mount & page-scoped trigger cleanup on unmount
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

  // Desktop (lg+): pin pillars section with subtle snap & smooth scrub progression across all 5 pillars
  useEffect(() => {
    if (reduced || !isDesktop || !pinSectionRef.current) return;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px)', () => {
      const section = pinSectionRef.current!;
      const total = SERVICE_PILLARS.length;
      const ghostEl = section.querySelector<HTMLElement>('[data-pinned-ghost]');
      const cardEl = section.querySelector<HTMLElement>('[data-pinned-card]');

      const st = ScrollTrigger.create({
        trigger: section,
        start: 'bottom bottom',
        end: () => `+=${(total - 1) * 540}`,
        pin: true,
        scrub: 0.55,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        snap: {
          snapTo: 1 / (total - 1),
          duration: { min: 0.16, max: 0.34 },
          delay: 0.05,
          ease: EASE.gsapExpoOut,
        },
        onUpdate: (self) => {
          pinTriggerRef.current = self;
          if (progressRailRef.current) {
            progressRailRef.current.style.transform = `scaleX(${self.progress})`;
          }
          const idx = Math.min(total - 1, Math.round(self.progress * (total - 1)));
          setActiveIndex(idx);

          // Deliberate speed separation: ghost moves at 0.3 vs card content at 0.12
          const stepPos = (self.progress * (total - 1)) % 1;
          const centeredOffset = stepPos - 0.5;
          if (ghostEl) {
            ghostEl.style.transform = `translate3d(0, ${(centeredOffset * -90 * 0.3).toFixed(1)}px, 0)`;
          }
          if (cardEl) {
            cardEl.style.transform = `translate3d(0, ${(centeredOffset * -90 * 0.12).toFixed(1)}px, 0)`;
          }
        },
      });

      pinTriggerRef.current = st;

      return () => {
        pinTriggerRef.current = null;
        st.kill();
      };
    });

    return () => mm.revert();
  }, [reduced, isDesktop]);

  const jumpToPillar = useCallback((idx: number) => {
    const st = pinTriggerRef.current;
    if (!st || SERVICE_PILLARS.length <= 1) {
      setActiveIndex(idx);
      return;
    }
    const progress = idx / (SERVICE_PILLARS.length - 1);
    const targetY = st.start + (st.end - st.start) * progress;
    scrollToPosition(targetY);
  }, []);

  const openModal = useCallback((pillar: ServicePillar, triggerEl?: HTMLElement | null) => {
    if (triggerEl) {
      lastTriggerElRef.current = triggerEl;
    }
    setModalPillar(pillar);
  }, []);

  const closeModal = useCallback(() => {
    setModalPillar(null);
    window.setTimeout(() => {
      if (!reduced) {
        ScrollTrigger.refresh();
      }
      lastTriggerElRef.current?.focus();
    }, 260);
  }, [reduced]);

  const handleModalInquiryCta = useCallback(
    (serviceValue: string) => {
      setSelectedService(serviceValue);
      setModalPillar(null);
      window.setTimeout(() => {
        unlockScroll();
        if (!reduced) {
          ScrollTrigger.refresh();
        }
        scrollToPosition('#service-inquiry', { offset: -96 });
      }, 280);
    },
    [reduced]
  );

  // Lock Lenis scroll + focus trap + ESC close while detail modal is open
  useEffect(() => {
    if (!modalPillar) {
      unlockScroll();
      return;
    }

    lockScroll();

    const dialogEl = modalDialogRef.current;
    const focusableSelector =
      'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

    const focusTimer = window.setTimeout(() => {
      const first = dialogEl?.querySelector<HTMLElement>(focusableSelector);
      first?.focus();
    }, 80);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeModal();
        return;
      }

      if (e.key === 'Tab' && dialogEl) {
        const focusables = Array.from(dialogEl.querySelectorAll<HTMLElement>(focusableSelector));
        if (!focusables.length) return;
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
  }, [modalPillar, closeModal]);

  const activePillar = SERVICE_PILLARS[activeIndex] ?? SERVICE_PILLARS[0];

  /* Shared Pillar Card renderer used in Desktop Pinned Stage & Mobile Vertical Rows */
  const renderPillarCard = (pillar: ServicePillar, index: number, pinnedMode: boolean) => {
    const isEven = (index + 1) % 2 === 0; // odd = media right, even = media left
    const isModalOpenForThis = modalPillar?.id === pillar.id;

    const cardContent = (
      <motion.div
        layoutId={!reduced ? `service-pillar-card-${pillar.id}` : undefined}
        transition={{ duration: DURATION.base, ease: EASE.expoOut }}
        className={cn(
          'relative z-10 rounded-[1.75rem]',
          isModalOpenForThis && !reduced && 'opacity-0 pointer-events-none'
        )}
      >
        <HoverTilt maxTilt={5}>
          <article
            data-cursor="view"
            onClick={(e) => openModal(pillar, e.currentTarget)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openModal(pillar, e.currentTarget);
              }
            }}
            aria-label={`View full details for ${pillar.title}`}
            className="glass-panel glass-card-interactive group grid grid-cols-1 items-center gap-6 overflow-hidden rounded-[1.75rem] p-6 sm:p-8 lg:grid-cols-12 lg:gap-10 lg:p-9 shadow-[0_24px_60px_-28px_rgba(15,23,42,0.13)] cursor-pointer"
          >
            {/* Copy Column */}
            <div
              className={cn(
                'flex flex-col justify-between lg:col-span-7',
                isEven ? 'lg:order-2' : 'lg:order-1'
              )}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-heading text-xs font-extrabold uppercase tracking-[0.2em] text-emerald-700 tabular-nums">
                    Pillar {pillar.number} · Full-Stack Infrastructure
                  </span>
                  <span className="inline-flex items-center gap-1 font-heading text-xs font-bold text-emerald-700 transition-transform duration-200 group-hover:translate-x-0.5">
                    <span>View details</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>

                <SplitText
                  key={pinnedMode ? `pinned-title-${pillar.id}` : `title-${pillar.id}`}
                  as="h3"
                  type="words"
                  trigger={pinnedMode ? 'mount' : 'scroll'}
                  stagger={0.045}
                  text={pillar.title}
                  className="mt-2.5 font-heading text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900"
                />

                <motion.p
                  key={pinnedMode ? `pinned-desc-${pillar.id}` : undefined}
                  initial={reduced ? { opacity: 0 } : { opacity: 0, y: 14 }}
                  animate={pinnedMode ? { opacity: 1, y: 0 } : undefined}
                  whileInView={!pinnedMode ? { opacity: 1, y: 0 } : undefined}
                  viewport={!pinnedMode ? { once: true, amount: 0.25 } : undefined}
                  transition={{ duration: DURATION.base, delay: 0.1, ease: EASE.expoOut }}
                  className="mt-2.5 text-sm sm:text-base leading-relaxed text-slate-600"
                >
                  {pillar.summary}
                </motion.p>

                {/* 3 Bullet Points Stagger .08s with Animated Stroke-Drawing Emerald Check */}
                <ul className="mt-5 space-y-2.5">
                  {pillar.bullets.map((bullet, bIdx) => (
                    <motion.li
                      key={bullet}
                      initial={reduced ? { opacity: 0 } : { opacity: 0, x: -12 }}
                      animate={pinnedMode ? { opacity: 1, x: 0 } : undefined}
                      whileInView={!pinnedMode ? { opacity: 1, x: 0 } : undefined}
                      viewport={!pinnedMode ? { once: true, amount: 0.2 } : undefined}
                      transition={{
                        duration: DURATION.fast,
                        delay: reduced ? 0 : 0.16 + bIdx * 0.08,
                        ease: EASE.expoOut,
                      }}
                      className="flex items-start gap-2.5 text-xs sm:text-sm font-medium text-slate-700"
                    >
                      <DrawingCheckIcon
                        active
                        delay={0.22 + bIdx * 0.08}
                        reduced={reduced}
                      />
                      <span>{bullet}</span>
                    </motion.li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 pt-4">
                <span className="text-xs font-medium text-muted-foreground">
                  {pillar.tagline}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3.5 py-1.5 font-heading text-xs font-bold text-emerald-700 transition-colors group-hover:bg-emerald-600 group-hover:text-white group-hover:border-emerald-600 whitespace-nowrap">
                  <span>Inspect Specifications</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>
            </div>

            {/* Service Visual Column — MaskReveal + subtle float */}
            <div
              className={cn(
                'relative lg:col-span-5',
                isEven ? 'lg:order-1' : 'lg:order-2'
              )}
            >
              <div className="glass-panel-emerald relative overflow-hidden rounded-2xl p-2.5 sm:p-3 shadow-inner">
                {pinnedMode ? (
                  <motion.div
                    key={`pinned-mask-${pillar.id}`}
                    initial={
                      reduced
                        ? { opacity: 0 }
                        : {
                            clipPath: isEven
                              ? 'inset(0% 0% 0% 100%)'
                              : 'inset(0% 100% 0% 0%)',
                            opacity: 0.9,
                          }
                    }
                    animate={
                      reduced
                        ? { opacity: 1 }
                        : { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }
                    }
                    transition={{ duration: DURATION.base, ease: EASE.maskEase }}
                    className="overflow-hidden rounded-xl"
                  >
                    <motion.div
                      initial={reduced ? { scale: 1 } : { scale: 1.07 }}
                      animate={{ scale: 1 }}
                      transition={{ duration: DURATION.slow, ease: EASE.expoOut }}
                      className="overflow-hidden rounded-xl"
                    >
                      <img
                        src={pillar.image}
                        alt={pillar.imageAlt}
                        width={640}
                        height={480}
                        loading="eager"
                        referrerPolicy="no-referrer"
                        className="aspect-[4/3] w-full rounded-xl object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                      />
                    </motion.div>
                  </motion.div>
                ) : (
                  <MaskReveal
                    direction={isEven ? 'right' : 'left'}
                    duration={DURATION.slow}
                    className="rounded-xl"
                  >
                    <img
                      src={pillar.image}
                      alt={pillar.imageAlt}
                      width={640}
                      height={480}
                      loading="eager"
                      referrerPolicy="no-referrer"
                      className="aspect-[4/3] w-full rounded-xl object-cover object-center"
                    />
                  </MaskReveal>
                )}
              </div>
            </div>
          </article>
        </HoverTilt>
      </motion.div>
    );

    if (pinnedMode) {
      return (
        <div className="relative mx-auto w-full max-w-7xl">
          {/* Ghost number separating at 0.3 vs card at 0.12 */}
          <span
            data-pinned-ghost
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute -top-10 z-0 select-none font-heading text-[10rem] lg:text-[13rem] font-black leading-none tracking-tighter text-slate-900/[0.055]',
              isEven ? 'left-2 lg:left-6' : 'right-2 lg:right-6'
            )}
          >
            {pillar.number}
          </span>
          <div data-pinned-card className="relative z-10">
            {cardContent}
          </div>
        </div>
      );
    }

    // Mobile / Tablet / Reduced-Motion Vertical Row with Parallax speed={0.3} vs speed={0.12}
    return (
      <div key={pillar.id} className="relative mx-auto w-full max-w-7xl">
        <div
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute -top-8 z-0 select-none',
            isEven ? 'left-0' : 'right-0'
          )}
        >
          <Parallax speed={0.3}>
            <span className="block font-heading text-[7.5rem] sm:text-[10rem] font-black leading-none tracking-tighter text-slate-900/[0.06]">
              {pillar.number}
            </span>
          </Parallax>
        </div>

        <Parallax speed={0.12}>{cardContent}</Parallax>
      </div>
    );
  };

  return (
    <LayoutGroup>
      <div ref={pageRef} className="relative bg-background text-foreground">
        {/* =====================================================================
            1. HERO — Showcase Header + Floating glass-panel-emerald SVG
           ===================================================================== */}
        <section
          aria-label="Full-Stack ATM Infrastructure services"
          className="relative overflow-hidden bg-gradient-to-b from-white via-slate-50/70 to-background pt-[132px] pb-20 lg:pt-[152px] lg:pb-24 border-b border-slate-200/80"
        >
          <div aria-hidden="true" className="mesh-pattern pointer-events-none absolute inset-0 opacity-55" />

          <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            {/* Left Copy & Magnetic CTAs */}
            <div className="lg:col-span-7 space-y-6">
              <motion.div
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.92 }}
                animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: DURATION.base, ease: EASE.backOut }}
              >
                <span className="glass-pill-red font-heading text-xs font-bold tracking-[0.08em]">
                  🍁 Full-Stack ATM Infrastructure
                </span>
              </motion.div>

              <SplitText
                as="h1"
                type="words"
                trigger="mount"
                delay={0.08}
                stagger={0.055}
                text="Five Operational Pillars Keeping Ontario ATMs Earning 24/7"
                className="font-heading text-3xl sm:text-5xl lg:text-[3.35rem] font-black leading-[1.08] tracking-tight text-slate-900"
              />

              <motion.p
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
                animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                transition={{ duration: DURATION.base, delay: 0.28, ease: EASE.expoOut }}
                className="max-w-2xl text-base sm:text-lg leading-relaxed text-slate-600"
              >
                From insured armored cash replenishment and Interac® transaction processing to
                encrypted LTE wireless telemetry and same-day field repair — Smart Access Solution
                runs every layer under one Canadian roof.
              </motion.p>

              <motion.div
                initial="hidden"
                animate="visible"
                variants={{
                  hidden: { opacity: 0 },
                  visible: {
                    opacity: 1,
                    transition: { delayChildren: 0.38, staggerChildren: STAGGER.cards },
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
                      onClick={() => scrollToPosition('#service-inquiry', { offset: -96 })}
                      className="group inline-flex items-center gap-2.5 rounded-full bg-emerald-600 px-7 py-3.5 font-heading text-sm font-bold text-white shadow-lg shadow-emerald-700/20 transition-all duration-200 hover:bg-emerald-700 whitespace-nowrap cursor-pointer"
                    >
                      <span>Request Service Proposal</span>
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
                      aria-label="Call Smart Access Solution toll-free at 1-844-939-9378"
                      className="inline-flex items-center gap-2.5 rounded-full border border-slate-300 bg-white px-6 py-3.5 font-heading text-sm font-bold text-slate-800 shadow-xs transition-all duration-200 hover:border-emerald-400 hover:text-emerald-700 whitespace-nowrap"
                    >
                      <Phone className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                      <span className="tabular-nums">1-844-939-9378</span>
                    </a>
                  </Magnetic>
                </motion.div>
              </motion.div>
            </div>

            {/* Right Showcase Card: Cash Management Hero Visual in glass-panel-emerald, floatSlow + MaskReveal */}
            <div className="lg:col-span-5">
              <div className={cn('glass-panel-emerald relative overflow-hidden rounded-[2rem] p-3.5 sm:p-4 shadow-[0_28px_70px_-28px_rgba(6,78,59,0.2)]', !reduced && 'animate-float')}>
                <MaskReveal direction="diagonal" trigger="mount" duration={DURATION.slow} className="rounded-2xl">
                  <div className="relative overflow-hidden rounded-2xl bg-slate-900">
                    <img
                      src={serviceCashImg}
                      alt="Smart Access Solution armored ATM cash management specialist loading Canadian banknotes"
                      width={640}
                      height={480}
                      loading="eager"
                      referrerPolicy="no-referrer"
                      className="aspect-[4/3] w-full rounded-2xl object-cover object-center"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-950/55 to-transparent"
                    />
                  </div>
                </MaskReveal>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-emerald-200/70 pt-4 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-heading font-bold text-emerald-800">
                    <ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                    <span>Interac® · PCI-PTS · UL-291</span>
                  </span>
                  <span className="font-heading font-semibold text-slate-600">
                    Scarborough · Mississauga · Timmins
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================================
            2. FIVE SERVICE PILLARS — Desktop Pinned Scrub w/ Subtle Snap, Mobile Stagger Stack
           ===================================================================== */}
        <section
          id="service-pillars"
          ref={pinSectionRef}
          aria-labelledby="service-pillars-heading"
          className="relative overflow-x-clip bg-slate-50/75 py-16 lg:min-h-screen lg:flex lg:flex-col lg:justify-center lg:pt-[88px] lg:pb-8 border-b border-slate-200/80"
        >
          {/* Compact Top Header + Pillar Index Navigation + Progress Rail */}
          <div className="relative z-20 mx-auto w-full max-w-7xl shrink-0 px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="font-heading text-[11px] font-bold uppercase tracking-[0.22em] text-emerald-700">
                  Operational Service Pillars
                </p>
                <SplitText
                  id="service-pillars-heading"
                  as="h2"
                  type="words"
                  trigger="scroll"
                  text="Complete Lifecycle Management — Click Any Pillar for Specs"
                  className="mt-1 font-heading text-2xl sm:text-3xl font-extrabold leading-[1.12] tracking-tight text-slate-900"
                />
              </div>

              {isDesktop && !reduced && (
                <div
                  className="flex shrink-0 flex-nowrap items-center gap-1 rounded-full border border-slate-200 bg-white/95 p-1 shadow-xs backdrop-blur-md"
                  role="tablist"
                  aria-label="Service pillar navigation"
                >
                  {SERVICE_PILLARS.map((pillar, idx) => {
                    const isCurrent = idx === activeIndex;
                    return (
                      <button
                        key={pillar.id}
                        type="button"
                        role="tab"
                        aria-selected={isCurrent}
                        onClick={() => jumpToPillar(idx)}
                        className={cn(
                          'relative inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-heading text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0',
                          isCurrent ? 'text-white' : 'text-slate-600 hover:text-slate-900'
                        )}
                      >
                        {isCurrent && (
                          <motion.span
                            layoutId="service-pillar-tab-pill"
                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                            className="absolute inset-0 rounded-full bg-emerald-600 shadow-sm shadow-emerald-600/30"
                          />
                        )}
                        <span className="relative z-10 tabular-nums opacity-80">
                          {pillar.number}
                        </span>
                        <span className="relative z-10">{pillar.shortTitle}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {isDesktop && !reduced && (
              <div className="mt-3.5 flex items-center gap-4">
                <span className="font-heading text-xs font-extrabold text-emerald-700 tabular-nums whitespace-nowrap">
                  0{activeIndex + 1} / 0{SERVICE_PILLARS.length}
                </span>
                <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-slate-200">
                  <div
                    ref={progressRailRef}
                    className="h-full w-full origin-left bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-400"
                    style={{ transform: 'scaleX(0)' }}
                  />
                </div>
                <span className="font-heading text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 whitespace-nowrap">
                  Scroll to Advance · Click Card for Modal
                </span>
              </div>
            )}
          </div>

          {/* Pillars Stage */}
          <div className="relative z-10 mt-6 px-4 sm:px-6 lg:px-8">
            {isDesktop && !reduced ? (
              <AnimatePresence mode="wait">
                <motion.div
                  key={activePillar.id}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -24 }}
                  transition={{ duration: DURATION.fast, ease: EASE.expoOut }}
                >
                  {renderPillarCard(activePillar, activeIndex, true)}
                </motion.div>
              </AnimatePresence>
            ) : (
              <div className="space-y-10">
                {SERVICE_PILLARS.map((pillar, idx) => renderPillarCard(pillar, idx, false))}
              </div>
            )}
          </div>
        </section>

        {/* =====================================================================
            3. SERVICE INQUIRY FORM — #service-inquiry (Shared Component)
           ===================================================================== */}
        <QuoteRequestSection
          id="service-inquiry"
          kicker="Tailored ATM Service Proposal"
          heading="Build Your Ontario ATM Operations Plan"
          description="Select the service pillar you need — whether standalone cash management, Interac® processing, wireless upgrades, or full turnkey operations."
          selectedService={selectedService}
          showServiceSelect
          onServiceChange={setSelectedService}
        />

        {/* =====================================================================
            4. SHARED-ELEMENT MORPH DETAIL MODAL (layoutId or Reduced Cross-Fade)
           ===================================================================== */}
        <AnimatePresence
          onExitComplete={() => {
            if (!reduced) {
              ScrollTrigger.refresh();
            }
          }}
        >
          {modalPillar && (
            <div
              className="fixed inset-0 z-[82] flex items-center justify-center p-4 sm:p-6"
              role="presentation"
            >
              {/* Blurred Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: DURATION.fast, ease: EASE.expoOut }}
                onClick={closeModal}
                aria-hidden="true"
                className="fixed inset-0 bg-slate-900/40 backdrop-blur-md"
              />

              {/* Dialog Morphing Directly From/Into Originating Card */}
              <motion.div
                ref={modalDialogRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="service-modal-title"
                layoutId={!reduced ? `service-pillar-card-${modalPillar.id}` : undefined}
                initial={reduced ? { opacity: 0 } : undefined}
                animate={reduced ? { opacity: 1 } : undefined}
                exit={reduced ? { opacity: 0 } : undefined}
                transition={{ duration: DURATION.base, ease: EASE.expoOut }}
                className="relative z-10 flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-[2rem] border border-emerald-200/80 bg-white shadow-[0_36px_100px_-24px_rgba(15,23,42,0.4)]"
              >
                {/* Modal Top Header */}
                <div className="flex items-start justify-between gap-4 border-b border-slate-200/80 bg-gradient-to-r from-emerald-50/75 via-white to-white px-6 py-5 sm:px-8">
                  <div>
                    <span className="font-heading text-xs font-extrabold uppercase tracking-[0.2em] text-emerald-700 tabular-nums">
                      Service Pillar {modalPillar.number}
                    </span>
                    <h2
                      id="service-modal-title"
                      className="mt-1 font-heading text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900"
                    >
                      {modalPillar.title}
                    </h2>
                  </div>

                  <Magnetic maxDistance={8}>
                    <button
                      type="button"
                      onClick={closeModal}
                      aria-label="Close service details"
                      className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-xs transition-colors hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-700 cursor-pointer"
                    >
                      <X className="h-5 w-5" aria-hidden="true" />
                    </button>
                  </Magnetic>
                </div>

                {/* Scrollable Body (data-lenis-prevent ensures native scroll inside dialog) */}
                <div
                  data-lenis-prevent
                  className="overflow-y-auto px-6 py-6 sm:px-8 sm:py-7 space-y-6"
                >
                  <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
                    <div className="md:col-span-7 space-y-3">
                      <p className="font-heading text-sm font-bold text-emerald-700">
                        {modalPillar.tagline}
                      </p>
                      <p className="text-sm sm:text-base leading-relaxed text-slate-600">
                        {modalPillar.fullDescription}
                      </p>
                    </div>
                    <div className="md:col-span-5">
                      <div className="glass-panel-emerald overflow-hidden rounded-2xl p-2">
                        <img
                          src={modalPillar.image}
                          alt={modalPillar.imageAlt}
                          width={640}
                          height={480}
                          className="aspect-[4/3] w-full rounded-xl object-cover object-center"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Capabilities & What's Included */}
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
                    <div className="md:col-span-7 space-y-3">
                      <h3 className="font-heading text-xs font-extrabold uppercase tracking-[0.16em] text-slate-900">
                        Key Operational Capabilities
                      </h3>
                      <ul className="space-y-2.5">
                        {modalPillar.modalCapabilities.map((cap, cIdx) => (
                          <li
                            key={cap}
                            className="flex items-start gap-2.5 text-sm text-slate-700"
                          >
                            <DrawingCheckIcon
                              active
                              delay={0.08 + cIdx * 0.06}
                              reduced={reduced}
                            />
                            <span>{cap}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="md:col-span-5">
                      <div className="glass-panel-emerald h-full rounded-2xl p-5 space-y-3">
                        <h3 className="font-heading text-xs font-extrabold uppercase tracking-[0.16em] text-emerald-800">
                          What&apos;s Included
                        </h3>
                        <ul className="space-y-2.5">
                          {modalPillar.whatsIncluded.map((inc) => (
                            <li
                              key={inc}
                              className="flex items-start gap-2 text-xs sm:text-sm font-medium text-slate-800"
                            >
                              <CheckCircle2
                                className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                                aria-hidden="true"
                              />
                              <span>{inc}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  {/* Ontario 3-Hub Coverage Note */}
                  <div className="rounded-2xl border border-slate-200 bg-slate-50/90 p-4 sm:p-5">
                    <p className="font-heading text-xs font-extrabold uppercase tracking-[0.14em] text-slate-800">
                      Ontario Regional Service Coverage
                    </p>
                    <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-slate-600">
                      Dispatched directly from our three Canadian operations hubs:
                    </p>
                    <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3 text-xs">
                      <div className="flex items-start gap-2">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                        <span>
                          <strong className="text-slate-900">East GTA — Scarborough:</strong> 3001
                          Markham Rd, Unit #20
                        </span>
                      </div>
                      <div className="flex items-start gap-2">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
                        <span>
                          <strong className="text-slate-900">West GTA — Mississauga:</strong> 7015
                          Tranmere Dr, Unit #2
                        </span>
                      </div>
                      <div className="flex items-start gap-2">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" aria-hidden="true" />
                        <span>
                          <strong className="text-slate-900">Northern ON — Timmins:</strong> 380
                          Pine St South
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Modal Footer CTA */}
                <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200/80 bg-slate-50/80 px-6 py-4 sm:flex-row sm:px-8">
                  <span className="glass-pill-red font-heading text-xs">
                    🍁 100% Canadian Owned &amp; Operated
                  </span>

                  <Magnetic maxDistance={9}>
                    <button
                      type="button"
                      onClick={() => handleModalInquiryCta(modalPillar.serviceOptionValue)}
                      className="group inline-flex items-center gap-2 rounded-full bg-emerald-600 px-6 py-3 font-heading text-xs sm:text-sm font-bold text-white shadow-md shadow-emerald-700/20 transition-all duration-200 hover:bg-emerald-700 whitespace-nowrap cursor-pointer"
                    >
                      <span>Inquire About {modalPillar.title}</span>
                      <ArrowRight
                        className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </button>
                  </Magnetic>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </LayoutGroup>
  );
};

export default ServicesPage;
