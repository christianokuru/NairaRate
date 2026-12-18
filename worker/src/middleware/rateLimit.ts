import type { MiddlewareHandler } from 'hono';
import type { AppEnv } from '../env';
import { log } from '../lib/logger';

/** Per-IP limit via the Workers Rate Limiting binding (configured in wrangler.jsonc). */
export const rateLimit: MiddlewareHandler<AppEnv> = async (c, next) => {
  const ip = c.req.header('cf-connecting-ip') ?? 'unknown';
  try {
    const { success } = await c.env.RATE_LIMITER.limit({ key: ip });
    if (!success) {
      c.header('Retry-After', '60');
      return c.json({ error: 'rate_limited' }, 429);
    }
  } catch {
    // Fail open: a limiter outage must not take the public API down.
    log('warn', 'ratelimit.unavailable');
  }
  await next();
};
