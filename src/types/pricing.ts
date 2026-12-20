import type { Cents, ISODateString, WeekdayNumber } from './booking';

export type HolidayType = 'national' | 'state' | 'municipal' | 'special_period';

export interface HolidayRule {
  id: string;
  name: string;
  type: HolidayType;
  /** Data inicial do feriado (inclusiva, YYYY-MM-DD) */
  startDate: ISODateString;
  /** Data final do feriado (inclusiva, YYYY-MM-DD) */
  endDate: ISODateString;
  nightlyRateCents: Cents;
  active: boolean;
  priority: number;
  source: string;
}

export interface AvailabilityBlock {
  id: string;
  /** Data de check-in bloqueada (inclusiva, YYYY-MM-DD) */
  startDate: ISODateString;
  /** Data de check-out/liberação (exclusiva, YYYY-MM-DD) */
  endDate: ISODateString;
  source: 'manual' | 'airbnb_ical';
  reason?: string;
}

export interface ReveillonPackageConfig {
  id: string;
  name: string;
  firstEligibleCheckIn: ISODateString;
  /** Noite obrigatória da virada (31/12 para 01/01) */
  mandatoryTurnNight: ISODateString;
  minimumNights: number;
  mainPackageNights: number;
  nightlyRateCents: Cents;
  capacityAdults: number;
  additionalNightsDiscount: {
    enabled: boolean;
    minTotalNights: number;
    percentage: number;
    /** Regra provisória pendente de confirmação comercial final */
    provisionalPendingConfirmation: boolean;
  };
}

export interface ExtendedStayDiscountConfig {
  enabled: boolean;
  minNights: number;
  percentage: number;
}

export interface PricingEngineConfig {
  timezone: 'America/Sao_Paulo';
  currency: 'BRL';
  locale: 'pt-BR';
  capacityAdults: number;
  nightlyRatesByWeekday: Record<WeekdayNumber, Cents>;
  holidayNightlyRateCents: Cents;
  weekendRuleDays: WeekdayNumber[];
  commonMinimumNights: number;
  weekendMinimumNights: number;
  extendedStayDiscount: ExtendedStayDiscountConfig;
  depositPercentage: number;
  depositDeadlineHours: number;
  maxInstallments: number;
  cleaningFeeIncluded: boolean;
  securityDepositRequired: boolean;
  reveillonPackage: ReveillonPackageConfig;
}

export type BookingRestrictionCode =
  | 'INVALID_DATE_FORMAT'
  | 'INVALID_DATE_ORDER'
  | 'PAST_DATE'
  | 'BEFORE_OPENING'
  | 'BLOCKED_PERIOD'
  | 'MIN_STAY_WEEKEND'
  | 'MIN_STAY_REVEILLON'
  | 'MANUAL_CONSULTATION_REQUIRED';

export interface BookingRestriction {
  code: BookingRestrictionCode;
  message: string;
}

export type AppliedRateType =
  | 'standard'
  | 'extended_stay_discount'
  | 'holiday'
  | 'reveillon_package'
  | 'manual_consultation'
  | 'invalid';

export interface QuoteNightDetail {
  date: ISODateString;
  weekday: WeekdayNumber;
  rateType: 'weekday' | 'weekend' | 'holiday' | 'reveillon_package';
  baseRateCents: Cents;
  appliedRateCents: Cents;
  holidayName?: string;
}

export interface PricingQuoteInput {
  checkIn: ISODateString;
  checkOut: ISODateString;
  /** Opcional: padrão é a capacidade fixa da acomodação (2 adultos) */
  adults?: number;
  /** Data de referência injetável para testes determinísticos (YYYY-MM-DD em America/Sao_Paulo) */
  referenceToday?: ISODateString;
  /** Bloqueios adicionais opcionais (ex.: futura integração iCal) */
  extraBlockedPeriods?: AvailabilityBlock[];
  /** Override opcional de configuração para simulações ou testes */
  configOverride?: Partial<PricingEngineConfig>;
  /** Override opcional de feriados para testes */
  holidaysOverride?: HolidayRule[];
}

export interface PricingQuoteResult {
  checkIn: ISODateString;
  checkOut: ISODateString;
  nights: number;
  adults: number;
  valid: boolean;
  requiresManualConsultation: boolean;
  restrictions: BookingRestriction[];
  appliedRateType: AppliedRateType;
  nightlyBreakdown: QuoteNightDetail[];
  subtotalCents: Cents | null;
  discountPercentage: number;
  discountCents: Cents | null;
  totalSavingsCents: Cents | null;
  totalCents: Cents | null;
  depositCents: Cents | null;
  remainingBalanceCents: Cents | null;
  appliedCampaign: {
    id: string;
    name: string;
    provisionalAdditionalDiscountNote?: string;
  } | null;
  identifiedHolidays: Array<{
    id: string;
    name: string;
    type: HolidayType;
    date: ISODateString;
  }>;
  disclaimer: string;
}
