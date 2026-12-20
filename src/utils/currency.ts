import type { Cents } from '../types/booking';
import type { PromotionCampaign } from '../types/promotion';
import { compareISODates, isValidISODate } from './dates';

const BRL_FORMATTER = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Formata um valor inteiro em centavos para moeda brasileira (ex.: 55000 -> "R$ 550,00").
 * Nunca retorna "R$ 0,00" para representar tarifa desconhecida ou nula.
 */
export function formatCurrencyBRL(cents: Cents | null | undefined): string | null {
  if (typeof cents !== 'number' || !Number.isFinite(cents) || !Number.isInteger(cents)) {
    return null;
  }
  return BRL_FORMATTER.format(cents / 100);
}

/**
 * Verifica se uma campanha promocional está ativa para uma data de referência.
 */
export function isPromotionActive(
  promotion: PromotionCampaign,
  todayStr?: string,
): boolean {
  if (promotion.status !== 'active') return false;
  if (!todayStr) return true;

  if (
    promotion.publishStartDate &&
    isValidISODate(promotion.publishStartDate) &&
    compareISODates(todayStr, promotion.publishStartDate) < 0
  ) {
    return false;
  }
  if (
    promotion.publishEndDate &&
    isValidISODate(promotion.publishEndDate) &&
    compareISODates(todayStr, promotion.publishEndDate) > 0
  ) {
    return false;
  }
  return true;
}
