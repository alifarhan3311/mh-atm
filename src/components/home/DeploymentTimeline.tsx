import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { Banknote, ClipboardCheck, ShieldCheck, Wrench } from 'lucide-react';
import { HoverTilt, SplitText } from '@/components/motion';
import { DURATION, EASE, useReducedMotion } from '@/lib/motion';
import { cn } from '@/lib/utils';

const STEPS = [
  {
    number: '01',
    title: 'Site & Traffic Audit',
    turnaround: 'Same Business Day',
    description:
      'An Ontario placement specialist evaluates foot traffic, floor visibility, and optimal surcharge pricing for your venue.',
    icon: ClipboardCheck,
    threshold: 0.05,
  },
  {
    number: '02',
    title: '48-Hour Installation',
    turnaround: 'Zero Store Disruption',
    description:
      'Our in-house technicians bolt your UL-291 vault terminal, activate encrypted LTE wireless telemetry, and test Interac® tap.',
    icon: Wrench,
    threshold: 0.34,
  },
  {
    number: '03',
    title: 'Insured Cash Loading',
    turnaround: '100% Covered Vault',
    description:
      'Armored replenishment teams stock your cassette automatically based on real-time low-cash alerts — or load your own register cash.',
    icon: ShieldCheck,
    threshold: 0.64,
  },
  {
    number: '04',
    title: 'Monthly CAD Payouts',
    turnaround: 'Direct EFT Deposit',
    description:
      'Surcharge earnings deposit directly into your Canadian business account every month alongside transparent portal statements.',
    icon: Banknote,
    threshold: 0.88,
  },
] as const;

export const DeploymentTimeline: React.FC = () => {
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const beamRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(reduced ? 1 : 0);

  useEffect(() => {
    if (reduced || !sectionRef.current || !beamRef.current) {
      setProgress(1);
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        beamRef.current,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 76%',
            end: 'bottom 58%',
            scrub: 0.55,
            onUpdate: (self) => {
              setProgress(self.progress);
            },
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reduced]);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="deployment-timeline-heading"
      className="relative overflow-hidden bg-white py-20 sm:py-28 border-b border-slate-200/75"
    >
      <div aria-hidden="true" className="mesh-pattern pointer-events-none absolute inset-0 opacity-45" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-heading text-xs font-bold uppercase tracking-[0.22em] text-emerald-700">
              Rapid Ontario Rollout
            </p>
            <SplitText
              id="deployment-timeline-heading"
              as="h2"
              type="words"
              trigger="scroll"
              text="From First Call to Earning Cash in 48 Hours"
              className="mt-2 font-heading text-3xl sm:text-4xl font-extrabold leading-[1.12] tracking-tight text-slate-900"
            />
          </div>

          <p className="max-w-md text-sm sm:text-base leading-relaxed text-slate-600">
            No subcontractors, no phone-line trenching, and no waiting months for hardware. Our local
            fleets handle every step end-to-end.
          </p>
        </div>

        {/* Scroll-Drawn Horizontal Emerald Laser Beam (Desktop) */}
        <div className="relative mt-14">
          <div
            aria-hidden="true"
            className="hidden lg:block absolute left-8 right-8 top-7 h-[3px] rounded-full bg-slate-200 overflow-hidden"
          >
            <div
              ref={beamRef}
              className="h-full w-full origin-left rounded-full bg-gradient-to-r from-emerald-600 via-emerald-400 to-teal-400 shadow-[0_0_16px_rgba(16,185,129,0.75)]"
              style={{ transform: reduced ? 'scaleX(1)' : 'scaleX(0)' }}
            />
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, idx) => {
              const Icon = step.icon;
              const isLit = reduced || progress >= step.threshold;

              return (
                <motion.div
                  key={step.number}
                  initial={reduced ? { opacity: 0 } : { opacity: 0, y: 24 }}
                  whileInView={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: DURATION.base,
                    delay: reduced ? 0 : idx * 0.1,
                    ease: EASE.expoOut,
                  }}
                  className="relative flex flex-col"
                >
                  {/* Milestone Node */}
                  <div className="relative z-10 mb-5 flex items-center gap-3">
                    <div
                      className={cn(
                        'relative flex h-14 w-14 items-center justify-center rounded-2xl border-2 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
                        isLit
                          ? 'border-emerald-500 bg-emerald-600 text-white shadow-lg shadow-emerald-600/30 scale-105'
                          : 'border-slate-200 bg-white text-slate-400'
                      )}
                    >
                      {isLit && !reduced && (
                        <span
                          aria-hidden="true"
                          className="absolute -inset-1.5 rounded-2xl border border-emerald-400/45 animate-glow"
                        />
                      )}
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>

                    <div className="lg:hidden">
                      <span className="block font-heading text-xs font-extrabold tracking-widest text-emerald-700 tabular-nums">
                        STEP {step.number}
                      </span>
                      <span className="block text-xs font-semibold text-slate-500">
                        {step.turnaround}
                      </span>
                    </div>
                  </div>

                  {/* Milestone Card */}
                  <HoverTilt maxTilt={5} className="flex-1">
                    <div
                      className={cn(
                        'h-full rounded-3xl border p-6 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
                        isLit
                          ? 'glass-panel-emerald shadow-[0_18px_40px_-22px_rgba(6,78,59,0.22)]'
                          : 'glass-panel opacity-80'
                      )}
                    >
                      <div className="hidden lg:flex items-center justify-between gap-2 text-xs">
                        <span className="font-heading font-extrabold tracking-[0.16em] text-emerald-700 tabular-nums">
                          STEP {step.number}
                        </span>
                        <span className="font-medium text-slate-500">{step.turnaround}</span>
                      </div>

                      <h3 className="mt-0 lg:mt-3 font-heading text-lg font-extrabold tracking-tight text-slate-900">
                        {step.title}
                      </h3>

                      <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        {step.description}
                      </p>
                    </div>
                  </HoverTilt>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
