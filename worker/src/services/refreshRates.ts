import type { Env } from '../env';
import { errorCode } from '../lib/errors';
import { log } from '../lib/logger';
import { fetchCbn } from '../sources/cbn';
import { fetchCross } from '../sources/crossRates';
import { fetchMansa } from '../sources/mansa';
import { RatesRepo } from '../storage/ratesRepo';
import { buildRates, type Settled } from './ratesBuilder';

async function settle<T>(source: string, task: Promise<T>): Promise<Settled<T>> {
  try {
    return { ok: true, data: await task };
  } catch (err) {
    const code = errorCode(err);
    log('warn', 'source.failed', { source, code });
    return { ok: false, errorCode: code };
  }
}

/** Cron entry point: fetch all sources in parallel, merge, persist. */
export async function refreshRates(env: Env, now = new Date()): Promise<void> {
  const repo = new RatesRepo(env.RATES_KV);
  const [cbn, parallel, cross, previous, pending] = await Promise.all([
    settle('cbn', fetchCbn()),
    settle('parallel', fetchMansa(env.MANSA_API_KEY)),
    settle('cross', fetchCross()),
    repo.get(),
    repo.getPending(),
  ]);

  const result = buildRates({ now, cbn, parallel, cross, previous, pending });
  for (const w of result.warnings) {
    log('warn', 'rate.quarantined', {
      field: w.key,
      previous: w.previous,
      candidate: w.candidate,
      changePct: Math.round(w.change * 1000) / 10,
      confirmations: w.count,
    });
  }

  const count = Object.keys(result.blob.currencies).length;
  if (count === 0) {
    log('error', 'refresh.empty', { cbn: cbn.ok, parallel: parallel.ok, cross: cross.ok });
    return; // never overwrite good data with an empty blob
  }

  const etag = await repo.put(result.blob);
  await repo.putPending(result.pending);
  log('info', 'refresh.done', { currencies: count, etag, cbn: cbn.ok, parallel: parallel.ok, cross: cross.ok });
}
