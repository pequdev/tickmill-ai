import { describe, expect, test } from '@rstest/core';

import { brand, contrast, cssVars, themes, wireframe } from './index';

describe('tokens', () => {
  test.each(Object.entries(themes))('%s: every text role reads at AA on the surfaces it sits on', (_, t) => {
    for (const surface of [t.base100, t.neutral]) {
      for (const role of [t.content, t.muted, t.success, t.warning, t.error, t.infoSoft]) {
        expect(contrast(role, surface)).toBeGreaterThanOrEqual(4.5);
      }
    }
    expect(contrast(t.primaryContent, t.primaryStrong)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(t.successContent, t.success)).toBeGreaterThanOrEqual(4.5);
  });

  test('the observed brand red is not used under button text', () => {
    expect(contrast(brand.content, brand.primary)).toBeLessThan(4.5);
    expect(brand.primaryStrong).not.toBe(brand.primary);
  });

  test('custom properties are kebab-case and complete', () => {
    const vars = cssVars(wireframe);
    expect(vars['--tm-base100']).toBe(wireframe.base100);
    expect(vars['--tm-primary-strong']).toBe(wireframe.primaryStrong);
    expect(Object.keys(vars)).toHaveLength(Object.keys(wireframe).length);
  });
});
