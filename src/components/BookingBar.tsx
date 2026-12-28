import React from 'react';
import { CalendarDays, ExternalLink, UsersRound } from 'lucide-react';
import { EFFECTIVE_FEATURES } from '../config/features';
import { trackAnalyticsEvent } from '../services/analytics';
import type { ISODateString } from '../types/booking';
import { buildAirbnbUrl } from '../utils/airbnb';
import { formatDatePtBr } from '../utils/dates';

interface BookingBarProps {
  checkIn: ISODateString | null;
  checkOut: ISODateString | null;
  isCalendarOpen: boolean;
  onOpenCalendar: () => void;
  onConsult: () => void;
  consultBtnRef: React.RefObject<HTMLButtonElement | null>;
}

export const BookingBar: React.FC<BookingBarProps> = ({
  checkIn,
  checkOut,
  isCalendarOpen,
  onOpenCalendar,
  onConsult,
  consultBtnRef,
}) => {
  const airbnbUrl = buildAirbnbUrl({ checkIn, checkOut, adults: 2 });

  return (
    <div className="w-full max-w-[1100px] mx-auto">
      {/* DESKTOP BAR */}
      <div
        className="hidden md:grid md:grid-cols-[1fr_1fr_0.9fr_auto] items-center bg-[#FBF9F4] rounded-[22px] border border-brand-dark/10 shadow-[0_14px_40px_rgba(26,42,24,0.10)] p-2.5"
        id="booking-bar-desktop"
      >
        {/* Entrada */}
        <button
          type="button"
          onClick={onOpenCalendar}
          aria-expanded={isCalendarOpen}
          className="flex items-center gap-3 px-4 py-2.5 text-left rounded-2xl hover:bg-brand-light/70 transition-colors cursor-pointer min-h-[54px] min-w-0"
          id="booking-checkin-btn"
        >
          <CalendarDays
            size={18}
            strokeWidth={1.75}
            aria-hidden="true"
            className="text-brand-medium shrink-0"
          />
          <div className="min-w-0">
            <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-medium">
              Entrada
            </span>
            <span
              className={`block text-sm truncate mt-0.5 ${
                checkIn
                  ? 'font-medium text-brand-dark'
                  : 'font-normal text-brand-dark/75'
              }`}
            >
              {checkIn ? formatDatePtBr(checkIn) : 'Selecionar data'}
            </span>
          </div>
        </button>

        {/* Saída */}
        <button
          type="button"
          onClick={onOpenCalendar}
          aria-expanded={isCalendarOpen}
          className="flex items-center gap-3 px-4 py-2.5 text-left rounded-2xl hover:bg-brand-light/70 transition-colors cursor-pointer min-h-[54px] min-w-0 border-l border-brand-dark/10"
          id="booking-checkout-btn"
        >
          <CalendarDays
            size={18}
            strokeWidth={1.75}
            aria-hidden="true"
            className="text-brand-medium shrink-0"
          />
          <div className="min-w-0">
            <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-medium">
              Saída
            </span>
            <span
              className={`block text-sm truncate mt-0.5 ${
                checkOut
                  ? 'font-medium text-brand-dark'
                  : 'font-normal text-brand-dark/75'
              }`}
            >
              {checkOut ? formatDatePtBr(checkOut) : 'Selecionar data'}
            </span>
          </div>
        </button>

        {/* Hóspedes (informativo, não editável) */}
        <div
          className="flex items-center gap-3 px-4 py-2.5 min-h-[54px] min-w-0 border-l border-brand-dark/10 select-none"
          aria-label="Hóspedes: 2 adultos"
        >
          <UsersRound
            size={18}
            strokeWidth={1.75}
            aria-hidden="true"
            className="text-brand-medium shrink-0"
          />
          <div className="min-w-0">
            <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-medium">
              Hóspedes
            </span>
            <span className="block text-sm font-medium text-brand-dark mt-0.5 truncate">
              2 adultos
            </span>
          </div>
        </div>

        {/* Botão Principal */}
        <div className="pl-2">
          <button
            ref={consultBtnRef}
            type="button"
            onClick={onConsult}
            className="min-h-[50px] px-6 py-3 rounded-2xl bg-brand-dark hover:bg-brand-medium text-brand-cream text-sm font-medium transition-colors duration-200 cursor-pointer whitespace-nowrap"
            id="booking-consult-btn"
          >
            Consultar disponibilidade
          </button>
        </div>
      </div>

      {/* MOBILE BAR */}
      <div
        className="md:hidden bg-[#FBF9F4] rounded-[20px] border border-brand-dark/10 shadow-[0_10px_28px_rgba(26,42,24,0.08)] p-4 space-y-3"
        id="booking-bar-mobile"
      >
        <div className="grid grid-cols-2 divide-x divide-brand-dark/10 border border-brand-dark/10 rounded-xl overflow-hidden bg-brand-cream/60">
          <button
            type="button"
            onClick={onOpenCalendar}
            aria-expanded={isCalendarOpen}
            className="flex items-center gap-2.5 px-3 py-2.5 text-left min-h-[52px] min-w-0 active:bg-brand-light/70 transition-colors"
            id="booking-mobile-checkin-btn"
          >
            <CalendarDays
              size={16}
              strokeWidth={1.75}
              aria-hidden="true"
              className="text-brand-medium shrink-0"
            />
            <div className="min-w-0">
              <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-brand-medium">
                Entrada
              </span>
              <span
                className={`block text-xs truncate mt-0.5 ${
                  checkIn
                    ? 'font-medium text-brand-dark'
                    : 'font-normal text-brand-dark/75'
                }`}
              >
                {checkIn ? formatDatePtBr(checkIn) : 'Selecionar'}
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={onOpenCalendar}
            aria-expanded={isCalendarOpen}
            className="flex items-center gap-2.5 px-3 py-2.5 text-left min-h-[52px] min-w-0 active:bg-brand-light/70 transition-colors"
            id="booking-mobile-checkout-btn"
          >
            <CalendarDays
              size={16}
              strokeWidth={1.75}
              aria-hidden="true"
              className="text-brand-medium shrink-0"
            />
            <div className="min-w-0">
              <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-brand-medium">
                Saída
              </span>
              <span
                className={`block text-xs truncate mt-0.5 ${
                  checkOut
                    ? 'font-medium text-brand-dark'
                    : 'font-normal text-brand-dark/75'
                }`}
              >
                {checkOut ? formatDatePtBr(checkOut) : 'Selecionar'}
              </span>
            </div>
          </button>
        </div>

        <div className="flex items-center gap-2 px-1 text-xs text-brand-dark/80 select-none">
          <UsersRound
            size={15}
            strokeWidth={1.75}
            aria-hidden="true"
            className="text-brand-medium shrink-0"
          />
          <span>
            Hóspedes: <strong className="font-medium text-brand-dark">2 adultos</strong>
          </span>
        </div>

        <button
          type="button"
          onClick={onConsult}
          className="w-full min-h-[46px] px-5 py-3 rounded-full bg-brand-dark hover:bg-brand-medium text-brand-cream text-sm font-medium transition-colors duration-200"
          id="booking-mobile-consult-btn"
        >
          Consultar disponibilidade
        </button>
      </div>

      {/* Acesso direto discreto ao Airbnb */}
      {EFFECTIVE_FEATURES.airbnbChannelEnabled && (
        <p className="mt-3.5 text-center text-xs sm:text-sm text-brand-dark/75 font-sans">
          Prefere reservar pela plataforma?{' '}
          <a
            href={airbnbUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackAnalyticsEvent('airbnb_channel_click', {
                section: 'booking_bar',
                placement: 'below_bar',
                channel: 'airbnb',
                page_type: 'home',
                booking_type: 'standard',
              })
            }
            className="inline-flex items-center gap-1 font-medium text-brand-dark hover:text-brand-medium underline decoration-brand-dark/30 underline-offset-4 transition-colors"
            id="booking-airbnb-direct-link"
          >
            <span>Ver no Airbnb</span>
            <ExternalLink size={13} strokeWidth={1.85} aria-hidden="true" />
          </a>
        </p>
      )}
    </div>
  );
};
