import React, { useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, m, useReducedMotion } from 'motion/react';
import { CalendarDays, ExternalLink, Loader2, MessageCircle, X } from 'lucide-react';
import { EFFECTIVE_FEATURES } from '../config/features';
import {
  SUMMARY_REVALIDATE_MAX_AGE_MS,
  type ClientAvailabilityStatus,
} from '../services/availability';
import { trackAnalyticsEvent } from '../services/analytics';
import type { ISODateString } from '../types/booking';
import type { AvailabilityBlock } from '../types/pricing';
import { buildAirbnbUrl } from '../utils/airbnb';
import { formatCurrencyBRL } from '../utils/currency';
import { formatDateFullPtBr } from '../utils/dates';
import {
  buildQuoteBreakdownLines,
  calculatePricingQuote,
} from '../utils/pricing';
import { buildWhatsAppUrl } from '../utils/whatsapp';

const MODAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface BookingSummaryModalProps {
  isOpen: boolean;
  checkIn: ISODateString | null;
  checkOut: ISODateString | null;
  onClose: () => void;
  onEditDates: () => void;
  returnFocusRef: React.RefObject<HTMLButtonElement | null>;
  campaignContext?: {
    id: string;
    title?: string;
    airbnbAvailable?: boolean;
  };
  extraBlockedPeriods?: AvailabilityBlock[];
  availabilityStatus?: ClientAvailabilityStatus;
  isRevalidatingAvailability?: boolean;
  onRevalidateAvailability?: (
    force?: boolean,
    maxAgeMs?: number,
  ) => Promise<unknown>;
}

