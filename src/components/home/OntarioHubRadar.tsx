import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Radio } from 'lucide-react';
import { DURATION, EASE, useReducedMotion } from '@/lib/motion';
import { cn } from '@/lib/utils';

export interface HubLocation {
  id: 'scarborough' | 'mississauga' | 'timmins';
  region: string;
  city: string;
  address: string;
  coverage: string;
  x: number;
  y: number;
  colorHex: string;
  pinClass: string;
  ringClass: string;
  badgeClass: string;
}

const HUBS: HubLocation[] = [
  {
    id: 'scarborough',
    region: 'East GTA — Scarborough',
    city: 'Scarborough',
    address: '3001 Markham Road, Unit #20, Scarborough, ON M1X 1L6',
    coverage: 'Toronto East · Durham · York Region · Kingston Corridor',
    x: 345,
    y: 268,
    colorHex: '#10b981',
    pinClass: 'text-emerald-600',
    ringClass: 'border-emerald-500 bg-emerald-50/70',
    badgeClass: 'text-emerald-700 bg-emerald-50 border-emerald-200',
  },
  {
    id: 'mississauga',
    region: 'West GTA — Mississauga',
    city: 'Mississauga',
    address: '7015 Tranmere Drive, Unit #2, Mississauga, ON L5S 1T7',
    coverage: 'Peel · Halton · Hamilton · Waterloo · Niagara & London',
    x: 274,
    y: 286,
    colorHex: '#2563eb',
    pinClass: 'text-blue-600',
    ringClass: 'border-blue-500 bg-blue-50/70',
    badgeClass: 'text-blue-700 bg-blue-50 border-blue-200',
  },
  {
    id: 'timmins',
    region: 'Northern Ontario — Timmins',
    city: 'Timmins',
    address: '380 Pine Street South, Timmins, ON P4N 2J9',
    coverage: 'Timmins · Sudbury · North Bay · Cochrane · Highway 11 Belt',
    x: 236,
    y: 112,
    colorHex: '#f59e0b',
    pinClass: 'text-amber-600',
    ringClass: 'border-amber-500 bg-amber-50/70',
    badgeClass: 'text-amber-800 bg-amber-50 border-amber-200',
  },
];

