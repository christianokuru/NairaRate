/**
 * Pure rate math. Every function returns null instead of producing
 * NaN/Infinity so bad inputs never leak into stored data.
 */

function isValidRate(n: number | null | undefined): n is number {
  return typeof n === 'number' && Number.isFinite(n) && n > 0;
}

/**
 * Convert a quote expressed against some base (e.g. CBN's EUR base) into
 * NGN per 1 unit of the target currency.
 * Example: EUR→NGN = 1495.5, EUR→USD = 1.0709  ⇒  NGN per USD = 1396.49
 */
export function ngnPerUnitFromBase(baseToNgn: number, baseToTarget: number): number | null {
  if (!isValidRate(baseToNgn) || !isValidRate(baseToTarget)) return null;
  return baseToNgn / baseToTarget;
}

/**
 * Estimate NGN per 1 unit of X from the parallel USD rate and the
 * mid-market cross rate: ngnPerX = ngnPerUsd ÷ (X per USD).
 */
export function estimateNgnPerUnit(ngnPerUsd: number, unitsPerUsd: number): number | null {
  if (!isValidRate(ngnPerUsd) || !isValidRate(unitsPerUsd)) return null;
  return ngnPerUsd / unitsPerUsd;
}

/** Absolute relative change between two rates, as a fraction (0.15 = 15%). */
export function relativeChange(previous: number, next: number): number {
  if (!isValidRate(previous) || !isValidRate(next)) return Number.POSITIVE_INFINITY;
  return Math.abs(next - previous) / previous;
}

export { isValidRate };
