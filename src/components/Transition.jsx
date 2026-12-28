import { createContext, useCallback, useContext, useEffect, useMemo, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { gsap, scrollTo } from '@/lib/scroll';
import { prefersReducedMotion } from '@/lib/motion';

const TransitionContext = createContext(() => {});
export const useGo = () => useContext(TransitionContext);

/** A red sheet with a maple leaf covers the page, the route changes, and the sheet lifts away. */
export function TransitionProvider({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const sheet = useRef(null);
  const leaf = useRef(null);
  const covered = useRef(true);
  const busy = useRef(false);

  const go = useCallback((to) => {
    const [path, hash] = to.split('#');
    if (path.split('?')[0] === window.location.pathname) {
      if (path.includes('?')) navigate(to);
      scrollTo(hash ? `#${hash}` : 0);
      return;
    }
    if (busy.current) return;
    if (prefersReducedMotion()) {
      navigate(to);
      return;
    }
    busy.current = true;
    gsap.timeline()
      .set(sheet.current, { display: 'grid', yPercent: 100, borderRadius: '50% 50% 0 0 / 18% 18% 0 0' })
      .to(sheet.current, { yPercent: 0, borderRadius: '0% 0% 0 0 / 0% 0% 0 0', duration: 0.65, ease: 'power3.inOut' })
      .fromTo(leaf.current, { rotateY: -180, scale: 0.4, opacity: 0 }, { rotateY: 0, scale: 1, opacity: 1, duration: 0.55, ease: 'back.out(1.6)' }, 0.25)
      .call(() => {
        covered.current = true;
        navigate(to);
      });
  }, [navigate]);

  useEffect(() => {
    document.getElementById('main')?.focus({ preventScroll: true });
    if (!location.hash) scrollTo(0, { immediate: true });
    const jump = location.hash && setTimeout(() => scrollTo(location.hash, { immediate: true }), 350);
    if (covered.current) {
      covered.current = false;
      gsap.timeline({ onComplete: () => { busy.current = false; } })
        .to(leaf.current, { scale: 1.5, rotateY: 180, opacity: 0, duration: 0.45, ease: 'power2.in' }, 0.4)
        .to(sheet.current, { yPercent: -100, borderRadius: '0 0 50% 50% / 0 0 18% 18%', duration: 0.75, ease: 'power3.inOut' }, 0.55)
        .set(sheet.current, { display: 'none' });
    }
    return () => clearTimeout(jump);
  }, [location.pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  const value = useMemo(() => go, [go]);
  return (
    <TransitionContext.Provider value={value}>
      {children}
      <div className="sheet" ref={sheet} aria-hidden="true"><div ref={leaf}><img src="/logo-smart-access.png" alt="" className="sheet__logo" /></div></div>
    </TransitionContext.Provider>
  );
}

/** Link that plays the page transition but still behaves like a normal anchor. */
export function GoLink({ to, onClick, ...props }) {
  const go = useGo();
  return (
    <a
      href={to}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
        e.preventDefault();
        go(to);
      }}
      {...props}
    />
  );
}
