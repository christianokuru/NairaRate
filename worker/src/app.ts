import { Hono } from 'hono';
import type { AppEnv } from './env';
import { log } from './lib/logger';
import { corsPolicy } from './middleware/cors';
import { rateLimit } from './middleware/rateLimit';
import { securityHeaders } from './middleware/securityHeaders';
import { healthRoute } from './routes/health';
import { ratesRoute } from './routes/rates';

export const app = new Hono<AppEnv>()
  .use('*', securityHeaders)
  .use('*', corsPolicy)
  .use('*', rateLimit)
  .route('/rates', ratesRoute)
  .route('/health', healthRoute);

app.notFound((c) => c.json({ error: 'not_found' }, 404));
app.onError((err, c) => {
  log('error', 'http.unhandled', { name: err.name, path: new URL(c.req.url).pathname });
  return c.json({ error: 'internal' }, 500);
});
