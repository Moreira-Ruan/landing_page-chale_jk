import ical from 'node-ical';
import { addDays, compareISODates, formatISODate } from '../src/utils/dates.js';

export interface SanitizedBlockedPeriod {
  startDate: string;
  endDate: string;
}

const SAO_PAULO_TIMEZONE = 'America/Sao_Paulo';

function formatDateInSaoPaulo(date: Date): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: SAO_PAULO_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(date);
}

function formatDateOnlyLocal(date: Date): string {
  return formatISODate({
    year: date.getFullYear(),
    month: date.getMonth() + 1,
    day: date.getDate(),
  });
}

function normalizeEventDate(
  date: Date,
  datetype?: 'date' | 'date-time',
): string {
  const isDateOnly =
    datetype === 'date' ||
    Boolean((date as Date & { dateOnly?: boolean }).dateOnly);

  if (isDateOnly) {
    return formatDateOnlyLocal(date);
  }
  return formatDateInSaoPaulo(date);
}

/**
 * Normaliza, deduplica e mescla intervalos semiabertos [startDate, endDate)
 * consecutivos ou sobrepostos, eliminando metadados originais.
 */
export function mergeBlockedPeriods(
  periods: SanitizedBlockedPeriod[],
): SanitizedBlockedPeriod[] {
  if (periods.length === 0) return [];

  const sorted = [...periods].sort((a, b) => {
    const startCmp = compareISODates(a.startDate, b.startDate);
    if (startCmp !== 0) return startCmp;
    return compareISODates(a.endDate, b.endDate);
  });

  const merged: SanitizedBlockedPeriod[] = [{ ...sorted[0] }];
  for (let i = 1; i < sorted.length; i++) {
    const current = sorted[i];
    const last = merged[merged.length - 1];
    if (compareISODates(current.startDate, last.endDate) <= 0) {
      if (compareISODates(current.endDate, last.endDate) > 0) {
        last.endDate = current.endDate;
      }
    } else {
      merged.push({ ...current });
    }
  }
  return merged;
}

/**
 * Interpreta um conteúdo iCalendar (.ics) de forma conservadora e retorna
 * exclusivamente intervalos semiabertos [startDate, endDate) sem dados privados.
 */
export function parseICalendar(icsText: string): SanitizedBlockedPeriod[] {
  const trimmed = icsText.trim();
  if (!trimmed) {
    throw new Error('Conteúdo iCalendar vazio.');
  }

  // Rejeita respostas HTML (ex.: página de erro/login/bloqueio) para nunca tratar como calendário vazio
  if (/^<!doctype|<html[\s>]|<head[\s>]|<body[\s>]/i.test(trimmed)) {
    throw new Error('Resposta HTML recebida em vez de iCalendar.');
  }

  if (
    !trimmed.includes('BEGIN:VCALENDAR') ||
    !trimmed.includes('END:VCALENDAR')
  ) {
    throw new Error('Estrutura VCALENDAR ausente ou malformada.');
  }

  const parsed = ical.sync.parseICS(trimmed);
  const rawPeriods: SanitizedBlockedPeriod[] = [];

  for (const key of Object.keys(parsed)) {
    const entry = parsed[key];
    if (!entry || entry.type !== 'VEVENT') continue;

    // Ignora eventos cancelados ou explicitamente transparentes (livres)
    if (entry.status && entry.status.toUpperCase() === 'CANCELLED') {
      continue;
    }
    if (entry.transparency && entry.transparency.toUpperCase() === 'TRANSPARENT') {
      continue;
    }

    if (!(entry.start instanceof Date) || Number.isNaN(entry.start.getTime())) {
      throw new Error('Evento iCalendar com data inicial inválida.');
    }

    const startDate = normalizeEventDate(entry.start, entry.datetype);

    let endDate: string;
    if (entry.end instanceof Date && !Number.isNaN(entry.end.getTime())) {
      endDate = normalizeEventDate(entry.end, entry.datetype);
      const cmp = compareISODates(endDate, startDate);
      if (cmp < 0) {
        throw new Error('Evento iCalendar com data final anterior à inicial.');
      }
      if (cmp === 0) {
        // Evento pontual sem duração noturna (DTSTART == DTEND): não bloqueia noite inteira
        continue;
      }
    } else {
      endDate = addDays(startDate, 1);
    }

    rawPeriods.push({ startDate, endDate });
  }

  return mergeBlockedPeriods(rawPeriods);
}
