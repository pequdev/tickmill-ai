// src/pointer.ts: the pointer file a release publishes (RFC-001 §6), built from package.json and the release's
// manifest. Node only: scripts/release.mjs imports it (Node strips the types), and the contract tests check that what
// it writes is a pointer a host of the package's contract accepts. Never imported by the containers.
import { createHash } from 'node:crypto';

import type { Pointer } from './contract';

export interface Package {
  version: string;
  contract: string;
}

export type ReleasePointer = Pointer & { react19Manifest: string };

/** `contract-<major>.json`: the file a host of this contract major follows. */
export function pointerFile(contract: string): string {
  return `contract-${contract.split('.')[0]}.json`;
}

export function pointerFor(pkg: Package, manifest: Uint8Array): ReleasePointer {
  return {
    release: pkg.version,
    contract: pkg.contract,
    manifest: `v${pkg.version}/mf-manifest.json`,
    react19Manifest: `v${pkg.version}/react-19/mf-manifest.json`,
    sha256: createHash('sha256').update(manifest).digest('hex'),
  };
}
