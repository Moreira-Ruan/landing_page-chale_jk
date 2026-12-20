import React from 'react';
import { ArrowRight } from 'lucide-react';
import { GALLERY_ITEMS } from '../data/gallery';
import type { PromotionCampaign } from '../types/promotion';
import { formatCurrencyBRL } from '../utils/currency';
import { formatDatePtBr } from '../utils/dates';
import { ProgressiveReveal } from './ProgressiveReveal';
import { ResponsiveImage } from './ResponsiveImage';

interface PromotionBannerProps {
  campaign: PromotionCampaign;
  onNavigate: (path: string, hash?: string) => void;
}

export const PromotionBanner: React.FC<PromotionBannerProps> = ({
  campaign,
  onNavigate,
}) => {
  const targetPath = `/${campaign.slug}`;

  const photo =
    GALLERY_ITEMS.find((item) => item.slug === campaign.theme.bannerImageSlug) ??
    GALLERY_ITEMS[0];

  const hasConfirmedDates = Boolean(campaign.checkInDate && campaign.checkOutDate);
  const formattedPrice = formatCurrencyBRL(campaign.totalPriceCents);

  return (
    <section
      className="pb-16 sm:pb-20 lg:pb-24 px-4 sm:px-6 lg:px-8 bg-brand-cream"
      aria-label={campaign.name}
      id="campanha-destaque"
    >
      <ProgressiveReveal
        className="max-w-[1240px] mx-auto rounded-[22px] overflow-hidden bg-brand-dark text-brand-cream grid grid-cols-1 lg:grid-cols-2 lg:h-[420px] shadow-[0_14px_40px_rgba(26,42,24,0.10)]"
        id={`promotion-banner-${campaign.slug}`}
      >
        {/* Fotografia (topo no mobile, 50% esquerda no desktop) */}
        <div className="relative h-64 sm:h-72 lg:h-full overflow-hidden bg-[var(--color-brand-frame)] group">
          {photo && (
            <ResponsiveImage
              src={photo.sources.medium}
              srcSet={`${photo.sources.small} 600w, ${photo.sources.medium} 1080w`}
              sizes="(max-width: 1023px) 94vw, 620px"
              alt={photo.alt}
              width={photo.width}
              height={photo.height}
              loading="lazy"
              decoding="async"
              objectFit="cover"
              objectPosition={photo.objectPosition}
              className="absolute inset-0 w-full h-full transition-transform duration-700 ease-out [@media(hover:hover)]:group-hover:scale-[1.03]"
            />
          )}
        </div>

        {/* Conteúdo editorial */}
        <div className="p-7 sm:p-10 lg:p-12 flex flex-col justify-center items-start text-left">
          <span className="text-[#D8BE8B] font-sans font-semibold text-xs tracking-[0.2em] uppercase block mb-3">
            {campaign.theme.bannerEyebrow}
          </span>

          <h2 className="serif-title text-2xl sm:text-3xl lg:text-[2.25rem] text-brand-cream font-medium tracking-tight leading-tight">
            {campaign.theme.bannerTitle}
          </h2>

          <p className="text-brand-cream/85 font-sans font-normal mt-3.5 text-sm sm:text-base leading-relaxed max-w-md [text-wrap:pretty]">
            {campaign.theme.bannerDescription}
          </p>

          {(hasConfirmedDates || formattedPrice) && (
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-[#EFE0BD] font-sans">
              {hasConfirmedDates && campaign.checkInDate && campaign.checkOutDate && (
                <span>
                  {formatDatePtBr(campaign.checkInDate)} a{' '}
                  {formatDatePtBr(campaign.checkOutDate)}
                </span>
              )}
              {formattedPrice && <span>{formattedPrice}</span>}
            </div>
          )}

          <div className="mt-6 sm:mt-8">
            <a
              href={targetPath}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(targetPath);
              }}
              className="inline-flex items-center justify-center gap-2.5 min-h-[46px] px-6 py-3 rounded-full bg-brand-cream hover:bg-brand-light text-brand-dark text-sm font-semibold transition-colors duration-200 group"
              id="promotion-banner-cta"
            >
              <span>{campaign.theme.bannerCtaLabel}</span>
              <ArrowRight
                size={16}
                strokeWidth={1.85}
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </a>
          </div>
        </div>
      </ProgressiveReveal>
    </section>
  );
};
