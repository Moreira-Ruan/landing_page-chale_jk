import React, { lazy, Suspense, useState, useEffect, useCallback } from 'react';
import { MotionConfig } from 'motion/react';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { BookingSection } from './components/BookingSection';
import { AccommodationSection } from './components/AccommodationSection';
import { AmenitiesSection } from './components/AmenitiesSection';
import { LocationSection } from './components/LocationSection';
import { InteractiveFaq } from './components/InteractiveFaq';
import { Footer } from './components/Footer';
import { useAvailability } from './hooks/useAvailability';
import { PromotionAnnouncement } from './components/PromotionAnnouncement';
import { PromotionBanner } from './components/PromotionBanner';
import { EFFECTIVE_FEATURES } from './config/features';
import { SITE_CONFIG } from './config/site';
import {
  getAccessiblePromotionBySlug,
  getFeaturedHomePromotions,
} from './data/promotions';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';

const PrivacyPolicy = lazy(() =>
  import('./components/PrivacyPolicy').then((m) => ({
    default: m.PrivacyPolicy,
  })),
);

const PromotionPage = lazy(() =>
  import('./components/PromotionPage').then((m) => ({
    default: m.PromotionPage,
  })),
);

const normalizePath = (path: string): string => {
  const cleaned = path.replace(/\/+$/, '');
  return cleaned || '/';
};

const LEGACY_SECTION_HASHES = new Set([
  'por-dentro-do-projeto',
  'galeria-chale',
  'evolucao-da-obra',
]);

