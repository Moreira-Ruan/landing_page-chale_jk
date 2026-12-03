import { useState, useEffect, useCallback } from 'react';
import { MotionConfig } from 'motion/react';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ProjectDetails } from './components/ProjectDetails';
import { LocationSection } from './components/LocationSection';
import { InteractiveFaq } from './components/InteractiveFaq';
import { PrivacyPolicy } from './components/PrivacyPolicy';
import { Footer } from './components/Footer';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';

const normalizePath = (path: string): string => {
  const cleaned = path.replace(/\/+$/, '');
  return cleaned || '/';
};

export default function App() {
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? normalizePath(window.location.pathname) : '/',
  );

  useEffect(() => {
    const handlePopState = () => {
      setPathname(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateTo = useCallback((targetPath: string, hash?: string) => {
    const normalized = normalizePath(targetPath);
    const nextUrl = hash ? `${normalized}${hash}` : normalized;

    if (normalizePath(window.location.pathname) !== normalized) {
      window.history.pushState({}, '', nextUrl);
      setPathname(normalized);
    } else if (hash) {
      window.history.replaceState({}, '', nextUrl);
    }

    if (hash) {
      const targetId = hash.replace(/^#/, '');
      window.setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const isPrivacyPage = pathname === '/privacidade';

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="min-h-screen bg-brand-cream text-brand-ink flex flex-col font-sans selection:bg-brand-medium/20 selection:text-brand-dark"
        id="app-root"
      >
        {/* Cabeçalho único e fixo */}
        <div className="sticky top-0 z-40 w-full flex flex-col">
          <Header onNavigate={navigateTo} />
        </div>

        <main className="flex-grow" id="main-content">
          {isPrivacyPage ? (
            <PrivacyPolicy onBackHome={() => navigateTo('/')} />
          ) : (
            <>
              <HeroSection />
              <ProjectDetails />
              <LocationSection />
              <InteractiveFaq />
            </>
          )}
        </main>

        <Footer onNavigate={navigateTo} />

        {/* Monitoramento de acessos em tempo real da Vercel */}
        <Analytics />

        {/* Monitoramento de métricas de performance (Core Web Vitals) */}
        <SpeedInsights />
      </div>
    </MotionConfig>
  );
}
