import { getAllBlockedPeriods } from '../config/availability';
import { HOLIDAYS } from '../config/holidays';
import { PRICING_CONFIG } from '../config/pricing';
import type {
  AppliedRateType,
  PricingEngineConfig,
  PricingQuoteInput,
  PricingQuoteResult,
  QuoteNightDetail,
} from '../types/pricing';
import { evaluateStayRules } from './bookingRules';
import { getWeekday } from './dates';
import { formatCurrencyBRL } from './currency';

export interface QuoteBreakdownLine {
  label: string;
  amountCents: number;
  kind: 'base' | 'additional' | 'discount';
}

/**
 * Agrupa os itens do orçamento para exibição consistente no modal e na mensagem do WhatsApp,
 * mantendo toda a regra de apresentação desacoplada dos componentes React.
 */
export function buildQuoteBreakdownLines(
  quote: PricingQuoteResult,
): QuoteBreakdownLine[] {
  if (!quote.valid || quote.nightlyBreakdown.length === 0) {
    return [];
  }

  const lines: QuoteBreakdownLine[] = [];

  if (quote.appliedRateType === 'reveillon_package') {
    const mainNights = quote.nightlyBreakdown.filter(
      (n) => n.rateType === 'reveillon_package',
    );
    const additionalNights = quote.nightlyBreakdown.filter(
      (n) => n.rateType !== 'reveillon_package',
    );

    if (mainNights.length > 0) {
      const mainSubtotal = mainNights.reduce(
        (acc, n) => acc + n.appliedRateCents,
        0,
      );
      const campaignName = quote.appliedCampaign?.name ?? 'Réveillon 2027';
      lines.push({
        label: `${campaignName} · ${mainNights.length} ${mainNights.length === 1 ? 'noite' : 'noites'}`,
        amountCents: mainSubtotal,
        kind: 'base',
      });
    }

    if (additionalNights.length === 1) {
      lines.push({
        label: 'Diária adicional',
        amountCents: additionalNights[0].appliedRateCents,
        kind: 'additional',
      });
    } else if (additionalNights.length > 1) {
      const groupedAdd = new Map<number, number>();
      for (const n of additionalNights) {
        groupedAdd.set(
          n.appliedRateCents,
          (groupedAdd.get(n.appliedRateCents) ?? 0) + 1,
        );
      }
      for (const [rateCents, count] of groupedAdd.entries()) {
        const rateFormatted = formatCurrencyBRL(rateCents) ?? '';
        lines.push({
          label: `${count} ${count === 1 ? 'diária adicional' : 'diárias adicionais'} de ${rateFormatted}`,
          amountCents: count * rateCents,
          kind: 'additional',
        });
      }
    }
  } else if (quote.appliedRateType === 'holiday') {
    lines.push({
      label: `${quote.nights} ${quote.nights === 1 ? 'diária' : 'diárias'} de feriado`,
      amountCents: quote.subtotalCents ?? 0,
      kind: 'base',
    });
  } else {
    const grouped = new Map<number, number>();
    for (const night of quote.nightlyBreakdown) {
      grouped.set(
        night.appliedRateCents,
        (grouped.get(night.appliedRateCents) ?? 0) + 1,
      );
    }

    for (const [rateCents, count] of grouped.entries()) {
      const rateFormatted = formatCurrencyBRL(rateCents) ?? '';
      lines.push({
        label: `${count} ${count === 1 ? 'diária' : 'diárias'} de ${rateFormatted}`,
        amountCents: count * rateCents,
        kind: 'base',
      });
    }
  }

  if (quote.discountCents !== null && quote.discountCents > 0) {
    const label =
      quote.appliedRateType === 'reveillon_package'
        ? `${quote.discountPercentage}% nas noites adicionais`
        : `Desconto de ${quote.discountPercentage}%`;
    lines.push({
      label,
      amountCents: quote.discountCents,
      kind: 'discount',
    });
  }

  return lines;
}

const QUOTE_DISCLAIMER =
  'Orçamento estimativo sujeito à confirmação de disponibilidade pelo WhatsApp ou Airbnb.';

/**
 * Calcula e valida um orçamento completo de hospedagem no Chalé JK Pirenópolis.
 * Função pura, independente de React, armazenando e calculando todos os valores em centavos inteiros.
 */
