import React from 'react';
import { CalendarDays, MessageCircle, ArrowDown } from 'lucide-react';
import { EFFECTIVE_FEATURES } from '../config/features';
import { HERO_BACKGROUND_URL, HERO_MOBILE_SOURCES } from '../data/gallery';
import { buildWhatsAppUrl } from '../utils/whatsapp';

export const HeroSection: React.FC = () => {
  const isInquiryEnabled = EFFECTIVE_FEATURES.availabilityInquiryEnabled;
  const whatsappUrl = buildWhatsAppUrl({ type: 'general' });

  const PrimaryIcon = isInquiryEnabled ? CalendarDays : MessageCircle;
  const primaryLabel = isInquiryEnabled
    ? 'Consultar disponibilidade'
    : 'Falar pelo WhatsApp';

  return (
    <section
      className="relative min-h-[82svh] md:min-h-[400px] jk-hero-desktop flex items-center justify-center overflow-hidden bg-brand-dark py-14 md:py-12 px-4 sm:px-6 lg:px-8"
      id="hero"
    >
      {/* Fotografia da Hero com art direction responsiva via <picture> */}
      <div className="absolute inset-0 z-0">
        <picture className="block w-full h-full">
          <source
            media="(max-width: 767px)"
            srcSet={`${HERO_MOBILE_SOURCES.small} 600w, ${HERO_MOBILE_SOURCES.medium} 1080w, ${HERO_MOBILE_SOURCES.large} 1800w`}
            sizes="100vw"
          />
          <img
            src={HERO_BACKGROUND_URL}
            alt="Chalé JK em Pirenópolis cercado pela vegetação nativa sob luz natural"
            width={1600}
            height={1200}
            loading="eager"
            decoding="async"
            fetchPriority="high"
            className="w-full h-full object-cover object-[50%_42%] md:object-[50%_28%] filter brightness-[0.86] contrast-[1.03]"
          />
        </picture>

        {/* Overlay calibrado: combina verde escuro e preto neutro concentrados na leitura central */}
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(18,28,18,0.68)_0%,rgba(20,30,20,0.34)_55%,rgba(16,22,16,0.10)_100%)]"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/35"
          aria-hidden="true"
        />
      </div>

      {/* Conteúdo Editorial Central — visível imediatamente no HTML pré-renderizado */}
      <div className="relative z-10 max-w-4xl mx-auto text-center flex flex-col items-center">
        <p
          className="jk-hero-eyebrow text-brand-cream/90 text-[11px] sm:text-xs font-sans font-medium uppercase tracking-[0.22em] mb-4 sm:mb-5 drop-shadow-[0_1px_4px_rgba(0,0,0,0.35)]"
          id="hero-eyebrow"
        >
          CHALÉ JK · PIRENÓPOLIS, GO
        </p>

        <h1
          className="serif-title jk-hero-title text-[clamp(2.375rem,4.8vw,4.75rem)] text-brand-cream font-medium tracking-[-0.02em] leading-[1.08] max-w-[16ch] sm:max-w-[18ch] [text-wrap:balance] drop-shadow-[0_2px_10px_rgba(0,0,0,0.35)]"
          id="hero-title"
        >
          Seu refúgio a dois em{' '}
          <span className="italic font-normal">Pirenópolis</span>
        </h1>

        <p
          className="jk-hero-subtitle text-brand-cream/92 text-[15px] sm:text-[18px] lg:text-[19px] font-sans font-normal mt-4 sm:mt-6 max-w-xl leading-relaxed [text-wrap:balance] drop-shadow-[0_1px_6px_rgba(0,0,0,0.35)]"
          id="hero-subtitle"
        >
          Uma cabana para casais cercada pela natureza, com hidromassagem
          aquecida e a 5 minutos de carro do Centro Histórico.
        </p>

        <div
          className="jk-hero-actions mt-7 sm:mt-9 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 w-full sm:w-auto"
          id="hero-actions"
        >
          {isInquiryEnabled ? (
            <a
              href="#reservas"
              className="w-full max-w-[280px] sm:w-auto min-h-[46px] bg-brand-cream hover:bg-brand-light text-brand-dark px-6 py-3 sm:px-7 sm:py-3.5 rounded-full text-sm font-semibold shadow-sm hover:-translate-y-0.5 transition-[background-color,transform,box-shadow] duration-200 flex items-center justify-center gap-2.5 group"
              id="hero-primary-cta"
            >
              <PrimaryIcon
                size={17}
                strokeWidth={1.75}
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:scale-105"
              />
              <span>{primaryLabel}</span>
            </a>
          ) : (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full max-w-[280px] sm:w-auto min-h-[46px] bg-brand-cream hover:bg-brand-light text-brand-dark px-6 py-3 sm:px-7 sm:py-3.5 rounded-full text-sm font-semibold shadow-sm hover:-translate-y-0.5 transition-[background-color,transform,box-shadow] duration-200 flex items-center justify-center gap-2.5 group"
              id="hero-primary-cta"
            >
              <PrimaryIcon
                size={17}
                strokeWidth={1.75}
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:scale-105"
              />
              <span>{primaryLabel}</span>
            </a>
          )}

          <a
            href="#o-chale"
            className="w-full max-w-[280px] sm:w-auto min-h-[46px] bg-black/25 hover:bg-black/40 text-brand-cream border border-brand-cream/45 hover:border-brand-cream/70 backdrop-blur-[2px] px-6 py-3 sm:px-7 sm:py-3.5 rounded-full text-sm font-medium hover:-translate-y-0.5 transition-[background-color,border-color,transform] duration-200 flex items-center justify-center gap-2 group"
            id="hero-secondary-cta"
          >
            <span>Conhecer o chalé</span>
            <ArrowDown
              size={16}
              strokeWidth={1.75}
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:translate-y-0.5"
            />
          </a>
        </div>
      </div>
    </section>
  );
};
