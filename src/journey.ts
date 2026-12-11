// src/journey.ts: the prototype's state, outside React (useSyncExternalStore). Every rule comes from the packages:
// the limit checker decides, the control machine says what the assistant may do, the intent module runs the window,
// the broker port does the rest. The UI only renders this and calls its methods. The clock is simulated, so tests
// and the simulation panel move time explicitly; nothing waits on real time except the visible countdown.
import {
  type Beat,
  type ClosedTrade,
  clockAt,
  example,
  exampleLimits,
  type Position,
  SimulatedBroker,
  START,
} from '@tickmill-ai/broker';
import { type Control, capabilities, initial, type Level, type Refusal, reduce } from '@tickmill-ai/control';
import * as intents from '@tickmill-ai/intent';
import {
  type Check,
  changeLimits,
  checkIntent,
  freezeLimits,
  type LimitChange,
  type Limits,
  type Proposal,
  pipsBetween,
  riskEur,
  sizeFromRisk,
} from '@tickmill-ai/limits';

import type { AssistantEvent, Screen } from './types';

export type Goal = 'plan' | 'time' | 'learn';
export interface RiskAnswers {
  experience: 'none' | 'some' | 'regular' | null;
  leverage: 'right' | 'wrong' | null;
  afford: 'yes' | 'no' | null;
}

export type Notice =
  | { id: string; kind: 'too-much-risk'; risk: number; limit: number }
  | { id: string; kind: 'price-moved'; pips: number; symbol: string }
  | { id: string; kind: 'recheck'; failed: readonly string[] }
  | { id: string; kind: 'stale'; seconds: number }
  | { id: string; kind: 'margin-main'; level: number; closeOut: number }
  | { id: string; kind: 'lapsed'; lapse: intents.Lapse };

export type ActivityItem =
  | { id: string; at: number; kind: 'saved-limits' }
  | { id: string; at: number; kind: 'level'; level: Level }
  | { id: string; at: number; kind: 'paused' | 'resumed' | 'revoked' }
  | { id: string; at: number; kind: 'intent'; status: intents.Status; symbol: string }
  | { id: string; at: number; kind: 'filled'; symbol: string; price: number }
  | {
      id: string;
      at: number;
      kind: 'closed';
      symbol: string;
      result: number;
      fees: number;
      cause: ClosedTrade['cause'];
    }
  | { id: string; at: number; kind: 'stop-moved'; symbol: string; stop: number }
  | { id: string; at: number; kind: 'step-down'; level: Level; why: 'weekly-limit' | 'loss-streak' };

/** An activity item before it gets its id and time (distributes over the union). */
type NewItem = ActivityItem extends infer A ? (A extends ActivityItem ? Omit<A, 'id' | 'at'> : never) : never;

export interface ChatMessage {
  id: string;
  from: 'client' | 'assistant';
  key: 'more-gold' | 'why' | 'pause' | 'free';
  text?: string;
}

export interface State {
  now: number;
  screen: Screen;
  setupDone: boolean;
  goal: Goal | null;
  risk: RiskAnswers;
  limits: Readonly<Limits>;
  pendingLimits: LimitChange | null;
  control: Control;
  shadow: boolean;
  week: { lossUsed: number; tradesToday: number; resultInclFees: number };
  intent: intents.Intent | null;
  /** The intent sheet is open (the client opened the notification). */
  sheet: boolean;
  dnd: boolean;
  position: Position | null;
  record: intents.ExecutionRecord | null;
  loss: ClosedTrade | null;
  revoking: boolean;
  notices: Notice[];
  activity: ActivityItem[];
  chat: ChatMessage[];
  lastRefusal: Refusal | null;
  /** One polite announcement at a time for the live region; `urgent` goes to the assertive one. */
  say: { polite: string; urgent: string };
  equity: number;
}

const POSITIONS_ON_REVOKE = ['keep', 'close'] as const;
export type OnRevoke = (typeof POSITIONS_ON_REVOKE)[number];

