import { cors } from 'hono/cors';
import type { MiddlewareHandler } from 'hono';
import type { AppEnv } from '../env';

/**
 * Restrictive CORS: GET/HEAD only, explicit origin allowlist, no credentials.
 * Native apps send no Origin header and are unaffected.
 */
export const corsPolicy: MiddlewareHandler<AppEnv> = (c, next) => {
  const allowed = new Set(
    c.env.ALLOWED_ORIGINS.split(',')
      .map((o) => o.trim())
      .filter(Boolean),
  );
  return cors({
    origin: (origin) => (allowed.has(origin) ? origin : null),
    allowMethods: ['GET', 'HEAD', 'OPTIONS'],
    allowHeaders: ['If-None-Match'],
    exposeHeaders: ['ETag'],
    maxAge: 86_400,
    credentials: false,
  })(c, next);
};
