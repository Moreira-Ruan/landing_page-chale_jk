import React from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { GALLERY_ITEMS } from '../data/gallery';
import type { PromotionCampaign } from '../types/promotion';
import { ResponsiveImage } from './ResponsiveImage';

interface PromotionHeroProps {
  campaign: PromotionCampaign;
  onNavigateHome: (hash?: string) => void;
}

export const PromotionHero: React.FC<PromotionHeroProps> = ({
  campaign,
  onNavigateHome,
}) => {
  const photo =
    GALLERY_ITEMS.find((item) => item.slug === campaign.theme.heroImageSlug) ??
    GALLERY_ITEMS[0];

  return (
    <section
      className="bg-[#172416] text-brand-cream py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8 overflow-hidden"
      id="promotion-hero"
    >
      <div className="max-w-[1240px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Conteúdo editorial à esquerda — imediatamente visível no HTML pré-renderizado */}
        <div className="lg:col-span-7 text-left">
          <p
            className="text-[#D8BE8B] text-xs font-sans font-semibold uppercase tracking-[0.2em] mb-4"
            id="promotion-hero-eyebrow"
          >
            {campaign.theme.heroEyebrow}
          </p>

          <h1
            className="serif-title text-[clamp(2.25rem,4.2vw,3.75rem)] text-brand-cream font-medium tracking-[-0.02em] leading-[1.1] [text-wrap:balance]"
            id="promotion-hero-title"
          >
            {campaign.theme.heroTitlePrefix}
            <span className="italic font-normal">
              {campaign.theme.heroTitleItalic}
            </span>
          </h1>

          <p
            className="text-brand-cream/85 text-[15px] sm:text-lg font-sans font-normal mt-5 max-w-xl leading-relaxed [text-wrap:pretty]"
            id="promotion-hero-subtitle"
          >
            {campaign.theme.heroSubtitle}
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
            <a
              href="#pacote-campanha"
              className="inline-flex items-center justify-center gap-2.5 min-h-[48px] px-7 py-3.5 rounded-full bg-brand-cream hover:bg-brand-light text-brand-dark text-sm font-semibold transition-colors duration-200 group"
              id="promotion-hero-primary-cta"
            >
              <span>{campaign.theme.heroPrimaryCtaLabel}</span>
              <ArrowDown
                size={16}
                strokeWidth={1.85}
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:translate-y-0.5"
              />
            </a>

            <a
              href="/#o-chale"
              onClick={(e) => {
                e.preventDefault();
                onNavigateHome('#o-chale');
              }}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3.5 rounded-full border border-brand-cream/35 hover:border-brand-cream/65 text-brand-cream hover:bg-white/5 text-sm font-medium transition-colors duration-200 group"
              id="promotion-hero-secondary-cta"
            >
              <span>{campaign.theme.heroSecondaryCtaLabel}</span>
              <ArrowRight
                size={15}
                strokeWidth={1.85}
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </a>
          </div>
        </div>

        {/* Fotografia vertical à direita preservando proporção 3:4 */}
        <div className="lg:col-span-5">
          {photo && (
            <div className="relative max-w-md mx-auto lg:max-w-none aspect-[3/4] rounded-[22px] overflow-hidden bg-[var(--color-brand-frame)] shadow-2xl border border-white/10">
              <ResponsiveImage
                src={photo.sources.medium}
                srcSet={`${photo.sources.small} 600w, ${photo.sources.medium} 1080w`}
                sizes="(max-width: 1023px) 92vw, 480px"
                alt={photo.alt}
                width={photo.width}
                height={photo.height}
                loading="eager"
                decoding="async"
                fetchPriority="high"
                objectFit="cover"
                objectPosition={photo.objectPosition}
                className="absolute inset-0 w-full h-full"
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
