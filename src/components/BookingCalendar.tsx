import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  DayPicker,
  type DateRange,
  type Modifiers,
  type OnSelectHandler,
} from 'react-day-picker';
import { ptBR } from 'react-day-picker/locale';
import { AnimatePresence, m, useReducedMotion } from 'motion/react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { getAllBlockedPeriods, OPENING_DATE } from '../config/availability';
import type { ClientAvailabilityStatus } from '../services/availability';
import { getAnalyticsPageType, trackAnalyticsEvent } from '../services/analytics';
import type { ISODateString } from '../types/booking';
import type { AvailabilityBlock } from '../types/pricing';
import { isMonthFullyUnavailable } from '../utils/bookingRules';
import {
  addDays,
  calculateNights,
  formatDatePtBr,
  getTodayInSaoPaulo,
  isoDateToLocalDate,
  localDateToISODate,
} from '../utils/dates';
import { calculatePricingQuote } from '../utils/pricing';
import { buildWhatsAppUrl } from '../utils/whatsapp';

const CALENDAR_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export interface BookingCalendarCampaignMode {
  id: string;
  name: string;
  firstEligibleCheckIn: ISODateString;
  mandatoryTurnNight: ISODateString;
  minimumNights: number;
}

interface BookingCalendarProps {
  isOpen: boolean;
  checkIn: ISODateString | null;
  checkOut: ISODateString | null;
  onApply: (checkIn: ISODateString | null, checkOut: ISODateString | null) => void;
  onClose: () => void;
  anchorRef: React.RefObject<HTMLDivElement | null>;
  returnFocusRef?: React.RefObject<HTMLElement | null>;
  campaignMode?: BookingCalendarCampaignMode;
  extraBlockedPeriods?: AvailabilityBlock[];
  availabilityStatus?: ClientAvailabilityStatus;
}

function useIsDesktopCalendar(breakpointPx = 768): boolean {
  const [isDesktop, setIsDesktop] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return window.innerWidth >= breakpointPx;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia(`(min-width: ${breakpointPx}px)`);
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [breakpointPx]);

  return isDesktop;
}

