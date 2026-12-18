import { RatesBlobSchema, type RatesBlob } from '@nairarate/shared';
import { config } from '../config';

export type FetchRatesResult =
  | { status: 'not-modified' }
  | { status: 'ok'; blob: RatesBlob; etag: string | null };

export type RatesErrorCode = 'offline' | 'timeout' | 'rate-limited' | 'server' | 'invalid';

export class RatesError extends Error {
  constructor(readonly code: RatesErrorCode) {
    super(code);
  }
}

/** GET /rates with ETag revalidation. The response is validated, never trusted blindly. */
export async function fetchRates(etag: string | null): Promise<FetchRatesResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), config.requestTimeoutMs);
  let res: Response;
  try {
    res = await fetch(`${config.apiUrl}/rates`, {
      headers: { accept: 'application/json', ...(etag ? { 'if-none-match': etag } : {}) },
      signal: controller.signal,
    });
  } catch {
    throw new RatesError(controller.signal.aborted ? 'timeout' : 'offline');
  } finally {
    clearTimeout(timer);
  }

  if (res.status === 304) return { status: 'not-modified' };
  if (res.status === 429) throw new RatesError('rate-limited');
  if (!res.ok) throw new RatesError('server');

  const parsed = RatesBlobSchema.safeParse(await res.json().catch(() => null));
  if (!parsed.success) throw new RatesError('invalid');
  return { status: 'ok', blob: parsed.data, etag: res.headers.get('etag') };
}
