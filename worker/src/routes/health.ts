import type { Health } from '@nairarate/shared';
import { Hono } from 'hono';
import { HEALTH } from '../config';
import type { AppEnv } from '../env';
import { RatesRepo } from '../storage/ratesRepo';

export const healthRoute = new Hono<AppEnv>().get('/', async (c) => {
  const blob = await new RatesRepo(c.env.RATES_KV).get();
  c.header('Cache-Control', 'no-store');
  if (!blob) {
    return c.json<Health>({ status: 'down', updatedAt: null, ageMinutes: null, sources: null }, 503);
  }
  const ageMinutes = Math.round((Date.now() - Date.parse(blob.updatedAt)) / 60_000);
  const anyStale = Object.values(blob.sources).some((s) => !s.ok);
  const status: Health['status'] =
    ageMinutes > HEALTH.downAfterMin ? 'down' : anyStale || ageMinutes > HEALTH.degradedAfterMin ? 'degraded' : 'ok';
  return c.json<Health>({ status, updatedAt: blob.updatedAt, ageMinutes, sources: blob.sources }, status === 'down' ? 503 : 200);
});
