import { describe, expect, test } from '@rstest/core';
import type { Result } from '@tickmill-ai/limits';

import {
  approve,
  cancel,
  createIntent,
  delivered,
  due,
  EXTEND_MS,
  execute,
  extend,
  type Intent,
  type IntentLevel,
  MAX_EXTENSIONS,
  opened,
  pauseWindow,
  remaining,
  resumeWindow,
  trackRecord,
  WINDOW_MS,
} from './index';

const T = 1_000_000;
const passed: Result = { verdict: 'PASS', checks: [{ id: 'limits-set', rule: 'A1', verdict: 'PASS', reason: 'ok' }] };
const failed: Result = {
  verdict: 'FAIL',
  checks: [{ id: 'news', rule: 'A3', verdict: 'FAIL', reason: 'news-soon' }],
};
const args = {
  id: 'i1',
  level: 'withinLimits' as IntentLevel,
  proposal: { symbol: 'EUR/USD', side: 'buy' as const, lots: 0.1, entry: 1.085, stop: 1.082, target: 1.091 },
  why: { rule: 'Breakout', facts: { close: 1.0852, volume: 1.6 } },
  against: 'The ECB speaks at 14:30, and the last two breakouts this week reversed.',
  seen: { spread: 0.1, age: 0.4 },
  check: passed,
  now: T,
};
const make = (over: Partial<typeof args> = {}): Intent => {
  const m = createIntent({ ...args, ...over });
  if (!m.ok) throw new Error(m.refused);
  return m.intent;
};
const fill = { price: 1.0851, at: T + WINDOW_MS, spread: 0.1, lots: 0.1 };

describe('making an intent', () => {
  test('only from a passed check (A2, A3)', () => {
    expect(createIntent({ ...args, check: failed })).toEqual({ ok: false, refused: 'checks-not-passed' });
    expect(createIntent({ ...args, check: { ...passed, verdict: 'UNKNOWN' } })).toEqual({
      ok: false,
      refused: 'checks-not-passed',
    });
  });

  test('never without the case against (A6)', () => {
    expect(createIntent({ ...args, against: '  ' })).toEqual({ ok: false, refused: 'no-case-against' });
  });

  test('a two-minute window, frozen', () => {
    const i = make();
    expect(remaining(i, T)).toBe(WINDOW_MS);
    expect(Object.isFrozen(i.seen)).toBe(true);
  });
});

describe('silence is never consent', () => {
  test('Within limits, told and opened: executes when the window ends', () => {
    const i = opened(delivered(make()), T + 5000);
    expect(due(i, T + WINDOW_MS - 1)).toEqual({ action: 'wait' });
    expect(due(i, T + WINDOW_MS)).toEqual({ action: 'execute' });
  });

  test('Within limits, delivered but never opened: lapses', () => {
    expect(due(delivered(make()), T + WINDOW_MS)).toEqual({ action: 'lapse', lapse: 'unseen' });
  });

  test('Within limits, not delivered (do not disturb): lapses', () => {
    expect(due(opened(make(), T + 1), T + WINDOW_MS)).toEqual({ action: 'lapse', lapse: 'unseen' });
  });

  test('Ask first: no answer lapses, an approval executes', () => {
    const i = opened(delivered(make({ level: 'askFirst' })), T + 1);
    expect(due(i, T + WINDOW_MS)).toEqual({ action: 'lapse', lapse: 'no-answer' });
    const a = approve(i, T + 10);
    expect(a.ok && due(a.intent, T + 11)).toEqual({ action: 'execute' });
  });

  test('a late approval is refused', () => {
    expect(approve(make(), T + WINDOW_MS)).toEqual({ ok: false, refused: 'expired' });
  });
});

describe('the window can be paused and extended (WCAG 2.2.1)', () => {
  test('paused, it does not run out', () => {
    const p = pauseWindow(make(), T + 30_000);
    if (!p.ok) throw new Error(p.refused);
    expect(remaining(p.intent, T + 10 * WINDOW_MS)).toBe(90_000);
    expect(due(p.intent, T + 10 * WINDOW_MS)).toEqual({ action: 'wait' });
    const r = resumeWindow(p.intent, T + 500_000);
    expect(r.ok && remaining(r.intent, T + 500_000)).toBe(90_000);
  });

  test(`extended by a minute, at most ${MAX_EXTENSIONS} times`, () => {
    let i = make();
    for (let n = 0; n < MAX_EXTENSIONS; n++) {
      const e = extend(i, T);
      if (!e.ok) throw new Error(e.refused);
      i = e.intent;
    }
    expect(remaining(i, T)).toBe(WINDOW_MS + MAX_EXTENSIONS * EXTEND_MS);
    expect(extend(i, T)).toEqual({ ok: false, refused: 'no-more-extensions' });
  });

  test('cancel ends it; nothing else works afterwards', () => {
    const c = cancel(make());
    if (!c.ok) throw new Error(c.refused);
    expect(c.intent.status).toBe('cancelled');
    expect(approve(c.intent, T).ok).toBe(false);
    expect(due(c.intent, T + WINDOW_MS)).toEqual({ action: 'wait' });
  });
});

describe('execution', () => {
  test('the limits are checked again; a change lapses it with the reason', () => {
    const x = execute(make(), failed, fill);
    expect(x.status).toBe('lapsed');
    expect(x.lapse).toBe('recheck');
    expect(x.failed).toEqual(['news']);
  });

  test('a failed order is reported, not retried', () => {
    const x = execute(make(), passed, { reason: 'price-moved', pips: 6 });
    expect(x.status).toBe('rejected');
    expect(x.rejection).toEqual({ reason: 'price-moved', pips: 6 });
  });

  test('the record keeps what was seen at decision time, unchangeable (A5)', () => {
    const x = execute(make(), passed, fill);
    expect(x.record?.seen).toEqual({ spread: 0.1, age: 0.4 });
    expect(x.record?.against).toBe(args.against);
    expect(() => {
      (x.record?.seen as Record<string, number>).spread = 9;
    }).toThrow();
  });
});

describe('track record (A9)', () => {
  test('shadow fortnight: 9 trades, 5 won, 4 lost, −€14 after costs, too few to tell', () => {
    const r = trackRecord([
      { result: 52, fees: 1 },
      { result: 49, fees: 1 },
      { result: 55, fees: 1 },
      { result: 31, fees: 1 },
      { result: 12, fees: 1 },
      { result: -28, fees: 1 },
      { result: -29, fees: 1 },
      { result: -86, fees: 1 },
      { result: -61, fees: 1 },
    ]);
    expect(r).toMatchObject({ count: 9, wins: 5, losses: 4, net: -14, fees: 9, doNothing: 0, enough: false });
  });
});
