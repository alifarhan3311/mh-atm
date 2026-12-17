import React, { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, DollarSign, Sliders, Sparkles, TrendingUp } from 'lucide-react';
import { Magnetic } from '@/components/motion';
import { DURATION, EASE, useReducedMotion } from '@/lib/motion';
import { cn } from '@/lib/utils';

export interface RevenueEstimatePayload {
  program: string;
  dailyTx: number;
  surcharge: number;
  monthlyIncome: number;
  venuePreset?: string;
}

interface RevenueSimulatorProps {
  onLockEstimate: (payload: RevenueEstimatePayload) => void;
}

const PROGRAMS = [
  {
    id: 'turnkey',
    label: 'Turnkey Free',
    fullName: 'Turnkey Free Placement',
    share: 0.4,
    shareLabel: '40% avg. share · $0 capital',
    color: 'from-emerald-500 to-emerald-400',
  },
  {
    id: 'cash-load',
    label: 'Merchant Cash Load',
    fullName: 'Merchant Cash Load',
    share: 0.8,
    shareLabel: '80% share · Store-funded vault',
    color: 'from-teal-400 to-emerald-400',
  },
  {
    id: 'own-atm',
    label: 'Own ATM (100%)',
    fullName: 'Own ATM & Keep 100%',
    share: 1.0,
    shareLabel: '100% surcharge kept · Own hardware',
    color: 'from-emerald-400 to-lime-300',
  },
] as const;

const VENUE_PRESETS = [
  { id: 'convenience', label: 'Convenience Store', dailyTx: 35, surcharge: 3.25 },
  { id: 'nightlife', label: 'Bar & Nightlife', dailyTx: 70, surcharge: 3.75 },
  { id: 'dispensary', label: 'Cannabis Retail', dailyTx: 90, surcharge: 3.5 },
  { id: 'hotel', label: 'Hotel / Lobby', dailyTx: 50, surcharge: 3.5 },
  { id: 'plaza', label: 'Plaza / Cafe', dailyTx: 25, surcharge: 3.0 },
] as const;

const CAD = new Intl.NumberFormat('en-CA', {
  style: 'currency',
  currency: 'CAD',
  maximumFractionDigits: 0,
});

