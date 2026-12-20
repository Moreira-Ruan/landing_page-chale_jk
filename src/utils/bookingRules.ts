import { OPENING_DATE } from '../config/availability';
import type { ISODateString } from '../types/booking';
import type {
  AvailabilityBlock,
  BookingRestriction,
  HolidayRule,
  HolidayType,
  PricingEngineConfig,
  PricingQuoteInput,
} from '../types/pricing';
import {
  compareISODates,
  enumerateStayNights,
  formatISODate,
  getTodayInSaoPaulo,
  getWeekday,
  isValidISODate,
} from './dates';

export interface StayRuleEvaluation {
  valid: boolean;
  requiresManualConsultation: boolean;
  restrictions: BookingRestriction[];
  stayNights: ISODateString[];
  isReveillonPackage: boolean;
  identifiedHolidays: Array<{
    id: string;
    name: string;
    type: HolidayType;
    date: ISODateString;
    rule: HolidayRule;
  }>;
}

/**
 * Verifica se uma noite (data de início da diária) está contida em algum bloqueio semiaberto [startDate, endDate).
 */
export function isNightBlocked(
  nightDate: ISODateString,
  blockedPeriods: AvailabilityBlock[],
): boolean {
  return blockedPeriods.some((block) => {
    if (!isValidISODate(block.startDate) || !isValidISODate(block.endDate)) {
      return false;
    }
    return (
      compareISODates(nightDate, block.startDate) >= 0 &&
      compareISODates(nightDate, block.endDate) < 0
    );
  });
}

export function findBlockedNightsInStay(
  stayNights: ISODateString[],
  blockedPeriods: AvailabilityBlock[],
): ISODateString[] {
  return stayNights.filter((night) => isNightBlocked(night, blockedPeriods));
}

/**
 * Verifica com eficiência (sem expandir intervalos longos) se um mês civil
 * inteiro não possui nenhuma data elegível para check-in.
 */
export function isMonthFullyUnavailable(
  year: number,
  month1Based: number,
  minSelectableISO: ISODateString,
  blockedPeriods: AvailabilityBlock[],
  maxCheckInISO?: ISODateString,
): boolean {
  const daysInMonth = new Date(Date.UTC(year, month1Based, 0)).getUTCDate();
  for (let day = 1; day <= daysInMonth; day++) {
    const iso = formatISODate({ year, month: month1Based, day });
    if (isValidISODate(minSelectableISO) && compareISODates(iso, minSelectableISO) < 0) {
      continue;
    }
    if (maxCheckInISO && isValidISODate(maxCheckInISO) && compareISODates(iso, maxCheckInISO) > 0) {
      continue;
    }
    if (!isNightBlocked(iso, blockedPeriods)) {
      return false;
    }
  }
  return true;
}

/**
 * Retorna os feriados ativos que abrangem uma noite específica, ordenados por maior prioridade.
 */
export function findHolidaysForNight(
  nightDate: ISODateString,
  holidays: HolidayRule[],
): HolidayRule[] {
  return holidays
    .filter((h) => {
      if (!h.active) return false;
      if (!isValidISODate(h.startDate) || !isValidISODate(h.endDate)) {
        return false;
      }
      return (
        compareISODates(nightDate, h.startDate) >= 0 &&
        compareISODates(nightDate, h.endDate) <= 0
      );
    })
    .sort((a, b) => b.priority - a.priority);
}

/**
 * Verifica se alguma noite da estadia aciona a regra de estadia mínima de final de semana.
 */
export function isWeekendRuleTriggered(
  stayNights: ISODateString[],
  config: PricingEngineConfig,
): boolean {
  return stayNights.some((night) =>
    config.weekendRuleDays.includes(getWeekday(night)),
  );
}

/**
 * Avalia todas as regras comerciais em ordem determinística de prioridade:
 * 1. Validação das datas
 * 2. Data de abertura
 * 3. Bloqueios e indisponibilidade
 * 4. Pacotes especiais elegíveis (Réveillon)
 * 5. Feriados
 * 6. Estadia mínima de final de semana
 */
