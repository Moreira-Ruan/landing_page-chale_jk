import type {
  BlockedPeriod,
  BookingInquiryInput,
  BookingPricingConfig,
  BookingValidationErrorCode,
  BookingValidationResult,
  ISODateString,
  WeekdayNumber,
} from '../types/booking';

const ISO_DATE_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;
const SAO_PAULO_TIMEZONE = 'America/Sao_Paulo';

export interface CalendarDateParts {
  year: number;
  month: number; // 1..12
  day: number; // 1..31
}

/**
 * Faz o parse estrito de uma data de calendário YYYY-MM-DD,
 * validando dias reais do calendário (inclusive anos bissextos) sem usar fuso local.
 */
export function parseISODate(dateStr: ISODateString): CalendarDateParts | null {
  const match = ISO_DATE_REGEX.exec(dateStr.trim());
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }

  const utcDate = new Date(Date.UTC(year, month - 1, day));
  if (
    utcDate.getUTCFullYear() !== year ||
    utcDate.getUTCMonth() !== month - 1 ||
    utcDate.getUTCDate() !== day
  ) {
    return null;
  }

  return { year, month, day };
}

export function isValidISODate(dateStr: ISODateString): boolean {
  return parseISODate(dateStr) !== null;
}

export function formatISODate(parts: CalendarDateParts): ISODateString {
  const y = String(parts.year).padStart(4, '0');
  const m = String(parts.month).padStart(2, '0');
  const d = String(parts.day).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Converte YYYY-MM-DD para timestamp UTC às 00:00:00Z exclusivamente para aritmética de dias inteiros.
 */
function toUtcDayNumber(dateStr: ISODateString): number | null {
  const parts = parseISODate(dateStr);
  if (!parts) return null;
  return Math.floor(Date.UTC(parts.year, parts.month - 1, parts.day) / 86400000);
}

/**
 * Retorna a data de hoje no fuso America/Sao_Paulo no formato YYYY-MM-DD.
 */
export function getTodayInSaoPaulo(now: Date = new Date()): ISODateString {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: SAO_PAULO_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(now);
}

/**
 * Compara duas datas YYYY-MM-DD válidas.
 * Retorna -1 se a < b, 0 se a === b, 1 se a > b.
 */
export function compareISODates(a: ISODateString, b: ISODateString): number {
  const dayA = toUtcDayNumber(a);
  const dayB = toUtcDayNumber(b);
  if (dayA === null || dayB === null) {
    throw new Error(`Datas inválidas para comparação: "${a}" e "${b}"`);
  }
  if (dayA < dayB) return -1;
  if (dayA > dayB) return 1;
  return 0;
}

export function addDays(dateStr: ISODateString, days: number): ISODateString {
  const parts = parseISODate(dateStr);
  if (!parts) {
    throw new Error(`Data inválida: "${dateStr}"`);
  }
  const utc = new Date(Date.UTC(parts.year, parts.month - 1, parts.day + days));
  return formatISODate({
    year: utc.getUTCFullYear(),
    month: utc.getUTCMonth() + 1,
    day: utc.getUTCDate(),
  });
}

export function getWeekday(dateStr: ISODateString): WeekdayNumber {
  const parts = parseISODate(dateStr);
  if (!parts) {
    throw new Error(`Data inválida: "${dateStr}"`);
  }
  const utc = new Date(Date.UTC(parts.year, parts.month - 1, parts.day));
  return utc.getUTCDay() as WeekdayNumber;
}

export function isPastDate(
  dateStr: ISODateString,
  todayStr: ISODateString = getTodayInSaoPaulo(),
): boolean {
  if (!isValidISODate(dateStr) || !isValidISODate(todayStr)) {
    return false;
  }
  return compareISODates(dateStr, todayStr) < 0;
}

/**
 * Calcula o número de diárias entre checkIn (inclusivo) e checkOut (exclusivo).
 * Retorna 0 ou número negativo se checkOut <= checkIn, ou null se alguma data for inválida.
 */
export function calculateNights(
  checkIn: ISODateString,
  checkOut: ISODateString,
): number | null {
  const start = toUtcDayNumber(checkIn);
  const end = toUtcDayNumber(checkOut);
  if (start === null || end === null) return null;
  return end - start;
}

/**
 * Lista cada noite ocupada no intervalo [checkIn, checkOut).
 * A data de saída (checkOut) é exclusiva.
 */
export function enumerateStayNights(
  checkIn: ISODateString,
  checkOut: ISODateString,
): ISODateString[] {
  const nights = calculateNights(checkIn, checkOut);
  if (nights === null || nights <= 0) return [];

  const result: ISODateString[] = [];
  for (let i = 0; i < nights; i += 1) {
    result.push(addDays(checkIn, i));
  }
  return result;
}

/**
 * Verifica se um intervalo [checkIn, checkOut) sobrepõe algum período bloqueado [startDate, endDate).
 * Como a saída é exclusiva, períodos consecutivos (ex.: 10->12 e 12->14) NÃO se sobrepõem.
 */
export function findOverlappingBlockedPeriod(
  checkIn: ISODateString,
  checkOut: ISODateString,
  blockedPeriods: BlockedPeriod[],
): BlockedPeriod | undefined {
  const stayStart = toUtcDayNumber(checkIn);
  const stayEnd = toUtcDayNumber(checkOut);
  if (stayStart === null || stayEnd === null || stayEnd <= stayStart) {
    return undefined;
  }

  return blockedPeriods.find((period) => {
    const blockStart = toUtcDayNumber(period.startDate);
    const blockEnd = toUtcDayNumber(period.endDate);
    if (blockStart === null || blockEnd === null || blockEnd <= blockStart) {
      return false;
    }
    // Sobreposição de intervalos semiabertos [stayStart, stayEnd) e [blockStart, blockEnd)
    return stayStart < blockEnd && blockStart < stayEnd;
  });
}

export function hasBlockedPeriodOverlap(
  checkIn: ISODateString,
  checkOut: ISODateString,
  blockedPeriods: BlockedPeriod[],
): boolean {
  return findOverlappingBlockedPeriod(checkIn, checkOut, blockedPeriods) !== undefined;
}

/**
 * Valida uma solicitação de intervalo de hospedagem.
 */
export function validateStayRange(
  input: Pick<BookingInquiryInput, 'checkIn' | 'checkOut' | 'adults'>,
  config: Pick<BookingPricingConfig, 'minimumNights' | 'blockedPeriods'>,
  todayStr: ISODateString = getTodayInSaoPaulo(),
): BookingValidationResult {
  const errors: BookingValidationErrorCode[] = [];

  const checkInValid = isValidISODate(input.checkIn);
  const checkOutValid = isValidISODate(input.checkOut);

  if (!checkInValid) errors.push('INVALID_CHECK_IN');
  if (!checkOutValid) errors.push('INVALID_CHECK_OUT');

  if (!Number.isInteger(input.adults) || input.adults < 1) {
    errors.push('INVALID_GUESTS');
  }

  if (!checkInValid || !checkOutValid) {
    return { valid: false, nights: 0, errors };
  }

  if (isPastDate(input.checkIn, todayStr)) {
    errors.push('PAST_DATE');
  }

  const nights = calculateNights(input.checkIn, input.checkOut) ?? 0;

  if (nights === 0) {
    errors.push('SAME_DAY');
  } else if (nights < 0) {
    errors.push('CHECK_OUT_BEFORE_CHECK_IN');
  }

  if (
    nights > 0 &&
    config.minimumNights !== null &&
    nights < config.minimumNights
  ) {
    errors.push('BELOW_MINIMUM_NIGHTS');
  }

  const overlappingBlock =
    nights > 0
      ? findOverlappingBlockedPeriod(
          input.checkIn,
          input.checkOut,
          config.blockedPeriods,
        )
      : undefined;

  if (overlappingBlock) {
    errors.push('BLOCKED_PERIOD_OVERLAP');
  }

  return {
    valid: errors.length === 0,
    nights: Math.max(0, nights),
    errors,
    overlappingBlock,
  };
}

/**
 * Formata uma data YYYY-MM-DD em português brasileiro (ex.: "24/12/2026").
 */
export function formatDatePtBr(dateStr: ISODateString): string {
  const parts = parseISODate(dateStr);
  if (!parts) return dateStr;

  const d = String(parts.day).padStart(2, '0');
  const m = String(parts.month).padStart(2, '0');
  return `${d}/${m}/${parts.year}`;
}

/**
 * Formata uma data YYYY-MM-DD por extenso curto em pt-BR (ex.: "24 de dez. de 2026").
 */
export function formatDateLongPtBr(dateStr: ISODateString): string {
  const parts = parseISODate(dateStr);
  if (!parts) return dateStr;

  // Meio-dia UTC garante que o fuso America/Sao_Paulo (-03:00) nunca recue o dia
  const safeDate = new Date(Date.UTC(parts.year, parts.month - 1, parts.day, 12, 0, 0));
  return new Intl.DateTimeFormat('pt-BR', {
    timeZone: SAO_PAULO_TIMEZONE,
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(safeDate);
}

/**
 * Formata uma data YYYY-MM-DD por extenso completo em pt-BR (ex.: "15 de janeiro de 2027").
 */
export function formatDateFullPtBr(dateStr: ISODateString): string {
  const parts = parseISODate(dateStr);
  if (!parts) return dateStr;

  const safeDate = new Date(Date.UTC(parts.year, parts.month - 1, parts.day, 12, 0, 0));
  return new Intl.DateTimeFormat('pt-BR', {
    timeZone: SAO_PAULO_TIMEZONE,
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(safeDate);
}

/**
 * Converte uma string YYYY-MM-DD para um Date local ao meio-dia (evita desvios de fuso/horário de verão).
 */
export function isoDateToLocalDate(dateStr: ISODateString): Date | undefined {
  const parts = parseISODate(dateStr);
  if (!parts) return undefined;
  return new Date(parts.year, parts.month - 1, parts.day, 12, 0, 0, 0);
}

/**
 * Converte um Date do calendário para YYYY-MM-DD sem conversão UTC.
 */
export function localDateToISODate(date: Date): ISODateString {
  return formatISODate({
    year: date.getFullYear(),
    month: date.getMonth() + 1,
    day: date.getDate(),
  });
}
