import { Children, useEffect, useRef, useState } from 'react';
import { LEAF_PATH } from '@/lib/leaf';
import { clamp01, prefersReducedMotion, useReducedMotion } from '@/lib/motion';
import { gsap, useScrollProgress } from '@/lib/scroll';
import { GoLink } from './Transition';

export const Leaf = ({ className = 'leaf' }) => (
  <svg className={className} viewBox="-1 -1.05 2 2.1" aria-hidden="true"><path d={LEAF_PATH} fill="currentColor" /></svg>
);

/** Two stacked copies of the label; the parent's hover rolls one over the other. */
export const Roll = ({ children }) => (
  <span className="roll"><span>{children}</span><span aria-hidden="true">{children}</span></span>
);

function throwLeaves(x, y) {
  if (prefersReducedMotion()) return;
  for (let i = 0; i < 12; i++) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '-1 -1.05 2 2.1');
    svg.setAttribute('class', 'thrown');
    svg.innerHTML = `<path d="${LEAF_PATH}"/>`;
    svg.style.cssText = `left:${x}px;top:${y}px;color:${['#d5121e', '#e8431c', '#f2a93b'][i % 3]}`;
    document.body.append(svg);
    const a = gsap.utils.random(-Math.PI, 0);
    const d = gsap.utils.random(60, 190);
    gsap.timeline({ onComplete: () => svg.remove() })
      .to(svg, { x: Math.cos(a) * d, y: Math.sin(a) * d, rotateX: 'random(-400,400)', rotateY: 'random(-400,400)', rotateZ: 'random(-200,200)', duration: 0.6, ease: 'power3.out' })
      .to(svg, { y: '+=260', x: '+=random(-60,60)', rotateY: '+=300', opacity: 0, duration: 1.3, ease: 'power1.in' });
  }
}

/** Fills from wherever the pointer enters, leans toward it, and throws leaves on click. */
export function Button({ to, href, tone = 'red', className = '', children, onClick, ...props }) {
  const ref = useRef(null);
  const place = (e) => {
    const box = ref.current.getBoundingClientRect();
    ref.current.style.setProperty('--x', `${e.clientX - box.left}px`);
    ref.current.style.setProperty('--y', `${e.clientY - box.top}px`);
    return box;
  };
  const shared = {
    ref,
    className: `btn btn--${tone} ${className}`,
    onPointerEnter: place,
    onPointerMove: (e) => {
      if (e.pointerType === 'touch' || prefersReducedMotion()) return;
      const box = ref.current.getBoundingClientRect();
      gsap.to(ref.current, { x: (e.clientX - box.left - box.width / 2) * 0.16, y: (e.clientY - box.top - box.height / 2) * 0.28, duration: 0.4 });
    },
    onPointerLeave: (e) => {
      place(e);
      gsap.to(ref.current, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1,0.4)' });
    },
    onClick: (e) => {
      if (e.detail) throwLeaves(e.clientX, e.clientY);
      onClick?.(e);
    },
    ...props,
  };
  const inner = <Roll>{children}</Roll>;
  if (to) return <GoLink to={to} {...shared}>{inner}</GoLink>;
  if (href) return <a href={href} {...shared}>{inner}</a>;
  return <button type="button" {...shared}>{inner}</button>;
}

/** Leans toward the pointer in 3D, with a glare that follows it. */
export function Tilt({ as: Tag = 'div', max = 9, className = '', children, ...props }) {
  const ref = useRef(null);
  return (
    <Tag
      ref={ref}
      className={`tilt ${className}`}
      onPointerMove={(e) => {
        if (e.pointerType === 'touch' || prefersReducedMotion()) return;
        const box = ref.current.getBoundingClientRect();
        const x = (e.clientX - box.left) / box.width;
        const y = (e.clientY - box.top) / box.height;
        ref.current.style.setProperty('--gx', `${x * 100}%`);
        ref.current.style.setProperty('--gy', `${y * 100}%`);
        gsap.to(ref.current, { rotateY: (x - 0.5) * max * 2, rotateX: (0.5 - y) * max * 2, z: 24, transformPerspective: 900, duration: 0.5, overwrite: 'auto' });
      }}
      onPointerLeave={() => gsap.to(ref.current, { rotateX: 0, rotateY: 0, z: 0, duration: 0.9, ease: 'elastic.out(1,0.5)', overwrite: 'auto' })}
      {...props}
    >
      {children}
    </Tag>
  );
}

