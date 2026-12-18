/** Normalized output of a source, before merging. */
export interface CbnData {
  asOf: string;
  /** NGN per 1 unit, keyed by ISO code (NGN excluded). */
  ngnPerUnit: Record<string, number>;
}

export interface ParallelData {
  asOf: string;
  /** NGN per USD the dealer pays (you sell USD). */
  buy: number;
  /** NGN per USD the dealer charges (you buy USD). */
  sell: number;
}

export interface CrossData {
  asOf: string;
  /** Units per 1 USD, keyed by ISO code, filtered to supported fiat. */
  usdRates: Record<string, number>;
}
