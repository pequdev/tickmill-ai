// @tickmill-ai/control: the autonomy ladder, pause and revoke as a typed state machine (experience-design.md § 4, the
// revised state diagram). Rules: raising a level is the client's (Watch → Suggest needs the suitability check, Suggest
// → Ask first the shadow review) and raising to Within limits waits 24 h (cooling-off); lowering is immediate; the
// platform steps down on its own after a breach (weekly loss limit → Suggest; 3 losses in a row → one level down, not
// below Suggest); a pause is the client's and only the client lifts it; stale data is a hold, not a pause; revoke is
// absorbing.

export const LEVELS = ['watch', 'suggest', 'askFirst', 'withinLimits'] as const;
export type Level = (typeof LEVELS)[number];

export const RAISE_WAIT_MS = 24 * 60 * 60 * 1000;
export const LOSS_STREAK_STEP_DOWN = 3;

export type Mode = 'active' | 'paused' | 'off';

export interface Control {
  mode: Mode;
  /** The level while active; the level a resume returns to while paused. */
  level: Level;
  /** A raise the client asked for, and when it takes effect. */
  pending: { to: Level; at: number } | null;
  suitability: boolean;
  shadowReviewed: boolean;
  lossStreak: number;
  /** Why the last automatic step-down happened, for the screen that explains it. */
  steppedDown: 'weekly-limit' | 'loss-streak' | null;
  /** Data stale: new intents stop and resume by themselves. Not a pause. */
  hold: boolean;
}

export type ControlEvent =
  | { type: 'suitability'; passed: boolean }
  | { type: 'shadowReviewed' }
  | { type: 'raise'; to: Level; now: number }
  | { type: 'cancelRaise' }
  | { type: 'tick'; now: number }
  | { type: 'lower'; to: Level }
  | { type: 'pause' }
  | { type: 'resume' }
  | { type: 'revoke' }
  | { type: 'tradeClosed'; result: number }
  | { type: 'weeklyLimitHit' }
  | { type: 'dataStale' }
  | { type: 'dataFresh' };

export type Refusal = 'off' | 'paused' | 'not-higher' | 'suitability' | 'shadow-review' | 'not-lower';

export interface Step {
  state: Control;
  refused?: Refusal;
}

export const initial: Control = Object.freeze({
  mode: 'active',
  level: 'watch',
  pending: null,
  suitability: false,
  shadowReviewed: false,
  lossStreak: 0,
  steppedDown: null,
  hold: false,
});

export const rank = (l: Level) => LEVELS.indexOf(l);
const lower = (a: Level, b: Level) => (rank(a) <= rank(b) ? a : b);

/** What a level allows (Parasuraman, Sheridan & Wickens: a level per stage). */
export function capabilities(c: Control) {
  const active = c.mode === 'active';
  const r = rank(c.level);
  return {
    monitors: c.mode !== 'off',
    proposes: active && !c.hold && r >= rank('suggest'),
    asksFirst: active && !c.hold && c.level === 'askFirst',
    executesAfterWindow: active && !c.hold && c.level === 'withinLimits',
  };
}

function next(c: Control, patch: Partial<Control>): Step {
  return { state: Object.freeze({ ...c, ...patch }) };
}
const refuse = (c: Control, refused: Refusal): Step => ({ state: c, refused });

export function reduce(c: Control, e: ControlEvent): Step {
  // Revoke is absorbing: nothing brings the assistant back except a new setup, which is a new machine.
  if (c.mode === 'off') return refuse(c, 'off');

  switch (e.type) {
    case 'suitability':
      return next(c, { suitability: e.passed });
    case 'shadowReviewed':
      return next(c, { shadowReviewed: true });
    case 'raise': {
      if (c.mode === 'paused') return refuse(c, 'paused');
      if (rank(e.to) <= rank(c.level)) return refuse(c, 'not-higher');
      if (rank(e.to) >= rank('suggest') && !c.suitability) return refuse(c, 'suitability');
      if (rank(e.to) >= rank('askFirst') && !c.shadowReviewed) return refuse(c, 'shadow-review');
      if (e.to === 'withinLimits') return next(c, { pending: { to: e.to, at: e.now + RAISE_WAIT_MS } });
      return next(c, { level: e.to, pending: null, steppedDown: null });
    }
    case 'cancelRaise':
      return next(c, { pending: null });
    case 'tick':
      if (c.pending && e.now >= c.pending.at && c.mode === 'active') {
        return next(c, { level: c.pending.to, pending: null, steppedDown: null });
      }
      return { state: c };
    case 'lower':
      if (rank(e.to) >= rank(c.level)) return refuse(c, 'not-lower');
      return next(c, { level: e.to, pending: null });
    case 'pause':
      return next(c, { mode: 'paused', pending: null });
    case 'resume':
      return c.mode === 'paused' ? next(c, { mode: 'active' }) : { state: c };
    case 'revoke':
      return next(c, { mode: 'off', pending: null });
    case 'tradeClosed': {
      if (e.result >= 0) return next(c, { lossStreak: 0 });
      const streak = c.lossStreak + 1;
      if (streak >= LOSS_STREAK_STEP_DOWN && rank(c.level) > rank('suggest')) {
        const down = LEVELS[rank(c.level) - 1] ?? 'suggest';
        return next(c, { lossStreak: 0, level: down, pending: null, steppedDown: 'loss-streak' });
      }
      return next(c, { lossStreak: streak });
    }
    case 'weeklyLimitHit':
      return next(c, {
        level: lower(c.level, 'suggest'),
        pending: null,
        steppedDown: rank(c.level) > rank('suggest') ? 'weekly-limit' : c.steppedDown,
      });
    case 'dataStale':
      return next(c, { hold: true });
    case 'dataFresh':
      return next(c, { hold: false });
  }
}

/** Folds events, for tests and replays. */
export function run(events: readonly ControlEvent[], from: Control = initial): Control {
  return events.reduce((s, e) => reduce(s, e).state, from);
}
