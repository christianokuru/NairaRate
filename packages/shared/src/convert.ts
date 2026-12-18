import { isValidRate } from './crossRate';
import type { CurrencyRate } from './schema';

export type Direction = 'NGN_TO_FX' | 'FX_TO_NGN';
export type RateMode = 'official' | 'blackBuy' | 'blackSell';

/**
 * Convert an amount using a rate expressed as NGN per 1 unit of FX.
 * Returns null for invalid input (negative, NaN, missing rate).
 */
export function convert(amount: number, ngnPerUnit: number | null, direction: Direction): number | null {
  if (!Number.isFinite(amount) || amount < 0 || !isValidRate(ngnPerUnit)) return null;
  return direction === 'FX_TO_NGN' ? amount * ngnPerUnit : amount / ngnPerUnit;
}

export function pickRate(rate: CurrencyRate, mode: RateMode): number | null {
  return rate[mode];
}

/**
 * Which parallel-market side applies to a trade:
 *  - you hold FX and want NGN → the dealer buys from you → blackBuy
 *  - you hold NGN and want FX → the dealer sells to you → blackSell
 */
export function blackSideFor(direction: Direction): Extract<RateMode, 'blackBuy' | 'blackSell'> {
  return direction === 'FX_TO_NGN' ? 'blackBuy' : 'blackSell';
}

/** Parse user-typed amounts like "1,250.50". Returns null when not a number. */
export function parseAmount(input: string): number | null {
  const cleaned = input.replace(/[,\s₦]/g, '');
  if (cleaned === '' || !/^\d*\.?\d*$/.test(cleaned) || cleaned === '.') return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}
