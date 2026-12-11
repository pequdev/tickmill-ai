import { describe, expect, test } from '@rstest/core';
import { RAISE_WAIT_MS } from '@tickmill-ai/control';
import { WINDOW_MS } from '@tickmill-ai/intent';

import { Journey } from './journey';
import type { AssistantEvent } from './types';

async function atAskFirst() {
  const events: AssistantEvent[] = [];
  const j = new Journey((e) => events.push(e), 'control');
  return { j, events };
}

describe('setup', () => {
  test('goals → suitability → limits → shadow → review → Ask first', () => {
    const j = new Journey();
    j.chooseGoal('plan');
    j.go('risk');
    j.answer('experience', 'some');
    j.answer('leverage', 'right');
    j.answer('afford', 'yes');
    j.finishRisk();
    expect(j.getState().control.suitability).toBe(true);
    expect(j.getState().screen).toBe('limits');
    j.saveLimits({});
    expect(j.getState()).toMatchObject({ setupDone: true, shadow: true, screen: 'control' });
    expect(j.getState().control.level).toBe('watch');
    j.endShadow();
    j.chooseAfterShadow('askFirst');
    expect(j.getState()).toMatchObject({ shadow: false, screen: 'control' });
    expect(j.getState().control.level).toBe('askFirst');
  });

  test('not suitable: watching only, Suggest refused', () => {
    const j = new Journey();
    j.answer('experience', 'none');
    j.answer('leverage', 'right');
    j.answer('afford', 'yes');
    j.finishRisk();
    j.saveLimits({});
    j.chooseAfterShadow('askFirst');
    expect(j.getState().control.level).toBe('watch');
    expect(j.getState().lastRefusal).toBe('suitability');
  });
});

describe('say, do, explain', () => {
  test('Ask first: the breakout intent, approved, fills at 1.0851 and opens the replay', async () => {
    const { j, events } = await atAskFirst();
    const i = await j.breakout();
    expect(i?.level).toBe('askFirst');
    expect(i?.proposal.lots).toBe(0.1);
    j.openSheet();
    await j.approveIntent();
    const s = j.getState();
    expect(s.intent?.status).toBe('executed');
    expect(s.position?.open).toBe(1.0851);
    expect(s.record?.seen).toMatchObject({ close: 1.0852, volume: 1.6 });
    expect(s.screen).toBe('replay');
    expect(s.week.tradesToday).toBe(2);
    expect(events.filter((e) => e.type === 'intent').map((e) => e.type === 'intent' && e.status)).toEqual([
      'open',
      'executed',
    ]);
  });

  test('Ask first: no answer lapses', async () => {
    const { j } = await atAskFirst();
    await j.breakout();
    await j.advance(WINDOW_MS);
    expect(j.getState().intent?.status).toBe('lapsed');
    expect(j.getState().notices[0]).toMatchObject({ kind: 'lapsed', lapse: 'no-answer' });
  });

  test('Within limits on do not disturb: silence is never consent', async () => {
    const { j } = await atAskFirst();
    j.setLevel('withinLimits');
    expect(j.getState().control.pending?.to).toBe('withinLimits');
    await j.advance(RAISE_WAIT_MS);
    expect(j.getState().control.level).toBe('withinLimits');
    j.setDnd(true);
    await j.breakout();
    await j.skipWindow();
    expect(j.getState().intent?.status).toBe('lapsed');
    expect(j.getState().notices[0]).toMatchObject({ kind: 'lapsed', lapse: 'unseen' });
    expect(j.getState().position).toBeNull();
  });

  test('Within limits, told and opened: executes when the window ends', async () => {
    const { j } = await atAskFirst();
    j.setLevel('withinLimits');
    await j.advance(RAISE_WAIT_MS);
    await j.breakout();
    j.openSheet();
    j.closeSheet();
    await j.skipWindow();
    expect(j.getState().intent?.status).toBe('executed');
  });

  test('a paused window does not run out', async () => {
    const { j } = await atAskFirst();
    await j.breakout();
    j.pauseWindow();
    await j.advance(10 * WINDOW_MS);
    expect(j.getState().intent?.status).toBe('paused');
  });

  test('slippage: the order is not filled and not retried', async () => {
    const { j } = await atAskFirst();
    j.setBeat('slippage');
    await j.breakout();
    await j.approveIntent();
    expect(j.getState().intent?.status).toBe('rejected');
    expect(j.getState().notices[0]).toMatchObject({ kind: 'price-moved', pips: 6 });
    expect(j.getState().position).toBeNull();
  });

  test('€45 of risk on a €30 limit: no intent, a notice with the numbers', async () => {
    const { j } = await atAskFirst();
    expect(await j.breakout('GBP/USD', 0.1, 49)).toBeNull();
    expect(j.getState().notices[0]).toMatchObject({ kind: 'too-much-risk', limit: 30 });
    expect(Math.round((j.getState().notices[0] as { risk: number }).risk)).toBe(45);
  });

  test('stale prices: a hold, no proposal, lifted when prices return', async () => {
    const { j } = await atAskFirst();
    j.setBeat('stale');
    expect(j.getState().control.hold).toBe(true);
    expect(await j.breakout()).toBeNull();
    j.setBeat('calm');
    expect(j.getState().control.hold).toBe(false);
  });
});

