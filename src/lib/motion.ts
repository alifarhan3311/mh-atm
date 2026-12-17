import { useEffect, useState } from 'react';

export const expoOut = [0.16, 1, 0.3, 1] as const;
export const power4Out = [0.19, 1, 0.22, 1] as const;
export const backOut = [0.34, 1.56, 0.64, 1] as const;
export const maskEase = [0.77, 0, 0.175, 1] as const;
export const sineInOut = [0.45, 0.05, 0.55, 0.95] as const;

export const EASE = {
  expoOut,
  power4Out,
  backOut,
  maskEase,
  sineInOut,
  cssExpoOut: 'cubic-bezier(0.16, 1, 0.3, 1)',
  cssPower4Out: 'cubic-bezier(0.19, 1, 0.22, 1)',
  cssBackOut: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
  cssMaskEase: 'cubic-bezier(0.77, 0, 0.175, 1)',
  gsapExpoOut: 'expo.out',
  gsapPower4Out: 'power4.out',
  gsapBackOut: 'back.out(1.4)',
  gsapMaskEase: 'power3.inOut',
} as const;

export const DURATION = {
  fast: 0.35,
  base: 0.7,
  slow: 1.1,
  cinematic: 1.6,
} as const;

export const STAGGER = {
  chars: 0.06,
  words: 0.09,
  cards: 0.12,
} as const;

export const durations = DURATION;
export const staggers = STAGGER;

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => prefersReducedMotion());

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event: MediaQueryListEvent) => {
      setReduced(event.matches);
    };
    setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}