export const OntarioHubRadar: React.FC = () => {
  const reduced = useReducedMotion();
  const [activeId, setActiveId] = useState<HubLocation['id']>('scarborough');

  const activeHub = HUBS.find((h) => h.id === activeId) ?? HUBS[0];

  return (
    <div className="space-y-4">
      {/* Interactive Stylized Ontario Corridor Radar SVG */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-950 p-4 sm:p-5 text-white shadow-inner">
        <div className="mb-3 flex items-center justify-between text-[11px] font-heading font-semibold tracking-wider text-slate-300">
          <span className="inline-flex items-center gap-1.5 text-emerald-400">
            <Radio className="h-3.5 w-3.5" aria-hidden="true" />
            <span>ONTARIO DISPATCH CORRIDOR</span>
          </span>
          <span className="text-slate-400">Select a Hub</span>
        </div>

        <svg
          viewBox="0 0 460 340"
          className="h-56 w-full sm:h-64"
          role="img"
          aria-label="Interactive map of Smart Access Solution Ontario dispatch hubs in Scarborough, Mississauga, and Timmins"
        >
          <defs>
            <radialGradient id="radar-glow" cx="55%" cy="62%" r="55%">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="corridor-line" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="55%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#3b82f6" />
            </linearGradient>
          </defs>

          <rect width="460" height="340" rx="14" fill="url(#radar-glow)" />

          {/* Subtle Latitude/Longitude Technical Grid */}
          <g stroke="#1e293b" strokeWidth="1">
            <line x1="0" y1="85" x2="460" y2="85" />
            <line x1="0" y1="170" x2="460" y2="170" />
            <line x1="0" y1="255" x2="460" y2="255" />
            <line x1="115" y1="0" x2="115" y2="340" />
            <line x1="230" y1="0" x2="230" y2="340" />
            <line x1="345" y1="0" x2="345" y2="340" />
          </g>

          {/* Stylized Ontario Provincial Silhouette */}
          <path
            d="M52 142 L116 74 L218 42 L292 66 L320 128 L358 178 L422 214 L394 268 L340 296 L266 318 L216 296 L246 254 L208 214 L144 202 L86 184 Z"
            fill="#0f172a"
            fillOpacity="0.88"
            stroke="#334155"
            strokeWidth="1.5"
          />

          {/* Network Arcs Connecting the 3 Hubs */}
          <path
            d="M236 112 Q 312 182 345 268"
            fill="none"
            stroke="url(#corridor-line)"
            strokeWidth="2"
            strokeDasharray="5 6"
            strokeOpacity="0.8"
          />
          <path
            d="M236 112 Q 232 204 274 286"
            fill="none"
            stroke="url(#corridor-line)"
            strokeWidth="1.8"
            strokeDasharray="4 6"
            strokeOpacity="0.65"
          />
          <path
            d="M274 286 Q 312 284 345 268"
            fill="none"
            stroke="#34d399"
            strokeWidth="2.2"
          />

          {/* Interactive Hub Beacons */}
          {HUBS.map((hub) => {
            const isActive = hub.id === activeId;
            return (
              <g
                key={hub.id}
                onClick={() => setActiveId(hub.id)}
                onMouseEnter={() => setActiveId(hub.id)}
                className="cursor-pointer"
              >
                {/* Concentric Radar Pulse Ring on Active Hub */}
                {isActive && !reduced && (
                  <>
                    <motion.circle
                      cx={hub.x}
                      cy={hub.y}
                      r={14}
                      fill="none"
                      stroke={hub.colorHex}
                      strokeWidth="1.5"
                      initial={{ r: 8, opacity: 0.9 }}
                      animate={{ r: 34, opacity: 0 }}
                      transition={{ duration: 2.1, repeat: Infinity, ease: EASE.expoOut }}
                    />
                    <motion.circle
                      cx={hub.x}
                      cy={hub.y}
                      r={14}
                      fill="none"
                      stroke={hub.colorHex}
                      strokeWidth="1.2"
                      initial={{ r: 8, opacity: 0.7 }}
                      animate={{ r: 24, opacity: 0 }}
                      transition={{ duration: 2.1, delay: 0.7, repeat: Infinity, ease: EASE.expoOut }}
                    />
                  </>
                )}

                <circle
                  cx={hub.x}
                  cy={hub.y}
                  r={isActive ? 11 : 7}
                  fill={hub.colorHex}
                  fillOpacity={isActive ? 0.25 : 0.18}
                />
                <circle
                  cx={hub.x}
                  cy={hub.y}
                  r={isActive ? 6 : 4.5}
                  fill={hub.colorHex}
                  stroke="#ffffff"
                  strokeWidth="1.8"
                />

                <text
                  x={hub.id === 'mississauga' ? hub.x - 14 : hub.x + 14}
                  y={hub.id === 'mississauga' ? hub.y + 4 : hub.y + 4}
                  textAnchor={hub.id === 'mississauga' ? 'end' : 'start'}
                  fill={isActive ? '#ffffff' : '#94a3b8'}
                  fontSize="11"
                  fontWeight={isActive ? '700' : '600'}
                  fontFamily="Montserrat, sans-serif"
                >
                  {hub.city}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-3 text-xs text-slate-300">
          <span className="font-heading font-bold text-white">{activeHub.region}</span>
          <span className="text-slate-400">{activeHub.coverage}</span>
        </div>
      </div>

      {/* Interactive Hub Selector Cards */}
      <div className="space-y-2.5">
        {HUBS.map((hub) => {
          const isActive = hub.id === activeId;
          return (
            <button
              key={hub.id}
              type="button"
              onClick={() => setActiveId(hub.id)}
              className={cn(
                'relative w-full text-left flex items-start gap-3.5 rounded-2xl border p-4 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer',
                isActive
                  ? cn('shadow-md', hub.ringClass)
                  : 'border-slate-200/85 bg-white/85 hover:border-slate-300 hover:bg-white'
              )}
            >
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white border border-slate-200/80 shadow-xs">
                <MapPin className={cn('h-4 w-4', hub.pinClass)} aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-heading text-sm font-bold text-slate-900">{hub.region}</p>
                  {isActive && (
                    <motion.span
                      layoutId="hub-active-indicator"
                      transition={{ duration: DURATION.fast, ease: EASE.expoOut }}
                      className={cn(
                        'rounded-full border px-2.5 py-0.5 font-heading text-[10px] font-bold uppercase tracking-wider',
                        hub.badgeClass
                      )}
                    >
                      Active Hub
                    </motion.span>
                  )}
                </div>
                <p className="mt-0.5 text-xs sm:text-sm text-slate-600">{hub.address}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
