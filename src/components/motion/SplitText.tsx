import React, { useMemo, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { cn } from '@/lib/utils';
import { DURATION, EASE, STAGGER, useReducedMotion } from '@/lib/motion';

export interface SplitTextProps {
  id?: string;
  children?: React.ReactNode;
  text?: string;
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'span' | 'div';
  type?: 'lines' | 'words' | 'chars';
  stagger?: number;
  delay?: number;
  trigger?: 'scroll' | 'mount' | 'inView';
  className?: string;
  lineClassName?: string;
}

function extractText(node: React.ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractText).join('');
  }
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return extractText(node.props.children);
  }
  return '';
}

export const SplitText: React.FC<SplitTextProps> = ({
  id,
  children,
  text,
  as: Tag = 'h2',
  type = 'words',
  stagger,
  delay = 0,
  trigger = 'scroll',
  className,
  lineClassName,
}) => {
  const reduced = useReducedMotion();
  const containerRef = useRef<HTMLElement | null>(null);

  const rawText = useMemo(() => (text !== undefined ? text : extractText(children)), [text, children]);

  const resolvedStagger =
    stagger ??
    (type === 'chars' ? STAGGER.chars : type === 'words' ? STAGGER.words : STAGGER.cards);

  const tokens = useMemo(() => {
    if (type === 'lines') {
      return rawText.split('\n').filter(Boolean);
    }
    if (type === 'words') {
      return rawText.split(/\s+/).filter(Boolean);
    }
    // chars grouped by words so line-wrapping never breaks mid-word
    return rawText.split(/\s+/).filter(Boolean);
  }, [rawText, type]);

  useEffect(() => {
    if (reduced || trigger !== 'scroll' || !containerRef.current) {
      return;
    }

    const root = containerRef.current;
    const units = root.querySelectorAll<HTMLElement>('[data-split-unit]');
    if (!units.length) return;

    const ctx = gsap.context(() => {
      gsap.set(units, {
        yPercent: 112,
        rotateX: 16,
        opacity: 0,
        transformOrigin: '50% 100%',
        willChange: 'transform, opacity',
      });

      gsap.to(units, {
        yPercent: 0,
        rotateX: 0,
        opacity: 1,
        duration: DURATION.base,
        delay,
        stagger: resolvedStagger,
        ease: EASE.gsapExpoOut,
        clearProps: 'willChange',
        scrollTrigger: {
          trigger: root,
          start: 'top 86%',
          once: true,
        },
      });
    }, root);

    return () => ctx.revert();
  }, [reduced, trigger, rawText, delay, resolvedStagger]);

  if (reduced) {
    return (
      <Tag id={id} className={className}>
        {rawText}
      </Tag>
    );
  }

  // Framer Motion driven for 'mount' or 'inView' (ideal for hero slides & dynamic swaps)
  if (trigger === 'mount' || trigger === 'inView') {
    let charCounter = 0;
    const motionProps =
      trigger === 'mount'
        ? { initial: 'hidden' as const, animate: 'visible' as const }
        : {
            initial: 'hidden' as const,
            whileInView: 'visible' as const,
            viewport: { once: true, amount: 0.25 },
          };

    return (
      <Tag
        id={id}
        className={cn('[perspective:900px]', className)}
        aria-label={rawText}
      >
        {type === 'lines' &&
          tokens.map((line, idx) => (
            <span
              key={`line-${idx}`}
              aria-hidden="true"
              className={cn('block overflow-hidden pb-[0.08em]', lineClassName)}
            >
              <motion.span
                className="inline-block will-change-transform"
                variants={{
                  hidden: { y: '110%', rotateX: 14, opacity: 0 },
                  visible: {
                    y: '0%',
                    rotateX: 0,
                    opacity: 1,
                    transition: {
                      duration: DURATION.base,
                      delay: delay + idx * resolvedStagger,
                      ease: EASE.expoOut,
                    },
                  },
                }}
                {...motionProps}
              >
                {line}
              </motion.span>
            </span>
          ))}

        {type === 'words' &&
          tokens.map((word, idx) => (
            <span
              key={`word-${idx}-${word}`}
              aria-hidden="true"
              className="inline-block overflow-hidden align-bottom pb-[0.08em] mr-[0.28em] last:mr-0"
            >
              <motion.span
                className="inline-block origin-bottom will-change-transform"
                variants={{
                  hidden: { y: '110%', rotateX: 16, opacity: 0 },
                  visible: {
                    y: '0%',
                    rotateX: 0,
                    opacity: 1,
                    transition: {
                      duration: DURATION.base,
                      delay: delay + idx * resolvedStagger,
                      ease: EASE.expoOut,
                    },
                  },
                }}
                {...motionProps}
              >
                {word}
              </motion.span>
            </span>
          ))}

        {type === 'chars' &&
          tokens.map((word, wIdx) => (
            <span
              key={`cword-${wIdx}`}
              aria-hidden="true"
              className="inline-flex overflow-hidden align-bottom pb-[0.08em] mr-[0.28em] last:mr-0"
            >
              {Array.from(word).map((char, cIdx) => {
                const index = charCounter++;
                return (
                  <motion.span
                    key={`char-${wIdx}-${cIdx}`}
                    className="inline-block origin-bottom will-change-transform"
                    variants={{
                      hidden: { y: '112%', rotateX: 18, opacity: 0 },
                      visible: {
                        y: '0%',
                        rotateX: 0,
                        opacity: 1,
                        transition: {
                          duration: DURATION.base,
                          delay: delay + index * resolvedStagger,
                          ease: EASE.expoOut,
                        },
                      },
                    }}
                    {...motionProps}
                  >
                    {char}
                  </motion.span>
                );
              })}
            </span>
          ))}
      </Tag>
    );
  }

  // GSAP ScrollTrigger driven ('scroll')
  return (
    <Tag
      id={id}
      ref={containerRef as React.RefObject<never>}
      className={cn('[perspective:900px]', className)}
      aria-label={rawText}
    >
      {type === 'lines' &&
        tokens.map((line, idx) => (
          <span
            key={`sline-${idx}`}
            aria-hidden="true"
            className={cn('block overflow-hidden pb-[0.08em]', lineClassName)}
          >
            <span data-split-unit className="inline-block">
              {line}
            </span>
          </span>
        ))}

      {type === 'words' &&
        tokens.map((word, idx) => (
          <span
            key={`sword-${idx}`}
            aria-hidden="true"
            className="inline-block overflow-hidden align-bottom pb-[0.08em] mr-[0.28em] last:mr-0"
          >
            <span data-split-unit className="inline-block">
              {word}
            </span>
          </span>
        ))}

      {type === 'chars' &&
        tokens.map((word, wIdx) => (
          <span
            key={`scword-${wIdx}`}
            aria-hidden="true"
            className="inline-flex overflow-hidden align-bottom pb-[0.08em] mr-[0.28em] last:mr-0"
          >
            {Array.from(word).map((char, cIdx) => (
              <span key={`schar-${wIdx}-${cIdx}`} data-split-unit className="inline-block">
                {char}
              </span>
            ))}
          </span>
        ))}
    </Tag>
  );
};
