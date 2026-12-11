// rstest.config.ts: unit, property and component tests in happy-dom (packages/** and src/**).
import { pluginReact } from '@rsbuild/plugin-react';
import { defineConfig } from '@rstest/core';

export default defineConfig({
  name: 'unit',
  globals: true,
  passWithNoTests: false,
  testEnvironment: 'happy-dom',
  include: ['packages/**/*.test.ts', 'src/**/*.test.ts', 'src/**/*.test.tsx'],
  plugins: [pluginReact()],
});
