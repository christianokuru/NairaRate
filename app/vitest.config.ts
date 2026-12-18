import { defineConfig } from 'vitest/config';

// Only pure TS (tokens, utils, hooks logic) is unit-tested here; no RN runtime.
export default defineConfig({ test: { include: ['src/**/__tests__/**/*.test.ts'] } });
