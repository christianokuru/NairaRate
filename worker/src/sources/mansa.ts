import { RateSchema } from '@nairarate/shared';
import { z } from 'zod';
import { SOURCE_URLS } from '../config';
import { SourceError } from '../lib/errors';
import { fetchJson, type FetchJsonOptions } from '../lib/fetchJson';
import type { ParallelData } from './types';

/** Mansa consensus block. Only the fields we use are validated. Verified 2026-12-18. */
const MansaResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    currency: z.literal('NGN'),
    consensus: z.object({
      parallel_buy: RateSchema,
      parallel_sell: RateSchema,
      confidence: z.string(),
      crossed: z.boolean(),
      as_of: z.string(),
    }),
  }),
});

export function parseMansa(json: unknown): ParallelData {
  const { consensus } = MansaResponseSchema.parse(json).data;
  if (consensus.confidence !== 'ok') throw new SourceError('MANSA_LOW_CONFIDENCE');
  if (consensus.crossed || consensus.parallel_buy > consensus.parallel_sell) {
    throw new SourceError('MANSA_CROSSED');
  }
  return { asOf: consensus.as_of, buy: consensus.parallel_buy, sell: consensus.parallel_sell };
}

export async function fetchMansa(apiKey: string | undefined, opts?: FetchJsonOptions): Promise<ParallelData> {
  if (!apiKey) throw new SourceError('MISSING_KEY');
  const json = await fetchJson(SOURCE_URLS.mansa, {
    ...opts,
    headers: { ...opts?.headers, authorization: `Bearer ${apiKey}` },
  });
  return parseMansa(json);
}
