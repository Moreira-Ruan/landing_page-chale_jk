import type { BookingPricingConfig } from '../types/booking';

/**
 * Configuração central de tarifas, regras de estadia e bloqueios do Chalé JK.
 * Todos os valores monetários são armazenados em centavos inteiros.
 * Valores tarifários pendentes de confirmação permanecem como null.
 *
 * Regras comerciais internas confirmadas:
 * - Abertura comercial: 26/12/2026 (restrições de datas no calendário serão aplicadas na etapa seguinte)
 * - Não exige caução; eventuais danos são tratados mediante reposição por objeto igual ou semelhante, conforme contrato
 * - Dados necessários para formalização do contrato: nome, CPF, e-mail e telefone
 * - Sinal de 30% em até 24 horas para confirmação; restante no check-in
 */
export const BOOKING_CONFIG: BookingPricingConfig = {
  timezone: 'America/Sao_Paulo',
  openingDate: '2026-12-26',
  weekendDays: [5, 6],
  weekdayRateCents: null,
  weekendRateCents: null,
  // Taxa de limpeza inclusa no valor da hospedagem
  cleaningFeeCents: 0,
  petFeeCents: null,
  minimumNights: null,
  depositPercentage: 30,
  depositPaymentDeadlineHours: 24,
  noSecurityDeposit: true,
  paymentMethods: ['pix', 'cash', 'credit_card', 'debit_card'],
  specialRates: [],
  blockedPeriods: [],
  discounts: [],
};