export function suitable(r: RiskAnswers): boolean | null {
  if (r.experience === null || r.leverage === null || r.afford === null) return null;
  return r.experience !== 'none' && r.leverage === 'right' && r.afford === 'yes';
}

export class Journey {
  private s: State;
  private listeners = new Set<() => void>();
  private seq = 1;
  readonly broker: SimulatedBroker;

  constructor(
    private readonly onEvent?: (e: AssistantEvent) => void,
    start: 'setup' | 'control' = 'setup',
    broker?: SimulatedBroker,
  ) {
    this.broker = broker ?? new SimulatedBroker();
    this.s = {
      now: START,
      screen: 'goals',
      setupDone: false,
      goal: null,
      risk: { experience: null, leverage: null, afford: null },
      limits: freezeLimits(exampleLimits),
      pendingLimits: null,
      control: { ...initial, lossStreak: 2 },
      shadow: false,
      week: { ...example.week },
      intent: null,
      sheet: false,
      dnd: false,
      position: null,
      record: null,
      loss: null,
      revoking: false,
      notices: [],
      activity: [],
      chat: [],
      lastRefusal: null,
      say: { polite: '', urgent: '' },
      equity: exampleLimits.budget + example.week.resultInclFees,
    };
    if (start === 'control') {
      // The example client after setup and the shadow review, at Ask first.
      let c = this.s.control;
      for (const e of [
        { type: 'suitability', passed: true },
        { type: 'shadowReviewed' },
        { type: 'raise', to: 'suggest', now: START },
        { type: 'raise', to: 'askFirst', now: START },
      ] as const) {
        c = reduce(c, e).state;
      }
      this.s = {
        ...this.s,
        screen: 'control',
        setupDone: true,
        goal: 'plan',
        risk: { experience: 'some', leverage: 'right', afford: 'yes' },
        control: c,
      };
    }
  }