export const BookingSummaryModal: React.FC<BookingSummaryModalProps> = ({
  isOpen,
  checkIn,
  checkOut,
  onClose,
  onEditDates,
  returnFocusRef,
  campaignContext,
  extraBlockedPeriods = [],
  availabilityStatus,
  isRevalidatingAvailability = false,
  onRevalidateAvailability,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const wasOpenRef = useRef(false);
  const hasTrackedSummaryRef = useRef(false);

  // Revalida disponibilidade em segundo plano ao abrir o resumo quando a última checagem exceder 1 min
  useEffect(() => {
    if (isOpen && onRevalidateAvailability) {
      void onRevalidateAvailability(false, SUMMARY_REVALIDATE_MAX_AGE_MS);
    }
  }, [isOpen, onRevalidateAvailability]);

  const quote = useMemo(() => {
    if (!checkIn || !checkOut) return null;
    return calculatePricingQuote({
      checkIn,
      checkOut,
      adults: 2,
      extraBlockedPeriods,
    });
  }, [checkIn, checkOut, extraBlockedPeriods]);

  const isRecentlyUnavailable = Boolean(
    quote &&
      !quote.valid &&
      quote.restrictions.some((r) => r.code === 'BLOCKED_PERIOD'),
  );

  const isCheckingAvailability =
    (isRevalidatingAvailability || availabilityStatus === 'loading') &&
    !isRecentlyUnavailable;

  const isFallbackAvailability =
    (availabilityStatus === 'stale' ||
      availabilityStatus === 'error' ||
      availabilityStatus === 'unconfigured') &&
    !isRecentlyUnavailable &&
    !isCheckingAvailability;

  const breakdownLines = useMemo(
    () => (quote && quote.valid ? buildQuoteBreakdownLines(quote) : []),
    [quote],
  );

  const canDisplaySummary = Boolean(
    checkIn &&
      checkOut &&
      quote &&
      quote.nights > 0 &&
      (quote.valid ||
        quote.requiresManualConsultation ||
        isRecentlyUnavailable),
  );

  const summaryPageType = campaignContext ? 'promotion' : 'home';
  const summaryBookingType = campaignContext ? 'promotion' : 'standard';

  // Registra booking_summary_view uma única vez por abertura válida do resumo
  useEffect(() => {
    if (!isOpen) {
      hasTrackedSummaryRef.current = false;
      return;
    }
    if (
      !hasTrackedSummaryRef.current &&
      canDisplaySummary &&
      !isRecentlyUnavailable &&
      quote &&
      quote.nights > 0
    ) {
      hasTrackedSummaryRef.current = true;
      trackAnalyticsEvent('booking_summary_view', {
        section: 'booking_summary',
        placement: 'modal',
        page_type: summaryPageType,
        booking_type: summaryBookingType,
        nights_count: quote.nights,
      });
    }
  }, [
    isOpen,
    canDisplaySummary,
    isRecentlyUnavailable,
    quote,
    summaryPageType,
    summaryBookingType,
  ]);

  const whatsappUrl =
    checkIn && checkOut && quote
      ? buildWhatsAppUrl({
          type: 'availability',
          inquiry: {
            checkIn,
            checkOut,
            adults: 2,
            ...(campaignContext ? { promotionSlug: campaignContext.id } : {}),
          },
          quote,
        })
      : buildWhatsAppUrl({ type: 'general' });

  const canShowAirbnb = campaignContext
    ? Boolean(campaignContext.airbnbAvailable)
    : EFFECTIVE_FEATURES.airbnbChannelEnabled;

  const airbnbUrl = buildAirbnbUrl({ checkIn, checkOut, adults: 2 });

  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true;
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';

      window.requestAnimationFrame(() => {
        closeBtnRef.current?.focus();
      });

      return () => {
        document.body.style.overflow = prevOverflow;
      };
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      window.requestAnimationFrame(() => {
        returnFocusRef.current?.focus();
      });
    }
  }, [isOpen, returnFocusRef]);

  // Escape + Focus Trap
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey) {
          if (
            document.activeElement === first ||
            !dialogRef.current.contains(document.activeElement)
          ) {
            e.preventDefault();
            last.focus();
          }
        } else if (
          document.activeElement === last ||
          !dialogRef.current.contains(document.activeElement)
        ) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && canDisplaySummary && checkIn && checkOut && quote && (
        <m.div
          key="booking-summary-backdrop"
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{
            opacity: 1,
            transition: { duration: shouldReduceMotion ? 0 : 0.24 },
          }}
          exit={{
            opacity: 0,
            transition: { duration: shouldReduceMotion ? 0 : 0.18 },
          }}
          className="fixed inset-0 z-[75] bg-[#111310]/70 backdrop-blur-[2px] flex items-end sm:items-center justify-center sm:p-4"
          onClick={onClose}
          id="booking-summary-backdrop"
        >
          <m.div
            ref={dialogRef}
            key="booking-summary-dialog"
            initial={
              shouldReduceMotion
                ? { opacity: 1 }
                : { opacity: 0, scale: 0.98, y: 8 }
            }
            animate={{
              opacity: 1,
              scale: 1,
              y: 0,
              transition: {
                duration: shouldReduceMotion ? 0 : 0.26,
                ease: MODAL_EASE,
              },
            }}
            exit={
              shouldReduceMotion
                ? { opacity: 0, transition: { duration: 0 } }
                : {
                    opacity: 0,
                    scale: 0.985,
                    y: 6,
                    transition: { duration: 0.18, ease: 'easeIn' },
                  }
            }
            role="dialog"
            aria-modal="true"
            aria-labelledby="booking-summary-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-[490px] max-h-[92dvh] bg-brand-cream text-brand-ink rounded-t-3xl sm:rounded-3xl shadow-2xl border border-brand-dark/10 flex flex-col overflow-hidden pb-[env(safe-area-inset-bottom)]"
            id="booking-summary-dialog"
          >
            {/* Cabeçalho fixo interno */}
            <div className="px-6 pt-5 pb-4 border-b border-brand-dark/10 flex items-center justify-between gap-4 shrink-0">
              <h3
                id="booking-summary-title"
                className="serif-title text-xl sm:text-2xl text-brand-dark font-medium"
              >
                {campaignContext?.title ?? 'Sua estadia no Chalé JK'}
              </h3>

              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                aria-label="Fechar resumo da estadia"
                className="inline-flex items-center justify-center w-11 h-11 rounded-full text-brand-dark hover:bg-brand-light transition-colors shrink-0 cursor-pointer"
                id="booking-summary-close-btn"
              >
                <X size={20} strokeWidth={1.85} aria-hidden="true" />
              </button>
            </div>

            {/* Corpo rolável */}
            <div className="px-6 py-5 space-y-5 overflow-y-auto flex-1 min-h-0">
              {/* Bloco inicial de datas */}
              <dl className="grid grid-cols-2 gap-x-4 gap-y-3.5">
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-medium">
                    Entrada
                  </dt>
                  <dd className="text-sm font-medium text-brand-dark mt-0.5">
                    {formatDateFullPtBr(checkIn)}
                  </dd>
                </div>

                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-medium">
                    Saída
                  </dt>
                  <dd className="text-sm font-medium text-brand-dark mt-0.5">
                    {formatDateFullPtBr(checkOut)}
                  </dd>
                </div>

                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-medium">
                    Duração
                  </dt>
                  <dd className="text-sm font-medium text-brand-dark mt-0.5">
                    {quote.nights} {quote.nights === 1 ? 'noite' : 'noites'}
                  </dd>
                </div>

                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-medium">
                    Hóspedes
                  </dt>
                  <dd className="text-sm font-medium text-brand-dark mt-0.5">
                    {quote.adults} adultos
                  </dd>
                </div>
              </dl>

              <div>
                <button
                  type="button"
                  onClick={onEditDates}
                  className="inline-flex items-center gap-1.5 min-h-[36px] text-xs font-medium text-brand-medium hover:text-brand-dark underline underline-offset-4 transition-colors cursor-pointer"
                  id="booking-summary-edit-dates"
                >
                  <CalendarDays size={14} strokeWidth={1.75} aria-hidden="true" />
                  <span>Editar datas</span>
                </button>
              </div>

              {/* Divisor discreto */}
              <div className="border-t border-brand-dark/10" />

              {isRecentlyUnavailable ? (
                <div
                  className="py-1 space-y-2"
                  id="booking-summary-unavailable-notice"
                  role="status"
                >
                  <h4 className="serif-title text-lg text-brand-dark font-medium">
                    Período indisponível
                  </h4>
                  <p className="text-sm text-brand-dark/80 leading-relaxed">
                    Essas datas acabaram de ficar indisponíveis. Escolha outro
                    período para sua estadia.
                  </p>
                </div>
              ) : quote.requiresManualConsultation ? (
                <div
                  className="py-1 space-y-1.5"
                  id="booking-summary-manual-notice"
                >
                  <h4 className="serif-title text-lg text-brand-dark font-medium">
                    Orçamento sob consulta
                  </h4>
                  <p className="text-sm text-brand-dark/80 leading-relaxed">
                    Este período possui condições especiais. Consulte diretamente
                    o anfitrião para receber o orçamento.
                  </p>
                </div>
              ) : (
                <div className="space-y-4" id="booking-summary-quote">
                  <h4 className="serif-title text-lg text-brand-dark font-medium">
                    Resumo da hospedagem
                  </h4>

                  <ul className="space-y-2.5 text-sm">
                    {breakdownLines.map((item) => {
                      const formattedValue = formatCurrencyBRL(item.amountCents);
                      if (!formattedValue) return null;

                      if (item.kind === 'discount') {
                        return (
                          <li
                            key={item.label}
                            className="flex items-baseline justify-between gap-4 text-brand-medium font-medium"
                          >
                            <span>{item.label}</span>
                            <span className="tabular-nums whitespace-nowrap">
                              − {formattedValue}
                            </span>
                          </li>
                        );
                      }

                      return (
                        <li
                          key={item.label}
                          className="flex items-baseline justify-between gap-4 text-brand-dark/85"
                        >
                          <span>{item.label}</span>
                          <span className="tabular-nums whitespace-nowrap font-medium text-brand-dark">
                            {formattedValue}
                          </span>
                        </li>
                      );
                    })}
                  </ul>

                  <div className="border-t border-brand-dark/10 pt-3.5 space-y-2">
                    <div
                      className="flex items-baseline justify-between gap-4"
                      id="booking-summary-total"
                    >
                      <span className="text-base font-semibold text-brand-dark">
                        Total estimado
                      </span>
                      <span className="text-lg font-semibold text-brand-dark tabular-nums whitespace-nowrap">
                        {formatCurrencyBRL(quote.totalCents)}
                      </span>
                    </div>

                    <div className="space-y-1 text-xs sm:text-[13px] text-brand-dark/75">
                      <div className="flex items-baseline justify-between gap-4">
                        <span>Sinal de 30%</span>
                        <span className="tabular-nums whitespace-nowrap font-medium text-brand-dark">
                          {formatCurrencyBRL(quote.depositCents)}
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between gap-4">
                        <span>Restante no check-in</span>
                        <span className="tabular-nums whitespace-nowrap font-medium text-brand-dark">
                          {formatCurrencyBRL(quote.remainingBalanceCents)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-brand-dark/75 leading-relaxed">
                    Pagamento via Pix, dinheiro ou cartão. Parcelamento em até
                    12x com acréscimos.
                  </p>
                </div>
              )}

              {/* Canais de conversão */}
              <div className="pt-1 space-y-2.5">
                {isRecentlyUnavailable ? (
                  <button
                    type="button"
                    onClick={onEditDates}
                    className="w-full min-h-[48px] px-5 py-3 rounded-full bg-brand-dark hover:bg-brand-medium text-brand-cream text-sm font-medium transition-colors duration-200 flex items-center justify-center gap-2 cursor-pointer"
                    id="booking-summary-choose-other-dates-btn"
                  >
                    <CalendarDays
                      size={17}
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                    <span>Escolher outras datas</span>
                  </button>
                ) : (
                  <>
                    {EFFECTIVE_FEATURES.whatsappChannelEnabled &&
                      (isCheckingAvailability ? (
                        <button
                          type="button"
                          disabled
                          aria-disabled="true"
                          className="w-full min-h-[48px] px-5 py-3 rounded-full bg-brand-dark/80 text-brand-cream text-sm font-medium flex items-center justify-center gap-2.5 cursor-wait"
                          id="booking-summary-whatsapp-btn"
                        >
                          <Loader2
                            size={17}
                            strokeWidth={1.8}
                            aria-hidden="true"
                            className="animate-spin shrink-0"
                          />
                          <span>Verificando disponibilidade...</span>
                        </button>
                      ) : (
                        <a
                          href={whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => {
                            if (quote && quote.nights > 0) {
                              trackAnalyticsEvent('booking_whatsapp_click', {
                                section: 'booking_summary',
                                placement: 'modal_actions',
                                channel: 'whatsapp',
                                page_type: summaryPageType,
                                booking_type: summaryBookingType,
                                nights_count: quote.nights,
                              });
                            }
                          }}
                          className="w-full min-h-[48px] px-5 py-3 rounded-full bg-brand-dark hover:bg-brand-medium text-brand-cream text-sm font-medium transition-colors duration-200 flex items-center justify-center gap-2.5"
                          id="booking-summary-whatsapp-btn"
                        >
                          <MessageCircle
                            size={17}
                            strokeWidth={1.8}
                            aria-hidden="true"
                          />
                          <span>Consultar pelo WhatsApp</span>
                        </a>
                      ))}

                    {canShowAirbnb && (
                      <a
                        href={airbnbUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() =>
                          trackAnalyticsEvent('airbnb_channel_click', {
                            section: 'booking_summary',
                            placement: 'modal_actions',
                            channel: 'airbnb',
                            page_type: summaryPageType,
                            booking_type: summaryBookingType,
                            ...(quote && quote.nights > 0
                              ? { nights_count: quote.nights }
                              : {}),
                          })
                        }
                        className="w-full min-h-[46px] px-5 py-2.5 rounded-full bg-transparent border border-brand-dark/25 hover:border-brand-dark hover:bg-brand-light/60 text-brand-dark text-sm font-medium transition-colors duration-200 flex items-center justify-center gap-2"
                        id="booking-summary-airbnb-btn"
                      >
                        <span>Ver disponibilidade no Airbnb</span>
                        <ExternalLink
                          size={15}
                          strokeWidth={1.8}
                          aria-hidden="true"
                        />
                      </a>
                    )}
                  </>
                )}
              </div>

              {isFallbackAvailability && (
                <p
                  className="text-xs text-brand-dark/75 text-center leading-relaxed"
                  id="booking-summary-availability-fallback"
                >
                  Precisamos confirmar a disponibilidade dessas datas com o
                  anfitrião.
                </p>
              )}

              <p className="text-[11px] sm:text-xs text-brand-dark/75 text-center leading-relaxed">
                Valores referentes à reserva direta, sujeitos à confirmação de
                disponibilidade. As tarifas do Airbnb podem variar.
              </p>
            </div>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>,
    document.body,
  );
};
