import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { ScrollTrigger, startSmoothScroll } from '@/lib/scroll';
import { TransitionProvider } from '@/components/Transition';
import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { Cursor } from '@/components/Cursor';

const pages = {
  Home: () => import('@/pages/Home'),
  Machines: () => import('@/pages/Machines'),
  Services: () => import('@/pages/Services'),
  About: () => import('@/pages/About'),
  Contact: () => import('@/pages/Contact'),
};
const Home = lazy(pages.Home);
const Machines = lazy(pages.Machines);
const Services = lazy(pages.Services);
const About = lazy(pages.About);
const Contact = lazy(pages.Contact);
const NotFound = lazy(() => import('@/pages/NotFound'));

/** Scroll positions depend on page height, so re-measure whenever it changes. */
function KeepMeasured() {
  useEffect(() => {
    let timer;
    const observer = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(() => ScrollTrigger.refresh(), 120);
    });
    observer.observe(document.getElementById('main'));
    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, []);
  return null;
}

function Shell() {
  const location = useLocation();
  useEffect(() => startSmoothScroll(), []);
  useEffect(() => {
    const timer = setTimeout(() => Object.values(pages).forEach((load) => load().catch(() => {})), 3500);
    return () => clearTimeout(timer);
  }, []);
  return (
    <TransitionProvider>
      <a className="skip" href="#main">Skip to content</a>
      <Cursor />
      <Nav />
      <main id="main" tabIndex={-1}>
        <Suspense fallback={<div className="page-wait" role="status" aria-label="Loading" />}>
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<Home />} />
            <Route path="/atm-machines" element={<Machines />} />
            <Route path="/services" element={<Services />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      <KeepMeasured />
    </TransitionProvider>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Shell />
    </BrowserRouter>
  );
}
