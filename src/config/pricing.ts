import type { PricingEngineConfig } from '../types/pricing';

/**
 * Configuração centralizada do motor de tarifas e regras comerciais do Chalé JK Pirenópolis.
 * Todos os valores monetários são armazenados em centavos inteiros.
 */
export const PRICING_CONFIG: PricingEngineConfig = {
  timezone: 'America/Sao_Paulo',
  currency: 'BRL',
  locale: 'pt-BR',
  capacityAdults: 2,
  nightlyRatesByWeekday: {
    0: 79900, // Domingo: R$ 799,00
    1: 64900, // Segunda-feira: R$ 649,00
    2: 64900, // Terça-feira: R$ 649,00
    3: 64900, // Quarta-feira: R$ 649,00
    4: 74900, // Quinta-feira: R$ 749,00
    5: 74900, // Sexta-feira: R$ 749,00
    6: 79900, // Sábado: R$ 799,00
  },
  holidayNightlyRateCents: 89900, // Feriados: R$ 899,00
  // Regra confirmada: sexta (5), sábado (6) e domingo (0) exigem estadia mínima de 2 noites (seg–qui: 1 noite)
  weekendRuleDays: [5, 6, 0],
  commonMinimumNights: 1,
  weekendMinimumNights: 2,
  extendedStayDiscount: {
    enabled: true,
    minNights: 3,
    percentage: 10,
  },
  depositPercentage: 30,
  depositDeadlineHours: 24,
  maxInstallments: 12,
  cleaningFeeIncluded: true,
  securityDepositRequired: false,
  reveillonPackage: {
    id: 'reveillon-2027',
    name: 'Réveillon 2027',
    firstEligibleCheckIn: '2026-12-29',
    mandatoryTurnNight: '2026-12-31',
    minimumNights: 3,
    mainPackageNights: 3,
    nightlyRateCents: 124900, // R$ 1.249,00 por noite no pacote principal de 3 noites (R$ 3.747,00)
    capacityAdults: 2,
    additionalNightsDiscount: {
      enabled: true,
      minTotalNights: 4,
      percentage: 10,
      provisionalPendingConfirmation: true,
    },
  },
};