  // ---- store plumbing ----
  getState = () => this.s;
  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };
  private set(patch: Partial<State>) {
    this.s = { ...this.s, ...patch };
    for (const fn of this.listeners) fn();
  }
  private id(prefix: string) {
    return `${prefix}${this.seq++}`;
  }
  private log(item: NewItem) {
    return [{ ...item, id: this.id('a'), at: this.s.now } as ActivityItem, ...this.s.activity];
  }
  private control(e: Parameters<typeof reduce>[1]) {
    const step = reduce(this.s.control, e);
    if (step.state !== this.s.control && step.state.level !== this.s.control.level) {
      this.onEvent?.({ type: 'level', level: step.state.level, mode: step.state.mode });
    }
    return step;
  }

  go(screen: Screen) {
    this.set({ screen });
    this.onEvent?.({ type: 'screen', screen });
  }

  // ---- setup (steps 1–4) ----
  chooseGoal(goal: Goal) {
    this.set({ goal });
  }
  answer<K extends keyof RiskAnswers>(k: K, v: RiskAnswers[K]) {
    this.set({ risk: { ...this.s.risk, [k]: v } });
  }
  finishRisk() {
    const ok = suitable(this.s.risk);
    if (ok === null) return;
    this.set({ control: this.control({ type: 'suitability', passed: ok }).state });
    this.go('limits');
  }

  /** Only this screen changes the limits (A2): tighter at once, looser after 24 h (A8). */
  saveLimits(next: Partial<Limits>) {
    const change = changeLimits(this.s.limits, next, this.s.now);
    const limits = freezeLimits({ ...this.s.limits, ...change.now });
    const pendingLimits = change.effectiveAt ? change : null;
    if (!this.s.setupDone) {
      this.set({ limits, pendingLimits, setupDone: true, shadow: true, activity: this.log({ kind: 'saved-limits' }) });
      this.go('control');
      return change;
    }
    this.set({ limits, pendingLimits, activity: this.log({ kind: 'saved-limits' }) });
    return change;
  }
  cancelLimitChange() {
    this.set({ pendingLimits: null });
  }

  // ---- shadow mode and the review ----
  /** The simulation skips to the end of the shadow fortnight (the example's clock stays on 8 December). */
  endShadow() {
    this.go('shadow');
  }
  chooseAfterShadow(level: 'watch' | 'suggest' | 'askFirst') {
    let c = this.control({ type: 'shadowReviewed' }).state;
    let refusal: Refusal | null = null;
    for (const to of ['suggest', 'askFirst'] as const) {
      if (to === 'askFirst' && level !== 'askFirst') break;
      if (level === 'watch') break;
      const step = reduce(c, { type: 'raise', to, now: this.s.now });
      if (step.refused) {
        refusal = step.refused;
        break;
      }
      c = step.state;
    }
    this.set({ control: c, shadow: false, lastRefusal: refusal });
    if (c.level !== 'watch') this.set({ activity: this.log({ kind: 'level', level: c.level }) });
    this.onEvent?.({ type: 'level', level: c.level, mode: c.mode });
    this.go('control');
  }

  // ---- control centre ----
  setLevel(to: Level) {
    const cur = this.s.control.level;
    if (to === cur) return;
    const ranks = ['watch', 'suggest', 'askFirst', 'withinLimits'];
    const step =
      ranks.indexOf(to) < ranks.indexOf(cur)
        ? this.control({ type: 'lower', to })
        : this.control({ type: 'raise', to, now: this.s.now });
    this.set({ control: step.state, lastRefusal: step.refused ?? null });
    if (!step.refused && step.state.level === to) this.set({ activity: this.log({ kind: 'level', level: to }) });
  }
  cancelRaise() {
    this.set({ control: this.control({ type: 'cancelRaise' }).state });
  }
  pause() {
    const step = this.control({ type: 'pause' });
    let intent = this.s.intent;
    if (intent && (intent.status === 'open' || intent.status === 'paused')) {
      const c = intents.cancel(intent);
      if (c.ok) intent = c.intent;
    }
    this.set({
      control: step.state,
      intent,
      sheet: false,
      activity: this.log({ kind: 'paused' }),
      say: { ...this.s.say, polite: 'paused' },
    });
    this.onEvent?.({ type: 'level', level: step.state.level, mode: step.state.mode });
  }
  resume() {
    const step = this.control({ type: 'resume' });
    this.set({
      control: step.state,
      activity: this.log({ kind: 'resumed' }),
      say: { ...this.s.say, polite: 'resumed' },
    });
    this.onEvent?.({ type: 'level', level: step.state.level, mode: step.state.mode });
  }
  askRevoke() {
    this.set({ revoking: true });
  }
  closeRevoke() {
    this.set({ revoking: false });
  }
  async revoke(onPositions: OnRevoke) {
    let { position, equity, week } = this.s;
    if (position && onPositions === 'close') {
      const closed = await this.broker.close(position.id, 'revoke');
      equity = (await this.broker.account()).equity;
      week = { ...week, resultInclFees: week.resultInclFees + closed.result - closed.fees };
      position = null;
    }
    const step = this.control({ type: 'revoke' });
    let intent = this.s.intent;
    if (intent && (intent.status === 'open' || intent.status === 'paused')) {
      const c = intents.cancel(intent);
      if (c.ok) intent = c.intent;
    }
    this.set({
      control: step.state,
      revoking: false,
      position,
      equity,
      week,
      intent,
      sheet: false,
      activity: this.log({ kind: 'revoked' }),
    });
    this.onEvent?.({ type: 'level', level: step.state.level, mode: 'off' });
  }

  // ---- the market (simulation panel) ----
  setDnd(on: boolean) {
    this.set({ dnd: on });
  }
  advance(ms: number) {
    const now = this.s.now + ms;
    this.broker.setNow(now);
    const step = this.control({ type: 'tick', now });
    const patch: Partial<State> = { now, control: step.state };
    if (step.state.level !== this.s.control.level) {
      patch.activity = this.log({ kind: 'level', level: step.state.level });
    }
    if (this.s.pendingLimits?.effectiveAt && now >= this.s.pendingLimits.effectiveAt) {
      patch.limits = freezeLimits({ ...this.s.limits, ...this.s.pendingLimits.later });
      patch.pendingLimits = null;
    }
    this.set(patch);
    return this.settleIntent();
  }

  private async inputs(p: Proposal) {
    return {
      limits: this.s.limits,
      instrument: this.broker.instrument(p.symbol),
      proposal: p,
      quote: await this.broker.quote(p.symbol),
      account: await this.broker.account(),
      week: this.s.week,
      clock: clockAt(this.s.now),
      news: await this.broker.news(p.symbol),
    };
  }

  /** The rule fires: the assistant forms a proposal sized from the maximum loss and checks it. */
  async breakout(symbol = example.breakout.symbol, overrideLots?: number, stopPips = example.breakout.stopPips) {
    this.broker.setBeat('breakout');
    const caps = capabilities(this.s.control);
    if (!caps.proposes) return null;
    const b = example.breakout;
    const instrument = this.broker.instrument(symbol);
    if (!instrument) return null;
    const lots = overrideLots ?? sizeFromRisk(this.s.limits.perTrade, stopPips, instrument);
    const proposal: Proposal = {
      symbol,
      side: 'buy',
      lots,
      entry: b.entry,
      stop: Math.round((b.entry - stopPips * instrument.pip) * 1e5) / 1e5,
      target: Math.round((b.entry + b.targetPips * instrument.pip) * 1e5) / 1e5,
    };
    const check = checkIntent(await this.inputs(proposal));
    if (check.verdict !== 'PASS') {
      this.refused(check.checks);
      return null;
    }
    const q = await this.broker.quote(symbol);
    const made = intents.createIntent({
      id: this.id('i'),
      level:
        this.s.control.level === 'withinLimits'
          ? 'withinLimits'
          : this.s.control.level === 'askFirst'
            ? 'askFirst'
            : 'suggest',
      proposal,
      why: { rule: 'breakout', facts: { close: b.close, volume: b.volume } },
      against: 'ecb',
      seen: {
        close: b.close,
        volume: b.volume,
        spread: example.fill.spread,
        age: (this.s.now - q.at) / 1000,
        news: example.news.at,
      },
      check,
      now: this.s.now,
    });
    if (!made.ok) return null;
    // The notification: delivered unless the phone is on do not disturb.
    const intent = this.s.dnd ? made.intent : intents.delivered(made.intent);
    this.set({ intent, sheet: false, say: { ...this.s.say, polite: 'intent' } });
    this.onEvent?.({ type: 'intent', status: 'open', symbol });
    return intent;
  }

  /** The proposal didn't pass: say so and do nothing (the errors board shows it). */
  private refused(checks: readonly Check[]) {
    const bad = checks.find((c) => c.verdict === 'FAIL') ?? checks.find((c) => c.verdict === 'UNKNOWN');
    if (!bad) return;
    let notice: Notice;
    if (bad.id === 'risk-per-trade' && bad.values) {
      notice = {
        id: this.id('n'),
        kind: 'too-much-risk',
        risk: Number(bad.values.risk),
        limit: Number(bad.values.limit),
      };
    } else if (bad.id === 'data-fresh') {
      notice = { id: this.id('n'), kind: 'stale', seconds: Number(bad.values?.seconds ?? 0) };
      this.set({ control: this.control({ type: 'dataStale' }).state });
    } else {
      notice = {
        id: this.id('n'),
        kind: 'recheck',
        failed: checks.filter((c) => c.verdict !== 'PASS').map((c) => c.id),
      };
    }
    this.set({ notices: [notice, ...this.s.notices], say: { ...this.s.say, polite: `notice:${notice.kind}` } });
  }

  openSheet() {
    if (!this.s.intent) return;
    this.set({ sheet: true, intent: intents.opened(this.s.intent, this.s.now) });
  }
  closeSheet() {
    this.set({ sheet: false });
  }
  pauseWindow() {
    if (!this.s.intent) return;
    const r =
      this.s.intent.status === 'paused'
        ? intents.resumeWindow(this.s.intent, this.s.now)
        : intents.pauseWindow(this.s.intent, this.s.now);
    if (r.ok) this.set({ intent: r.intent });
  }
  extendWindow() {
    if (!this.s.intent) return;
    const r = intents.extend(this.s.intent, this.s.now);
    if (r.ok) this.set({ intent: r.intent });
  }
  cancelIntent() {
    if (!this.s.intent) return;
    const r = intents.cancel(this.s.intent);
    if (r.ok) {
      this.set({
        intent: r.intent,
        sheet: false,
        activity: this.log({ kind: 'intent', status: 'cancelled', symbol: r.intent.proposal.symbol }),
      });
      this.onEvent?.({ type: 'intent', status: 'cancelled', symbol: r.intent.proposal.symbol });
    }
  }
  async approveIntent() {
    if (!this.s.intent) return;
    const r = intents.approve(this.s.intent, this.s.now);
    if (r.ok) {
      this.set({ intent: r.intent });
      await this.settleIntent();
    }
  }
  /** The window ran out (the panel can skip ahead); applies `due`. */
  async skipWindow() {
    if (!this.s.intent) return;
    await this.advance(Math.max(0, intents.remaining(this.s.intent, this.s.now)));
  }

  private async settleIntent() {
    const i = this.s.intent;
    if (!i) return;
    const d = intents.due(i, this.s.now);
    if (d.action === 'wait') return;
    if (d.action === 'lapse') {
      const lapsed = intents.lapse(i, d.lapse);
      this.set({
        intent: lapsed,
        sheet: false,
        notices: [{ id: this.id('n'), kind: 'lapsed', lapse: d.lapse }, ...this.s.notices],
        activity: this.log({ kind: 'intent', status: 'lapsed', symbol: i.proposal.symbol }),
        say: { ...this.s.say, polite: `lapsed:${d.lapse}` },
      });
      this.onEvent?.({ type: 'intent', status: 'lapsed', symbol: i.proposal.symbol });
      return;
    }
    // The second check, at execution, on fresh inputs.
    const recheck = checkIntent(await this.inputs(i.proposal));
    const placed = recheck.verdict === 'PASS' ? await this.broker.place(i.proposal) : null;
    const outcome = placed ?? { reason: 'connection' as const };
    const done = intents.execute(i, recheck, 'reason' in outcome ? outcome : outcome.fill);
    const patch: Partial<State> = { intent: done, sheet: false };
    if (done.status === 'executed' && !('reason' in outcome)) {
      patch.position = outcome.position;
      patch.record = done.record;
      patch.week = { ...this.s.week, tradesToday: this.s.week.tradesToday + 1 };
      patch.activity = this.log({ kind: 'filled', symbol: i.proposal.symbol, price: outcome.fill.price });
      patch.say = { ...this.s.say, polite: 'filled' };
      patch.screen = 'replay';
    } else if (done.status === 'rejected' && done.rejection) {
      patch.notices = [
        { id: this.id('n'), kind: 'price-moved', pips: done.rejection.pips ?? 0, symbol: i.proposal.symbol },
        ...this.s.notices,
      ];
      patch.activity = this.log({ kind: 'intent', status: 'rejected', symbol: i.proposal.symbol });
      patch.say = { ...this.s.say, polite: 'notice:price-moved' };
    } else {
      patch.notices = [{ id: this.id('n'), kind: 'recheck', failed: done.failed }, ...this.s.notices];
      patch.activity = this.log({ kind: 'intent', status: 'lapsed', symbol: i.proposal.symbol });
      patch.say = { ...this.s.say, polite: 'notice:recheck' };
    }
    this.set(patch);
    this.onEvent?.({ type: 'intent', status: done.status, symbol: i.proposal.symbol });
  }

  setBeat(beat: Beat) {
    this.broker.setBeat(beat);
    if (beat === 'stale') {
      this.set({
        control: this.control({ type: 'dataStale' }).state,
        notices: [{ id: this.id('n'), kind: 'stale', seconds: 40 }, ...this.s.notices],
        say: { ...this.s.say, polite: 'notice:stale' },
      });
    }
    if (beat === 'calm' && this.s.control.hold) this.set({ control: this.control({ type: 'dataFresh' }).state });
  }

  /** The market reaches the stop or the target of the open position. */
  async marketHits(which: 'stop' | 'target') {
    const p = this.s.position;
    if (!p) return;
    this.broker.setBeat(which === 'stop' ? 'reversal' : 'target');
    const closed = await this.broker.close(p.id, which);
    const net = closed.result - closed.fees;
    const lossUsed = net < 0 ? Math.round((this.s.week.lossUsed - net) * 100) / 100 : this.s.week.lossUsed;
    let control = this.control({ type: 'tradeClosed', result: net }).state;
    if (lossUsed >= this.s.limits.weeklyLoss) control = reduce(control, { type: 'weeklyLimitHit' }).state;
    let activity = this.log({
      kind: 'closed',
      symbol: p.symbol,
      result: closed.result,
      fees: closed.fees,
      cause: which,
    });
    if (control.level !== this.s.control.level && control.steppedDown) {
      activity = [
        { id: this.id('a'), at: this.s.now, kind: 'step-down', level: control.level, why: control.steppedDown },
        ...activity,
      ];
    }
    this.set({
      position: null,
      loss: net < 0 ? closed : null,
      control,
      week: { ...this.s.week, lossUsed, resultInclFees: Math.round((this.s.week.resultInclFees + net) * 100) / 100 },
      equity: (await this.broker.account()).equity,
      activity,
      say: net < 0 ? { ...this.s.say, urgent: 'stopped' } : { ...this.s.say, polite: 'target' },
    });
  }
  closeLoss() {
    this.set({ loss: null });
  }

  /** Override on an open position the assistant opened: a stop that would risk more than the limit is refused. */
  async moveStop(stop: number): Promise<'ok' | 'too-much-risk' | 'wrong-side'> {
    const p = this.s.position;
    if (!p) return 'wrong-side';
    if (p.side === 'buy' ? stop >= p.open : stop <= p.open) return 'wrong-side';
    const instrument = this.broker.instrument(p.symbol);
    if (!instrument) return 'wrong-side';
    const risk = riskEur({ ...p, entry: p.open, stop }, instrument);
    if (risk > this.s.limits.perTrade) return 'too-much-risk';
    const moved = await this.broker.modifyStop(p.id, stop);
    this.set({ position: moved, activity: this.log({ kind: 'stop-moved', symbol: p.symbol, stop }) });
    return 'ok';
  }
  async closeNow() {
    const p = this.s.position;
    if (!p) return;
    const closed = await this.broker.close(p.id, 'client');
    const net = closed.result - closed.fees;
    this.set({
      position: null,
      week: {
        ...this.s.week,
        lossUsed: net < 0 ? Math.round((this.s.week.lossUsed - net) * 100) / 100 : this.s.week.lossUsed,
        resultInclFees: Math.round((this.s.week.resultInclFees + net) * 100) / 100,
      },
      control: this.control({ type: 'tradeClosed', result: net }).state,
      equity: (await this.broker.account()).equity,
      activity: this.log({
        kind: 'closed',
        symbol: p.symbol,
        result: closed.result,
        fees: closed.fees,
        cause: 'client',
      }),
      say: { ...this.s.say, polite: 'closed' },
    });
  }

  marginCallMain() {
    this.set({
      notices: [
        {
          id: this.id('n'),
          kind: 'margin-main',
          level: example.mainAccount.marginLevel,
          closeOut: example.mainAccount.closeOutAt,
        },
        ...this.s.notices,
      ],
      say: { ...this.s.say, urgent: 'margin' },
    });
  }
  dismiss(id: string) {
    this.set({ notices: this.s.notices.filter((n) => n.id !== id) });
  }

  // ---- chat: proposes and explains; it never changes limits or places orders (A2) ----
  ask(key: ChatMessage['key']) {
    this.set({
      chat: [...this.s.chat, { id: this.id('c'), from: 'client', key }, { id: this.id('c'), from: 'assistant', key }],
    });
  }
}

export const pips = pipsBetween;
