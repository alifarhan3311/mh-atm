import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { HoverTilt, Magnetic, SplitText } from '@/components/motion';
import { scrollToPosition } from '@/lib/lenis';
import { DURATION, EASE, STAGGER, useReducedMotion } from '@/lib/motion';
import { cn } from '@/lib/utils';

export interface RevenueProgramItem {
  id: string;
  number: string;
  shortLabel: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  imageAlt: string;
  imagePosition?: string;
  highlights: string[];
  revenueNote: string;
  ctaLabel: string;
  selectValue: string;
  metricTag: string;
}

interface HorizontalProgramsStageProps {
  programs: RevenueProgramItem[];
  onSelectProgram: (programName: string) => void;
}

export const HorizontalProgramsStage: React.FC<HorizontalProgramsStageProps> = ({
  programs,
  onSelectProgram,
}) => {
  const reduced = useReducedMotion();
  const pinSectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const spotlightRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 1024px)');
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // Desktop (lg+) pinned horizontal scroll:
  // Uses start: 'bottom bottom' so the ENTIRE card down to its bottom CTA is 100% on screen
  // BEFORE pinning and starting the horizontal glide!
  useEffect(() => {
    if (reduced || !isDesktop || !pinSectionRef.current || !trackRef.current) return;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px)', () => {
      const section = pinSectionRef.current!;
      const track = trackRef.current!;
      const totalCards = programs.length;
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
            triggerRef.current = self;
            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${self.progress})`;
            }
            const nextIdx = Math.min(totalCards - 1, Math.round(self.progress * (totalCards - 1)));
            setActiveIndex(nextIdx);
          },
        },
      });

      triggerRef.current = tl.scrollTrigger ?? null;

      tl.to(
        track,
        {
          xPercent: targetXPercent,
          ease: 'none',
        },
        0
      );

      // Subtle inner hardware image parallax cleanly synced with horizontal timeline
      const innerMedia = section.querySelectorAll<HTMLElement>('[data-home-h-parallax]');
      if (innerMedia.length > 0) {
        tl.fromTo(
          innerMedia,
          { xPercent: -4, scale: 1.08 },
          { xPercent: 4, scale: 1.08, ease: 'none' },
          0
        );
      }

      return () => {
        triggerRef.current = null;
        tl.kill();
      };
    });

    return () => mm.revert();
  }, [reduced, isDesktop, programs.length]);

  const jumpToSlide = (idx: number) => {
    const st = triggerRef.current;
    if (!st || programs.length <= 1) return;
    const progress = idx / (programs.length - 1);
    const targetY = st.start + (st.end - st.start) * progress;
    scrollToPosition(targetY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (reduced || !spotlightRef.current || !pinSectionRef.current) return;
    const rect = pinSectionRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    spotlightRef.current.style.background = `radial-gradient(640px circle at ${x}px ${y}px, rgba(16, 185, 129, 0.14), transparent 65%)`;
  };

  return (
    <section
      id="business-options"
      ref={pinSectionRef}
      onPointerMove={handlePointerMove}
      aria-labelledby="business-options-heading"
      className="relative overflow-x-clip bg-slate-950 text-white py-14 lg:min-h-screen lg:flex lg:flex-col lg:justify-center lg:pt-[88px] lg:pb-8"
    >
      {/* Interactive Mouse Spotlight Glow */}
      <div
        ref={spotlightRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-500"
      />

      {/* Subtle Emerald Technical Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 opacity-[0.055]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #34d399 1px, transparent 1px), linear-gradient(to bottom, #34d399 1px, transparent 1px)',
          backgroundSize: '56px 56px',
        }}
      />

      {/* Compact Top Header + Single-Row Chapter Tabs + Scrubbed Rail */}
      <div className="relative z-20 mx-auto w-full max-w-7xl shrink-0 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <p className="font-heading text-[11px] font-bold uppercase tracking-[0.22em] text-emerald-400">
              Business Revenue Programs
            </p>
            <SplitText
              id="business-options-heading"
              as="h2"
              type="words"
              trigger="scroll"
              text="Three Ways to Monetize Foot Traffic"
              className="mt-1 font-heading text-2xl sm:text-3xl font-extrabold leading-[1.12] tracking-tight text-white"
            />
          </div>

          {isDesktop && !reduced && (
            <div
              className="flex shrink-0 flex-nowrap items-center gap-1.5 rounded-full border border-slate-800 bg-slate-900/90 p-1 backdrop-blur-md"
              role="tablist"
              aria-label="Revenue program chapters"
            >
              {programs.map((program, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={program.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => jumpToSlide(idx)}
                    className={cn(
                      'relative inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-heading text-xs font-bold tracking-wide transition-colors cursor-pointer whitespace-nowrap shrink-0',
                      isActive ? 'text-slate-950' : 'text-slate-300 hover:text-white'
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="horizontal-program-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-emerald-400 shadow-md shadow-emerald-400/30"
                      />
                    )}
                    <span className="relative z-10 tabular-nums opacity-75">{program.number}</span>
                    <span className="relative z-10">{program.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {isDesktop && !reduced && (
          <div className="mt-3.5 flex items-center gap-4">
            <span className="font-heading text-xs font-bold text-emerald-400 tabular-nums whitespace-nowrap">
              0{activeIndex + 1} / 0{programs.length}
            </span>
            <div className="h-[2px] flex-1 overflow-hidden rounded-full bg-slate-800">
              <div
                ref={progressBarRef}
                className="h-full w-full origin-left bg-gradient-to-r from-emerald-500 via-emerald-400 to-teal-300 shadow-[0_0_12px_rgba(52,211,153,0.85)]"
                style={{ transform: 'scaleX(0)' }}
              />
            </div>
            <span className="font-heading text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-400 whitespace-nowrap">
              Scroll to Glide →
            </span>
          </div>
        )}
      </div>

      {/* Full-Width Centered Horizontal Track (lg+) / Staggered Vertical Stack (< lg) */}
      <div className="relative z-10 mt-5 overflow-x-clip py-2">
        <div
          ref={trackRef}
          className={cn(
            isDesktop && !reduced
              ? 'flex w-full items-stretch will-change-transform'
              : 'mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 sm:px-6 lg:px-8'
          )}
        >
          {programs.map((program, idx) => (
            <div
              key={program.id}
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
                <HoverTilt maxTilt={4} className="relative z-10">
                  <article className="glass-card-interactive grid grid-cols-1 overflow-hidden rounded-[1.5rem] border border-slate-800 bg-gradient-to-br from-slate-900/95 via-slate-900 to-emerald-950/45 lg:grid-cols-12 shadow-[0_28px_70px_-24px_rgba(0,0,0,0.7)]">
                    {/* Left Specs & Conversion Column */}
                    <div className="flex flex-col justify-between p-5 sm:p-6 lg:col-span-7 lg:p-8">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-heading text-xs font-extrabold uppercase tracking-[0.18em] text-emerald-400 tabular-nums">
                            Program {program.number} · {program.metricTag}
                          </span>
                          <span className="text-xs font-medium text-slate-400">
                            {program.subtitle}
                          </span>
                        </div>

                        <h3 className="mt-2 font-heading text-xl sm:text-2xl lg:text-[1.85rem] font-extrabold tracking-tight text-white">
                          {program.title}
                        </h3>

                        <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-300 max-w-xl">
                          {program.description}
                        </p>

                        <ul className="mt-4 space-y-2">
                          {program.highlights.map((item) => (
                            <li
                              key={item}
                              className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-200"
                            >
                              <CheckCircle2
                                className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                                aria-hidden="true"
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-5 flex flex-col gap-3 border-t border-slate-800 pt-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-xs font-medium leading-relaxed text-slate-400 max-w-[280px]">
                          {program.revenueNote}
                        </p>

                        <Magnetic maxDistance={8}>
                          <button
                            type="button"
                            onClick={() => onSelectProgram(program.selectValue)}
                            className="group inline-flex items-center justify-center gap-2 rounded-full bg-emerald-400 px-5 py-2.5 font-heading text-xs sm:text-sm font-extrabold text-slate-950 shadow-lg shadow-emerald-500/20 transition-all duration-200 hover:bg-emerald-300 whitespace-nowrap cursor-pointer"
                          >
                            <span>{program.ctaLabel}</span>
                            <ArrowRight
                              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                              aria-hidden="true"
                            />
                          </button>
                        </Magnetic>
                      </div>
                    </div>

                    {/* Right Hardware Visual Stage — Always eagerly loaded, full frame, zero cut-off */}
                    <div
                      data-cursor="view"
                      className="relative flex items-center justify-center overflow-hidden bg-slate-950/90 p-3 sm:p-4 lg:col-span-5"
                    >
                      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-slate-800/90 bg-slate-900 lg:aspect-auto lg:h-[370px]">
                        <div
                          data-home-h-parallax
                          className="h-full w-full will-change-transform"
                        >
                          <img
                            src={program.image}
                            alt={program.imageAlt}
                            width={1200}
                            height={900}
                            loading="eager"
                            referrerPolicy="no-referrer"
                            style={
                              program.imagePosition
                                ? { objectPosition: program.imagePosition }
                                : undefined
                            }
                            className="h-full w-full object-cover object-center"
                          />
                        </div>
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent"
                        />
                        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                          <span className="rounded-full border border-white/15 bg-slate-950/75 px-3 py-1 font-heading text-[11px] font-bold text-white backdrop-blur-md">
                            {program.shortLabel}
                          </span>
                          <span className="rounded-full border border-emerald-400/35 bg-emerald-500/20 px-2.5 py-1 font-heading text-[11px] font-bold text-emerald-300 backdrop-blur-md">
                            {program.metricTag}
                          </span>
                        </div>
                      </div>
                    </div>
                  </article>
                </HoverTilt>
              </motion.div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
