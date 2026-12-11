// rsbuild.config.shell.ts: the React 19 shell (shell/), a Module Federation host that lends its React 19 to
// `tickmill_ai_react19`. Builds into dist-shell/; `scripts/serve.mjs` serves it beside dist/ under /remote/. Never
// released: it exists to prove the remote in a real React 19 host.
import { pluginModuleFederation } from '@module-federation/rsbuild-plugin';
import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';
import { version as reactVersion } from 'react/package.json';
import { version as reactDomVersion } from 'react-dom/package.json';

import { REACT19_REQUIRED_VERSION } from './module-federation.config';

const lendReact = { singleton: true, requiredVersion: REACT19_REQUIRED_VERSION };

export default defineConfig({
  source: { entry: { index: './shell/index.ts' } },
  html: { title: 'TM Mob trading assistant: React 19 shell' },
  server: { publicDir: { name: 'shell/public' } },
  output: { cleanDistPath: true, distPath: { root: 'dist-shell' }, assetPrefix: '/', legalComments: 'none' },
  plugins: [
    pluginReact(),
    pluginModuleFederation({
      name: 'tickmill_ai_shell',
      remotes: {},
      shared: {
        react: { ...lendReact, version: reactVersion },
        'react/jsx-runtime': { ...lendReact, version: reactVersion },
        'react-dom': { ...lendReact, version: reactDomVersion },
        'react-dom/client': { ...lendReact, version: reactDomVersion },
      },
      dts: false,
    }),
  ],
});
