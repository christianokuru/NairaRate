import {
  BASE_CURRENCY,
  CURRENCIES,
  estimateNgnPerUnit,
  type CurrencyRate,
  type RatesBlob,
  type SourceId,
  type SourceStatus,
} from '@nairarate/shared';
import type { CbnData, CrossData, ParallelData } from '../sources/types';
import { SanityGate, type GateResult, type PendingMap } from './sanityGate';

export type Settled<T> = { ok: true; data: T } | { ok: false; errorCode: string };

export interface BuildInput {
  now: Date;
  cbn: Settled<CbnData>;
  parallel: Settled<ParallelData>;
  cross: Settled<CrossData>;
  previous: RatesBlob | null;
  pending: PendingMap;
}

export interface BuildOutput {
  blob: RatesBlob;
  pending: PendingMap;
  warnings: NonNullable<GateResult['warning']>[];
}

function sourceStatus(
  settled: Settled<{ asOf: string }>,
  prev: SourceStatus | undefined,
  now: Date,
): SourceStatus {
  if (settled.ok) {
    return { ok: true, stale: false, lastSuccessAt: now.toISOString(), asOf: settled.data.asOf };
  }
  const lastSuccessAt = prev?.lastSuccessAt ?? null;
  return {
    ok: false,
    stale: lastSuccessAt !== null,
    lastSuccessAt,
    asOf: prev?.asOf ?? null,
    errorCode: settled.errorCode,
  };
}

function collectCodes(input: BuildInput): string[] {
  const codes = new Set<string>(Object.keys(input.previous?.currencies ?? {}));
  if (input.cross.ok) Object.keys(input.cross.data.usdRates).forEach((c) => codes.add(c));
  if (input.cbn.ok) Object.keys(input.cbn.data.ngnPerUnit).forEach((c) => codes.add(c));
  codes.delete(BASE_CURRENCY);
  return [...codes].sort();
}

/** Units of X per USD: cross feed first, CBN-derived as a fallback. */
function freshUsdRate(code: string, input: BuildInput): number | null {
  if (input.cross.ok) {
    const v = input.cross.data.usdRates[code];
    if (v !== undefined) return v;
  }
  if (input.cbn.ok) {
    const { ngnPerUnit } = input.cbn.data;
    const ngnPerUsd = ngnPerUnit.USD;
    const ngnPerX = ngnPerUnit[code];
    if (ngnPerUsd && ngnPerX) return ngnPerUsd / ngnPerX;
  }
  return null;
}

/**
 * Pure merge step: combines this run's source results with the previous
 * blob, applies the sanity gate and returns the next blob.
 */
export function buildRates(input: BuildInput): BuildOutput {
  const { now, previous } = input;
  const gate = new SanityGate(input.pending, now);
  const warnings: BuildOutput['warnings'] = [];
  const track = (r: GateResult): GateResult => {
    if (r.warning) warnings.push(r.warning);
    return r;
  };

  // Parallel USD is gated once; every estimate derives from it.
  const prevUsd = previous?.currencies.USD;
  let buy = track(gate.check('USD.blackBuy', prevUsd?.blackBuy ?? null, input.parallel.ok ? input.parallel.data.buy : null));
  let sell = track(gate.check('USD.blackSell', prevUsd?.blackSell ?? null, input.parallel.ok ? input.parallel.data.sell : null));
  if (buy.value !== null && sell.value !== null && buy.value > sell.value) {
    // One side accepted, the other held, and they crossed: keep both previous values.
    buy = { value: prevUsd?.blackBuy ?? null, held: true };
    sell = { value: prevUsd?.blackSell ?? null, held: true };
  }
  const parallelHeld = buy.held || sell.held;

  const currencies: Record<string, CurrencyRate> = {};
  for (const code of collectCodes(input)) {
    const prev = previous?.currencies[code];

    const usd = track(gate.check(`${code}.usdRate`, prev?.usdRate ?? null, freshUsdRate(code, input)));
    if (usd.value === null) continue; // cannot express this currency at all

    // CBN published list but this code is absent → genuinely no official rate.
    const official: GateResult = input.cbn.ok
      ? input.cbn.data.ngnPerUnit[code] === undefined
        ? { value: null, held: false }
        : track(gate.check(`${code}.official`, prev?.official ?? null, input.cbn.data.ngnPerUnit[code] ?? null))
      : { value: prev?.official ?? null, held: (prev?.official ?? null) !== null };

    const isUsd = code === 'USD';
    const blackBuy = isUsd ? buy.value : buy.value === null ? null : estimateNgnPerUnit(buy.value, usd.value);
    const blackSell = isUsd ? sell.value : sell.value === null ? null : estimateNgnPerUnit(sell.value, usd.value);
    const hasBlack = blackBuy !== null || blackSell !== null;

    currencies[code] = {
      code,
      name: CURRENCIES.get(code)?.name ?? code,
      usdRate: usd.value,
      official: official.value,
      blackBuy,
      blackSell,
      estimate: !isUsd && hasBlack,
      stale: usd.held || official.held || (hasBlack && parallelHeld),
    };
  }

  const sources: Record<SourceId, SourceStatus> = {
    cbn: sourceStatus(input.cbn, previous?.sources.cbn, now),
    parallel: sourceStatus(input.parallel, previous?.sources.parallel, now),
    cross: sourceStatus(input.cross, previous?.sources.cross, now),
  };

  return {
    blob: { version: 1, updatedAt: now.toISOString(), base: 'NGN', sources, currencies },
    pending: gate.finalize(),
    warnings,
  };
}