/** Heading whose words swing up on a hinge as it scrolls into view. */
export function Hinge({ as: Tag = 'h2', className = '', children }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const words = Children.toArray(children).join('').split(' ');
  useScrollProgress(ref, (p) => {
    const spans = ref.current.querySelectorAll('i');
    spans.forEach((span, i) => {
      const t = clamp01((p * (1 + spans.length * 0.12) - i * 0.12) / 1);
      const e = 1 - (1 - t) ** 3;
      span.style.transform = `rotateX(${(1 - e) * -95}deg) translateY(${(1 - e) * 45}%)`;
      span.style.opacity = Math.min(1, t * 3);
    });
  }, { start: 'top 98%', end: 'top 62%', enabled: !reduced });
  return (
    <Tag ref={ref} className={`hinge ${className}`} aria-label={words.join(' ')}>
      {words.map((word, i) => <span key={i} aria-hidden="true"><i>{word}</i>{' '}</span>)}
    </Tag>
  );
}

/** Mechanical counter: every digit is a reel that rolls into place. */
export function Odometer({ value, className = '' }) {
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) setOn(true); }, { threshold: 0.4 });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  const chars = [...String(value)];
  return (
    <span ref={ref} className={`odo ${className}`} role="text" aria-label={String(value)}>
      {chars.map((char, i) => {
        const key = chars.length - i;
        if (!/\d/.test(char)) return <span key={`${key}${char}`} aria-hidden="true">{char}</span>;
        return (
          <span key={key} className="odo__slot" aria-hidden="true">
            <span className="odo__reel" style={{ transform: `translateY(${on ? -char * 10 : 0}%)`, transitionDelay: `${i * 45}ms` }}>
              {'0123456789'.split('').map((d) => <b key={d}>{d}</b>)}
            </span>
          </span>
        );
      })}
    </span>
  );
}

export function Marquee({ items }) {
  const row = (hidden) => (
    <ul aria-hidden={hidden || undefined}>
      {items.map((item) => <li key={item}>{item}<Leaf /></li>)}
    </ul>
  );
  return <div className="marquee">{row(false)}{row(true)}{row(true)}</div>;
}

/** Text that inks in word by word with the scroll. */
export function ScrubText({ children, className = '' }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const words = children.split(' ');
  useScrollProgress(ref, (p) => {
    ref.current.querySelectorAll('i').forEach((el, i) => { el.style.opacity = 0.16 + 0.84 * clamp01(p * (words.length + 4) - i); });
  }, { start: 'top 82%', end: 'bottom 48%', enabled: !reduced });
  return <p ref={ref} className={`scrub ${className}`}>{words.map((w, i) => <i key={i}>{w} </i>)}</p>;
}

/** Tips up from the floor as it enters. */
export function Rise({ children, className = '', from = 38 }) {
  const ref = useRef(null);
  const inner = useRef(null);
  const reduced = useReducedMotion();
  useScrollProgress(ref, (p) => {
    const e = 1 - (1 - p) ** 2;
    inner.current.style.transform = p >= 1 ? 'none' : `perspective(1300px) rotateX(${(1 - e) * from}deg) scale(${0.88 + e * 0.12})`;
  }, { start: 'top bottom', end: 'top 45%', enabled: !reduced });
  return <div ref={ref} className={className}><div ref={inner} className="rise">{children}</div></div>;
}
