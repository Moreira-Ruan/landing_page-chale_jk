import type { ISODateString } from '../types/booking';
import type { AvailabilityBlock } from '../types/pricing';

/**
 * Primeira data oficial disponível para check-in de hospedagem.
 */
export const OPENING_DATE: ISODateString = '2026-12-26';

/**
 * Bloqueios manuais confirmados em intervalos semiabertos [startDate, endDate):
 * - startDate (check-in) inclusivo
 * - endDate (check-out/liberação) exclusivo
 */
export const MANUAL_BLOCKED_PERIODS: AvailabilityBlock[] = [
  {
    id: 'manual-2027-01-23',
    startDate: '2027-01-23',
    endDate: '2027-01-24',
    source: 'manual',
    reason: 'Bloqueio manual confirmado pelo proprietário (1 noite).',
  },
];

/**
 * Combina bloqueios manuais com bloqueios externos recebidos em tempo de execução (ex.: futura camada iCal).
 */
export function getAllBlockedPeriods(
  externalBlocks: AvailabilityBlock[] = [],
): AvailabilityBlock[] {
  return [...MANUAL_BLOCKED_PERIODS, ...externalBlocks];
}
