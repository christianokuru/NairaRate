import { app } from './app';
import type { Env } from './env';
import { refreshRates } from './services/refreshRates';

export default {
  fetch: app.fetch,
  scheduled(_controller, env, ctx) {
    ctx.waitUntil(refreshRates(env));
  },
} satisfies ExportedHandler<Env>;
