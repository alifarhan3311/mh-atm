import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { destroyLenis, initLenis } from '@/lib/lenis';
import { CustomCursor, PageTransition, PreloaderCurtain, ScrollProgress } from '@/components/motion';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { ScrollToTop } from '@/components/ScrollToTop';

const HomePage = lazy(() => import('@/pages/index'));
const AtmMachinesPage = lazy(() => import('@/pages/ATMMachines'));
const ServicesPage = lazy(() => import('@/pages/Services'));
const AboutPage = lazy(() => import('@/pages/About'));
const ContactPage = lazy(() => import('@/pages/Contact'));
const NotFoundPage = lazy(() => import('@/pages/NotFound'));

const BrandedLoader: React.FC = () => (
  <div
    role="status"
    aria-label="Loading Smart Access Solution"
    className="flex min-h-[70vh] flex-col items-center justify-center gap-4 px-4 pt-28"
  >
    <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-600 to-emerald-800 font-heading text-base font-black tracking-wider text-white shadow-lg shadow-emerald-700/20">
      <span>SAS</span>
      <span
        aria-hidden="true"
        className="absolute -inset-1 rounded-2xl border-2 border-emerald-400/50 animate-glow"
      />
    </div>
    <span className="font-heading text-xs font-bold uppercase tracking-[0.22em] text-emerald-700">
      Smart Access Solution
    </span>
  </div>
);

const AppShell: React.FC = () => {
  const location = useLocation();

  useEffect(() => {
    // Enforce light mode permanently
    document.documentElement.classList.add('light');
    document.documentElement.classList.remove('dark');

    initLenis();

    return () => {
      destroyLenis();
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    };
  }, []);

  return (
    <div className="relative flex min-h-screen flex-col bg-background text-foreground">
      <PreloaderCurtain />
      <ScrollProgress />
      <CustomCursor />
      <ScrollToTop />
      <Navbar />

      <main id="main-content" className="flex-1">
        <PageTransition routeKey={location.pathname}>
          <Suspense fallback={<BrandedLoader />}>
            <Routes location={location}>
              <Route path="/" element={<HomePage />} />
              <Route path="/atm-machines" element={<AtmMachinesPage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/404" element={<NotFoundPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </PageTransition>
      </main>

      <Footer />
    </div>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
