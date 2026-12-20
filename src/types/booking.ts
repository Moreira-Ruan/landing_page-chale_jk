import type { ConfirmationStatus } from './accommodation';

/** Data de calendário no formato YYYY-MM-DD (sem deslocamento UTC) */
export type ISODateString = string;

/** 0 = domingo, 1 = segunda, ..., 5 = sexta, 6 = sábado */
export type WeekdayNumber = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/** Valor monetário armazenado em centavos inteiros (ex.: R$ 550,00 = 55000) */
export type Cents = number;

export type PaymentMethod =
  | 'pix'
  | 'credit_card'
  | 'debit_card'
  | 'bank_transfer'
  | 'cash';

export interface BlockedPeriod {
  id: string;
  /** Data inicial ocupada (inclusiva, YYYY-MM-DD) */
  startDate: ISODateString;
  /** Data de saída / liberação (exclusiva, YYYY-MM-DD) */
  endDate: ISODateString;
  reason?: string;
}

export interface SpecialRate {
  id: string;
  name: string;
  /** Data inicial da tarifa especial (inclusiva, YYYY-MM-DD) */
  startDate: ISODateString;
  /** Data final da tarifa especial (exclusiva, YYYY-MM-DD) */
  endDate: ISODateString;
  nightlyRateCents: Cents;
  minimumNights?: number;
}

export interface DiscountRule {
  id: string;
  name: string;
  minNights: number;
  percentage: number;
  active: boolean;
}

export interface ExtraService {
  id: string;
  name: string;
  description: string;
  imageUrl: string | null;
  priceCents: Cents | null;
  requiresScheduling: boolean;
  minimumNoticeHours: number | null;
  status: ConfirmationStatus;
  active: boolean;
  order: number;
}

export interface BookingPricingConfig {
  timezone: 'America/Sao_Paulo';
  /** Data oficial de abertura comercial para hospedagem (YYYY-MM-DD) */
  openingDate?: ISODateString;
  /** Dias da semana considerados diária de final de semana (padrão: sexta [5] e sábado [6]) */
  weekendDays: WeekdayNumber[];
  weekdayRateCents: Cents | null;
  weekendRateCents: Cents | null;
  cleaningFeeCents: Cents | null;
  petFeeCents: Cents | null;
  minimumNights: number | null;
  depositPercentage: number | null;
  depositPaymentDeadlineHours?: number;
  noSecurityDeposit?: boolean;
  paymentMethods: PaymentMethod[];
  specialRates: SpecialRate[];
  blockedPeriods: BlockedPeriod[];
  discounts: DiscountRule[];
}

export interface BookingInquiryInput {
  checkIn: ISODateString;
  checkOut: ISODateString;
  adults: number;
  children?: number;
  pets?: number;
  extraIds?: string[];
  promotionSlug?: string;
  notes?: string;
}

export type BookingValidationErrorCode =
  | 'INVALID_CHECK_IN'
  | 'INVALID_CHECK_OUT'
  | 'PAST_DATE'
  | 'SAME_DAY'
  | 'CHECK_OUT_BEFORE_CHECK_IN'
  | 'BELOW_MINIMUM_NIGHTS'
  | 'BLOCKED_PERIOD_OVERLAP'
  | 'INVALID_GUESTS';

export interface BookingValidationResult {
  valid: boolean;
  nights: number;
  errors: BookingValidationErrorCode[];
  overlappingBlock?: BlockedPeriod;
}

export interface NightlyRateBreakdown {
  date: ISODateString;
  rateCents: Cents;
  source: 'weekday' | 'weekend' | 'special';
  label: string;
}

export type PriceEstimateResult =
  | {
      available: true;
      nights: number;
      nightlyBreakdown: NightlyRateBreakdown[];
      subtotalCents: Cents;
      cleaningFeeCents: Cents;
      petFeeCents: Cents;
      extrasTotalCents: Cents;
      discountCents: Cents;
      totalCents: Cents;
      depositCents: Cents | null;
      appliedPromotionSlug?: string;
    }
  | {
      available: false;
      nights: number;
      reason:
        | 'PRICING_DISABLED'
        | 'MISSING_TARIFF'
        | 'INVALID_RANGE'
        | 'PROMOTION_UNAVAILABLE';
      message: string;
    };
