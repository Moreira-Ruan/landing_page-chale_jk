import React from 'react';
import {
  ExternalLink,
  Landmark,
  MapPin,
  MessageCircle,
  Navigation,
  ShoppingCart,
  Trees,
} from 'lucide-react';
import { EFFECTIVE_FEATURES } from '../config/features';
import { SITE_CONFIG } from '../config/site';
import { ATTRACTIONS } from '../data/location';
import { trackAnalyticsEvent } from '../services/analytics';
import type { Attraction } from '../types/accommodation';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import { ProgressiveReveal } from './ProgressiveReveal';

function getAttractionIcon(type: Attraction['type']) {
  switch (type) {
    case 'historical':
      return <Landmark size={20} strokeWidth={1.65} aria-hidden="true" />;
    case 'nature':
      return <Trees size={20} strokeWidth={1.65} aria-hidden="true" />;
    case 'practical':
      return <ShoppingCart size={20} strokeWidth={1.65} aria-hidden="true" />;
  }
}

export const LocationSection: React.FC = () => {
  const showExactLocation = EFFECTIVE_FEATURES.showExactLocation;
  const locationWhatsAppUrl = buildWhatsAppUrl({ type: 'location' });

  return (
    <section
      className="pb-16 sm:pb-20 lg:pb-24 px-4 sm:px-6 lg:px-8 bg-brand-cream text-brand-ink scroll-mt-24 md:scroll-mt-28"
      id="localizacao"
    >
      <div className="max-w-[1240px] mx-auto pt-12 sm:pt-14 lg:pt-16 border-t border-brand-dark/10">
        {/* Cabeçalho editorial alinhado à esquerda */}
        <ProgressiveReveal className="max-w-2xl mb-10 sm:mb-14">
          <span className="text-brand-medium font-sans font-semibold text-xs tracking-[0.18em] uppercase block mb-3">
            LOCALIZAÇÃO
          </span>
          <h2
            className="serif-title text-3xl sm:text-4xl lg:text-[2.5rem] text-brand-dark font-medium tracking-tight leading-tight [text-wrap:balance]"
            id="location-heading"
          >
            Perto do Centro Histórico, cercado pela natureza
          </h2>
          <p className="text-brand-dark/80 font-sans font-normal mt-4 text-sm sm:text-base leading-relaxed [text-wrap:pretty]">
            A cerca de 5 minutos de carro do Centro Histórico de Pirenópolis,
            em um ambiente cercado pela natureza, com trecho final de cerca de
            300 metros em estrada de terra acessível a carros baixos, transporte
            por aplicativo e entregas locais.
          </p>
        </ProgressiveReveal>

        {/* Duas colunas equilibradas */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Coluna Esquerda: Lista elegante de destinos públicos */}
          <ProgressiveReveal delayMs={60} className="lg:col-span-7">
            <h3 className="serif-title text-xl sm:text-2xl text-brand-dark font-medium mb-5">
              Explore Pirenópolis
            </h3>

            <ul className="divide-y divide-brand-dark/10 border-t border-b border-brand-dark/10">
              {ATTRACTIONS.map((attraction) => {
                const publicRouteUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  `${attraction.name}, Pirenópolis, Goiás`,
                )}`;
                return (
                  <li key={attraction.name}>
                    <a
                      href={publicRouteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackAnalyticsEvent('directions_click', {
                          section: 'location',
                          placement: 'nearby_attractions',
                          navigation_provider: 'google_maps',
                          page_type: 'home',
                        })
                      }
                      className="py-4 flex items-center justify-between gap-4 group transition-colors hover:bg-brand-light/45 px-2 -mx-2 rounded-xl"
                      aria-label={`Ver rota pública para ${attraction.name} (${attraction.distance}) no Google Maps`}
                    >
                      <div className="flex items-start gap-3.5 min-w-0">
                        <span className="text-brand-medium mt-0.5 shrink-0">
                          {getAttractionIcon(attraction.type)}
                        </span>
                        <div className="min-w-0">
                          <span className="font-sans font-medium text-sm sm:text-base text-brand-dark block group-hover:text-brand-medium transition-colors">
                            {attraction.name}
                          </span>
                          <span className="font-sans text-xs sm:text-sm text-brand-dark/70 block mt-0.5 leading-relaxed">
                            {attraction.description}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 pl-2">
                        <span className="text-xs sm:text-sm font-mono font-medium text-brand-dark/80 tabular-nums">
                          {attraction.distance}
                        </span>
                        <ExternalLink
                          size={14}
                          strokeWidth={1.75}
                          aria-hidden="true"
                          className="text-brand-dark/40 group-hover:text-brand-dark transition-colors"
                        />
                      </div>
                    </a>
                  </li>
                );
              })}
            </ul>

            <p className="text-xs text-brand-dark/65 font-sans mt-3.5">
              Tempos aproximados de carro, sujeitos às condições de trânsito e
              acesso.
            </p>
          </ProgressiveReveal>

          {/* Coluna Direita: Bloco editorial da localização da propriedade */}
          <ProgressiveReveal
            delayMs={120}
            className="lg:col-span-5 bg-brand-dark text-brand-cream rounded-[22px] p-7 sm:p-9 shadow-[0_14px_36px_rgba(26,42,24,0.10)]"
            id="location-property-card"
          >
            <div className="flex items-center gap-2.5 text-brand-cream/80 text-xs font-sans font-semibold uppercase tracking-[0.16em] mb-3">
              <MapPin size={15} strokeWidth={1.75} aria-hidden="true" />
              <span>
                {SITE_CONFIG.location.city}, {SITE_CONFIG.location.state}
              </span>
            </div>

            <h3 className="serif-title text-2xl sm:text-[1.75rem] text-brand-cream font-medium leading-tight">
              Chalé JK Pirenópolis
            </h3>

            <p className="text-brand-cream/85 font-sans font-normal text-sm sm:text-[15px] leading-relaxed mt-4">
              {SITE_CONFIG.location.summary}
            </p>

            {showExactLocation &&
            (SITE_CONFIG.location.googleMapsUrl ||
              SITE_CONFIG.location.wazeUrl) ? (
              <div
                className="mt-7 pt-6 border-t border-brand-cream/15 space-y-3"
                id="location-how-to-get-there"
              >
                <span className="text-[11px] font-sans font-semibold uppercase tracking-[0.14em] text-brand-cream/70 block">
                  COMO CHEGAR
                </span>

                {SITE_CONFIG.location.exactAddress && (
                  <p className="text-xs sm:text-sm text-brand-cream/85">
                    {SITE_CONFIG.location.exactAddress}
                  </p>
                )}

                <div
                  className={`grid gap-2.5 ${
                    SITE_CONFIG.location.googleMapsUrl &&
                    SITE_CONFIG.location.wazeUrl
                      ? 'grid-cols-1 min-[360px]:grid-cols-2'
                      : 'grid-cols-1'
                  }`}
                >
                  {SITE_CONFIG.location.googleMapsUrl && (
                    <a
                      href={SITE_CONFIG.location.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackAnalyticsEvent('directions_click', {
                          section: 'location',
                          placement: 'property_card',
                          navigation_provider: 'google_maps',
                          page_type: 'home',
                        })
                      }
                      className="min-h-[44px] flex items-center justify-center gap-2 rounded-full bg-brand-cream hover:bg-brand-light text-brand-dark text-xs sm:text-sm font-semibold px-4 py-2.5 transition-colors"
                      id="location-google-maps-btn"
                    >
                      <MapPin size={15} strokeWidth={1.75} aria-hidden="true" />
                      <span>Google Maps</span>
                    </a>
                  )}
                  {SITE_CONFIG.location.wazeUrl && (
                    <a
                      href={SITE_CONFIG.location.wazeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackAnalyticsEvent('directions_click', {
                          section: 'location',
                          placement: 'property_card',
                          navigation_provider: 'waze',
                          page_type: 'home',
                        })
                      }
                      className="min-h-[44px] flex items-center justify-center gap-2 rounded-full bg-transparent border border-brand-cream/35 hover:border-brand-cream/70 hover:bg-white/10 text-brand-cream text-xs sm:text-sm font-medium px-4 py-2.5 transition-colors"
                      id="location-waze-btn"
                    >
                      <Navigation
                        size={15}
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      <span>Waze</span>
                    </a>
                  )}
                </div>
              </div>
            ) : (
              <div className="mt-7 pt-6 border-t border-brand-cream/15">
                <a
                  href={locationWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackAnalyticsEvent('whatsapp_inquiry_click', {
                      section: 'location',
                      placement: 'property_card',
                      channel: 'whatsapp',
                      page_type: 'home',
                    })
                  }
                  className="w-full min-h-[46px] inline-flex items-center justify-center gap-2.5 rounded-full bg-brand-cream hover:bg-brand-light text-brand-dark text-sm font-semibold px-5 py-3 transition-colors"
                  id="location-whatsapp-cta"
                >
                  <MessageCircle
                    size={17}
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                  <span>Consultar localização pelo WhatsApp</span>
                </a>
              </div>
            )}
          </ProgressiveReveal>
        </div>
      </div>
    </section>
  );
};
