import React, { lazy, Suspense, useRef, useState } from 'react';
import { EFFECTIVE_FEATURES } from '../config/features';
import { shouldPlayInitialHeroSequence } from '../config/motion';
import { useAvailability } from '../hooks/useAvailability';
import { trackAnalyticsEvent } from '../services/analytics';
import type { ISODateString } from '../types/booking';
import { calculateNights } from '../utils/dates';
import { BookingBar } from './BookingBar';

const BookingCalendar = lazy(() =>
  import('./BookingCalendar').then((m) => ({ default: m.BookingCalendar })),
);

const BookingSummaryModal = lazy(() =>
  import('./BookingSummaryModal').then((m) => ({
    default: m.BookingSummaryModal,
  })),
);

export const BookingSection: React.FC = () => {
  const {
    externalBlockedPeriods,
    status: availabilityStatus,
    isRevalidating,
    refresh: refreshAvailability,
  } = useAvailability();
  const [checkIn, setCheckIn] = useState<ISODateString | null>(null);
  const [checkOut, setCheckOut] = useState<ISODateString | null>(null);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [isSummaryOpen, setIsSummaryOpen] = useState(false);
  const [playEntrance] = useState(() => shouldPlayInitialHeroSequence());

  const barContainerRef = useRef<HTMLDivElement | null>(null);
  const consultBtnRef = useRef<HTMLButtonElement | null>(null);
  const hasTrackedBookingStartRef = useRef(false);

  if (!EFFECTIVE_FEATURES.availabilityInquiryEnabled) {
    return null;
  }

  const notifyBookingStart = (placement: string) => {
    if (hasTrackedBookingStartRef.current) return;
    const tracked = trackAnalyticsEvent('booking_start', {
      section: 'booking_section',
      placement,
      page_type: 'home',
      booking_type: 'standard',
    });
    if (tracked) {
      hasTrackedBookingStartRef.current = true;
    }
  };

  const handleApplyDates = (
    nextCheckIn: ISODateString | null,
    nextCheckOut: ISODateString | null,
  ) => {
    setCheckIn(nextCheckIn);
    setCheckOut(nextCheckOut);

    if (!nextCheckIn && !nextCheckOut) {
      hasTrackedBookingStartRef.current = false;
      return;
    }

    if (nextCheckIn && nextCheckOut) {
      const nights = calculateNights(nextCheckIn, nextCheckOut);
      if (nights && nights > 0) {
        trackAnalyticsEvent('booking_dates_selected', {
          section: 'booking_calendar',
          placement: 'apply_dates',
          page_type: 'home',
          booking_type: 'standard',
          nights_count: nights,
        });
      }
    }
  };

  const handleConsultClick = () => {
    const nights =
      checkIn && checkOut ? calculateNights(checkIn, checkOut) : null;

    if (checkIn && checkOut && nights && nights > 0) {
      setIsCalendarOpen(false);
      setIsSummaryOpen(true);
      return;
    }

    // Sem datas ou apenas entrada -> abre calendário orientando seleção
    notifyBookingStart('consult_cta');
    setIsCalendarOpen(true);
  };

  const handleEditDates = () => {
    setIsSummaryOpen(false);
    setIsCalendarOpen(true);
  };

  return (
    <section
      className="relative z-20 px-4 sm:px-6 lg:px-8 pt-5 md:pt-0 md:-mt-11 pb-4 md:pb-[var(--hero-safety-mb,36px)] scroll-mt-24 md:scroll-mt-28"
      id="reservas"
      aria-label="Consulta de disponibilidade"
    >
      <div ref={barContainerRef}>
        <div className={playEntrance ? 'jk-booking-bar-enter' : ''}>
          <BookingBar
            checkIn={checkIn}
            checkOut={checkOut}
            isCalendarOpen={isCalendarOpen}
            onOpenCalendar={() => {
              setIsCalendarOpen((prev) => {
                if (!prev) {
                  notifyBookingStart('date_bar');
                  void refreshAvailability(false);
                }
                return !prev;
              });
            }}
            onConsult={handleConsultClick}
            consultBtnRef={consultBtnRef}
          />
        </div>

        {(isCalendarOpen || (checkIn !== null && checkOut !== null)) && (
          <Suspense fallback={null}>
            <BookingCalendar
              isOpen={isCalendarOpen}
              checkIn={checkIn}
              checkOut={checkOut}
              onApply={handleApplyDates}
              onClose={() => {
                setIsCalendarOpen(false);
                if (!checkIn && !checkOut) {
                  hasTrackedBookingStartRef.current = false;
                }
              }}
              anchorRef={barContainerRef}
              returnFocusRef={consultBtnRef}
              extraBlockedPeriods={externalBlockedPeriods}
              availabilityStatus={availabilityStatus}
            />
          </Suspense>
        )}
      </div>

      {isSummaryOpen && (
        <Suspense fallback={null}>
          <BookingSummaryModal
            isOpen={isSummaryOpen}
            checkIn={checkIn}
            checkOut={checkOut}
            onClose={() => {
              setIsSummaryOpen(false);
              hasTrackedBookingStartRef.current = false;
            }}
            onEditDates={handleEditDates}
            returnFocusRef={consultBtnRef}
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
