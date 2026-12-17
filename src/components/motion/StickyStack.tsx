import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import type { ScrollTrigger } from 'gsap/ScrollTrigger';
import { cn } from '@/lib/utils';
import { DURATION, EASE, STAGGER, useReducedMotion } from '@/lib/motion';
import { scrollToPosition } from '@/lib/lenis';

export interface StickyStackItem {
  id: string;
  label: string;
  content: React.ReactNode;
}

export interface StickyStackProps {
  items: StickyStackItem[];
  className?: string;
}

export const StickyStack: React.FC<StickyStackProps> = ({ items, className }) => {
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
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

  useEffect(() => {
    if (reduced || !isDesktop || !sectionRef.current || !stageRef.current || items.length <= 1) {
      return;
    }

    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px)', () => {
      const cards = cardRefs.current.filter(Boolean) as HTMLDivElement[];
      if (cards.length <= 1) return;

      const totalSteps = cards.length - 1;

      // Initial state: first card in view, subsequent cards tucked below stage
      cards.forEach((card, index) => {
        gsap.set(card, {
          yPercent: index === 0 ? 0 : 112,
          scale: 1,
          opacity: index === 0 ? 1 : 0.96,
          zIndex: index + 1,
          transformOrigin: 'top center',
        });
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 108px',
          end: () => `+=${totalSteps * 520}`,
          pin: true,
          scrub: 0.65,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            triggerRef.current = self;
            const nextActive = Math.min(
              cards.length - 1,
              Math.round(self.progress * totalSteps)
            );
            setActiveIndex(nextActive);
          },
        },
      });

      triggerRef.current = tl.scrollTrigger ?? null;

      for (let i = 1; i < cards.length; i++) {
        const label = `step-${i}`;
        tl.addLabel(label, i - 1);

        // Incoming card rises cleanly into stacked offset
        tl.to(
          cards[i],
          {
            yPercent: i * 3.2,
            opacity: 1,
            duration: 1,
            ease: EASE.gsapExpoOut,
          },
          label
        );

        // Previous cards compress and gently recede behind the incoming card
        for (let prev = 0; prev < i; prev++) {
          const depth = i - prev;
          tl.to(
            cards[prev],
            {
              scale: Math.max(0.86, 1 - depth * 0.055),
              opacity: Math.max(0.45, 1 - depth * 0.25),
              yPercent: prev * 2 - depth * 1.5,
              duration: 1,
              ease: EASE.gsapExpoOut,
            },
            label
          );
        }
      }

      return () => {
        triggerRef.current = null;
        tl.kill();
      };
    });

    return () => {
      mm.revert();
    };
  }, [reduced, isDesktop, items.length]);

  const jumpToCard = (idx: number) => {
    const st = triggerRef.current;
    if (!st || items.length <= 1) return;
    const progress = idx / (items.length - 1);
    const targetY = st.start + (st.end - st.start) * progress;
    scrollToPosition(targetY);
  };

  // Below lg or reduced-motion: clean stagger-up vertical list (no pinning)
  if (reduced || !isDesktop) {
    return (
      <div className={cn('flex flex-col gap-6', className)}>
        {items.map((item, idx) =>
          reduced ? (
            <div key={item.id}>{item.content}</div>
          ) : (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: DURATION.base,
                delay: idx * STAGGER.cards,
                ease: EASE.expoOut,
              }}
            >
              {item.content}
            </motion.div>
          )
        )}
      </div>
    );
  }

  return (
    <div ref={sectionRef} className={cn('relative', className)}>
      {/* Interactive step rail above stacked stage */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2" role="tablist" aria-label="Revenue program steps">
          {items.map((item, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => jumpToCard(idx)}
                className={cn(
                  'inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-heading font-semibold tracking-wide transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] whitespace-nowrap cursor-pointer',
                  isActive
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                    : 'bg-white/80 text-slate-600 border border-slate-200 hover:border-emerald-300 hover:text-emerald-700'
                )}
              >
                <span className="tabular-nums opacity-80">0{idx + 1}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3 text-xs font-medium text-slate-500 tabular-nums">
          <span>Program</span>
          <span className="font-heading font-bold text-slate-900">
            0{activeIndex + 1} / 0{items.length}
          </span>
        </div>
      </div>

      {/* Pinned stacking stage */}
      <div ref={stageRef} className="relative h-[530px] w-full overflow-hidden rounded-3xl">
        {items.map((item, idx) => (
          <div
            key={item.id}
            ref={(el) => {
              cardRefs.current[idx] = el;
            }}
            className="absolute inset-x-0 top-0 h-[490px] w-full"
          >
            {item.content}
          </div>
        ))}
      </div>
    </div>
  );
};
