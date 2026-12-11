// rsbuild.config.ts: the `tickmill_ai` container (./mount, own React) into dist/. The React 19 container builds after
// it (rsbuild.config.react19.ts) into dist/react-19/, so this build's clean step runs first.
import { pluginModuleFederation } from '@module-federation/rsbuild-plugin';
import { defineConfig, type RsbuildConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';

import { assistantFederation } from './module-federation.config';
import pkg from './package.json';

// Every asset is loaded relative to the manifest's own URL, so one build serves from any /v<semver>/ path.
export const base: RsbuildConfig = {
  source: {
    entry: { index: './src/dev.tsx' },
    define: { __RELEASE__: JSON.stringify(pkg.version), __CONTRACT__: JSON.stringify(pkg.contract) },
  },
  html: { title: 'TM Mob trading assistant (concept)' },
  // Dev server only: the pequ.dev dev server (port 3000) may load the remote; nobody else.
  server: { port: 3020, cors: { origin: ['http://localhost:3000', 'http://127.0.0.1:3000'] } },
  // ASCII-escaped bundles: Polish text stays intact whatever charset the host page declares.
  output: { assetPrefix: 'auto', filenameHash: true, legalComments: 'none', charset: 'ascii' },
  performance: { chunkSplit: { strategy: 'split-by-experience' } },
};

export default defineConfig({
  ...base,
  plugins: [pluginReact(), pluginModuleFederation(assistantFederation)],
  output: { ...base.output, cleanDistPath: true, distPath: { root: 'dist' } },
});
