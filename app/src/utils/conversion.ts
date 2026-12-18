import { blackSideFor, convert, type CurrencyRate, type Direction } from '@nairarate/shared';
import type { ConverterMode } from '../services/preferences';

export type Unavailable = 'no-rates' | 'no-official' | 'no-black';

export interface ConversionView {
  fromCode: string;
  toCode: string;
  /** Converted amount in `toCode`, null when unavailable or no amount typed. */
  result: number | null;
  unavailable: Unavailable | null;
  /** Rate actually used (NGN per 1 unit). */
  rateUsed: number | null;
  /** Black market only: both dealer quotes, for display. */
  buy: number | null;
  sell: number | null;
  /** Which dealer side `result` used. */
  side: 'buy' | 'sell' | null;
  estimate: boolean;
  stale: boolean;
}

/**
 * Turns the current inputs into everything the converter screen displays.
 * Pure: no React, no storage. Keeps logic out of the screen.
 */
export function buildConversion(
  rate: CurrencyRate | undefined,
  currency: string,
  amount: number | null,
  direction: Direction,
  mode: ConverterMode,
): ConversionView {
  const fromCode = direction === 'FX_TO_NGN' ? currency : 'NGN';
  const toCode = direction === 'FX_TO_NGN' ? 'NGN' : currency;
  const base: ConversionView = {
    fromCode, toCode, result: null, unavailable: null, rateUsed: null,
    buy: null, sell: null, side: null, estimate: false, stale: false,
  };
  if (!rate) return { ...base, unavailable: 'no-rates' };

  if (mode === 'official') {
    if (rate.official === null) return { ...base, unavailable: 'no-official', stale: rate.stale };
    return {
      ...base,
      rateUsed: rate.official,
      result: amount === null ? null : convert(amount, rate.official, direction),
      stale: rate.stale,
    };
  }

  if (rate.blackBuy === null || rate.blackSell === null) {
    return { ...base, unavailable: 'no-black', stale: rate.stale };
  }
  const sideKey = blackSideFor(direction);
  const rateUsed = rate[sideKey];
  return {
    ...base,
    rateUsed,
    result: amount === null ? null : convert(amount, rateUsed, direction),
    buy: rate.blackBuy,
    sell: rate.blackSell,
    side: sideKey === 'blackBuy' ? 'buy' : 'sell',
    estimate: rate.estimate,
    stale: rate.stale,
  };
}