const resolveTargetElementId = (rawHash: string): string => {
  const cleanId = rawHash.replace(/^#/, '');
  return LEGACY_SECTION_HASHES.has(cleanId) ? 'o-chale' : cleanId;
};

const ROUTE_META = {
  home: {
    title: `Chalé em Pirenópolis para Casal com Hidromassagem | ${SITE_CONFIG.name}`,
    description: SITE_CONFIG.description,
    canonical: `${SITE_CONFIG.domain}/`,
  },
  privacidade: {
    title: `Política de Privacidade | ${SITE_CONFIG.name} ${SITE_CONFIG.location.city}`,
    description: `Política de Privacidade do site do ${SITE_CONFIG.name} em ${SITE_CONFIG.location.city}, ${SITE_CONFIG.location.state}, com informações sobre hospedagem, métricas e atendimento.`,
    canonical: `${SITE_CONFIG.domain}/privacidade`,
  },
};

function updateHeadMeta(meta: {
  title: string;
  description: string;
  canonical: string;
}) {
  document.title = meta.title;

  const setMeta = (selector: string, content: string) => {
    const el = document.querySelector(selector);
    if (el) el.setAttribute('content', content);
  };

  setMeta('meta[name="description"]', meta.description);
  setMeta('meta[property="og:title"]', meta.title);
  setMeta('meta[property="og:description"]', meta.description);
  setMeta('meta[property="og:url"]', meta.canonical);
  setMeta('meta[name="twitter:title"]', meta.title);
  setMeta('meta[name="twitter:description"]', meta.description);

  const canonicalEl = document.querySelector('link[rel="canonical"]');
  if (canonicalEl) {
    canonicalEl.setAttribute('href', meta.canonical);
  }
}

interface AppProps {
  initialPath?: string;
  ssrPrivacyNode?: React.ReactNode;
  ssrPromotionNode?: React.ReactNode;
}

export default function App({
  initialPath,
  ssrPrivacyNode,
  ssrPromotionNode,
}: AppProps = {}) {
  const [pathname, setPathname] = useState<string>(() => {
    if (initialPath) return normalizePath(initialPath);
    return typeof window !== 'undefined'
      ? normalizePath(window.location.pathname)
      : '/';
  });

  useEffect(() => {
    const handlePopState = () => {
      setPathname(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Redireciona âncoras antigas (#por-dentro-do-projeto, #galeria-chale, #evolucao-da-obra) ao carregar
  useEffect(() => {
    if (typeof window === 'undefined' || !window.location.hash) return;
    const targetId = resolveTargetElementId(window.location.hash);
    if (targetId !== window.location.hash.replace(/^#/, '')) {
      window.setTimeout(() => {
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
      }, 80);
    }
  }, []);

  const { externalBlockedPeriods, status: availabilityStatus } =
    useAvailability();
  const confirmedExternalBlocks =
    availabilityStatus === 'success' || availabilityStatus === 'stale'
      ? externalBlockedPeriods
      : [];

  const isPrivacyPage = pathname === '/privacidade';
  const activePromotionPage =
    !isPrivacyPage && pathname !== '/'
      ? getAccessiblePromotionBySlug(
          pathname,
          undefined,
          confirmedExternalBlocks,
        )
      : null;

  const featuredHomePromotion =
    !isPrivacyPage && !activePromotionPage
      ? getFeaturedHomePromotions(undefined, confirmedExternalBlocks)[0] ?? null
      : null;

  // Se acessar uma rota de campanha inexistente ou em rascunho em produção, mantém na home
  useEffect(() => {
    if (pathname !== '/' && !isPrivacyPage && !activePromotionPage) {
      window.history.replaceState({}, '', '/');
      setPathname('/');
    }
  }, [pathname, isPrivacyPage, activePromotionPage]);

  useEffect(() => {
    if (isPrivacyPage) {
      updateHeadMeta(ROUTE_META.privacidade);
      return;
    }
    if (activePromotionPage) {
      updateHeadMeta({
        title: activePromotionPage.seo.title,
        description: activePromotionPage.seo.description,
        canonical: `${SITE_CONFIG.domain}${activePromotionPage.seo.canonicalPath}`,
      });
      return;
    }
    updateHeadMeta(ROUTE_META.home);
  }, [isPrivacyPage, activePromotionPage]);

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
      const targetId = resolveTargetElementId(hash);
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

  const hasPromoBanner = Boolean(featuredHomePromotion);
  const hasBookingBar =
    !isPrivacyPage &&
    !activePromotionPage &&
    EFFECTIVE_FEATURES.availabilityInquiryEnabled;

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="min-h-screen bg-brand-cream text-brand-ink flex flex-col font-sans selection:bg-brand-medium/20 selection:text-brand-dark jk-first-fold-vars"
        style={
          {
            '--promo-h': hasPromoBanner ? '40px' : '0px',
            '--booking-tail-h': hasBookingBar ? '68px' : '0px',
          } as React.CSSProperties
        }
        id="app-root"
      >
        {/* Faixa promocional no topo (desaparece naturalmente ao rolar e não aparece na página da campanha) */}
        {featuredHomePromotion && (
          <PromotionAnnouncement
            campaign={featuredHomePromotion}
            onNavigate={navigateTo}
          />
        )}

        {/* Cabeçalho único e fixo */}
        <div className="sticky top-0 z-40 w-full flex flex-col">
          <Header currentPath={pathname} onNavigate={navigateTo} />
        </div>

        <main className="flex-grow" id="main-content">
          {isPrivacyPage ? (
            ssrPrivacyNode ?? (
              <Suspense
                fallback={
                  <div className="min-h-[60vh] bg-brand-cream" aria-busy="true" />
                }
              >
                <PrivacyPolicy onBackHome={() => navigateTo('/')} />
              </Suspense>
            )
          ) : activePromotionPage ? (
            ssrPromotionNode ?? (
              <Suspense
                fallback={
                  <div className="min-h-[60vh] bg-brand-cream" aria-busy="true" />
                }
              >
                <PromotionPage
                  campaign={activePromotionPage}
                  onNavigateHome={(hash) => navigateTo('/', hash)}
                />
              </Suspense>
            )
          ) : (
            <>
              <HeroSection />
              <BookingSection />
              <AccommodationSection />
              <AmenitiesSection />
              {featuredHomePromotion && (
                <PromotionBanner
                  campaign={featuredHomePromotion}
                  onNavigate={navigateTo}
                />
              )}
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