export const BookingCalendar: React.FC<BookingCalendarProps> = ({
  isOpen,
  checkIn,
  checkOut,
  onApply,
  onClose,
  anchorRef,
  returnFocusRef,
  campaignMode,
  extraBlockedPeriods = [],
  availabilityStatus,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const isDesktop = useIsDesktopCalendar(768);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const wasOpenRef = useRef(false);

  // Fonte única de verdade para o estado temporário controlado
  const [draftCheckIn, setDraftCheckIn] = useState<ISODateString | null>(checkIn);
  const [draftCheckOut, setDraftCheckOut] = useState<ISODateString | null>(checkOut);
  const [hoveredDate, setHoveredDate] = useState<ISODateString | null>(null);
  const [helperNotice, setHelperNotice] = useState<string | null>(null);

  const hasConfirmedDates = Boolean(checkIn && checkOut);

  // Ao abrir, sincroniza com as datas confirmadas e limpa prévia/avisos
  useEffect(() => {
    if (!isOpen) {
      setHoveredDate(null);
      return;
    }
    setDraftCheckIn(checkIn);
    setDraftCheckOut(checkOut);
    setHoveredDate(null);
    setHelperNotice(null);
  }, [isOpen, checkIn, checkOut]);

  const todayISO = getTodayInSaoPaulo();
  const baseMinISO = campaignMode
    ? campaignMode.firstEligibleCheckIn
    : OPENING_DATE;
  const minSelectableISO = todayISO > baseMinISO ? todayISO : baseMinISO;
  const minSelectableDate = useMemo(
    () => isoDateToLocalDate(minSelectableISO) ?? new Date(),
    [minSelectableISO],
  );

  const initialMonth = useMemo(() => {
    if (checkIn) {
      return isoDateToLocalDate(checkIn) ?? minSelectableDate;
    }
    if (campaignMode) {
      return (
        isoDateToLocalDate(campaignMode.firstEligibleCheckIn) ?? minSelectableDate
      );
    }
    return minSelectableDate;
  }, [checkIn, campaignMode, minSelectableDate]);

  const [displayedMonth, setDisplayedMonth] = useState<Date>(initialMonth);

  useEffect(() => {
    if (isOpen) {
      setDisplayedMonth(initialMonth);
    }
  }, [isOpen, initialMonth]);

  // Converte períodos bloqueados (semiabertos [startDate, endDate)) para matchers do DayPicker.
  // Quando o visitante está escolhendo o check-out (entrada < startDate), permite clicar em startDate como saída válida.
  const disabledMatchers = useMemo(() => {
    const matchers: Array<
      { before: Date } | { after: Date } | { from: Date; to: Date }
    > = [{ before: minSelectableDate }];
    const isSelectingCheckout = Boolean(draftCheckIn && !draftCheckOut);
    const blockedPeriods = getAllBlockedPeriods(extraBlockedPeriods);

    // No contexto de campanha (ex.: Réveillon), ao escolher a entrada restringe a janela até a noite da virada
    if (campaignMode && !isSelectingCheckout) {
      const maxCheckInDate = isoDateToLocalDate(
        campaignMode.mandatoryTurnNight,
      );
      if (maxCheckInDate) {
        matchers.push({ after: maxCheckInDate });
      }
    }

    for (const block of blockedPeriods) {
      if (!isSelectingCheckout) {
        const from = isoDateToLocalDate(block.startDate);
        const lastBlockedNight = addDays(block.endDate, -1);
        const to = isoDateToLocalDate(lastBlockedNight);
        if (from && to && to >= from) {
          matchers.push({ from, to });
        }
      } else if (draftCheckIn) {
        const innerStart =
          draftCheckIn < block.startDate
            ? addDays(block.startDate, 1)
            : block.startDate;
        const lastBlockedNight = addDays(block.endDate, -1);
        const from = isoDateToLocalDate(innerStart);
        const to = isoDateToLocalDate(lastBlockedNight);
        if (from && to && to >= from) {
          matchers.push({ from, to });
        }
      }
    }
    return matchers;
  }, [minSelectableDate, draftCheckIn, draftCheckOut, campaignMode, extraBlockedPeriods]);

  // Passado ao DayPicker somente com onSelect definido -> 100% controlado (useRange.js)
  const selectedRange: DateRange | undefined = useMemo(() => {
    const from = draftCheckIn ? isoDateToLocalDate(draftCheckIn) : undefined;
    const to = draftCheckOut ? isoDateToLocalDate(draftCheckOut) : undefined;
    if (!from) return undefined;
    return { from, to };
  }, [draftCheckIn, draftCheckOut]);

  const draftQuote = useMemo(() => {
    if (!draftCheckIn || !draftCheckOut) return null;
    return calculatePricingQuote({
      checkIn: draftCheckIn,
      checkOut: draftCheckOut,
      referenceToday: todayISO,
      extraBlockedPeriods,
    });
  }, [draftCheckIn, draftCheckOut, todayISO, extraBlockedPeriods]);

  const draftNights =
    draftCheckIn && draftCheckOut
      ? calculateNights(draftCheckIn, draftCheckOut)
      : null;

  const matchesCampaignRule = Boolean(
    !campaignMode ||
      (draftQuote?.valid && draftQuote.appliedCampaign?.id === campaignMode.id),
  );

  const isCampaignSyncPending = Boolean(
    campaignMode && availabilityStatus === 'loading',
  );

  const isDraftValid = Boolean(
    !isCampaignSyncPending &&
      draftCheckIn &&
      draftCheckOut &&
      draftNights &&
      draftNights > 0 &&
      ((draftQuote?.valid && matchesCampaignRule) ||
        (!campaignMode && draftQuote?.requiresManualConsultation)),
  );

  // Validação da pré-visualização no hover (apenas quando há entrada sem saída)
  const previewEndISO = useMemo(() => {
    if (!draftCheckIn || draftCheckOut || !hoveredDate) return null;
    if (hoveredDate <= draftCheckIn) return null;
    const quote = calculatePricingQuote({
      checkIn: draftCheckIn,
      checkOut: hoveredDate,
      referenceToday: todayISO,
      extraBlockedPeriods,
    });
    if (campaignMode) {
      return quote.valid && quote.appliedCampaign?.id === campaignMode.id
        ? hoveredDate
        : null;
    }
    return quote.valid || quote.requiresManualConsultation ? hoveredDate : null;
  }, [draftCheckIn, draftCheckOut, hoveredDate, todayISO, campaignMode, extraBlockedPeriods]);

  // Modificadores visuais controlados (eliminam divergência entre estado e DOM)
  const visualRangeEnd = draftCheckOut ?? previewEndISO;
  const hasVisualSpan = Boolean(draftCheckIn && visualRangeEnd && visualRangeEnd > draftCheckIn);

  const calendarModifiers = useMemo(
    () => ({
      jkSelected: (date: Date) => {
        const iso = localDateToISODate(date);
        return iso === draftCheckIn || iso === draftCheckOut;
      },
      jkStartWithRange: (date: Date) => {
        if (!hasVisualSpan || !draftCheckIn) return false;
        return localDateToISODate(date) === draftCheckIn;
      },
      jkMiddle: (date: Date) => {
        if (!hasVisualSpan || !draftCheckIn || !visualRangeEnd) return false;
        const iso = localDateToISODate(date);
        return iso > draftCheckIn && iso < visualRangeEnd;
      },
      jkEnd: (date: Date) => {
        if (!hasVisualSpan || !visualRangeEnd) return false;
        return localDateToISODate(date) === visualRangeEnd;
      },
      jkPreviewEnd: (date: Date) => {
        if (!previewEndISO) return false;
        return localDateToISODate(date) === previewEndISO;
      },
    }),
    [draftCheckIn, draftCheckOut, hasVisualSpan, visualRangeEnd, previewEndISO],
  );

  // Bloqueio da rolagem no mobile e restauração de foco ao fechar
  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true;

      if (!isDesktop) {
        const scrollY = window.scrollY;
        const prevOverflow = document.body.style.overflow;
        const prevPosition = document.body.style.position;
        const prevTop = document.body.style.top;
        const prevWidth = document.body.style.width;

        document.body.style.overflow = 'hidden';
        document.body.style.position = 'fixed';
        document.body.style.top = `-${scrollY}px`;
        document.body.style.width = '100%';

        window.requestAnimationFrame(() => {
          closeBtnRef.current?.focus();
        });

        return () => {
          document.body.style.overflow = prevOverflow;
          document.body.style.position = prevPosition;
          document.body.style.top = prevTop;
          document.body.style.width = prevWidth;
          window.scrollTo(0, scrollY);
        };
      }
      return undefined;
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      window.requestAnimationFrame(() => {
        returnFocusRef?.current?.focus();
      });
    }
    return undefined;
  }, [isOpen, isDesktop, returnFocusRef]);

  // Escape, Focus Trap (mobile) e clique fora (desktop)
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (!isDesktop && e.key === 'Tab' && containerRef.current) {
        const focusable = containerRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey) {
          if (
            document.activeElement === first ||
            !containerRef.current.contains(document.activeElement)
          ) {
            e.preventDefault();
            last.focus();
          }
        } else if (
          document.activeElement === last ||
          !containerRef.current.contains(document.activeElement)
        ) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    const handlePointerDown = (e: MouseEvent) => {
      if (!isDesktop) return;
      const target = e.target as Node;
      if (
        containerRef.current &&
        !containerRef.current.contains(target) &&
        (!anchorRef.current || !anchorRef.current.contains(target))
      ) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handlePointerDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, [isOpen, isDesktop, onClose, anchorRef]);

  /**
   * Handler único controlado via onSelect (sem onDayClick paralelo).
   * Ignora o range interno do DayPicker e aplica diretamente nossas regras a partir de triggerDate.
   */
  const handleRangeSelect: OnSelectHandler<DateRange | undefined> = (
    _nextRange,
    triggerDate,
    modifiers,
  ) => {
    if (!triggerDate || modifiers.disabled) return;
    const clickedISO = localDateToISODate(triggerDate);
    setHelperNotice(null);
    setHoveredDate(null);

    // 1º clique ou reinício após período completo
    if (!draftCheckIn || (draftCheckIn && draftCheckOut)) {
      setDraftCheckIn(clickedISO);
      setDraftCheckOut(null);
      return;
    }

    // 2º clique no mesmo dia -> exige saída posterior à entrada
    if (clickedISO === draftCheckIn) {
      setHelperNotice('Agora escolha a data de saída.');
      return;
    }

    // 2º clique anterior à entrada -> reinicia entrada
    if (clickedISO < draftCheckIn) {
      setDraftCheckIn(clickedISO);
      setDraftCheckOut(null);
      return;
    }

    const quote = calculatePricingQuote({
      checkIn: draftCheckIn,
      checkOut: clickedISO,
      referenceToday: todayISO,
      extraBlockedPeriods,
    });

    if (!quote.valid && (!quote.requiresManualConsultation || campaignMode)) {
      const firstRestriction = quote.restrictions[0];
      if (firstRestriction?.code === 'BLOCKED_PERIOD') {
        setHelperNotice('Este período inclui uma data indisponível.');
        return;
      }
      if (firstRestriction?.code === 'MIN_STAY_WEEKEND') {
        setHelperNotice('Para finais de semana, a estadia mínima é de 2 noites.');
        return;
      }
      if (firstRestriction?.code === 'MIN_STAY_REVEILLON') {
        setHelperNotice('O pacote inclui no mínimo 3 noites.');
        return;
      }
      if (firstRestriction?.message) {
        setHelperNotice(firstRestriction.message);
      }
      return;
    }

    if (campaignMode && quote.appliedCampaign?.id !== campaignMode.id) {
      setHelperNotice('Sua estadia deve incluir a noite da virada.');
      return;
    }

    setDraftCheckOut(clickedISO);
  };

  const handleDayMouseEnter = (date: Date, modifiers: Modifiers) => {
    if (!draftCheckIn || draftCheckOut || modifiers.disabled || modifiers.outside) {
      if (hoveredDate !== null) setHoveredDate(null);
      return;
    }
    const iso = localDateToISODate(date);
    if (iso <= draftCheckIn) {
      if (hoveredDate !== null) setHoveredDate(null);
      return;
    }
    setHoveredDate(iso);
  };

  const handleClearDraft = () => {
    setDraftCheckIn(null);
    setDraftCheckOut(null);
    setHoveredDate(null);
    setHelperNotice(null);
  };

  const handleConfirmClearSaved = () => {
    setHoveredDate(null);
    onApply(null, null);
    onClose();
  };

  const handleApply = () => {
    if (!isDraftValid || !draftCheckIn || !draftCheckOut) return;
    setHoveredDate(null);
    onApply(draftCheckIn, draftCheckOut);
    onClose();
  };

  const isDisplayedMonthUnavailable = useMemo(() => {
    const blockedPeriods = getAllBlockedPeriods(extraBlockedPeriods);
    return isMonthFullyUnavailable(
      displayedMonth.getFullYear(),
      displayedMonth.getMonth() + 1,
      minSelectableISO,
      blockedPeriods,
      campaignMode?.mandatoryTurnNight,
    );
  }, [displayedMonth, minSelectableISO, extraBlockedPeriods, campaignMode]);

  const generalWhatsAppUrl = useMemo(
    () => buildWhatsAppUrl({ type: 'general' }),
    [],
  );

  const statusText = useMemo(() => {
    if (helperNotice) return helperNotice;
    if (isDraftValid && draftCheckIn && draftCheckOut && draftNights) {
      return `${formatDatePtBr(draftCheckIn)} — ${formatDatePtBr(draftCheckOut)} · ${draftNights} ${draftNights === 1 ? 'noite' : 'noites'}`;
    }
    if (draftCheckIn) {
      return 'Agora escolha a data de saída.';
    }
    if (isDisplayedMonthUnavailable) {
      return 'Não há datas disponíveis neste mês. Consulte outras datas ou fale com o anfitrião.';
    }
    if (availabilityStatus === 'loading') {
      return 'Atualizando disponibilidade...';
    }
    if (
      availabilityStatus === 'stale' ||
      availabilityStatus === 'error' ||
      availabilityStatus === 'unconfigured'
    ) {
      return 'Precisamos confirmar a disponibilidade dessas datas com o anfitrião.';
    }
    return campaignMode
      ? 'Escolha sua data de entrada para o Réveillon.'
      : 'Selecione a data de entrada.';
  }, [
    helperNotice,
    isDraftValid,
    draftCheckIn,
    draftCheckOut,
    draftNights,
    isDisplayedMonthUnavailable,
    campaignMode,
    availabilityStatus,
  ]);

  const showConfirmClearAction =
    hasConfirmedDates && !draftCheckIn && !draftCheckOut;

  const dayPickerContent = (
    <div onMouseLeave={() => setHoveredDate(null)}>
      <DayPicker
        mode="range"
        locale={ptBR}
        defaultMonth={initialMonth}
        selected={selectedRange}
        onSelect={handleRangeSelect}
        onDayMouseEnter={handleDayMouseEnter}
        onMonthChange={(month) => {
          setHoveredDate(null);
          setDisplayedMonth(month);
        }}
        disabled={disabledMatchers}
        modifiers={calendarModifiers}
        modifiersClassNames={{
          jkSelected: 'jk-day-selected',
          jkStartWithRange: 'jk-day-start-with-range',
          jkMiddle: 'jk-day-middle',
          jkEnd: 'jk-day-end',
          jkPreviewEnd: 'jk-day-preview-end',
        }}
        numberOfMonths={2}
        showOutsideDays={false}
        fixedWeeks={false}
        classNames={{
          root: 'jk-calendar w-full font-sans text-brand-ink select-none',
          months: isDesktop
            ? 'grid grid-cols-2 gap-8 relative'
            : 'flex flex-col gap-6 relative',
          month: 'w-full',
          month_caption:
            'flex items-center justify-center h-10 mb-2 font-serif text-base font-medium text-brand-dark capitalize',
          nav: 'absolute top-0 inset-x-0 flex items-center justify-between pointer-events-none z-10',
          button_previous:
            'pointer-events-auto inline-flex items-center justify-center w-11 h-11 rounded-full text-brand-dark hover:bg-brand-light transition-colors cursor-pointer',
          button_next:
            'pointer-events-auto inline-flex items-center justify-center w-11 h-11 rounded-full text-brand-dark hover:bg-brand-light transition-colors cursor-pointer',
          month_grid: 'w-full border-collapse',
          weekdays: 'grid grid-cols-7 mb-1',
          weekday:
            'text-[11px] font-medium uppercase tracking-wider text-brand-dark/75 text-center py-1.5',
          weeks: 'space-y-1',
          week: 'grid grid-cols-7',
          day: 'jk-day-cell',
          day_button: 'jk-day-btn',
          selected: '',
          range_start: '',
          range_end: '',
          range_middle: '',
          today: 'jk-day-today',
          disabled: 'jk-day-disabled',
          outside: 'jk-day-outside',
        }}
        components={{
          Chevron: ({ orientation }) =>
            orientation === 'left' ? (
              <ChevronLeft size={18} strokeWidth={1.85} aria-hidden="true" />
            ) : (
              <ChevronRight size={18} strokeWidth={1.85} aria-hidden="true" />
            ),
        }}
      />
    </div>
  );

  // Desktop: Popover ancorado abaixo da barra
  if (isDesktop) {
    return (
      <AnimatePresence>
        {isOpen && (
          <m.div
            ref={containerRef}
            key="booking-calendar-desktop"
            initial={
              shouldReduceMotion
                ? { opacity: 1 }
                : { opacity: 0, scale: 0.985, y: 6 }
            }
            animate={{
              opacity: 1,
              scale: 1,
              y: 0,
              transition: {
                duration: shouldReduceMotion ? 0 : 0.24,
                ease: CALENDAR_EASE,
              },
            }}
            exit={
              shouldReduceMotion
                ? { opacity: 0, transition: { duration: 0 } }
                : {
                    opacity: 0,
                    scale: 0.985,
                    y: 4,
                    transition: { duration: 0.18, ease: 'easeIn' },
                  }
            }
            role="dialog"
            aria-modal="false"
            aria-label="Selecione suas datas"
            className="mt-3 mx-auto w-full max-w-[740px] bg-brand-cream border border-brand-dark/12 rounded-[22px] shadow-[0_20px_50px_rgba(26,42,24,0.14)] p-6 sm:p-7 z-30 relative"
            id="booking-calendar-popover"
          >
            {dayPickerContent}

            <div className="mt-5 pt-4 border-t border-brand-dark/10 flex items-center justify-between gap-4">
              <div className="min-h-[2.5rem] flex flex-wrap items-center gap-x-2 gap-y-1">
                <p
                  className={`text-xs sm:text-sm font-sans ${
                    helperNotice || isDisplayedMonthUnavailable
                      ? 'text-brand-dark font-medium'
                      : 'text-brand-dark/80'
                  }`}
                  aria-live="polite"
                >
                  {statusText}
                </p>
                {(isDisplayedMonthUnavailable ||
                  availabilityStatus === 'stale' ||
                  availabilityStatus === 'error' ||
                  availabilityStatus === 'unconfigured') && (
                  <a
                    href={generalWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackAnalyticsEvent('whatsapp_inquiry_click', {
                        section: 'booking_calendar',
                        placement: 'desktop_status',
                        channel: 'whatsapp',
                        page_type: campaignMode ? 'promotion' : getAnalyticsPageType(),
                      })
                    }
                    className="text-xs font-medium text-brand-medium hover:text-brand-dark underline underline-offset-4"
                  >
                    Falar no WhatsApp
                  </a>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {(draftCheckIn || draftCheckOut) && (
                  <button
                    type="button"
                    onClick={handleClearDraft}
                    className="min-h-[40px] px-3.5 py-2 rounded-full text-xs font-medium text-brand-dark/75 hover:text-brand-dark hover:bg-brand-light transition-colors cursor-pointer"
                    id="calendar-clear-btn"
                  >
                    Limpar datas
                  </button>
                )}

                {showConfirmClearAction && (
                  <button
                    type="button"
                    onClick={handleConfirmClearSaved}
                    className="min-h-[40px] px-3.5 py-2 rounded-full border border-brand-dark/25 text-xs font-medium text-brand-dark hover:bg-brand-light transition-colors cursor-pointer"
                    id="calendar-confirm-clear-btn"
                  >
                    Confirmar limpeza
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleApply}
                  disabled={!isDraftValid}
                  className="min-h-[40px] px-5 py-2 rounded-full bg-brand-dark hover:bg-brand-medium text-brand-cream text-xs font-medium transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:bg-brand-dark"
                  id="calendar-apply-btn"
                >
                  Aplicar datas
                </button>
              </div>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    );
  }

  // Mobile: Portal direto no document.body cobrindo 100dvh acima do Header
  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <m.div
          ref={containerRef}
          key="booking-calendar-mobile"
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 28 }}
          animate={{
            opacity: 1,
            y: 0,
            transition: {
              duration: shouldReduceMotion ? 0 : 0.3,
              ease: CALENDAR_EASE,
            },
          }}
          exit={
            shouldReduceMotion
              ? { opacity: 0, transition: { duration: 0 } }
              : {
                  opacity: 0,
                  y: 24,
                  transition: { duration: 0.22, ease: 'easeIn' },
                }
          }
          role="dialog"
          aria-modal="true"
          aria-labelledby="calendar-mobile-title"
          className="fixed inset-0 z-[70] h-[100dvh] w-full bg-brand-cream text-brand-ink flex flex-col overflow-hidden"
          id="booking-calendar-mobile-modal"
        >
          {/* Cabeçalho fixo interno sempre visível */}
          <div className="bg-brand-cream border-b border-brand-dark/10 px-4 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-3 shrink-0">
            <div className="flex items-center justify-between gap-3">
              <h3
                id="calendar-mobile-title"
                className="serif-title text-lg font-medium text-brand-dark"
              >
                Selecione suas datas
              </h3>

              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                aria-label="Fechar calendário"
                className="inline-flex items-center justify-center w-11 h-11 rounded-full text-brand-dark hover:bg-brand-light transition-colors shrink-0"
                id="calendar-mobile-close-btn"
              >
                <X size={22} strokeWidth={1.85} aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-2 pt-2 border-t border-brand-dark/8">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-brand-medium block">
                  Entrada
                </span>
                <span className="text-xs font-medium text-brand-dark">
                  {draftCheckIn ? formatDatePtBr(draftCheckIn) : 'Selecionar'}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-brand-medium block">
                  Saída
                </span>
                <span className="text-xs font-medium text-brand-dark">
                  {draftCheckOut ? formatDatePtBr(draftCheckOut) : 'Selecionar'}
                </span>
              </div>
            </div>
          </div>

          {/* Área central rolável com dois meses consecutivos empilhados */}
          <div className="flex-1 min-h-0 overflow-y-auto px-4 py-5 flex justify-center">
            <div className="w-full max-w-sm">{dayPickerContent}</div>
          </div>

          {/* Rodapé fixo interno com resumo, Limpar datas e Aplicar datas */}
          <div className="px-4 pt-3 pb-[calc(0.875rem+env(safe-area-inset-bottom))] border-t border-brand-dark/10 bg-brand-cream shrink-0 space-y-3">
            <div className="min-h-[2.25rem] flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
              <p
                className={`text-xs font-medium text-center ${
                  helperNotice || isDisplayedMonthUnavailable
                    ? 'text-brand-dark'
                    : 'text-brand-dark/85'
                }`}
                aria-live="polite"
                id="calendar-mobile-status"
              >
                {statusText}
              </p>
              {(isDisplayedMonthUnavailable ||
                availabilityStatus === 'stale' ||
                availabilityStatus === 'error' ||
                availabilityStatus === 'unconfigured') && (
                <a
                  href={generalWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackAnalyticsEvent('whatsapp_inquiry_click', {
                      section: 'booking_calendar',
                      placement: 'mobile_status',
                      channel: 'whatsapp',
                      page_type: campaignMode ? 'promotion' : getAnalyticsPageType(),
                    })
                  }
                  className="text-xs font-medium text-brand-medium hover:text-brand-dark underline underline-offset-4"
                >
                  Falar no WhatsApp
                </a>
              )}
            </div>

            <div className="flex items-center gap-3">
              {showConfirmClearAction ? (
                <button
                  type="button"
                  onClick={handleConfirmClearSaved}
                  className="flex-1 min-h-[44px] px-4 py-2.5 rounded-full border border-brand-dark/30 text-brand-dark text-sm font-medium hover:bg-brand-light transition-colors"
                  id="calendar-mobile-confirm-clear-btn"
                >
                  Confirmar limpeza
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleClearDraft}
                  disabled={!draftCheckIn && !draftCheckOut}
                  className="flex-1 min-h-[44px] px-4 py-2.5 rounded-full border border-brand-dark/20 text-brand-dark text-sm font-medium hover:bg-brand-light transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                  id="calendar-mobile-clear-btn"
                >
                  Limpar datas
                </button>
              )}

              <button
                type="button"
                onClick={handleApply}
                disabled={!isDraftValid}
                className="flex-1 min-h-[44px] px-4 py-2.5 rounded-full bg-brand-dark hover:bg-brand-medium text-brand-cream text-sm font-medium transition-colors disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:bg-brand-dark"
                id="calendar-mobile-apply-btn"
              >
                Aplicar datas
              </button>
            </div>
          </div>
        </m.div>
      )}
    </AnimatePresence>,
    document.body,
  );
};
