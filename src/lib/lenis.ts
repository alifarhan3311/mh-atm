import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from './motion';

gsap.registerPlugin(ScrollTrigger);

export interface LenisScrollState {
  scroll: number;
  limit: number;
  velocity: number;
  direction: number;
  progress: number;
}

type ScrollListener = (state: LenisScrollState) => void;

const listeners = new Set<ScrollListener>();

let instance: Lenis | null = null;
let tickerCallback: ((time: number) => void) | null = null;
let resizeTimer: number | null = null;
let isLocked = false;
let initialized = false;
let reducedMotionListenerBound = false;

function emitState(lenisInstance: Lenis) {
  const state: LenisScrollState = {
    scroll: lenisInstance.scroll ?? 0,
    limit: lenisInstance.limit ?? 1,
    velocity: lenisInstance.velocity ?? 0,
    direction: lenisInstance.direction ?? 0,
    progress: lenisInstance.progress ?? 0,
  };
  listeners.forEach((cb) => cb(state));
}

function handleDebouncedResize() {
  if (resizeTimer !== null) {
    window.clearTimeout(resizeTimer);
  }
  resizeTimer = window.setTimeout(() => {
    if (!prefersReducedMotion()) {
      instance?.resize();
      ScrollTrigger.refresh();
    }
  }, 180);
}

export function initLenis(): Lenis | null {
  if (typeof window === 'undefined') {
    return null;
  }

  // Reduced motion guard: destroy Lenis and kill all ScrollTriggers
  if (prefersReducedMotion()) {
    destroyLenis();
    return null;
  }

  if (instance) {
    return instance;
  }

  const options = {
    lerp: 0.085,
    duration: 1.2,
    wheelMultiplier: 1,
    smoothWheel: true,
    smoothTouch: false,
    syncTouch: false,
  } as ConstructorParameters<typeof Lenis>[0];

  instance = new Lenis(options);

  instance.on('scroll', () => {
    ScrollTrigger.update();
    if (instance) {
      emitState(instance);
    }
  });

  tickerCallback = (time: number) => {
    instance?.raf(time * 1000);
  };

  gsap.ticker.add(tickerCallback);
  gsap.ticker.lagSmoothing(0);

  if (!initialized) {
    window.addEventListener('resize', handleDebouncedResize, { passive: true });
    initialized = true;
  }

  if (!reducedMotionListenerBound && typeof window.matchMedia === 'function') {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    mq.addEventListener('change', (e) => {
      if (e.matches) {
        destroyLenis();
      } else {
        initLenis();
        ScrollTrigger.refresh();
      }
    });
    reducedMotionListenerBound = true;
  }

  if (isLocked) {
    instance.stop();
  }

  return instance;
}

export function destroyLenis(): void {
  if (tickerCallback) {
    gsap.ticker.remove(tickerCallback);
    tickerCallback = null;
  }
  if (instance) {
    instance.destroy();
    instance = null;
  }
  ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
}

export function getLenis(): Lenis | null {
  if (typeof window === 'undefined') return null;
  if (prefersReducedMotion()) return null;
  return instance ?? initLenis();
}

export function lockScroll(): void {
  isLocked = true;
  if (instance) {
    instance.stop();
  }
  if (typeof document !== 'undefined') {
    document.documentElement.classList.add('lenis-stopped');
    document.body.style.overflow = 'hidden';
  }
}

export function unlockScroll(): void {
  isLocked = false;
  if (instance) {
    instance.start();
  }
  if (typeof document !== 'undefined') {
    document.documentElement.classList.remove('lenis-stopped');
    document.body.style.overflow = '';
  }
}

export function scrollToPosition(
  target: number | string | HTMLElement,
  options?: { immediate?: boolean; offset?: number }
): void {
  if (typeof window === 'undefined') return;
  const immediate = options?.immediate ?? prefersReducedMotion();
  const offset = options?.offset ?? 0;

  if (instance && !prefersReducedMotion()) {
    instance.scrollTo(target, {
      immediate,
      offset,
      force: true,
    });
    return;
  }

  if (typeof target === 'number') {
    window.scrollTo({ top: target + offset, behavior: 'auto' });
  } else if (typeof target === 'string') {
    const el = document.querySelector(target);
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY + offset;
      window.scrollTo({ top, behavior: 'auto' });
    }
  } else if (target instanceof HTMLElement) {
    const top = target.getBoundingClientRect().top + window.scrollY + offset;
    window.scrollTo({ top, behavior: 'auto' });
  }
}

export function subscribeLenisScroll(cb: ScrollListener): () => void {
  listeners.add(cb);
  if (instance) {
    emitState(instance);
  }
  return () => {
    listeners.delete(cb);
  };
}

// Singleton export initialized on client when reduced motion is not preferred
export const lenis: Lenis | null =
  typeof window !== 'undefined' && !prefersReducedMotion() ? initLenis() : null;
