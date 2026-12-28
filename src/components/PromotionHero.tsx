import React from 'react';
import {
  ArrowDown,
  ArrowLeft,
  MessageCircle,
  Sparkles,
} from 'lucide-react';
import { GALLERY_ITEMS } from '../data/gallery';
import { trackAnalyticsEvent } from '../services/analytics';
import type { PromotionCampaign, PromotionStatus } from '../types/promotion';
import { formatCurrencyBRL } from '../utils/currency';
import { formatDatePtBr } from '../utils/dates';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import { ResponsiveImage } from './ResponsiveImage';

interface PromotionHeroProps {
  campaign: PromotionCampaign;
  effectiveStatus: PromotionStatus;
  onNavigateHome: (hash?: string) => void;
}

export const PromotionHero: React.FC<PromotionHeroProps> = ({
  campaign,
  effectiveStatus,
  onNavigateHome,
}) => {
  const photo =
    GALLERY_ITEMS.find((item) => item.slug === campaign.theme.heroImageSlug) ??
    GALLERY_ITEMS[0];

  const isUnavailable =
    effectiveStatus === 'sold_out' || effectiveStatus === 'ended';

  const formattedPrice = formatCurrencyBRL(campaign.totalPriceCents);
  const whatsappUrl = buildWhatsAppUrl({ type: 'promotion', campaign });

  const nightsCount =
    campaign.flexibleDates?.mainPackageNights ??
    campaign.minimumNights ??
    campaign.calculatedNights;

  const firstCheckInShort = campaign.flexibleDates?.firstEligibleCheckIn
    ? formatDatePtBr(campaign.flexibleDates.firstEligibleCheckIn).slice(0, 5)
    : campaign.checkInDate
      ? formatDatePtBr(campaign.checkInDate).slice(0, 5)
      : null;

  const summaryParts: string[] = [];
  if (nightsCount) {
    summaryParts.push(
      `${nightsCount} ${nightsCount === 1 ? 'noite' : 'noites'}`,
    );
  }
  summaryParts.push(`${campaign.capacity} adultos`);
  if (firstCheckInShort) {
    summaryParts.push(`A partir de ${firstCheckInShort}`);
  }

  return (
    <section
      className="relative bg-[#132012] text-brand-cream overflow-hidden min-h-[calc(100svh-76px)] md:min-h-[clamp(540px,calc(100dvh-96px),780px)] flex flex-col justify-between pt-[calc(1.25rem+env(safe-area-inset-top))] pb-12 sm:pb-14 md:py-10 px-4 sm:px-6 lg:px-8"
      id="promotion-hero"
    >
      {/* Fotografia em largura total com enquadramento responsivo */}
      {photo && (
        <div className="absolute inset-0 z-0" aria-hidden="true">
          <ResponsiveImage
            src={photo.sources.large}
            srcSet={`${photo.sources.small} 600w, ${photo.sources.medium} 1080w, ${photo.sources.large} 1800w`}
            sizes="100vw"
            alt={photo.alt}
            width={photo.width}
            height={photo.height}
            loading="eager"
            decoding="async"
            fetchPriority="high"
            objectFit="cover"
            className="w-full h-full object-cover object-[62%_50%] md:object-[54%_50%]"
          />

          {/* Degradê horizontal no desktop (verde profundo à esquerda, luminoso à direita) */}
          <div className="hidden md:block absolute inset-0 bg-gradient-to-r from-[#132012]/88 via-[#172416]/62 via-48% to-[#172416]/10" />
          {/* No mobile, reforçar o contraste no centro, atrás do texto */}
          <div className="md:hidden absolute inset-0 bg-[linear-gradient(180deg,rgba(19,32,18,0.52)_0%,rgba(19,32,18,0.74)_24%,rgba(15,26,14,0.78)_52%,rgba(19,32,18,0.74)_76%,rgba(19,32,18,0.62)_100%)]" />
          {/* Vinheta superior sutil para sustentar o link de retorno */}
          <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/30 to-transparent" />
        </div>
      )}

      {/* Retorno discreto integrado no topo da Hero */}
      <div className="relative z-10 w-full max-w-[1240px] mx-auto">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigateHome();
          }}
          className="inline-flex items-center gap-2 min-h-[40px] text-xs sm:text-sm font-sans font-medium text-brand-cream/85 hover:text-brand-cream transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8BE8B]/70 rounded-full pr-3"
          id="promotion-back-home"
        >
          <ArrowLeft size={15} strokeWidth={1.85} aria-hidden="true" />
          <span>Voltar para o Chalé JK</span>
        </a>
      </div>

      {/* Conteúdo principal alinhado ao container padrão (centralizado no mobile, esquerda no desktop) */}
      <div className="relative z-10 w-full max-w-[1240px] mx-auto my-auto pt-6 sm:pt-8 md:pt-6">
        <div className="max-w-[540px] lg:max-w-[580px] mx-auto md:mx-0 flex flex-col items-center md:items-start text-center md:text-left">
          <p
            className="inline-flex items-center gap-2 text-[#D8BE8B] text-[11px] sm:text-xs font-sans font-semibold uppercase tracking-[0.2em] mb-4 drop-shadow-[0_1px_4px_rgba(0,0,0,0.3)]"
            id="promotion-hero-eyebrow"
          >
            <Sparkles
              size={13}
              strokeWidth={1.75}
              aria-hidden="true"
              className="text-[#D8BE8B] shrink-0"
            />
            <span>{campaign.theme.heroEyebrow}</span>
          </p>

          <h1
            className="serif-title text-[clamp(2.35rem,4.4vw,4rem)] text-brand-cream font-medium tracking-[-0.02em] leading-[1.08] [text-wrap:balance] drop-shadow-[0_2px_12px_rgba(0,0,0,0.35)]"
            id="promotion-hero-title"
          >
            {campaign.theme.heroTitlePrefix}
            <br className="hidden sm:inline" />
            <span className="italic font-normal text-[#F4EDE1]">
              {campaign.theme.heroTitleItalic}
            </span>
          </h1>

          <p
            className="text-brand-cream/90 text-[15px] sm:text-[17px] font-sans font-normal mt-4 sm:mt-5 max-w-[46ch] leading-relaxed [text-wrap:pretty] drop-shadow-[0_1px_6px_rgba(0,0,0,0.35)]"
            id="promotion-hero-subtitle"
          >
            {campaign.theme.heroSubtitle}
          </p>

          {isUnavailable ? (
            <div className="mt-7 space-y-4 w-full flex flex-col items-center md:items-start">
              <p
                className="text-sm sm:text-base font-medium text-[#EFE0BD]"
                id="promotion-hero-unavailable-status"
              >
                {effectiveStatus === 'sold_out'
                  ? 'Este período já foi reservado.'
                  : 'Este pacote sazonal foi encerrado.'}
              </p>

              <a
                href="/#reservas"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateHome('#reservas');
                }}
                className="w-full max-w-[320px] sm:w-auto inline-flex items-center justify-center min-h-[48px] px-7 py-3 rounded-full bg-brand-cream hover:bg-brand-light text-brand-dark text-sm font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8BE8B]"
                id="promotion-hero-other-dates-cta"
              >
                Consultar outras datas
              </a>
            </div>
          ) : (
            <>
              {/* Resumo comercial e preço sem card opaco */}
              <div
                className="mt-6 sm:mt-7 pt-5 border-t border-brand-cream/20 w-full max-w-[420px] md:max-w-[440px] flex flex-col items-center md:items-start gap-2"
                id="promotion-hero-commercial-info"
              >
                <p className="text-xs sm:text-[13px] font-sans font-medium tracking-[0.06em] text-[#EFE0BD]">
                  {summaryParts.join(' · ')}
                </p>

                {formattedPrice && (
                  <div className="flex flex-wrap items-baseline justify-center md:justify-start gap-x-2.5 gap-y-0.5">
                    <span
                      className="serif-title text-[1.75rem] sm:text-[2.125rem] font-medium text-brand-cream tabular-nums leading-tight drop-shadow-[0_1px_8px_rgba(0,0,0,0.3)]"
                      id="promotion-hero-price"
                    >
                      {formattedPrice}
                    </span>
                    <span className="text-xs sm:text-sm font-sans text-brand-cream/80">
                      pelo pacote para o casal
                    </span>
                  </div>
                )}
              </div>

              {/* Botões de conversão */}
              <div className="mt-7 flex flex-col sm:flex-row items-center justify-center md:justify-start gap-3 sm:gap-3.5 w-full sm:w-auto">
                <a
                  href="#pacote-campanha"
                  className="w-full max-w-[320px] sm:w-auto inline-flex items-center justify-center gap-2.5 min-h-[48px] px-7 py-3.5 rounded-full bg-brand-cream hover:bg-brand-light text-brand-dark text-sm font-semibold shadow-sm transition-colors duration-200 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8BE8B]"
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
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackAnalyticsEvent('whatsapp_inquiry_click', {
                      section: 'promotion_hero',
                      placement: 'secondary_cta',
                      channel: 'whatsapp',
                      page_type: 'promotion',
                    })
                  }
                  className="w-full max-w-[320px] sm:w-auto inline-flex items-center justify-center gap-2.5 min-h-[48px] px-6 py-3.5 rounded-full border border-brand-cream/40 hover:border-brand-cream/80 bg-transparent hover:bg-white/10 text-brand-cream text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8BE8B]"
                  id="promotion-hero-secondary-cta"
                >
                  <MessageCircle
                    size={16}
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                  <span>{campaign.theme.heroSecondaryCtaLabel}</span>
                </a>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Espaçador discreto inferior para equilíbrio vertical em desktop */}
      <div className="hidden md:block h-4" aria-hidden="true" />
    </section>
  );
};
