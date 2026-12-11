// rstest.config.federation.ts: the built containers against RFC-001 (tests/*.federation.test.ts). Runs after
// `bun run build`, in Node: it reads dist/, it doesn't rebuild.
import { defineConfig } from '@rstest/core';

export default defineConfig({
  name: 'federation',
  globals: true,
  passWithNoTests: false,
  testEnvironment: 'node',
  include: ['tests/**/*.federation.test.ts'],
});
