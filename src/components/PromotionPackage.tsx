import React, { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { CalendarDays, Check, ExternalLink, MessageCircle } from 'lucide-react';
import { useAvailability } from '../hooks/useAvailability';
import { trackAnalyticsEvent } from '../services/analytics';
import type { ISODateString } from '../types/booking';
import type { PromotionCampaign, PromotionStatus } from '../types/promotion';
import { buildAirbnbUrl } from '../utils/airbnb';
import { formatCurrencyBRL } from '../utils/currency';
import { calculateNights, formatDateFullPtBr, formatDatePtBr } from '../utils/dates';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import { ProgressiveReveal } from './ProgressiveReveal';

const BookingCalendar = lazy(() =>
  import('./BookingCalendar').then((m) => ({ default: m.BookingCalendar })),
);

const BookingSummaryModal = lazy(() =>
  import('./BookingSummaryModal').then((m) => ({
    default: m.BookingSummaryModal,
  })),
);

interface PromotionPackageProps {
  campaign: PromotionCampaign;
  effectiveStatus: PromotionStatus;
  onNavigateHome: (hash?: string) => void;
}

export const PromotionPackage: React.FC<PromotionPackageProps> = ({
  campaign,
  effectiveStatus,
  onNavigateHome,
}) => {
  const {
    externalBlockedPeriods,
    status: availabilityStatus,
    isRevalidating,
    refresh: refreshAvailability,
  } = useAvailability();
  const [selectedCheckIn, setSelectedCheckIn] = useState<ISODateString | null>(
    null,
  );
  const [selectedCheckOut, setSelectedCheckOut] =
    useState<ISODateString | null>(null);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [isSummaryOpen, setIsSummaryOpen] = useState(false);

  const cardRef = useRef<HTMLDivElement | null>(null);
  const chooseDatesBtnRef = useRef<HTMLButtonElement | null>(null);
  const hasTrackedBookingStartRef = useRef(false);

  const isFlexible = Boolean(campaign.flexibleDates);
  const hasFixedDates = Boolean(campaign.checkInDate && campaign.checkOutDate);

  const formattedPrice = formatCurrencyBRL(campaign.totalPriceCents);
  const depositCents = useMemo(() => {
    if (
      campaign.totalPriceCents === null ||
      campaign.depositPercentage === null
    ) {
      return null;
    }
    return Math.round(
      (campaign.totalPriceCents * campaign.depositPercentage) / 100,
    );
  }, [campaign.totalPriceCents, campaign.depositPercentage]);

  const remainingCents =
    campaign.totalPriceCents !== null && depositCents !== null
      ? campaign.totalPriceCents - depositCents
      : null;

  const whatsappUrl = buildWhatsAppUrl({ type: 'promotion', campaign });

  const canShowAirbnb =
    campaign.airbnbAvailable &&
    hasFixedDates &&
    campaign.checkInDate &&
    campaign.checkOutDate;
  const airbnbUrl = canShowAirbnb
    ? buildAirbnbUrl({
        checkIn: campaign.checkInDate,
        checkOut: campaign.checkOutDate,
        adults: campaign.capacity,
      })
    : null;

  const isUnavailable =
    effectiveStatus === 'sold_out' || effectiveStatus === 'ended';

  useEffect(() => {
    if (isUnavailable) {
      setIsCalendarOpen(false);
      setIsSummaryOpen(false);
    }
  }, [isUnavailable]);

  const hasCommercialConditions = Boolean(
    campaign.paymentConditions ||
      campaign.depositPercentage !== null ||
      campaign.cancellationPolicy ||
      campaign.checkInTime ||
      campaign.checkOutTime ||
      campaign.specialRules.length > 0,
  );

  const campaignMode = useMemo(() => {
    if (!campaign.flexibleDates) return undefined;
    return {
      id: campaign.id,
      name: campaign.name.replace(' no Chalé JK', ''),
      firstEligibleCheckIn: campaign.flexibleDates.firstEligibleCheckIn,
      mandatoryTurnNight: campaign.flexibleDates.mandatoryTurnNight,
      minimumNights:
        campaign.minimumNights ?? campaign.flexibleDates.mainPackageNights,
    };
  }, [campaign]);

  const notifyBookingStart = (placement: string) => {
    if (hasTrackedBookingStartRef.current) return;
    const tracked = trackAnalyticsEvent('booking_start', {
      section: 'promotion_package',
      placement,
      page_type: 'promotion',
      booking_type: 'promotion',
    });
    if (tracked) {
      hasTrackedBookingStartRef.current = true;
    }
  };

  const handleApplyCampaignDates = (
    nextCheckIn: ISODateString | null,
    nextCheckOut: ISODateString | null,
  ) => {
    setSelectedCheckIn(nextCheckIn);
    setSelectedCheckOut(nextCheckOut);
    if (!nextCheckIn && !nextCheckOut) {
      hasTrackedBookingStartRef.current = false;
      return;
    }
    if (nextCheckIn && nextCheckOut) {
      const nights = calculateNights(nextCheckIn, nextCheckOut);
      if (nights && nights > 0) {
        trackAnalyticsEvent('booking_dates_selected', {
          section: 'promotion_package',
          placement: 'apply_dates',
          page_type: 'promotion',
          booking_type: 'promotion',
          nights_count: nights,
        });
      }
      setIsSummaryOpen(true);
    }
  };

  const handleEditDates = () => {
    setIsSummaryOpen(false);
    setIsCalendarOpen(true);
  };

  return (
    <section
      className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 bg-brand-cream text-brand-ink scroll-mt-24 md:scroll-mt-28"
      id="pacote-campanha"
    >
      <ProgressiveReveal className="max-w-[1040px] mx-auto">
        <div
          ref={cardRef}
          className="bg-[#FBF9F4] border border-brand-dark/12 rounded-[24px] p-6 sm:p-10 lg:p-12 shadow-[0_12px_36px_rgba(26,42,24,0.06)]"
        >
          <span className="text-brand-medium font-sans font-semibold text-xs tracking-[0.18em] uppercase block mb-2.5">
            PACOTE PRINCIPAL
          </span>
          <h2 className="serif-title text-2xl sm:text-3xl lg:text-[2.25rem] text-brand-dark font-medium tracking-tight">
            {campaign.theme.packageSectionTitle}
          </h2>

          {/* Grade de dados da estadia */}
          {isFlexible && campaign.flexibleDates ? (
            <div className="mt-8 pt-8 border-t border-brand-dark/10">
              <dl className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-medium">
                    Entrada
                  </dt>
                  <dd className="text-sm sm:text-base font-medium text-brand-dark mt-1">
                    A partir de{' '}
                    {formatDatePtBr(
                      campaign.flexibleDates.firstEligibleCheckIn,
                    )}
                  </dd>
                </div>

                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-medium">
                    Estadia mínima
                  </dt>
                  <dd className="text-sm sm:text-base font-medium text-brand-dark mt-1">
                    {campaign.minimumNights ??
                      campaign.flexibleDates.mainPackageNights}{' '}
                    noites
                  </dd>
                </div>

                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-medium">
                    Hóspedes
                  </dt>
                  <dd className="text-sm sm:text-base font-medium text-brand-dark mt-1">
                    {campaign.capacity} adultos
                  </dd>
                </div>
              </dl>

              <p className="text-xs sm:text-sm text-brand-dark/75 mt-5">
                A estadia deve incluir a noite da virada, de 31 de dezembro para
                1º de janeiro.
              </p>
            </div>
          ) : (
            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-6 mt-8 pt-8 border-t border-brand-dark/10">
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-medium">
                  Entrada
                </dt>
                <dd className="text-sm sm:text-base font-medium text-brand-dark mt-1">
                  {campaign.checkInDate
                    ? formatDateFullPtBr(campaign.checkInDate)
                    : 'A confirmar'}
                </dd>
              </div>

              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-medium">
                  Saída
                </dt>
                <dd className="text-sm sm:text-base font-medium text-brand-dark mt-1">
                  {campaign.checkOutDate
                    ? formatDateFullPtBr(campaign.checkOutDate)
                    : 'A confirmar'}
                </dd>
              </div>

              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-medium">
                  Duração
                </dt>
                <dd className="text-sm sm:text-base font-medium text-brand-dark mt-1">
                  {campaign.calculatedNights
                    ? `${campaign.calculatedNights} ${campaign.calculatedNights === 1 ? 'noite' : 'noites'}`
                    : 'A confirmar'}
                </dd>
              </div>

              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-medium">
                  Capacidade
                </dt>
                <dd className="text-sm sm:text-base font-medium text-brand-dark mt-1">
                  {campaign.capacity} adultos
                </dd>
              </div>
            </dl>
          )}

          {/* Bloco financeiro e botões de conversão */}
          <div className="mt-8 pt-8 border-t border-brand-dark/10 flex flex-col lg:flex-row lg:items-start lg:justify-between gap-8">
            <div className="space-y-3 max-w-md">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-medium block">
                  Valor do pacote
                </span>
                <p className="serif-title text-3xl sm:text-[2.125rem] font-medium text-brand-dark mt-1 tabular-nums">
                  {formattedPrice ?? 'Valor sob consulta'}
                </p>
                <p className="text-xs sm:text-sm text-brand-dark/80 mt-1">
                  Três noites para o casal.
                </p>
              </div>

              {depositCents !== null && remainingCents !== null && (
                <div className="pt-2 border-t border-brand-dark/8 space-y-1 text-xs sm:text-[13px] text-brand-dark/75">
                  <div className="flex items-baseline justify-between gap-6">
                    <span>Sinal de {campaign.depositPercentage}%</span>
                    <span className="tabular-nums whitespace-nowrap font-medium text-brand-dark">
                      {formatCurrencyBRL(depositCents)}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-6">
                    <span>Restante no check-in</span>
                    <span className="tabular-nums whitespace-nowrap font-medium text-brand-dark">
                      {formatCurrencyBRL(remainingCents)}
                    </span>
                  </div>
                </div>
              )}

              {isFlexible && (
                <p className="text-xs text-brand-dark/75 pt-1">
                  É possível prolongar sua estadia com noites adicionais.
                </p>
              )}
            </div>

            {/* Ações conforme o estado efetivo da campanha */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 lg:pt-2">
              {isUnavailable ? (
                <div className="flex flex-col sm:items-end gap-3">
                  <p className="text-sm font-medium text-brand-dark">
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
                    className="inline-flex items-center justify-center min-h-[46px] px-6 py-3 rounded-full bg-brand-dark hover:bg-brand-medium text-brand-cream text-sm font-medium transition-colors"
                    id="promotion-other-dates-cta"
                  >
                    Consultar outras datas
                  </a>
                </div>
              ) : (
                <>
                  {isFlexible && (
                    <button
                      ref={chooseDatesBtnRef}
                      type="button"
                      onClick={() => {
                        setIsCalendarOpen((prev) => {
                          if (!prev) {
                            notifyBookingStart('choose_dates_cta');
                            void refreshAvailability(false);
                          }
                          return !prev;
                        });
                      }}
                      aria-expanded={isCalendarOpen}
                      className="inline-flex items-center justify-center gap-2.5 min-h-[48px] px-6 py-3 rounded-full bg-brand-dark hover:bg-brand-medium text-brand-cream text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
                      id="promotion-choose-dates-btn"
                    >
                      <CalendarDays
                        size={17}
                        strokeWidth={1.8}
                        aria-hidden="true"
                      />
                      <span>Escolher datas</span>
                    </button>
                  )}

                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackAnalyticsEvent('whatsapp_inquiry_click', {
                        section: 'promotion_package',
                        placement: 'package_card',
                        channel: 'whatsapp',
                        page_type: 'promotion',
                      })
                    }
                    className={`inline-flex items-center justify-center gap-2.5 min-h-[48px] px-6 py-3 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
                      isFlexible
                        ? 'border border-brand-dark/25 hover:border-brand-dark hover:bg-brand-light/60 text-brand-dark'
                        : 'bg-brand-dark hover:bg-brand-medium text-brand-cream'
                    }`}
                    id="promotion-whatsapp-cta"
                  >
                    <MessageCircle
                      size={17}
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                    <span>Consultar pelo WhatsApp</span>
                  </a>

                  {airbnbUrl && (
                    <a
                      href={airbnbUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackAnalyticsEvent('airbnb_channel_click', {
                          section: 'promotion_package',
                          placement: 'package_card',
                          channel: 'airbnb',
                          page_type: 'promotion',
                          booking_type: 'promotion',
                        })
                      }
                      className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-full border border-brand-dark/25 hover:border-brand-dark hover:bg-brand-light/60 text-brand-dark text-sm font-medium transition-colors"
                      id="promotion-airbnb-cta"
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
          </div>

          {/* Calendário inline (desktop) / portal (mobile) em contexto de campanha */}
          {isFlexible && !isUnavailable && (isCalendarOpen || (selectedCheckIn && selectedCheckOut)) && (
            <Suspense fallback={null}>
              <BookingCalendar
                isOpen={isCalendarOpen}
                checkIn={selectedCheckIn}
                checkOut={selectedCheckOut}
                onApply={handleApplyCampaignDates}
                onClose={() => {
              setIsCalendarOpen(false);
              if (!selectedCheckIn && !selectedCheckOut) {
                hasTrackedBookingStartRef.current = false;
              }
            }}
                anchorRef={cardRef}
                returnFocusRef={chooseDatesBtnRef}
                campaignMode={campaignMode}
                extraBlockedPeriods={externalBlockedPeriods}
                availabilityStatus={availabilityStatus}
              />
            </Suspense>
          )}

          {/* Benefícios exclusivos do pacote (somente quando cadastrados) */}
          {campaign.includedBenefits.length > 0 && (
            <div className="mt-8 pt-8 border-t border-brand-dark/10">
              <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-brand-medium mb-4">
                Incluído no pacote
              </h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {campaign.includedBenefits.map((benefit) => (
                  <li
                    key={benefit}
                    className="flex items-start gap-2.5 text-sm text-brand-dark"
                  >
                    <Check
                      size={16}
                      strokeWidth={2}
                      aria-hidden="true"
                      className="text-brand-medium shrink-0 mt-0.5"
                    />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Condições comerciais (somente grupos preenchidos) */}
          {hasCommercialConditions && (
            <div className="mt-8 pt-8 border-t border-brand-dark/10 grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
              {(campaign.paymentConditions ||
                campaign.depositPercentage !== null) && (
                <div>
                  <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-brand-medium mb-2">
                    Condições de pagamento
                  </h3>
                  {campaign.depositPercentage !== null && (
                    <p className="text-brand-dark font-medium">
                      Sinal de {campaign.depositPercentage}% para confirmação.
                    </p>
                  )}
                  {campaign.paymentConditions && (
                    <p className="text-brand-dark/80 mt-1 leading-relaxed">
                      {campaign.paymentConditions}
                    </p>
                  )}
                </div>
              )}

              {campaign.cancellationPolicy && (
                <div>
                  <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-brand-medium mb-2">
                    Política de cancelamento
                  </h3>
                  <p className="text-brand-dark/80 leading-relaxed">
                    {campaign.cancellationPolicy}
                  </p>
                </div>
              )}

              {(campaign.checkInTime || campaign.checkOutTime) && (
                <div>
                  <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-brand-medium mb-2">
                    Horários
                  </h3>
                  <p className="text-brand-dark/80">
                    {campaign.checkInTime && `Check-in: ${campaign.checkInTime}`}
                    {campaign.checkInTime && campaign.checkOutTime && ' · '}
                    {campaign.checkOutTime &&
                      `Check-out: ${campaign.checkOutTime}`}
                  </p>
                </div>
              )}

              {campaign.specialRules.length > 0 && (
                <div>
                  <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-brand-medium mb-2">
                    Regras do pacote
                  </h3>
                  <ul className="space-y-1.5 text-brand-dark/80">
                    {campaign.specialRules.map((rule) => (
                      <li key={rule}>• {rule}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </ProgressiveReveal>

      {/* Modal de orçamento compartilhado com a homepage */}
      {isSummaryOpen && !isUnavailable && (
        <Suspense fallback={null}>
          <BookingSummaryModal
            isOpen={isSummaryOpen}
            checkIn={selectedCheckIn}
            checkOut={selectedCheckOut}
            onClose={() => {
              setIsSummaryOpen(false);
              hasTrackedBookingStartRef.current = false;
            }}
            onEditDates={handleEditDates}
            returnFocusRef={chooseDatesBtnRef}
            campaignContext={{
              id: campaign.id,
              title: 'Seu Réveillon no Chalé JK',
              airbnbAvailable: campaign.airbnbAvailable,
            }}
            extraBlockedPeriods={externalBlockedPeriods}
            availabilityStatus={availabilityStatus}
            isRevalidatingAvailability={isRevalidating}
            onRevalidateAvailability={refreshAvailability}
          />
        </Suspense>
      )}
    </section>
  );
};
