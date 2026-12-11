// tests/containers.federation.test.ts: the two built containers keep RFC-001's promises: names, exposes, and who
// owns React. Reads dist/ after `bun run build`.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, test } from '@rstest/core';
import pkg from '../package.json';
import { compatible, readPointer } from '../src/contract';
import { pointerFile, pointerFor } from '../src/pointer';

interface Manifest {
  name: string;
  exposes: { name: string }[];
  shared: { name: string; version: string; singleton: boolean; requiredVersion?: string }[];
}

const read = (dir: string): Manifest => JSON.parse(readFileSync(join(dir, 'mf-manifest.json'), 'utf8'));
const files = (dir: string, skip: string[] = []) =>
  readdirSync(dir, { recursive: true, encoding: 'utf8' })
    .filter((f) => f.endsWith('.js') && !skip.some((s) => f.startsWith(s)))
    .map((f) => readFileSync(join(dir, f), 'utf8'));
const carriesReactDom = (dir: string, skip: string[] = []) => files(dir, skip).some((s) => s.includes('createRoot'));

describe.skipIf(!existsSync('dist/react-19/mf-manifest.json'))('built containers', () => {
  test('tickmill_ai: ./mount and ./types, nothing shared, its own React', () => {
    const m = read('dist');
    expect(m.name).toBe('tickmill_ai');
    expect(m.exposes.map((e) => e.name).sort()).toEqual(['mount', 'types']);
    expect(m.shared).toEqual([]);
    expect(carriesReactDom('dist', ['react-19'])).toBe(true);
  });

  test('tickmill_ai_react19: ./Assistant and ./types, React consumed from the host as a strict singleton', () => {
    const m = read('dist/react-19');
    expect(m.name).toBe('tickmill_ai_react19');
    expect(m.exposes.map((e) => e.name).sort()).toEqual(['Assistant', 'types']);
    expect(m.shared.length).toBeGreaterThan(0);
    for (const s of m.shared) {
      expect(s.name.startsWith('react')).toBe(true);
      expect(s.singleton).toBe(true);
      expect(s.requiredVersion).toBe('^19.3.0');
    }
    expect(carriesReactDom('dist/react-19')).toBe(false);
  });

  test('every script is ASCII, so Polish survives a host page in any charset', () => {
    // biome-ignore lint/suspicious/noControlCharactersInRegex: the range is the point
    const nonAscii = /[^\x00-\x7F]/;
    expect([...files('dist'), ...files('dist/react-19')].filter((s) => nonAscii.test(s))).toEqual([]);
  });

  test('the release pointer is one a host of this contract accepts', () => {
    const pointer = pointerFor(pkg, readFileSync('dist/mf-manifest.json'));
    expect(pointerFile(pkg.contract)).toBe('contract-1.json');
    expect(readPointer(JSON.stringify(pointer))).not.toBeNull();
    expect(compatible('1.0.0', pointer.contract)).toEqual({ ok: true });
    expect(pointer.manifest).toBe(`v${pkg.version}/mf-manifest.json`);
  });
});
