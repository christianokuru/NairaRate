import { CurrencyCodeSchema, RateSchema, ngnPerUnitFromBase } from '@nairarate/shared';
import { z } from 'zod';
import { SOURCE_URLS } from '../config';
import { SourceError } from '../lib/errors';
import { fetchJson, type FetchJsonOptions } from '../lib/fetchJson';
import type { CbnData } from './types';

/** Frankfurter CBN provider: [{ date, base: "EUR", quote, rate }]. Verified 2026-12-18. */
const CbnResponseSchema = z
  .array(
    z.object({
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      base: CurrencyCodeSchema,
      quote: CurrencyCodeSchema,
      rate: RateSchema,
    }),
  )
  .min(2)
  .max(100);

export function parseCbn(json: unknown): CbnData {
  const rows = CbnResponseSchema.parse(json);
  const base = rows[0]!.base;
  if (rows.some((r) => r.base !== base)) throw new SourceError('CBN_MIXED_BASE');

  const quotes = new Map(rows.map((r) => [r.quote, r.rate]));
  quotes.set(base, 1);
  const baseToNgn = quotes.get('NGN');
  if (baseToNgn === undefined) throw new SourceError('CBN_NO_NGN');

  const ngnPerUnit: Record<string, number> = {};
  for (const [code, baseToCode] of quotes) {
    if (code === 'NGN') continue;
    const value = ngnPerUnitFromBase(baseToNgn, baseToCode);
    if (value !== null) ngnPerUnit[code] = value;
  }
  const asOf = rows.reduce((max, r) => (r.date > max ? r.date : max), rows[0]!.date);
  return { asOf, ngnPerUnit };
}

export async function fetchCbn(opts?: FetchJsonOptions): Promise<CbnData> {
  return parseCbn(await fetchJson(SOURCE_URLS.cbn, opts));
}
