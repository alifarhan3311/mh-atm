import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { NAV, PHONE } from '@/lib/content';
import { lockScroll } from '@/lib/scroll';
import { GoLink } from './Transition';
import { Button, Roll } from './ui';

export function Nav() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const panel = useRef(null);
  const toggle = useRef(null);
  const quote = pathname === '/services' ? '/services#quote' : pathname === '/atm-machines' ? '/atm-machines#quote' : '/#quote';

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 6) return;
      setHidden(y > 300 && y > last);
      last = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    lockScroll(true);
    const items = () => [toggle.current, ...panel.current.querySelectorAll('a')];
    items()[1]?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        toggle.current?.focus();
      }
      if (e.key !== 'Tab') return;
      const list = items();
      const next = list.indexOf(document.activeElement) + (e.shiftKey ? -1 : 1);
      e.preventDefault();
      list[(next + list.length) % list.length].focus();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      lockScroll(false);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const close = () => setOpen(false);
  return (
    <header className={`nav ${hidden && !open ? 'is-hidden' : ''} ${open ? 'is-open' : ''}`}>
      <div className="nav__bar">
        <GoLink to="/" className="brand" onClick={close} aria-label="Smart Access Solution, home">
          <img src="/logo-smart-access.png" alt="Smart Access Solution" className="brand__logo" />
        </GoLink>
        <nav className="nav__links" aria-label="Main">
          {NAV.map((item) => (
            <GoLink key={item.to} to={item.to} aria-current={pathname === item.to ? 'page' : undefined}><Roll>{item.label}</Roll></GoLink>
          ))}
        </nav>
        <a className="nav__phone" href={PHONE.href}><Roll>{PHONE.label}</Roll></a>
        <Button to={quote} onClick={close}>Request a quote</Button>
        <button ref={toggle} type="button" className="nav__toggle" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
          <span className="sr">{open ? 'Close menu' : 'Open menu'}</span><i /><i />
        </button>
      </div>
      <div id="menu" ref={panel} className="menu" inert={!open} data-lenis-prevent>
        {NAV.map((item, i) => (
          <GoLink key={item.to} to={item.to} style={{ '--i': i }} onClick={close} aria-current={pathname === item.to ? 'page' : undefined}><span>{item.label}</span></GoLink>
        ))}
        <a className="menu__phone" style={{ '--i': 5 }} href={PHONE.href}><span>{PHONE.label}</span></a>
      </div>
    </header>
  );
}
