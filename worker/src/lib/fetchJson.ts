import { FETCH } from '../config';
import { SourceError } from './errors';

export interface FetchJsonOptions {
  headers?: Record<string, string>;
  timeoutMs?: number;
  retries?: number;
  maxBytes?: number;
  /** Injected for tests. */
  fetchImpl?: typeof fetch;
  sleep?: (ms: number) => Promise<void>;
}

const defaultSleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

async function attempt(url: string, opts: Required<Omit<FetchJsonOptions, 'sleep'>>): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), opts.timeoutMs);
  try {
    const res = await opts.fetchImpl(url, {
      headers: { accept: 'application/json', 'user-agent': 'NairaRate/1.0', ...opts.headers },
      signal: controller.signal,
    });
    if (!res.ok) {
      const retryable = res.status >= 500 || res.status === 429;
      throw new SourceError(`HTTP_${res.status}`, retryable);
    }
    const text = await res.text();
    if (text.length > opts.maxBytes) throw new SourceError('TOO_LARGE');
    try {
      return JSON.parse(text) as unknown;
    } catch {
      throw new SourceError('INVALID_JSON');
    }
  } catch (err) {
    if (err instanceof SourceError) throw err;
    if (controller.signal.aborted) throw new SourceError('TIMEOUT', true);
    throw new SourceError('NETWORK', true);
  } finally {
    clearTimeout(timer);
  }
}

/** GET JSON with timeout, size cap and exponential backoff on transient errors. */
export async function fetchJson(url: string, options: FetchJsonOptions = {}): Promise<unknown> {
  const opts = {
    headers: options.headers ?? {},
    timeoutMs: options.timeoutMs ?? FETCH.timeoutMs,
    retries: options.retries ?? FETCH.retries,
    maxBytes: options.maxBytes ?? FETCH.maxBytes,
    fetchImpl: options.fetchImpl ?? fetch,
  };
  const sleep = options.sleep ?? defaultSleep;
  let lastError: SourceError = new SourceError('UNKNOWN');
  for (let i = 0; i <= opts.retries; i++) {
    try {
      return await attempt(url, opts);
    } catch (err) {
      lastError = err as SourceError;
      if (!lastError.retryable || i === opts.retries) break;
      await sleep(400 * 2 ** i + Math.random() * 200);
    }
  }
  throw lastError;
}