describe('loss, override and revoke', () => {
  async function filled() {
    const { j, events } = await atAskFirst();
    await j.breakout();
    await j.approveIntent();
    return { j, events };
  }

  test('stopped out: −€29, €125 of €200 used, third loss in a row steps down to Suggest', async () => {
    const { j } = await filled();
    await j.marketHits('stop');
    const s = j.getState();
    expect(Math.round(s.loss?.result ?? 0)).toBe(-29);
    expect(Math.round(s.week.lossUsed)).toBe(125);
    expect(s.control.level).toBe('suggest');
    expect(s.control.steppedDown).toBe('loss-streak');
    expect(s.activity.some((a) => a.kind === 'step-down')).toBe(true);
  });

  test('override: a stop risking more than €30 is refused; a tighter one is set', async () => {
    const { j } = await filled();
    expect(await j.moveStop(1.078)).toBe('too-much-risk');
    expect(await j.moveStop(1.09)).toBe('wrong-side');
    expect(await j.moveStop(1.083)).toBe('ok');
    expect(j.getState().position?.stop).toBe(1.083);
  });

  test('revoke asks about the open position, then nothing works', async () => {
    const { j } = await filled();
    j.askRevoke();
    await j.revoke('close');
    const s = j.getState();
    expect(s.control.mode).toBe('off');
    expect(s.position).toBeNull();
    j.resume();
    j.setLevel('withinLimits');
    expect(j.getState().control.mode).toBe('off');
    expect(await j.breakout()).toBeNull();
  });

  test('pause cancels an open intent; open positions stay', async () => {
    const { j } = await filled();
    j.pause();
    expect(j.getState().position).not.toBeNull();
    expect(await j.breakout()).toBeNull();
  });
});

describe('limits and chat (A2, A8)', () => {
  test('tighter now, looser after 24 hours', async () => {
    const { j } = await atAskFirst();
    j.saveLimits({ perTrade: 20, weeklyLoss: 300 });
    expect(j.getState().limits.perTrade).toBe(20);
    expect(j.getState().limits.weeklyLoss).toBe(200);
    await j.advance(RAISE_WAIT_MS);
    expect(j.getState().limits.weeklyLoss).toBe(300);
  });

  test('chat never changes limits or places orders', async () => {
    const { j } = await atAskFirst();
    const before = j.getState();
    for (const k of ['more-gold', 'why', 'pause', 'free'] as const) j.ask(k);
    const after = j.getState();
    expect(after.limits).toBe(before.limits);
    expect(after.intent).toBeNull();
    expect(after.control).toBe(before.control);
    expect(after.chat).toHaveLength(8);
  });
});
