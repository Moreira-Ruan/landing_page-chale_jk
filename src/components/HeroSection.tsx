import React, { useEffect, useState } from 'react';
import { CalendarDays, MessageCircle, ArrowDown } from 'lucide-react';
import { EFFECTIVE_FEATURES } from '../config/features';
import {
  markInitialHeroSequencePlayed,
  shouldPlayInitialHeroSequence,
} from '../config/motion';
import {
  HERO_BACKGROUND_URL,
  HERO_DESKTOP_SOURCES,
  HERO_MOBILE_SOURCES,
} from '../data/gallery';
import { trackAnalyticsEvent } from '../services/analytics';
import { buildWhatsAppUrl } from '../utils/whatsapp';

export const HeroSection: React.FC = () => {
  const [playEntrance] = useState(() => shouldPlayInitialHeroSequence());
  const isInquiryEnabled = EFFECTIVE_FEATURES.availabilityInquiryEnabled;
  const whatsappUrl = buildWhatsAppUrl({ type: 'general' });

  useEffect(() => {
    markInitialHeroSequencePlayed();
  }, []);

  const PrimaryIcon = isInquiryEnabled ? CalendarDays : MessageCircle;
  const primaryLabel = isInquiryEnabled
    ? 'Consultar disponibilidade'
    : 'Falar pelo WhatsApp';

  return (
    <section
      className="relative min-h-[82svh] md:min-h-[400px] jk-hero-desktop flex items-center justify-center overflow-hidden bg-brand-dark py-14 md:py-12 px-4 sm:px-6 lg:px-8"
      id="hero"
      aria-labelledby="hero-title"
    >
      {/* Fotografia da Hero com art direction responsiva via <picture> */}
      <div className="absolute inset-0 z-0">
        <picture className="block w-full h-full">
          <source
            media="(max-width: 767px)"
            srcSet={`${HERO_MOBILE_SOURCES.small} 600w, ${HERO_MOBILE_SOURCES.medium} 1080w, ${HERO_MOBILE_SOURCES.large} 1800w`}
            sizes="100vw"
          />
          <source
            media="(min-width: 768px)"
            srcSet={`${HERO_DESKTOP_SOURCES.medium} 1080w, ${HERO_DESKTOP_SOURCES.large} 1800w`}
            sizes="100vw"
          />
          <img
            src={HERO_BACKGROUND_URL}
            alt="Vista ampla da fachada do Chalé JK em Pirenópolis cercada por árvores e gramado, com deck frontal de madeira, rede suspensa e espaço para fogueira"
            width={1800}
            height={1350}
            loading="eager"
            decoding="async"
            fetchPriority="high"
            className={`w-full h-full object-cover object-[50%_52%] md:object-[50%_60%] filter brightness-[0.95] contrast-[1.02] ${
              playEntrance ? 'jk-hero-bg-enter' : ''
            }`}
          />
        </picture>

        {/* Overlay desktop preservado (apenas >= 768px) */}
        <div
          className="hidden md:block absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(18,28,18,0.56)_0%,rgba(20,30,20,0.24)_55%,rgba(16,22,16,0.04)_100%)]"
          aria-hidden="true"
        />
        <div
          className="hidden md:block absolute inset-0 bg-gradient-to-b from-black/15 via-transparent to-black/25"
          aria-hidden="true"
        />

        {/* Overlay exclusivo mobile (< 768px): reforça contraste na faixa dos textos sem apagar céu ou deck */}
        <div
          className="md:hidden absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.22)_0%,rgba(0,0,0,0.34)_25%,rgba(0,0,0,0.52)_45%,rgba(0,0,0,0.55)_65%,rgba(0,0,0,0.36)_85%,rgba(0,0,0,0.24)_100%)]"
          aria-hidden="true"
        />
        <div
          className="md:hidden absolute inset-0 bg-[radial-gradient(ellipse_at_50%_48%,rgba(18,28,18,0.28)_0%,transparent_72%)]"
          aria-hidden="true"
        />
      </div>

      {/* Conteúdo Editorial Central — visível imediatamente no HTML pré-renderizado */}
      <div className="relative z-10 max-w-4xl mx-auto text-center flex flex-col items-center">
        <p
          className={`jk-hero-eyebrow text-brand-cream/95 md:text-brand-cream/90 text-[11px] sm:text-xs font-sans font-medium uppercase tracking-[0.22em] mb-4 sm:mb-5 drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)] ${
            playEntrance ? 'jk-hero-eyebrow-enter' : ''
          }`}
          id="hero-eyebrow"
        >
          CHALÉ JK · PIRENÓPOLIS, GO
        </p>

        <h1
          className="serif-title jk-hero-title text-[clamp(2.375rem,4.8vw,4.75rem)] text-white md:text-brand-cream font-medium tracking-[-0.02em] leading-[1.08] max-w-[16ch] sm:max-w-[18ch] [text-wrap:balance] drop-shadow-[0_2px_16px_rgba(0,0,0,0.30)]"
          id="hero-title"
        >
          <span className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
            <span
              className={`block ${playEntrance ? 'jk-hero-title-line-1' : ''}`}
            >
              Seu refúgio a dois
            </span>
          </span>
          <span className="block overflow-hidden pb-[0.12em] -mb-[0.12em]">
            <span
              className={`block ${playEntrance ? 'jk-hero-title-line-2' : ''}`}
            >
              em <span className="italic font-normal">Pirenópolis</span>
            </span>
          </span>
        </h1>

        <p
          className={`jk-hero-subtitle text-white/95 md:text-brand-cream/92 text-[15.5px] sm:text-[18px] lg:text-[19px] font-sans font-normal mt-4 sm:mt-6 max-w-xl leading-[1.58] sm:leading-relaxed [text-wrap:pretty] drop-shadow-[0_1px_10px_rgba(0,0,0,0.42)] md:drop-shadow-[0_1px_6px_rgba(0,0,0,0.35)] ${
            playEntrance ? 'jk-hero-subtitle-enter' : ''
          }`}
          id="hero-subtitle"
        >
          Uma cabana romântica para dois, com hidromassagem aquecida e vista
          para a natureza, a 5 minutos de carro do Centro Histórico.
        </p>

        <div
          className="jk-hero-actions mt-7 sm:mt-9 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 w-full sm:w-auto"
          id="hero-actions"
        >
          {isInquiryEnabled ? (
            <a
              href="#reservas"
              className={`w-full max-w-[280px] sm:w-auto min-h-[46px] bg-brand-cream hover:bg-brand-light text-brand-dark px-6 py-3 sm:px-7 sm:py-3.5 rounded-full text-sm font-semibold shadow-sm [@media(hover:hover)]:hover:-translate-y-0.5 active:scale-[0.98] transition-[background-color,transform,box-shadow] duration-200 flex items-center justify-center gap-2.5 group ${
                playEntrance ? 'jk-hero-cta-1-enter' : ''
              }`}
              id="hero-primary-cta"
            >
              <PrimaryIcon
                size={17}
                strokeWidth={1.75}
                aria-hidden="true"
                className="transition-transform duration-200 [@media(hover:hover)]:group-hover:scale-105"
              />
              <span>{primaryLabel}</span>
            </a>
          ) : (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackAnalyticsEvent('whatsapp_inquiry_click', {
                  section: 'hero',
                  placement: 'primary_cta',
                  channel: 'whatsapp',
                  page_type: 'home',
                })
              }
              className={`w-full max-w-[280px] sm:w-auto min-h-[46px] bg-brand-cream hover:bg-brand-light text-brand-dark px-6 py-3 sm:px-7 sm:py-3.5 rounded-full text-sm font-semibold shadow-sm [@media(hover:hover)]:hover:-translate-y-0.5 active:scale-[0.98] transition-[background-color,transform,box-shadow] duration-200 flex items-center justify-center gap-2.5 group ${
                playEntrance ? 'jk-hero-cta-1-enter' : ''
              }`}
              id="hero-primary-cta"
            >
              <PrimaryIcon
                size={17}
                strokeWidth={1.75}
                aria-hidden="true"
                className="transition-transform duration-200 [@media(hover:hover)]:group-hover:scale-105"
              />
              <span>{primaryLabel}</span>
            </a>
          )}

          <a
            href="#o-chale"
            className={`w-full max-w-[280px] sm:w-auto min-h-[46px] bg-black/40 md:bg-black/25 hover:bg-black/50 md:hover:bg-black/40 text-white md:text-brand-cream border border-brand-cream/65 md:border-brand-cream/45 hover:border-brand-cream/85 md:hover:border-brand-cream/70 backdrop-blur-[2px] px-6 py-3 sm:px-7 sm:py-3.5 rounded-full text-sm font-medium [@media(hover:hover)]:hover:-translate-y-0.5 active:scale-[0.98] transition-[background-color,border-color,transform] duration-200 flex items-center justify-center gap-2 group ${
              playEntrance ? 'jk-hero-cta-2-enter' : ''
            }`}
            id="hero-secondary-cta"
          >
            <span>Conhecer o chalé</span>
            <ArrowDown
              size={16}
              strokeWidth={1.75}
              aria-hidden="true"
              className="transition-transform duration-200 [@media(hover:hover)]:group-hover:translate-y-0.5"
            />
          </a>
        </div>
      </div>
    </section>
  );
};
