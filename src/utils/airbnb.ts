import { SITE_CONFIG } from '../config/site';
import type { ISODateString } from '../types/booking';
import { calculateNights, isValidISODate } from './dates';

export interface BuildAirbnbUrlOptions {
  checkIn?: ISODateString | null;
  checkOut?: ISODateString | null;
  adults?: number;
}

/**
 * Gera a URL oficial do anúncio do Chalé JK no Airbnb.
 * Quando houver um intervalo válido de entrada e saída, adiciona
 * `check_in=AAAA-MM-DD`, `check_out=AAAA-MM-DD` e `adults=2` via URL/URLSearchParams.
 */
export function buildAirbnbUrl(options: BuildAirbnbUrlOptions = {}): string {
  const url = new URL(SITE_CONFIG.bookingChannels.airbnbUrl);
  const { checkIn, checkOut, adults = 2 } = options;

  if (
    checkIn &&
    checkOut &&
    isValidISODate(checkIn) &&
    isValidISODate(checkOut)
  ) {
    const nights = calculateNights(checkIn, checkOut);
    if (nights !== null && nights > 0) {
      url.searchParams.set('check_in', checkIn);
      url.searchParams.set('check_out', checkOut);
      url.searchParams.set('adults', String(adults));
    }
  }

  return url.toString();
}
