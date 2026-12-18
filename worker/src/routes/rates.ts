import { Hono } from 'hono';
import { HTTP } from '../config';
import type { AppEnv } from '../env';
import { etagMatches } from '../lib/etag';
import { RatesRepo } from '../storage/ratesRepo';

export const ratesRoute = new Hono<AppEnv>().get('/', async (c) => {
  const raw = await new RatesRepo(c.env.RATES_KV).getRaw();
  if (!raw) return c.json({ error: 'rates_unavailable' }, 503, { 'Retry-After': '300' });

  const headers = { ETag: `"${raw.etag}"`, 'Cache-Control': HTTP.cacheControl, Vary: 'Origin' };
  if (etagMatches(c.req.header('if-none-match'), raw.etag)) {
    return c.body(null, 304, headers);
  }
  return c.body(raw.body, 200, { ...headers, 'Content-Type': 'application/json; charset=utf-8' });
});
