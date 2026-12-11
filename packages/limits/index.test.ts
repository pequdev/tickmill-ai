import { describe, expect, test } from '@rstest/core';

import {
  type CheckInput,
  COOLING_OFF_MS,
  changeLimits,
  checkIntent,
  freezeLimits,
  type Instrument,
  type Limits,
  marginEur,
  riskEur,
  STALE_MS,
  sizeFromRisk,
  worstWeek,
} from './index';

// The example client (experience-design.md) and EUR/USD at 1.085: one pip on 1.00 lot is $10, about €9.22.
const limits: Limits = {
  budget: 2000,
  weeklyLoss: 200,
  perTrade: 30,
  leverage: 10,
  tradesPerDay: 3,
  instruments: ['EUR/USD', 'GBP/USD', 'XAU/USD'],
  direction: 'long',
  hours: { days: [1, 2, 3, 4, 5], from: 8, to: 20 },
  avoidNews: true,
};
const eurusd: Instrument = { symbol: 'EUR/USD', pip: 0.0001, pipEurPerLot: 10 / 1.085, notionalEurPerLot: 100_000 };
const now = Date.UTC(2026, 11, 8, 9, 40);
const ok: CheckInput = {
  limits,
  instrument: eurusd,
  proposal: { symbol: 'EUR/USD', side: 'buy', lots: 0.1, entry: 1.085, stop: 1.082, target: 1.091 },
  quote: { symbol: 'EUR/USD', bid: 1.08495, ask: 1.08505, at: now - 400 },
  account: { equity: 1959, marginUsed: 0, openNotional: 0 },
  week: { lossUsed: 96, tradesToday: 1 },
  clock: { now, day: 2, hour: 10.67 },
  news: { minutesToHighImpact: 230 },
};

describe('the example client', () => {
  test('risk €28, margin €1,000, size 0.10 lot, worst week €320', () => {
    expect(Math.round(riskEur(ok.proposal, eurusd))).toBe(28);
    expect(marginEur(ok.proposal, eurusd, limits.leverage)).toBe(1000);
    expect(sizeFromRisk(30, 30, eurusd)).toBe(0.1);
    expect(worstWeek(limits)).toBe(320);
  });

  test('the 10:40 intent passes every check', () => {
    const r = checkIntent(ok);
    expect(r.checks.filter((c) => c.verdict !== 'PASS')).toEqual([]);
    expect(r.verdict).toBe('PASS');
  });

  test('a €45 trade fails the €30 per-trade limit, with the numbers', () => {
    const r = checkIntent({ ...ok, proposal: { ...ok.proposal, lots: 0.16 } });
    expect(r.verdict).toBe('FAIL');
    expect(r.checks.find((c) => c.id === 'risk-per-trade')).toMatchObject({
      reason: 'too-much-risk',
      values: { limit: 30 },
    });
  });

  test.each([
    ['instrument', 'not-allowed', { proposal: { ...ok.proposal, symbol: 'BTC/USD' } }],
    ['direction', 'long-only', { proposal: { ...ok.proposal, side: 'sell' as const, stop: 1.088 } }],
    ['hours', 'outside-hours', { clock: { ...ok.clock, hour: 21 } }],
    ['news', 'news-soon', { news: { minutesToHighImpact: 30 } }],
    ['stop', 'no-stop', { proposal: { ...ok.proposal, stop: 1.086 } }],
    ['weekly-loss', 'limit-reached', { week: { lossUsed: 200, tradesToday: 1 } }],
    ['weekly-loss', 'not-enough-left', { week: { lossUsed: 180, tradesToday: 1 } }],
    ['trades-per-day', 'cap-reached', { week: { lossUsed: 0, tradesToday: 3 } }],
    ['margin', 'not-enough-margin', { account: { equity: 900, marginUsed: 0, openNotional: 0 } }],
    ['leverage', 'over-cap', { account: { equity: 1959, marginUsed: 0, openNotional: 15_000 } }],
  ] as const)('%s fails with %s', (id, reason, change) => {
    const r = checkIntent({ ...ok, ...change });
    expect(r.verdict).toBe('FAIL');
    expect(r.checks.find((c) => c.id === id)?.reason).toBe(reason);
  });

  test('stale prices hold: UNKNOWN, never PASS (A3)', () => {
    const r = checkIntent({ ...ok, quote: { ...ok.quote, at: now - 40_000 } });
    expect(r.verdict).toBe('UNKNOWN');
    expect(r.checks.find((c) => c.id === 'data-fresh')).toMatchObject({ reason: 'stale', values: { seconds: 40 } });
  });
});

// ---- Properties: a seeded generator, so a failure is reproducible ----
function prng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const RUNS = 500;

