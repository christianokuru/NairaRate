import { RatesBlobSchema, type RatesBlob } from '@nairarate/shared';
import { z } from 'zod';
import { HTTP, KV_KEYS } from '../config';
import { sha256Hex } from '../lib/hash';
import { log } from '../lib/logger';
import type { PendingMap } from '../services/sanityGate';

interface BlobMeta {
  etag: string;
}

const PendingSchema = z.record(
  z.string(),
  z.object({ value: z.number().positive(), count: z.number().int().positive(), since: z.string() }),
);

export class RatesRepo {
  constructor(private readonly kv: KVNamespace) {}

  /** Raw JSON + ETag for the HTTP path: no parse/re-serialize on reads. */
  async getRaw(): Promise<{ body: string; etag: string } | null> {
    const { value, metadata } = await this.kv.getWithMetadata<BlobMeta>(KV_KEYS.rates, {
      type: 'text',
      cacheTtl: HTTP.kvCacheTtlSeconds,
    });
    if (value === null) return null;
    return { body: value, etag: metadata?.etag ?? (await sha256Hex(value)) };
  }

  /** Parsed + validated blob for the cron path. Corrupt data is treated as missing. */
  async get(): Promise<RatesBlob | null> {
    const raw = await this.kv.get(KV_KEYS.rates, 'text');
    if (raw === null) return null;
    const parsed = RatesBlobSchema.safeParse(safeJson(raw));
    if (!parsed.success) {
      log('error', 'kv.rates.corrupt');
      return null;
    }
    return parsed.data;
  }

  async put(blob: RatesBlob): Promise<string> {
    const body = JSON.stringify(blob);
    const etag = await sha256Hex(body);
    await this.kv.put(KV_KEYS.rates, body, { metadata: { etag } satisfies BlobMeta });
    return etag;
  }

  async getPending(): Promise<PendingMap> {
    const raw = await this.kv.get(KV_KEYS.pending, 'text');
    if (raw === null) return {};
    const parsed = PendingSchema.safeParse(safeJson(raw));
    return parsed.success ? parsed.data : {};
  }

  async putPending(pending: PendingMap): Promise<void> {
    if (Object.keys(pending).length === 0) {
      await this.kv.delete(KV_KEYS.pending);
      return;
    }
    await this.kv.put(KV_KEYS.pending, JSON.stringify(pending));
  }
}

function safeJson(raw: string): unknown {
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
}
