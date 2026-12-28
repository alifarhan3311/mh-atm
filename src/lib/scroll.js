import { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from './motion';

gsap.registerPlugin(ScrollTrigger);

let lenis = null;

export function startSmoothScroll() {
  if ('scrollRestoration' in window.history) {
    window.history.scrollRestoration = 'manual';
  }
  if (!window.location.hash) {
    window.scrollTo(0, 0);
  }
  if (prefersReducedMotion()) return () => {};
  lenis = new Lenis({ lerp: 0.095 });
  lenis.on('scroll', ScrollTrigger.update);
  const tick = (time) => lenis?.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  return () => {
    gsap.ticker.remove(tick);
    lenis?.destroy();
    lenis = null;
  };
}

export function scrollTo(target, { offset = -90, immediate = false } = {}) {
  if (lenis) {
    lenis.scrollTo(target, { offset: typeof target === 'number' ? 0 : offset, immediate, force: true, duration: 1.3 });
    return;
  }
  const top = typeof target === 'number' ? target : document.querySelector(target)?.getBoundingClientRect().top + window.scrollY + offset;
  if (Number.isFinite(top)) window.scrollTo(0, top);
}

export function lockScroll(locked) {
  if (locked) lenis?.stop();
  else lenis?.start();
  document.documentElement.classList.toggle('is-locked', locked);
}

/** Calls back with 0..1 as the element travels between the two ScrollTrigger positions. */
export function useScrollProgress(ref, onProgress, { start = 'top top', end = 'bottom bottom', enabled = true } = {}) {
  const callback = useRef(onProgress);
  callback.current = onProgress;
  useEffect(() => {
    if (!enabled || !ref.current) return undefined;
    // A refresh can land after the page has unmounted, when the refs are already empty.
    const run = (self) => { if (ref.current) callback.current(self.progress, self); };
    const trigger = ScrollTrigger.create({
      trigger: ref.current,
      start,
      end,
      onUpdate: run,
      onRefresh: run,
    });
    run(trigger);
    return () => trigger.kill();
  }, [ref, start, end, enabled]);
}

export { gsap, ScrollTrigger };
