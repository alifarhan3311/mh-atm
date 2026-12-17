import React, { useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { cn } from '@/lib/utils';
import { useReducedMotion } from '@/lib/motion';

export interface ScrollScrubTextProps {
  text: string;
  highlightWords?: string[];
  className?: string;
  as?: 'p' | 'h2' | 'h3' | 'div';
}

export const ScrollScrubText: React.FC<ScrollScrubTextProps> = ({
  text,
  highlightWords = [],
  className,
  as: Tag = 'p',
}) => {
  const reduced = useReducedMotion();
  const containerRef = useRef<HTMLElement | null>(null);

  const highlightSet = useMemo(
    () => new Set(highlightWords.map((w) => w.toLowerCase())),
    [highlightWords]
  );

  const words = useMemo(() => text.split(/\s+/).filter(Boolean), [text]);

  useEffect(() => {
    if (reduced || !containerRef.current) return;

    const root = containerRef.current;
    const wordEls = root.querySelectorAll<HTMLElement>('[data-scrub-word]');
    if (!wordEls.length) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        wordEls,
        {
          opacity: 0.14,
          y: 8,
        },
        {
          opacity: 1,
          y: 0,
          stagger: 0.08,
          ease: 'none',
          scrollTrigger: {
            trigger: root,
            start: 'top 82%',
            end: 'bottom 42%',
            scrub: 0.6,
          },
        }
      );
    }, root);

    return () => ctx.revert();
  }, [reduced, text]);

  return (
    <Tag
      ref={containerRef as React.RefObject<never>}
      className={cn('leading-[1.2] tracking-tight', className)}
    >
      {words.map((word, idx) => {
        const clean = word.replace(/[^a-zA-Z0-9%+]/g, '').toLowerCase();
        const isHighlight = highlightSet.has(clean);
        return (
          <span
            key={`scrub-${idx}-${word}`}
            data-scrub-word
            className={cn(
              'inline-block mr-[0.26em] last:mr-0',
              isHighlight ? 'text-emerald-600' : 'text-slate-900',
              reduced && 'opacity-100'
            )}
          >
            {word}
          </span>
        );
      })}
    </Tag>
  );
};
