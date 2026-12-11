import { describe, expect, test } from '@rstest/core';

import { compatible, readPointer } from './contract';

describe('contract (RFC-001 §6)', () => {
  test('same major loads; an older minor warns; another major is refused', () => {
    expect(compatible('1.0.0', '1.0.0')).toEqual({ ok: true });
    expect(compatible('1.2.0', '1.0.0')).toMatchObject({ ok: true, warning: expect.any(String) });
    expect(compatible('1.0.0', '2.0.0')).toMatchObject({ ok: false });
  });

  test('an HTML 200 is not a pointer', () => {
    expect(readPointer('<!doctype html><title>404</title>')).toBeNull();
    expect(readPointer('{"release":"0.1.0"}')).toBeNull();
    expect(
      readPointer('{"release":"0.1.0","contract":"1.0.0","manifest":"v0.1.0/mf-manifest.json","sha256":"ab"}'),
    ).not.toBeNull();
  });
});
