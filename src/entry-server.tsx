import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import App from './App';
import { PrivacyPolicy } from './components/PrivacyPolicy';
import { PromotionPage } from './components/PromotionPage';
import { EFFECTIVE_FEATURES } from './config/features';
import {
  PROMOTIONS,
  getAccessiblePromotionBySlug,
} from './data/promotions';
import { HERO_BACKGROUND_URL, HERO_MOBILE_SOURCES } from './data/gallery';
import { resolveEffectivePromotionStatus } from './utils/promotions';
import { serializeHomeStructuredData } from './utils/structuredData';

export function render(urlPath: string): string {
  const ssrPrivacyNode =
    urlPath === '/privacidade' ? (
      <PrivacyPolicy onBackHome={() => {}} />
    ) : undefined;

  const promoCampaign =
    urlPath !== '/' && urlPath !== '/privacidade'
      ? getAccessiblePromotionBySlug(urlPath)
      : null;

  const ssrPromotionNode = promoCampaign ? (
    <PromotionPage campaign={promoCampaign} onNavigateHome={() => {}} />
  ) : undefined;

  return renderToString(
    <StrictMode>
      <App
        initialPath={urlPath}
        ssrPrivacyNode={ssrPrivacyNode}
        ssrPromotionNode={ssrPromotionNode}
      />
    </StrictMode>,
  );
}

export function renderHomeJsonLd(): string {
  return serializeHomeStructuredData();
}

export function renderHomeHeadPreloads(): string {
  const mobileSrcSet = `${HERO_MOBILE_SOURCES.small} 600w, ${HERO_MOBILE_SOURCES.medium} 1080w, ${HERO_MOBILE_SOURCES.large} 1800w`;

  return [
    `    <link rel="preload" as="image" href="${HERO_BACKGROUND_URL}" type="image/webp" media="(min-width: 768px)" fetchpriority="high" />`,
    `    <link rel="preload" as="image" imagesrcset="${mobileSrcSet}" imagesizes="100vw" type="image/webp" media="(max-width: 767px)" fetchpriority="high" />`,
  ].join('\n');
}

export function getIndexablePromotionSlugs(): string[] {
  if (!EFFECTIVE_FEATURES.promotionsEnabled) {
    return [];
  }
  return PROMOTIONS.filter(
    (c) => resolveEffectivePromotionStatus(c) === 'active',
  ).map((c) => c.slug);
}
