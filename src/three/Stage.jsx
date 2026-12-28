import { useEffect, useImperativeHandle, useRef, useState } from 'react';
import { useReducedMotion } from '@/lib/motion';

const LOADERS = {
  seasons: () => import('./seasons').then((m) => m.createSeasons),
  showroom: () => import('./showroom').then((m) => m.createShowroom),
  ontario: () => import('./ontario').then((m) => m.createOntario),
};

/**
 * Hosts one Three.js scene. The library is fetched only when the stage nears the screen,
 * and `onReady` receives the scene handle once it can be driven.
 */
export function Stage({ scene, label, fallback, className = '', options, onReady, ref }) {
  const reduced = useReducedMotion();
  const boxRef = useRef(null);
  const canvasRef = useRef(null);
  const handle = useRef(null);
  const latest = useRef({ options, onReady });
  latest.current = { options, onReady };
  const [state, setState] = useState('idle');

  useImperativeHandle(ref, () => ({ call: (method, ...args) => handle.current?.[method]?.(...args) }), []);

  useEffect(() => {
    let cancelled = false;
    const observer = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      try {
        const create = await LOADERS[scene]();
        if (cancelled) return;
        handle.current = create({ canvas: canvasRef.current, container: boxRef.current, reduced, ...latest.current.options });
        latest.current.onReady?.(handle.current);
        setState('ready');
      } catch (error) {
        console.error('3D scene unavailable', error);
        if (!cancelled) setState('failed');
      }
    }, { rootMargin: '700px' });
    observer.observe(boxRef.current);
    return () => {
      cancelled = true;
      observer.disconnect();
      handle.current?.dispose();
      handle.current = null;
    };
  }, [scene, reduced]);

  return (
    <div ref={boxRef} className={`stage stage--${state} ${className}`} role="img" aria-label={label}>
      <canvas key={String(reduced)} ref={canvasRef} />
      {state === 'failed' && fallback && <img src={fallback} alt="" />}
    </div>
  );
}
