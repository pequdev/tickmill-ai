// src/contract.ts: how a host decides whether it may load a release (RFC-001 §6). Pure functions, so the host
// loader, the tests and the release script share one rule.
export interface Pointer {
  release: string;
  contract: string;
  manifest: string;
  sha256: string;
}

export type Compatibility = { ok: true; warning?: string } | { ok: false; reason: string };

const SEMVER = /^(\d+)\.(\d+)\.(\d+)(?:-[0-9A-Za-z.-]+)?$/;

export function parse(version: string): [number, number, number] | null {
  const m = SEMVER.exec(version);
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
}

/** A host speaking contract `expected` (e.g. "1.2.0") checks a pointer's contract before loading anything. */
export function compatible(expected: string, offered: string): Compatibility {
  const want = parse(expected);
  const got = parse(offered);
  if (!want || !got) {
    return { ok: false, reason: `unreadable contract version: ${offered}` };
  }
  if (want[0] !== got[0]) {
    return { ok: false, reason: `contract major ${got[0]}, host speaks ${want[0]}` };
  }
  if (got[1] < want[1]) {
    return { ok: true, warning: `contract ${offered} is older than the host's ${expected}` };
  }
  return { ok: true };
}

/** A static host may answer a missing file with an HTML page and status 200: the body decides, not the status. */
export function readPointer(body: string): Pointer | null {
  if (/^\s*</.test(body)) {
    return null;
  }
  try {
    const p = JSON.parse(body) as Partial<Pointer>;
    const fields = [p.release, p.contract, p.manifest, p.sha256];
    return fields.every((f) => typeof f === 'string' && f.length > 0) ? (p as Pointer) : null;
  } catch {
    return null;
  }
}
