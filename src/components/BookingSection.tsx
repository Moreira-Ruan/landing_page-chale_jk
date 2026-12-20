import React, { lazy, Suspense, useRef, useState } from 'react';
import { EFFECTIVE_FEATURES } from '../config/features';
import { useAvailability } from '../hooks/useAvailability';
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
    refresh: refreshAvailability,
  } = useAvailability();
  const [checkIn, setCheckIn] = useState<ISODateString | null>(null);
  const [checkOut, setCheckOut] = useState<ISODateString | null>(null);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [isSummaryOpen, setIsSummaryOpen] = useState(false);

  const barContainerRef = useRef<HTMLDivElement | null>(null);
  const consultBtnRef = useRef<HTMLButtonElement | null>(null);

  if (!EFFECTIVE_FEATURES.availabilityInquiryEnabled) {
    return null;
  }

  const handleApplyDates = (
    nextCheckIn: ISODateString | null,
    nextCheckOut: ISODateString | null,
  ) => {
    setCheckIn(nextCheckIn);
    setCheckOut(nextCheckOut);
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
        <BookingBar
          checkIn={checkIn}
          checkOut={checkOut}
          isCalendarOpen={isCalendarOpen}
          onOpenCalendar={() => {
            setIsCalendarOpen((prev) => {
              if (!prev) void refreshAvailability(false);
              return !prev;
            });
          }}
          onConsult={handleConsultClick}
          consultBtnRef={consultBtnRef}
        />

        {(isCalendarOpen || (checkIn !== null && checkOut !== null)) && (
          <Suspense fallback={null}>
            <BookingCalendar
              isOpen={isCalendarOpen}
              checkIn={checkIn}
              checkOut={checkOut}
              onApply={handleApplyDates}
              onClose={() => setIsCalendarOpen(false)}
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
            onClose={() => setIsSummaryOpen(false)}
            onEditDates={handleEditDates}
            returnFocusRef={consultBtnRef}
            extraBlockedPeriods={externalBlockedPeriods}
            availabilityStatus={availabilityStatus}
            onRevalidateAvailability={refreshAvailability}
          />
        </Suspense>
      )}
    </section>
  );
};