export function evaluateStayRules(
  input: PricingQuoteInput,
  config: PricingEngineConfig,
  holidays: HolidayRule[],
  blockedPeriods: AvailabilityBlock[],
): StayRuleEvaluation {
  const restrictions: BookingRestriction[] = [];
  const referenceToday = input.referenceToday ?? getTodayInSaoPaulo();

  // 1. Validação de formato e ordem das datas
  if (!isValidISODate(input.checkIn) || !isValidISODate(input.checkOut)) {
    restrictions.push({
      code: 'INVALID_DATE_FORMAT',
      message: 'Informe datas válidas de entrada e saída no formato AAAA-MM-DD.',
    });
    return {
      valid: false,
      requiresManualConsultation: false,
      restrictions,
      stayNights: [],
      isReveillonPackage: false,
      identifiedHolidays: [],
    };
  }

  if (compareISODates(input.checkOut, input.checkIn) <= 0) {
    restrictions.push({
      code: 'INVALID_DATE_ORDER',
      message: 'A data de saída deve ser posterior à data de entrada.',
    });
    return {
      valid: false,
      requiresManualConsultation: false,
      restrictions,
      stayNights: [],
      isReveillonPackage: false,
      identifiedHolidays: [],
    };
  }

  if (
    isValidISODate(referenceToday) &&
    compareISODates(input.checkIn, referenceToday) < 0
  ) {
    restrictions.push({
      code: 'PAST_DATE',
      message: 'A data de entrada não pode ser anterior à data atual.',
    });
    return {
      valid: false,
      requiresManualConsultation: false,
      restrictions,
      stayNights: [],
      isReveillonPackage: false,
      identifiedHolidays: [],
    };
  }

  // 2. Data de abertura comercial (26/12/2026)
  if (compareISODates(input.checkIn, OPENING_DATE) < 0) {
    restrictions.push({
      code: 'BEFORE_OPENING',
      message:
        'As hospedagens no Chalé JK iniciam em 26/12/2026. Escolha uma entrada a partir dessa data.',
    });
    return {
      valid: false,
      requiresManualConsultation: false,
      restrictions,
      stayNights: [],
      isReveillonPackage: false,
      identifiedHolidays: [],
    };
  }

  const stayNights = enumerateStayNights(input.checkIn, input.checkOut);

  // 3. Bloqueios e indisponibilidade (intervalos semiabertos)
  const blockedNights = findBlockedNightsInStay(stayNights, blockedPeriods);
  if (blockedNights.length > 0) {
    restrictions.push({
      code: 'BLOCKED_PERIOD',
      message:
        'O período selecionado inclui datas indisponíveis para hospedagem.',
    });
  }

  // Identificação de feriados contidos nas noites hospedadas (exclui check-out)
  const identifiedHolidays: StayRuleEvaluation['identifiedHolidays'] = [];
  for (const night of stayNights) {
    const matched = findHolidaysForNight(night, holidays);
    if (matched.length > 0) {
      identifiedHolidays.push({
        id: matched[0].id,
        name: matched[0].name,
        type: matched[0].type,
        date: night,
        rule: matched[0],
      });
    }
  }

  // 4. Pacote de Réveillon 2027 (tem prioridade sobre a regra geral de feriados)
  const reveillon = config.reveillonPackage;
  const includesTurnNight = stayNights.includes(reveillon.mandatoryTurnNight);
  let isReveillonPackage = false;
  let requiresManualConsultation = false;

  if (includesTurnNight) {
    if (compareISODates(input.checkIn, reveillon.firstEligibleCheckIn) < 0) {
      requiresManualConsultation = true;
      restrictions.push({
        code: 'MANUAL_CONSULTATION_REQUIRED',
        message:
          'Reservas iniciadas antes de 29/12/2026 que atravessam a virada de ano exigem consulta manual pelo WhatsApp.',
      });
    } else if (stayNights.length < reveillon.minimumNights) {
      restrictions.push({
        code: 'MIN_STAY_REVEILLON',
        message: `O pacote de ${reveillon.name} exige estadia mínima de ${reveillon.minimumNights} noites.`,
      });
    } else {
      isReveillonPackage = true;
    }
  } else {
    // 5 & 6. Estadia mínima de final de semana (fora do pacote de Réveillon)
    if (
      isWeekendRuleTriggered(stayNights, config) &&
      stayNights.length < config.weekendMinimumNights
    ) {
      restrictions.push({
        code: 'MIN_STAY_WEEKEND',
        message: `Estadias que incluem finais de semana exigem o mínimo de ${config.weekendMinimumNights} noites.`,
      });
    }
  }

  return {
    valid: restrictions.length === 0,
    requiresManualConsultation,
    restrictions,
    stayNights,
    isReveillonPackage,
    identifiedHolidays,
  };
}
