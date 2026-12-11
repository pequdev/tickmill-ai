import { describe, expect, test } from '@rstest/core';

import { type Control, type ControlEvent, capabilities, initial, LEVELS, RAISE_WAIT_MS, reduce, run } from './index';

const T = 1_000_000;
const ready = run([{ type: 'suitability', passed: true }, { type: 'shadowReviewed' }]);
const at = (level: Control['level']): Control => ({ ...ready, level });

describe('the ladder', () => {
  test('starts at Watch: monitors, proposes nothing', () => {
    expect(initial.level).toBe('watch');
    expect(capabilities(initial)).toEqual({
      monitors: true,
      proposes: false,
      asksFirst: false,
      executesAfterWindow: false,
    });
  });

  test('Suggest needs the suitability check (MiFID II Art. 25(2))', () => {
    expect(reduce(initial, { type: 'raise', to: 'suggest', now: T }).refused).toBe('suitability');
  });

  test('Ask first needs the shadow review', () => {
    const s = run([{ type: 'suitability', passed: true }]);
    expect(reduce({ ...s, level: 'suggest' }, { type: 'raise', to: 'askFirst', now: T }).refused).toBe('shadow-review');
  });

  test('Watch → Suggest → Ask first take effect at once', () => {
    const s = run(
      [
        { type: 'raise', to: 'suggest', now: T },
        { type: 'raise', to: 'askFirst', now: T },
      ],
      ready,
    );
    expect(s.level).toBe('askFirst');
    expect(s.pending).toBeNull();
  });

  test('raising to Within limits waits 24 hours and can be cancelled', () => {
    const s = reduce(at('askFirst'), { type: 'raise', to: 'withinLimits', now: T }).state;
    expect(s.level).toBe('askFirst');
    expect(s.pending).toEqual({ to: 'withinLimits', at: T + RAISE_WAIT_MS });
    expect(reduce(s, { type: 'tick', now: T + RAISE_WAIT_MS - 1 }).state.level).toBe('askFirst');
    expect(reduce(s, { type: 'tick', now: T + RAISE_WAIT_MS }).state.level).toBe('withinLimits');
    expect(reduce(s, { type: 'cancelRaise' }).state.pending).toBeNull();
  });

  test('lowering is immediate and drops a pending raise', () => {
    const s = run(
      [
        { type: 'raise', to: 'withinLimits', now: T },
        { type: 'lower', to: 'suggest' },
      ],
      at('askFirst'),
    );
    expect(s.level).toBe('suggest');
    expect(s.pending).toBeNull();
  });
});

describe('automatic step-down (A10)', () => {
  test.each([
    ['withinLimits', 'askFirst'],
    ['askFirst', 'suggest'],
    ['suggest', 'suggest'],
  ] as const)('3 losses in a row: %s → %s', (from, to) => {
    const loss: ControlEvent = { type: 'tradeClosed', result: -29 };
    const s = run([loss, loss, loss], at(from));
    expect(s.level).toBe(to);
    expect(s.steppedDown).toBe(from === to ? null : 'loss-streak');
  });

  test('a win resets the streak', () => {
    const s = run(
      [
        { type: 'tradeClosed', result: -10 },
        { type: 'tradeClosed', result: -10 },
        { type: 'tradeClosed', result: 20 },
        { type: 'tradeClosed', result: -10 },
      ],
      at('withinLimits'),
    );
    expect(s.level).toBe('withinLimits');
    expect(s.lossStreak).toBe(1);
  });

  test.each(['withinLimits', 'askFirst'] as const)('weekly loss limit hit: %s → Suggest', (level) => {
    expect(reduce(at(level), { type: 'weeklyLimitHit' }).state.level).toBe('suggest');
  });

  test('weekly loss limit at Watch stays at Watch', () => {
    expect(reduce(at('watch'), { type: 'weeklyLimitHit' }).state.level).toBe('watch');
  });
});

describe('pause, hold and revoke (A7)', () => {
  test('pause stops proposals; resume returns to the previous level', () => {
    const p = reduce(at('withinLimits'), { type: 'pause' }).state;
    expect(capabilities(p).proposes).toBe(false);
    expect(reduce(p, { type: 'raise', to: 'withinLimits', now: T }).refused).toBe('paused');
    expect(reduce(p, { type: 'resume' }).state).toMatchObject({ mode: 'active', level: 'withinLimits' });
  });

  test('stale data is a hold, not a pause: it lifts itself', () => {
    const h = reduce(at('withinLimits'), { type: 'dataStale' }).state;
    expect(h.mode).toBe('active');
    expect(capabilities(h).executesAfterWindow).toBe(false);
    expect(capabilities(reduce(h, { type: 'dataFresh' }).state).executesAfterWindow).toBe(true);
  });

  test('fresh data does not lift a pause', () => {
    const s = run([{ type: 'pause' }, { type: 'dataStale' }, { type: 'dataFresh' }], at('withinLimits'));
    expect(s.mode).toBe('paused');
  });

  test('revoke is absorbing: every event afterwards is refused', () => {
    const off = reduce(at('withinLimits'), { type: 'revoke' }).state;
    const events: ControlEvent[] = [
      { type: 'resume' },
      { type: 'raise', to: 'suggest', now: T },
      { type: 'tick', now: T * 2 },
      { type: 'dataFresh' },
      { type: 'suitability', passed: true },
      { type: 'tradeClosed', result: 10 },
    ];
    for (const e of events) {
      const step = reduce(off, e);
      expect(step.state).toBe(off);
      expect(step.refused).toBe('off');
    }
    expect(capabilities(off)).toEqual({
      monitors: false,
      proposes: false,
      asksFirst: false,
      executesAfterWindow: false,
    });
  });

  test('every level can be paused and revoked from', () => {
    for (const level of LEVELS) {
      expect(reduce(at(level), { type: 'pause' }).state.mode).toBe('paused');
      expect(reduce(at(level), { type: 'revoke' }).state.mode).toBe('off');
    }
  });

  test('states are frozen', () => {
    const s = reduce(at('suggest'), { type: 'pause' }).state;
    expect(Object.isFrozen(s)).toBe(true);
  });
});
