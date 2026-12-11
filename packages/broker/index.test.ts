import { describe, expect, test } from '@rstest/core';
import { checkIntent, riskEur, sizeFromRisk } from '@tickmill-ai/limits';

import { clockAt, example, exampleLimits, instruments, SimulatedBroker, START, timeOf } from './index';

const eurusd = instruments['EUR/USD'];
if (!eurusd) throw new Error('fixture');
const proposal = {
  symbol: 'EUR/USD',
  side: 'buy' as const,
  lots: sizeFromRisk(exampleLimits.perTrade, example.breakout.stopPips, eurusd),
  entry: example.breakout.entry,
  stop: 1.082,
  target: 1.091,
};

describe('the simulated broker', () => {
  test('starts at 10:40 CET on a Tuesday', () => {
    expect(timeOf(START)).toBe('10:40');
    expect(clockAt(START)).toMatchObject({ day: 2 });
  });

  test('the breakout intent passes the limits on its quotes', async () => {
    const b = new SimulatedBroker();
    b.setBeat('breakout');
    const r = checkIntent({
      limits: exampleLimits,
      instrument: eurusd,
      proposal,
      quote: await b.quote('EUR/USD'),
      account: await b.account(),
      week: example.week,
      clock: clockAt(START),
      news: await b.news('EUR/USD'),
    });
    expect(r.verdict).toBe('PASS');
    expect(Math.round(riskEur(proposal, eurusd))).toBe(28);
  });

  test('stale beat: the check holds', async () => {
    const b = new SimulatedBroker();
    b.setBeat('stale');
    const q = await b.quote('EUR/USD');
    expect(START - q.at).toBe(40_000);
  });

  test('fill at 1.0851, then the stop: −€29, equity €1,930 after fees', async () => {
    const b = new SimulatedBroker();
    const placed = await b.place(proposal);
    if ('reason' in placed) throw new Error('rejected');
    expect(placed.fill.price).toBe(1.0851);
    expect((await b.account()).marginUsed).toBe(1000);
    b.setBeat('reversal');
    const closed = await b.close(placed.position.id, 'stop');
    expect(Math.round(closed.result)).toBe(-29);
    expect(Math.round((await b.account()).equity + closed.fees)).toBe(1930);
    expect(await b.positions()).toEqual([]);
  });

  test('slippage beat: the order is rejected, nothing opens', async () => {
    const b = new SimulatedBroker();
    b.setBeat('slippage');
    expect(await b.place(proposal)).toEqual({ reason: 'price-moved', pips: 6 });
    expect(await b.positions()).toEqual([]);
  });

  test('deterministic: the same beats give the same state', async () => {
    const run = async () => {
      const b = new SimulatedBroker();
      b.setBeat('breakout');
      await b.place(proposal);
      b.setBeat('target');
      const [p] = await b.positions();
      if (p) await b.close(p.id, 'target');
      return b.snapshot();
    };
    expect(await run()).toEqual(await run());
  });
});
