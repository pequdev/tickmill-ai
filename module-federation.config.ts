// module-federation.config.ts: the two containers one build ships (RFC-001 §4), as in EDZIO Ledger. `shared` is set
// per container, so the entry that brings its own React and the one that borrows the host's are separate containers.
import type { ModuleFederationOptions } from '@module-federation/rsbuild-plugin';
import { version as reactVersion } from 'react/package.json';
import { version as reactDomVersion } from 'react-dom/package.json';

export const REACT19_REQUIRED_VERSION = '^19.3.0';

// For hosts on another React major (pequ.dev runs React 16): `./mount` renders with this bundle's own React.
export const assistantFederation: ModuleFederationOptions = {
  name: 'tickmill_ai',
  filename: 'embedded.js',
  manifest: { fileName: 'mf-manifest.json' },
  exposes: {
    './mount': './src/mount.tsx',
    './types': './src/types.ts',
  },
  shared: {},
  dts: false,
};

const consumeReact19 = {
  import: false as const,
  singleton: true,
  strictVersion: true,
  requiredVersion: REACT19_REQUIRED_VERSION,
};

// For React 19 hosts (a future TM web app): `./Assistant` renders inside the host's tree and consumes its React.
export const assistantReact19Federation: ModuleFederationOptions = {
  name: 'tickmill_ai_react19',
  filename: 'embedded.js',
  manifest: { fileName: 'mf-manifest.json' },
  exposes: {
    './Assistant': './src/Assistant.tsx',
    './types': './src/types.ts',
  },
  shared: {
    react: { ...consumeReact19, version: reactVersion },
    'react/jsx-runtime': { ...consumeReact19, version: reactVersion },
    'react-dom': { ...consumeReact19, version: reactDomVersion },
    'react-dom/client': { ...consumeReact19, version: reactDomVersion },
  },
  dts: false,
};
