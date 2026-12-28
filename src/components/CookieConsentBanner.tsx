import React from 'react';
import { AnimatePresence, m, useReducedMotion } from 'motion/react';

interface CookieConsentBannerProps {
  isOpen: boolean;
  onAccept: () => void;
  onReject: () => void;
  onNavigatePrivacy: () => void;
}

const BANNER_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const CookieConsentBanner: React.FC<CookieConsentBannerProps> = ({
  isOpen,
  onAccept,
  onReject,
  onNavigatePrivacy,
}) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {isOpen && (
        <m.aside
          key="cookie-consent-banner"
          aria-label="Preferências de cookies"
          initial={
            shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }
          }
          animate={{
            opacity: 1,
            y: 0,
            transition: {
              duration: shouldReduceMotion ? 0 : 0.24,
              ease: BANNER_EASE,
            },
          }}
          exit={
            shouldReduceMotion
              ? { opacity: 0, transition: { duration: 0 } }
              : {
                  opacity: 0,
                  y: 12,
                  transition: { duration: 0.18, ease: 'easeIn' },
                }
          }
          className="fixed bottom-[calc(0.875rem+env(safe-area-inset-bottom))] left-3 right-3 sm:left-5 sm:right-auto sm:bottom-5 sm:max-w-[400px] z-30 bg-brand-cream/98 backdrop-blur-md border border-brand-dark/15 rounded-2xl p-4 sm:p-5 shadow-[0_14px_36px_rgba(26,42,24,0.14)] text-brand-ink"
          id="cookie-consent-banner"
        >
          <p className="text-xs sm:text-[13px] font-sans text-brand-dark/85 leading-relaxed">
            Utilizamos cookies opcionais para entender como você navega pelo
            site e melhorar sua experiência. Você pode aceitar ou recusar a
            qualquer momento.{' '}
            <a
              href="/privacidade"
              onClick={(e) => {
                e.preventDefault();
                onNavigatePrivacy();
              }}
              className="font-medium text-brand-dark underline decoration-brand-dark/40 underline-offset-4 hover:text-brand-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-dark rounded-sm"
              id="cookie-consent-privacy-link"
            >
              Política de Privacidade
            </a>
            .
          </p>

          <div className="mt-3.5 flex items-center gap-2.5">
            <button
              type="button"
              onClick={onAccept}
              className="flex-1 min-h-[40px] px-4 py-2 rounded-full border border-brand-dark/25 bg-brand-light/70 hover:bg-brand-light text-brand-dark text-xs sm:text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-dark"
              id="cookie-consent-accept-btn"
            >
              Aceitar
            </button>

            <button
              type="button"
              onClick={onReject}
              className="flex-1 min-h-[40px] px-4 py-2 rounded-full border border-brand-dark/25 bg-brand-light/70 hover:bg-brand-light text-brand-dark text-xs sm:text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-dark"
              id="cookie-consent-reject-btn"
            >
              Recusar
            </button>
          </div>
        </m.aside>
      )}
    </AnimatePresence>
  );
};