function randomInput(r: () => number): CheckInput {
  const entry = 1 + r() * 0.2;
  const stopPips = 5 + Math.floor(r() * 80);
  const side = r() < 0.7 ? 'buy' : 'sell';
  return {
    ...ok,
    limits: {
      ...limits,
      perTrade: 5 + Math.floor(r() * 60),
      weeklyLoss: 50 + Math.floor(r() * 300),
      tradesPerDay: 1 + Math.floor(r() * 5),
      leverage: 1 + Math.floor(r() * 30),
      direction: r() < 0.5 ? 'long' : 'both',
    },
    proposal: {
      symbol: r() < 0.9 ? 'EUR/USD' : 'USD/JPY',
      side,
      lots: Math.round((0.01 + r() * 0.3) * 100) / 100,
      entry,
      stop: side === 'buy' ? entry - stopPips * 0.0001 : entry + stopPips * 0.0001,
      target: entry,
    },
    quote: { ...ok.quote, at: now - Math.floor(r() * 9000) },
    account: { equity: 500 + r() * 2000, marginUsed: r() * 800, openNotional: r() * 20_000 },
    week: { lossUsed: Math.floor(r() * 250), tradesToday: Math.floor(r() * 5) },
    clock: { now, day: 1 + Math.floor(r() * 7), hour: r() * 24 },
    news: { minutesToHighImpact: r() < 0.2 ? null : Math.floor(r() * 300) },
  };
}

const KEYS = ['limits', 'instrument', 'proposal', 'quote', 'account', 'week', 'clock', 'news'] as const;

describe('properties', () => {
  test('a missing input is never PASS (fail closed)', () => {
    const r = prng(1);
    for (let i = 0; i < RUNS; i++) {
      const input: Partial<CheckInput> = randomInput(r);
      const drop = KEYS[Math.floor(r() * KEYS.length)] ?? 'limits';
      delete input[drop];
      // The news calendar is only an input when the client chose to avoid news.
      if (drop === 'news' && input.limits && !input.limits.avoidNews) continue;
      expect(checkIntent(input).verdict).not.toBe('PASS');
    }
  });

  test('PASS implies every limit holds', () => {
    const r = prng(2);
    let passed = 0;
    for (let i = 0; i < RUNS * 4; i++) {
      const input = randomInput(r);
      const res = checkIntent(input);
      if (res.verdict !== 'PASS') continue;
      passed++;
      const risk = riskEur(input.proposal, input.instrument);
      expect(risk).toBeLessThanOrEqual(input.limits.perTrade);
      expect(input.week.lossUsed + risk).toBeLessThanOrEqual(input.limits.weeklyLoss);
      expect(input.week.tradesToday).toBeLessThan(input.limits.tradesPerDay);
      expect(input.clock.now - input.quote.at).toBeLessThanOrEqual(STALE_MS);
      expect(input.limits.instruments).toContain(input.proposal.symbol);
    }
    expect(passed).toBeGreaterThan(0);
  });

  test('tightening a limit never turns a FAIL or UNKNOWN into PASS', () => {
    const r = prng(3);
    for (let i = 0; i < RUNS; i++) {
      const input = randomInput(r);
      const before = checkIntent(input).verdict;
      if (before === 'PASS') continue;
      const tighter = {
        ...input.limits,
        perTrade: input.limits.perTrade * r(),
        weeklyLoss: input.limits.weeklyLoss * r(),
        tradesPerDay: Math.max(1, input.limits.tradesPerDay - 1),
      };
      expect(checkIntent({ ...input, limits: tighter }).verdict).not.toBe('PASS');
    }
  });

  test('sizing from the maximum loss never risks more than the limit', () => {
    const r = prng(4);
    for (let i = 0; i < RUNS; i++) {
      const perTrade = 1 + r() * 100;
      const stopPips = 1 + Math.floor(r() * 200);
      const lots = sizeFromRisk(perTrade, stopPips, eurusd);
      expect(stopPips * eurusd.pipEurPerLot * lots).toBeLessThanOrEqual(perTrade + 1e-9);
    }
  });
});

describe('changing limits (A8)', () => {
  test('tighter applies now, looser waits 24 hours', () => {
    const c = changeLimits(limits, { perTrade: 20, weeklyLoss: 300, instruments: ['EUR/USD'] }, now);
    expect(c.now).toEqual({ perTrade: 20, instruments: ['EUR/USD'] });
    expect(c.later).toEqual({ weeklyLoss: 300 });
    expect(c.effectiveAt).toBe(now + COOLING_OFF_MS);
  });

  test('only tighter: nothing waits', () => {
    const c = changeLimits(limits, { direction: 'long', avoidNews: true, tradesPerDay: 2 }, now);
    expect(c.later).toEqual({});
    expect(c.effectiveAt).toBeNull();
  });

  test('wider hours or a new instrument are looser', () => {
    const c = changeLimits(
      limits,
      { hours: { days: [1, 2, 3, 4, 5], from: 7, to: 20 }, instruments: ['EUR/USD', 'BTC/USD'] },
      now,
    );
    expect(Object.keys(c.later).sort()).toEqual(['hours', 'instruments']);
  });

  test('frozen limits cannot be changed in place (A2)', () => {
    const f = freezeLimits(limits);
    expect(() => {
      (f as Limits).perTrade = 1000;
    }).toThrow();
    expect(() => {
      (f.instruments as string[]).push('BTC/USD');
    }).toThrow();
  });
});
