import React from 'react';
import { ExternalLink, Instagram, MapPin, MessageCircle } from 'lucide-react';
import { Logo } from './Logo';
import { ProgressiveReveal } from './ProgressiveReveal';
import { EFFECTIVE_FEATURES } from '../config/features';
import { SITE_CONFIG } from '../config/site';
import { getAnalyticsPageType, trackAnalyticsEvent } from '../services/analytics';
import { buildAirbnbUrl } from '../utils/airbnb';
import { buildWhatsAppUrl } from '../utils/whatsapp';

interface FooterProps {
  onNavigate?: (path: string, hash?: string) => void;
  onOpenCookiePreferences?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  onOpenCookiePreferences,
}) => {
  const currentYear = new Date().getFullYear();
  const isInquiryEnabled = EFFECTIVE_FEATURES.availabilityInquiryEnabled;
  const whatsappUrl = buildWhatsAppUrl({ type: 'general' });
  const airbnbUrl = buildAirbnbUrl();

  const handleInternalNav = (
    e: React.MouseEvent<HTMLAnchorElement>,
    path: string,
    hash?: string,
  ) => {
    if (!onNavigate) return;
    e.preventDefault();
    onNavigate(path, hash);
  };

  return (
    <ProgressiveReveal
      as="footer"
      className="bg-brand-dark text-brand-cream pt-16 sm:pt-20 pb-10 px-4 sm:px-6 lg:px-8 border-t border-brand-medium/20"
      id="main-footer"
    >
      <div className="max-w-[1240px] mx-auto">
        {/* Grade superior em 4 grupos */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-14 border-b border-brand-cream/12">
          {/* Grupo 1 — Identidade */}
          <div className="sm:col-span-2 lg:col-span-4 flex flex-col items-start gap-4">
            <Logo light className="w-48 sm:w-56 h-auto" />
            <p className="text-brand-cream/75 text-sm font-sans font-light max-w-xs leading-relaxed">
              Uma cabana para dois em Pirenópolis, cercada pela natureza e perto
              do Centro Histórico.
            </p>
          </div>

          {/* Grupo 2 — Navegação */}
          <div className="lg:col-span-3 flex flex-col items-start gap-3.5">
            <h4 className="font-sans font-semibold text-xs tracking-[0.14em] uppercase text-brand-cream/75">
              Navegação
            </h4>
            <ul className="space-y-2.5 text-sm font-light">
              <li>
                <a
                  href="/#hero"
                  onClick={(e) => handleInternalNav(e, '/', '#hero')}
                  className="text-brand-cream/85 hover:text-brand-cream hover:underline underline-offset-4 transition-colors"
                >
                  Início
                </a>
              </li>
              <li>
                <a
                  href="/#o-chale"
                  onClick={(e) => handleInternalNav(e, '/', '#o-chale')}
                  className="text-brand-cream/85 hover:text-brand-cream hover:underline underline-offset-4 transition-colors"
                >
                  O Chalé
                </a>
              </li>
              <li>
                <a
                  href="/#comodidades"
                  onClick={(e) => handleInternalNav(e, '/', '#comodidades')}
                  className="text-brand-cream/85 hover:text-brand-cream hover:underline underline-offset-4 transition-colors"
                >
                  Comodidades
                </a>
              </li>
              <li>
                <a
                  href="/#localizacao"
                  onClick={(e) => handleInternalNav(e, '/', '#localizacao')}
                  className="text-brand-cream/85 hover:text-brand-cream hover:underline underline-offset-4 transition-colors"
                >
                  Localização
                </a>
              </li>
              <li>
                <a
                  href="/#faq"
                  onClick={(e) => handleInternalNav(e, '/', '#faq')}
                  className="text-brand-cream/85 hover:text-brand-cream hover:underline underline-offset-4 transition-colors"
                >
                  Dúvidas
                </a>
              </li>
            </ul>
          </div>

          {/* Grupo 3 — Reservas e Contato */}
          <div className="lg:col-span-3 flex flex-col items-start gap-3.5">
            <h4 className="font-sans font-semibold text-xs tracking-[0.14em] uppercase text-brand-cream/75">
              Reservas e Contato
            </h4>
            <ul className="space-y-2.5 text-sm font-light">
              {isInquiryEnabled && (
                <li>
                  <a
                    href="/#reservas"
                    onClick={(e) => handleInternalNav(e, '/', '#reservas')}
                    className="text-brand-cream/85 hover:text-brand-cream hover:underline underline-offset-4 transition-colors"
                    id="footer-booking-nav"
                  >
                    Consultar disponibilidade
                  </a>
                </li>
              )}
              <li>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackAnalyticsEvent('whatsapp_inquiry_click', {
                      section: 'footer',
                      placement: 'contact_list',
                      channel: 'whatsapp',
                      page_type: getAnalyticsPageType(),
                    })
                  }
                  className="inline-flex items-center gap-2 text-brand-cream/85 hover:text-brand-cream transition-colors"
                  id="footer-whatsapp"
                >
                  <MessageCircle
                    size={15}
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span>WhatsApp</span>
                </a>
              </li>
              <li>
                <a
                  href={airbnbUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackAnalyticsEvent('airbnb_channel_click', {
                      section: 'footer',
                      placement: 'contact_list',
                      channel: 'airbnb',
                      page_type: getAnalyticsPageType(),
                    })
                  }
                  className="inline-flex items-center gap-2 text-brand-cream/85 hover:text-brand-cream transition-colors"
                  id="footer-airbnb"
                >
                  <ExternalLink
                    size={15}
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span>Airbnb</span>
                </a>
              </li>
              <li>
                <a
                  href={SITE_CONFIG.contact.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-brand-cream/85 hover:text-brand-cream transition-colors"
                  id="footer-instagram"
                >
                  <Instagram
                    size={15}
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span>Instagram</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Grupo 4 — Informações */}
          <div className="lg:col-span-2 flex flex-col items-start gap-3.5">
            <h4 className="font-sans font-semibold text-xs tracking-[0.14em] uppercase text-brand-cream/75">
              Informações
            </h4>
            <ul className="space-y-2.5 text-sm font-light">
              <li className="inline-flex items-center gap-2 text-brand-cream/80">
                <MapPin
                  size={15}
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="text-brand-cream/75 shrink-0"
                />
                <span>
                  {SITE_CONFIG.location.city}, {SITE_CONFIG.location.state}
                </span>
              </li>
              <li>
                <a
                  href="/privacidade"
                  onClick={(e) => handleInternalNav(e, '/privacidade')}
                  className="text-brand-cream/85 hover:text-brand-cream hover:underline underline-offset-4 transition-colors"
                  id="footer-privacy-nav"
                >
                  Política de Privacidade
                </a>
              </li>
              {onOpenCookiePreferences && (
                <li>
                  <button
                    type="button"
                    onClick={onOpenCookiePreferences}
                    className="text-brand-cream/85 hover:text-brand-cream hover:underline underline-offset-4 transition-colors text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-cream rounded-sm"
                    id="footer-cookie-preferences"
                  >
                    Preferências de cookies
                  </button>
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Barra inferior de direitos e crédito */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 text-xs text-brand-cream/80 font-sans">
          <p className="text-center sm:text-left">
            &copy; {currentYear} {SITE_CONFIG.name}. Todos os direitos
            reservados.
          </p>

          <p className="text-center sm:text-right">
            Desenvolvido por{' '}
            <a
              href={SITE_CONFIG.developer.url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-brand-cream/95 hover:text-white underline decoration-brand-cream/35 underline-offset-4 hover:decoration-brand-cream transition-colors"
              id="footer-gdr-tech"
            >
              {SITE_CONFIG.developer.name}
            </a>
          </p>
        </div>
      </div>
    </ProgressiveReveal>
  );
};
