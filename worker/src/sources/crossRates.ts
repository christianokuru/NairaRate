import { isSupportedCurrency } from '@nairarate/shared';
import { z } from 'zod';
import { SOURCE_URLS } from '../config';
import { SourceError } from '../lib/errors';
import { fetchJson, type FetchJsonOptions } from '../lib/fetchJson';
import type { CrossData } from './types';

/** fawazahmed0 currency-api: { date, usd: { eur: 0.93, btc: ..., ... } }. Verified 2026-12-18. */
const CrossResponseSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  usd: z.record(z.string(), z.unknown()),
});

const MIN_CURRENCIES = 100;

export function parseCross(json: unknown): CrossData {
  const { date, usd } = CrossResponseSchema.parse(json);
  const usdRates: Record<string, number> = {};
  for (const [rawCode, value] of Object.entries(usd)) {
    const code = rawCode.toUpperCase();
    if (!isSupportedCurrency(code)) continue; // drops crypto and retired codes
    if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) continue;
    usdRates[code] = value;
  }
  if (Object.keys(usdRates).length < MIN_CURRENCIES) throw new SourceError('CROSS_TOO_FEW');
  if (Math.abs((usdRates.USD ?? 0) - 1) > 1e-6) throw new SourceError('CROSS_BAD_USD');
  if (!usdRates.NGN) throw new SourceError('CROSS_NO_NGN');
  return { asOf: date, usdRates };
}

/** Tries the jsDelivr CDN first, then the Cloudflare Pages mirror. */
export async function fetchCross(opts?: FetchJsonOptions): Promise<CrossData> {
  let lastError: unknown = new SourceError('UNKNOWN');
  for (const url of SOURCE_URLS.cross) {
    try {
      return parseCross(await fetchJson(url, opts));
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError;
}
