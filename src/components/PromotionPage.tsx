import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { getAllBlockedPeriods } from '../config/availability';
import { GALLERY_ITEMS } from '../data/gallery';
import { useAvailability } from '../hooks/useAvailability';
import type { PromotionCampaign } from '../types/promotion';
import { resolveEffectivePromotionStatus } from '../utils/promotions';
import { AmenityIcon } from './AmenityIcon';
import { ProgressiveReveal } from './ProgressiveReveal';
import { PromotionFaq } from './PromotionFaq';
import { PromotionHero } from './PromotionHero';
import { PromotionPackage } from './PromotionPackage';
import { ResponsiveImage } from './ResponsiveImage';

interface PromotionPageProps {
  campaign: PromotionCampaign;
  onNavigateHome: (hash?: string) => void;
}

export const PromotionPage: React.FC<PromotionPageProps> = ({
  campaign,
  onNavigateHome,
}) => {
  const { externalBlockedPeriods, status: availabilityStatus } =
    useAvailability();
  const confirmedExternalBlocks =
    availabilityStatus === 'success' || availabilityStatus === 'stale'
      ? externalBlockedPeriods
      : [];
  const effectiveStatus = resolveEffectivePromotionStatus(
    campaign,
    undefined,
    getAllBlockedPeriods(confirmedExternalBlocks),
  );

  return (
    <div id={`promotion-page-${campaign.slug}`}>
      {/* Barra discreta de retorno ao início */}
      <div className="bg-[#172416] px-4 sm:px-6 lg:px-8 pt-4">
        <div className="max-w-[1240px] mx-auto">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome();
            }}
            className="inline-flex items-center gap-2 min-h-[40px] text-xs sm:text-sm font-sans font-medium text-brand-cream/80 hover:text-brand-cream transition-colors"
            id="promotion-back-home"
          >
            <ArrowLeft size={15} strokeWidth={1.85} aria-hidden="true" />
            <span>Voltar para o Chalé JK</span>
          </a>
        </div>
      </div>

      {/* 1. Hero exclusiva da campanha */}
      <PromotionHero campaign={campaign} onNavigateHome={onNavigateHome} />

      {/* 2. Apresentação do pacote único e canais de consulta */}
      <PromotionPackage
        campaign={campaign}
        effectiveStatus={effectiveStatus}
        onNavigateHome={onNavigateHome}
      />

      {/* 3. Experiências da hospedagem */}
      {campaign.moments.length > 0 && (
        <section
          className="pb-16 sm:pb-24 px-4 sm:px-6 lg:px-8 bg-brand-cream text-brand-ink"
          id="promotion-moments"
        >
          <div className="max-w-[1240px] mx-auto pt-12 border-t border-brand-dark/10">
            <ProgressiveReveal>
              <h2 className="serif-title text-2xl sm:text-3xl lg:text-[2.25rem] text-brand-dark font-medium tracking-tight mb-10">
                {campaign.theme.momentsSectionTitle}
              </h2>
            </ProgressiveReveal>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
              {campaign.moments.map((moment, idx) => {
                const photo = moment.imageSlug
                  ? GALLERY_ITEMS.find((g) => g.slug === moment.imageSlug)
                  : undefined;

                return (
                  <ProgressiveReveal
                    key={moment.id}
                    delayMs={idx * 60}
                    className="flex flex-col"
                  >
                    {photo ? (
                      <div className="relative aspect-[3/4] w-full rounded-2xl overflow-hidden bg-[var(--color-brand-frame)] mb-5">
                        <ResponsiveImage
                          src={photo.sources.medium}
                          srcSet={`${photo.sources.small} 600w, ${photo.sources.medium} 1080w`}
                          sizes="(max-width: 767px) 92vw, 390px"
                          alt={photo.alt}
                          width={photo.width}
                          height={photo.height}
                          loading="lazy"
                          decoding="async"
                          objectFit="cover"
                          objectPosition={photo.objectPosition}
                          className="absolute inset-0 w-full h-full"
                        />
                      </div>
                    ) : (
                      <div className="aspect-[3/4] w-full rounded-2xl bg-brand-dark text-brand-cream p-8 flex flex-col justify-between mb-5 border border-brand-dark/10">
                        <span className="text-[#D8BE8B] text-xs font-sans font-semibold uppercase tracking-[0.18em]">
                          Experiência ao ar livre
                        </span>
                        <div className="my-auto flex flex-col items-start gap-4">
                          {moment.iconName && (
                            <AmenityIcon
                              name={moment.iconName}
                              size={36}
                              strokeWidth={1.5}
                              className="text-[#D8BE8B]"
                            />
                          )}
                          <p className="serif-title text-2xl text-brand-cream leading-snug">
                            Noites tranquilas sob o céu de Pirenópolis.
                          </p>
                        </div>
                        <span className="text-xs text-brand-cream/65 font-sans">
                          Área externa do Chalé JK
                        </span>
                      </div>
                    )}

                    <span className="text-brand-medium font-sans font-semibold text-xs tracking-[0.16em] uppercase">
                      {moment.eyebrow}
                    </span>
                    <p className="text-brand-dark/80 font-sans text-sm sm:text-base mt-2 leading-relaxed">
                      {moment.description}
                    </p>
                  </ProgressiveReveal>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 4. FAQ específico da campanha (se cadastrado) */}
      <PromotionFaq faqs={campaign.faqs} />
    </div>
  );
};
