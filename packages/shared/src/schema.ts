import { z } from 'zod';

/** ISO 4217 code: three uppercase letters. */
export const CurrencyCodeSchema = z.string().regex(/^[A-Z]{3}$/);

/** Positive, finite rate. Rejects 0, negatives, NaN and Infinity. */
export const RateSchema = z.number().finite().positive();

export const SourceIdSchema = z.enum(['cbn', 'parallel', 'cross']);
export type SourceId = z.infer<typeof SourceIdSchema>;

export const SourceStatusSchema = z.object({
  ok: z.boolean(),
  stale: z.boolean(),
  /** Last time this source returned valid data (ISO). */
  lastSuccessAt: z.string().datetime().nullable(),
  /** Timestamp the provider reports for its data (ISO date or datetime). */
  asOf: z.string().nullable(),
  /** Short machine code only, never upstream bodies. */
  errorCode: z.string().max(64).optional(),
});
export type SourceStatus = z.infer<typeof SourceStatusSchema>;

/** All rates are NGN per 1 unit of the currency. */
export const CurrencyRateSchema = z.object({
  code: CurrencyCodeSchema,
  name: z.string(),
  /** Units of this currency per 1 USD (mid-market). */
  usdRate: RateSchema,
  /** CBN official rate; null when CBN does not publish this currency. */
  official: RateSchema.nullable(),
  /** Parallel market: what a dealer pays you for 1 unit (you sell). */
  blackBuy: RateSchema.nullable(),
  /** Parallel market: what a dealer charges you for 1 unit (you buy). */
  blackSell: RateSchema.nullable(),
  /** True when black-market values are derived from USD via cross rates. */
  estimate: z.boolean(),
  /** True when any value is held from a previous run. */
  stale: z.boolean(),
});
export type CurrencyRate = z.infer<typeof CurrencyRateSchema>;

export const RatesBlobSchema = z.object({
  version: z.literal(1),
  updatedAt: z.string().datetime(),
  base: z.literal('NGN'),
  sources: z.record(SourceIdSchema, SourceStatusSchema),
  currencies: z.record(CurrencyCodeSchema, CurrencyRateSchema),
});
export type RatesBlob = z.infer<typeof RatesBlobSchema>;

export const HealthSchema = z.object({
  status: z.enum(['ok', 'degraded', 'down']),
  updatedAt: z.string().nullable(),
  ageMinutes: z.number().nullable(),
  sources: z.record(SourceIdSchema, SourceStatusSchema).nullable(),
});
export type Health = z.infer<typeof HealthSchema>;
