import { relativeChange } from '@nairarate/shared';
import { SANITY } from '../config';

export interface PendingMove {
  value: number;
  count: number;
  since: string;
}
export type PendingMap = Record<string, PendingMove>;

export interface GateResult {
  value: number | null;
  /** True when the returned value is carried over from the previous run. */
  held: boolean;
  /** Set when a big move was quarantined this run. */
  warning?: { key: string; previous: number; candidate: number; change: number; count: number };
}

const PENDING_TTL_MS = 6 * 60 * 60 * 1000;

/**
 * Decides whether a freshly fetched value replaces the stored one.
 * - No fresh value → keep the previous one (held/stale).
 * - Move ≤ 15% → accept.
 * - Move > 15% → quarantine; accept only after N consecutive runs agree.
 *   (A permanent freeze would lock the app on wrong rates after a real devaluation.)
 */
export class SanityGate {
  readonly pending: PendingMap;
  private readonly touched = new Set<string>();

  constructor(
    previousPending: PendingMap,
    private readonly now: Date,
  ) {
    this.pending = { ...previousPending };
  }

  check(key: string, previous: number | null, fresh: number | null): GateResult {
    if (fresh === null) return { value: previous, held: previous !== null };
    this.touched.add(key);
    if (previous === null) return this.accept(key, fresh);

    const change = relativeChange(previous, fresh);
    if (change <= SANITY.maxChange) return this.accept(key, fresh);

    const existing = this.pending[key];
    const sameMove = existing !== undefined && relativeChange(existing.value, fresh) <= SANITY.confirmTolerance;
    const count = sameMove ? existing.count + 1 : 1;
    if (count >= SANITY.confirmRuns) return this.accept(key, fresh);

    this.pending[key] = {
      value: fresh,
      count,
      since: sameMove ? existing.since : this.now.toISOString(),
    };
    return { value: previous, held: true, warning: { key, previous, candidate: fresh, change, count } };
  }

  /** Drops quarantine entries that were not seen for a long time. */
  finalize(): PendingMap {
    const cutoff = this.now.getTime() - PENDING_TTL_MS;
    for (const [key, move] of Object.entries(this.pending)) {
      if (!this.touched.has(key) && Date.parse(move.since) < cutoff) delete this.pending[key];
    }
    return this.pending;
  }

  private accept(key: string, value: number): GateResult {
    delete this.pending[key];
    return { value, held: false };
  }
}