export const RevenueSimulator: React.FC<RevenueSimulatorProps> = ({ onLockEstimate }) => {
  const reduced = useReducedMotion();
  const cardRef = useRef<HTMLDivElement | null>(null);
  const spotlightRef = useRef<HTMLDivElement | null>(null);

  const [selectedId, setSelectedId] = useState<(typeof PROGRAMS)[number]['id']>('cash-load');
  const [activePreset, setActivePreset] = useState<string>('convenience');
  const [dailyTx, setDailyTx] = useState(35);
  const [surcharge, setSurcharge] = useState(3.25);

  const activeProgram = useMemo(
    () => PROGRAMS.find((p) => p.id === selectedId) ?? PROGRAMS[1],
    [selectedId]
  );

  const metrics = useMemo(() => {
    const monthlyGross = dailyTx * 30 * surcharge;
    const activeMonthly = Math.round(monthlyGross * activeProgram.share);
    const activeAnnual = activeMonthly * 12;
    const comparison = PROGRAMS.map((p) => ({
      ...p,
      monthly: Math.round(monthlyGross * p.share),
      pct: Math.round(p.share * 100),
    }));
    return { activeMonthly, activeAnnual, comparison };
  }, [dailyTx, surcharge, activeProgram]);

  const applyPreset = (preset: (typeof VENUE_PRESETS)[number]) => {
    setActivePreset(preset.id);
    setDailyTx(preset.dailyTx);
    setSurcharge(preset.surcharge);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || !cardRef.current || !spotlightRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    spotlightRef.current.style.background = `radial-gradient(560px circle at ${x}px ${y}px, rgba(16, 185, 129, 0.16), transparent 65%)`;
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      className="relative overflow-hidden rounded-[2rem] bg-slate-950 p-6 sm:p-10 lg:p-12 text-white border border-slate-800 shadow-[0_32px_80px_-28px_rgba(15,23,42,0.55)]"
    >
      {/* Mouse-tracking spotlight aura */}
      <div
        ref={spotlightRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
      />

      {/* Ambient Architectural Glow + Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-emerald-500/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -bottom-24 h-72 w-72 rounded-full bg-emerald-700/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #34d399 1px, transparent 1px), linear-gradient(to bottom, #34d399 1px, transparent 1px)',
          backgroundSize: '42px 42px',
        }}
      />

      <div className="relative z-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
        {/* Left Interactive Controls */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex items-center gap-2.5 text-xs font-heading font-bold uppercase tracking-[0.2em] text-emerald-400">
            <Sliders className="h-4 w-4" aria-hidden="true" />
            <span>Interactive Surcharge Simulator</span>
          </div>

          <div>
            <h3 className="font-heading text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Model Your Monthly ATM Revenue
            </h3>
            <p className="mt-2 text-sm text-slate-400 max-w-xl">
              Tap a typical Ontario venue preset or fine-tune the sliders to preview real monthly and
              annual merchant earnings.
            </p>
          </div>

          {/* 1-Click Ontario Venue Presets */}
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 font-heading text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
              <Sparkles className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              <span>Quick Venue Presets</span>
            </span>
            <div className="flex flex-wrap gap-2">
              {VENUE_PRESETS.map((preset) => {
                const isSelected = activePreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    className={cn(
                      'rounded-full px-3.5 py-1.5 font-heading text-xs font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap',
                      isSelected
                        ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/60 shadow-[0_0_16px_rgba(16,185,129,0.2)]'
                        : 'bg-slate-900/80 text-slate-300 border border-slate-800 hover:border-slate-600 hover:text-white'
                    )}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Program Segmented Selector with Framer Motion layoutId pill */}
          <div
            role="tablist"
            aria-label="Select ATM revenue program"
            className="grid grid-cols-1 gap-2 rounded-2xl bg-slate-900/90 p-1.5 border border-slate-800 sm:grid-cols-3"
          >
            {PROGRAMS.map((prog) => {
              const isSelected = prog.id === selectedId;
              return (
                <button
                  key={prog.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedId(prog.id)}
                  className={cn(
                    'relative rounded-xl px-4 py-2.5 font-heading text-xs font-bold tracking-wide transition-colors cursor-pointer whitespace-nowrap',
                    isSelected ? 'text-slate-950' : 'text-slate-300 hover:text-white'
                  )}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="sim-program-pill"
                      transition={
                        reduced
                          ? { duration: 0.01 }
                          : { type: 'spring', stiffness: 420, damping: 32 }
                      }
                      className="absolute inset-0 rounded-xl bg-emerald-400 shadow-md shadow-emerald-500/30"
                    />
                  )}
                  <span className="relative z-10">{prog.label}</span>
                </button>
              );
            })}
          </div>

          {/* Tactile Range Sliders */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
              <div className="flex items-center justify-between text-xs font-heading">
                <label htmlFor="sim-daily-tx" className="font-semibold text-slate-300">
                  Daily Withdrawals
                </label>
                <span className="font-extrabold text-emerald-400 tabular-nums text-sm">
                  {dailyTx} / day
                </span>
              </div>
              <input
                id="sim-daily-tx"
                type="range"
                min={10}
                max={120}
                step={5}
                value={dailyTx}
                onChange={(e) => {
                  setActivePreset('custom');
                  setDailyTx(Number(e.target.value));
                }}
                className="mt-4 h-2 w-full cursor-pointer appearance-none rounded-full bg-slate-800 accent-emerald-400"
              />
              <div className="mt-2 flex justify-between text-[11px] text-slate-500 tabular-nums">
                <span>10 / day</span>
                <span>~{(dailyTx * 30).toLocaleString('en-CA')} / mo</span>
                <span>120 / day</span>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
              <div className="flex items-center justify-between text-xs font-heading">
                <label htmlFor="sim-surcharge" className="font-semibold text-slate-300">
                  Surcharge Fee (CAD)
                </label>
                <span className="font-extrabold text-emerald-400 tabular-nums text-sm">
                  ${surcharge.toFixed(2)}
                </span>
              </div>
              <input
                id="sim-surcharge"
                type="range"
                min={2.5}
                max={4.5}
                step={0.25}
                value={surcharge}
                onChange={(e) => {
                  setActivePreset('custom');
                  setSurcharge(Number(e.target.value));
                }}
                className="mt-4 h-2 w-full cursor-pointer appearance-none rounded-full bg-slate-800 accent-emerald-400"
              />
              <div className="mt-2 flex justify-between text-[11px] text-slate-500 tabular-nums">
                <span>$2.50</span>
                <span>Ontario Standard</span>
                <span>$4.50</span>
              </div>
            </div>
          </div>

          {/* Animated Comparison Bars */}
          <div className="space-y-3 pt-1">
            {metrics.comparison.map((item) => {
              const isCurrent = item.id === selectedId;
              return (
                <div key={item.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span
                      className={cn(
                        'font-heading font-semibold',
                        isCurrent ? 'text-white' : 'text-slate-400'
                      )}
                    >
                      {item.fullName}
                    </span>
                    <span
                      className={cn(
                        'font-heading font-bold tabular-nums',
                        isCurrent ? 'text-emerald-400' : 'text-slate-400'
                      )}
                    >
                      {CAD.format(item.monthly)} / mo
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                    <motion.div
                      animate={{ scaleX: Math.max(0.04, item.pct / 100) }}
                      transition={{ duration: reduced ? 0.01 : DURATION.fast, ease: EASE.expoOut }}
                      className={cn(
                        'h-full w-full origin-left rounded-full bg-gradient-to-r',
                        isCurrent ? item.color : 'from-slate-600 to-slate-500 opacity-50'
                      )}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Live Output Display Card */}
        <div className="lg:col-span-5">
          <div className="rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-slate-900 via-emerald-950/55 to-slate-900 p-6 sm:p-8 shadow-inner">
            <div className="flex items-center justify-between text-xs font-heading font-semibold text-emerald-300">
              <span>Estimated Passive Income</span>
              <TrendingUp className="h-4 w-4 text-emerald-400" aria-hidden="true" />
            </div>

            <div className="mt-5">
              <p className="text-xs uppercase tracking-[0.16em] text-slate-400 font-heading font-bold">
                Monthly Merchant Payout
              </p>
              <motion.p
                key={metrics.activeMonthly}
                initial={reduced ? undefined : { opacity: 0.45, y: 8, scale: 0.98 }}
                animate={reduced ? undefined : { opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.28, ease: EASE.expoOut }}
                className="mt-1 font-heading text-5xl sm:text-6xl font-black tracking-tight text-white tabular-nums"
              >
                {CAD.format(metrics.activeMonthly)}
              </motion.p>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 border-y border-slate-800 py-4">
              <div>
                <span className="block text-[11px] font-heading font-semibold uppercase tracking-wider text-slate-400">
                  Projected Annual
                </span>
                <motion.span
                  key={metrics.activeAnnual}
                  initial={reduced ? undefined : { opacity: 0.5 }}
                  animate={reduced ? undefined : { opacity: 1 }}
                  className="mt-1 block font-heading text-xl font-extrabold text-emerald-400 tabular-nums"
                >
                  {CAD.format(metrics.activeAnnual)}
                </motion.span>
              </div>
              <div>
                <span className="block text-[11px] font-heading font-semibold uppercase tracking-wider text-slate-400">
                  Selected Tier
                </span>
                <span className="mt-1 block font-heading text-sm font-bold text-white leading-snug">
                  {activeProgram.label}
                </span>
              </div>
            </div>

            <p className="mt-4 flex items-center gap-2 text-xs text-slate-300">
              <DollarSign className="h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
              <span>{activeProgram.shareLabel}</span>
            </p>

            <div className="mt-6">
              <Magnetic maxDistance={10} className="w-full">
                <button
                  type="button"
                  onClick={() =>
                    onLockEstimate({
                      program: activeProgram.fullName,
                      dailyTx,
                      surcharge,
                      monthlyIncome: metrics.activeMonthly,
                      venuePreset: VENUE_PRESETS.find((v) => v.id === activePreset)?.label,
                    })
                  }
                  className="group flex w-full items-center justify-center gap-2.5 rounded-full bg-emerald-500 px-6 py-3.5 font-heading text-sm font-extrabold text-slate-950 shadow-lg shadow-emerald-500/25 transition-all duration-200 hover:bg-emerald-400 cursor-pointer whitespace-nowrap"
                >
                  <span>Lock In This Estimate</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </button>
              </Magnetic>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