export function calculatePricingQuote(
  input: PricingQuoteInput,
): PricingQuoteResult {
  const config: PricingEngineConfig = {
    ...PRICING_CONFIG,
    ...input.configOverride,
    reveillonPackage: {
      ...PRICING_CONFIG.reveillonPackage,
      ...input.configOverride?.reveillonPackage,
      additionalNightsDiscount: {
        ...PRICING_CONFIG.reveillonPackage.additionalNightsDiscount,
        ...input.configOverride?.reveillonPackage?.additionalNightsDiscount,
      },
    },
    extendedStayDiscount: {
      ...PRICING_CONFIG.extendedStayDiscount,
      ...input.configOverride?.extendedStayDiscount,
    },
  };

  const holidays = input.holidaysOverride ?? HOLIDAYS;
  const blockedPeriods = getAllBlockedPeriods(input.extraBlockedPeriods ?? []);
  const adults = input.adults ?? config.capacityAdults;

  const evaluation = evaluateStayRules(input, config, holidays, blockedPeriods);

  const publicHolidays = evaluation.identifiedHolidays.map(
    ({ id, name, type, date }) => ({ id, name, type, date }),
  );

  // Período inválido ou pendente de consulta manual não retorna valores definitivos
  if (!evaluation.valid || evaluation.requiresManualConsultation) {
    return {
      checkIn: input.checkIn,
      checkOut: input.checkOut,
      nights: evaluation.stayNights.length,
      adults,
      valid: false,
      requiresManualConsultation: evaluation.requiresManualConsultation,
      restrictions: evaluation.restrictions,
      appliedRateType: evaluation.requiresManualConsultation
        ? 'manual_consultation'
        : 'invalid',
      nightlyBreakdown: [],
      subtotalCents: null,
      discountPercentage: 0,
      discountCents: null,
      totalSavingsCents: null,
      totalCents: null,
      depositCents: null,
      remainingBalanceCents: null,
      appliedCampaign: null,
      identifiedHolidays: publicHolidays,
      disclaimer: QUOTE_DISCLAIMER,
    };
  }

  const { stayNights, isReveillonPackage, identifiedHolidays } = evaluation;
  const nightlyBreakdown: QuoteNightDetail[] = [];
  let appliedRateType: AppliedRateType = 'standard';
  let subtotalCents = 0;
  let discountPercentage = 0;
  let discountCents = 0;
  let appliedCampaign: PricingQuoteResult['appliedCampaign'] = null;

  if (isReveillonPackage) {
    // Prioridade 4: Pacote de Réveillon 2027 (prevalece sobre a regra geral de feriados)
    const reveillon = config.reveillonPackage;
    appliedRateType = 'reveillon_package';

    let additionalNightsSubtotalCents = 0;

    stayNights.forEach((nightDate, idx) => {
      const weekday = getWeekday(nightDate);
      if (idx < reveillon.mainPackageNights) {
        const rate = reveillon.nightlyRateCents;
        subtotalCents += rate;
        nightlyBreakdown.push({
          date: nightDate,
          weekday,
          rateType: 'reveillon_package',
          baseRateCents: rate,
          appliedRateCents: rate,
        });
      } else {
        const normalRate = config.nightlyRatesByWeekday[weekday];
        const isWeekend = config.weekendRuleDays.includes(weekday);
        subtotalCents += normalRate;
        additionalNightsSubtotalCents += normalRate;
        nightlyBreakdown.push({
          date: nightDate,
          weekday,
          rateType: isWeekend ? 'weekend' : 'weekday',
          baseRateCents: normalRate,
          appliedRateCents: normalRate,
        });
      }
    });

    const addDiscount = reveillon.additionalNightsDiscount;
    if (
      addDiscount.enabled &&
      stayNights.length >= addDiscount.minTotalNights &&
      additionalNightsSubtotalCents > 0
    ) {
      discountPercentage = addDiscount.percentage;
      discountCents = Math.round(
        (additionalNightsSubtotalCents * discountPercentage) / 100,
      );
    }

    appliedCampaign = {
      id: reveillon.id,
      name: reveillon.name,
      ...(addDiscount.provisionalPendingConfirmation
        ? {
            provisionalAdditionalDiscountNote:
              'Desconto de 10% aplicado provisoriamente apenas às noites adicionais a partir da 4ª noite, pendente de confirmação comercial.',
          }
        : {}),
    };
  } else if (identifiedHolidays.length > 0) {
    // Prioridade 5: Feriados (qualquer noite de feriado aplica R$ 899,00 a todas as noites, sem desconto)
    appliedRateType = 'holiday';
    const highestPriorityRule = [...identifiedHolidays].sort(
      (a, b) => b.rule.priority - a.rule.priority,
    )[0].rule;
    const holidayRate = highestPriorityRule.nightlyRateCents;

    for (const nightDate of stayNights) {
      const weekday = getWeekday(nightDate);
      const matched = identifiedHolidays.find((h) => h.date === nightDate);
      subtotalCents += holidayRate;
      nightlyBreakdown.push({
        date: nightDate,
        weekday,
        rateType: 'holiday',
        baseRateCents: config.nightlyRatesByWeekday[weekday],
        appliedRateCents: holidayRate,
        ...(matched ? { holidayName: matched.name } : {}),
      });
    }
  } else {
    // Prioridade 6 & 7: Tarifas normais por noite + Desconto de estadia prolongada (3+ noites)
    for (const nightDate of stayNights) {
      const weekday = getWeekday(nightDate);
      const rate = config.nightlyRatesByWeekday[weekday];
      const isWeekend = config.weekendRuleDays.includes(weekday);
      subtotalCents += rate;
      nightlyBreakdown.push({
        date: nightDate,
        weekday,
        rateType: isWeekend ? 'weekend' : 'weekday',
        baseRateCents: rate,
        appliedRateCents: rate,
      });
    }

    if (
      config.extendedStayDiscount.enabled &&
      stayNights.length >= config.extendedStayDiscount.minNights
    ) {
      appliedRateType = 'extended_stay_discount';
      discountPercentage = config.extendedStayDiscount.percentage;
      discountCents = Math.round((subtotalCents * discountPercentage) / 100);
    }
  }

  // Prioridade 8: Total, sinal (30% arredondado em centavos) e saldo restante (total - sinal)
  const totalCents = subtotalCents - discountCents;
  const depositCents = Math.round((totalCents * config.depositPercentage) / 100);
  const remainingBalanceCents = totalCents - depositCents;

  return {
    checkIn: input.checkIn,
    checkOut: input.checkOut,
    nights: stayNights.length,
    adults,
    valid: true,
    requiresManualConsultation: false,
    restrictions: [],
    appliedRateType,
    nightlyBreakdown,
    subtotalCents,
    discountPercentage,
    discountCents,
    totalSavingsCents: discountCents,
    totalCents,
    depositCents,
    remainingBalanceCents,
    appliedCampaign,
    identifiedHolidays: publicHolidays,
    disclaimer: QUOTE_DISCLAIMER,
  };
}
