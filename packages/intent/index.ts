// @tickmill-ai/intent: preview → intent → execution record (the TVA preview pattern, A4–A6, A9). An intent says what
// the assistant plans to do, why, and why it might be wrong, before anything happens. Its window can be paused and
// extended (WCAG 2.2.1). At Within limits it executes after the window only if the client was told and has opened
// the app since: silence is never consent. The limits are checked again at execution; anything changed, it lapses.
// What the assistant saw is frozen at decision time, so the replay shows it as it was (A5).
import type { Proposal, Result } from '@tickmill-ai/limits';

export type IntentLevel = 'suggest' | 'askFirst' | 'withinLimits';
export type Status = 'open' | 'paused' | 'approved' | 'cancelled' | 'lapsed' | 'executed' | 'rejected';
export type Lapse = 'unseen' | 'no-answer' | 'recheck' | 'expired-after-approval';

export const WINDOW_MS = 120_000;
export const EXTEND_MS = 60_000;
export const MAX_EXTENSIONS = 2;

export interface Why {
  /** The client's rule that fired, in the client's own words from setup. */
  rule: string;
  facts: Readonly<Record<string, string | number>>;
}

export interface Fill {
  price: number;
  at: number;
  spread: number;
  lots: number;
}

export interface Rejection {
  reason: 'price-moved' | 'market-closed' | 'connection';
  pips?: number;
}

export interface ExecutionRecord {
  proposal: Proposal;
  why: Why;
  against: string;
  seen: Readonly<Record<string, string | number>>;
  checksAtIntent: Result;
  checksAtExecution: Result;
  fill: Fill;
}

export interface Intent {
  id: string;
  level: IntentLevel;
  proposal: Proposal;
  why: Why;
  against: string;
  seen: Readonly<Record<string, string | number>>;
  check: Result;
  createdAt: number;
  expiresAt: number;
  /** Time left when the window was paused. */
  remainingMs: number | null;
  extensions: number;
  delivered: boolean;
  seenAt: number | null;
  status: Status;
  lapse: Lapse | null;
  failed: readonly string[];
  rejection: Rejection | null;
  record: ExecutionRecord | null;
}

export type Refusal = 'checks-not-passed' | 'no-case-against' | 'not-open' | 'expired' | 'no-more-extensions';
export type Made = { ok: true; intent: Intent } | { ok: false; refused: Refusal };

function deepFreeze<T>(o: T): T {
  if (o && typeof o === 'object' && !Object.isFrozen(o)) {
    for (const v of Object.values(o)) deepFreeze(v);
    Object.freeze(o);
  }
  return o;
}

const with_ = (i: Intent, patch: Partial<Intent>): Intent => deepFreeze({ ...i, ...patch });

export function createIntent(a: {
  id: string;
  level: IntentLevel;
  proposal: Proposal;
  why: Why;
  against: string;
  seen: Record<string, string | number>;
  check: Result;
  now: number;
  windowMs?: number;
}): Made {
  if (a.check.verdict !== 'PASS') return { ok: false, refused: 'checks-not-passed' };
  if (!a.against.trim()) return { ok: false, refused: 'no-case-against' };
  return {
    ok: true,
    intent: deepFreeze({
      id: a.id,
      level: a.level,
      proposal: { ...a.proposal },
      why: { rule: a.why.rule, facts: { ...a.why.facts } },
      against: a.against,
      seen: { ...a.seen },
      check: a.check,
      createdAt: a.now,
      expiresAt: a.now + (a.windowMs ?? WINDOW_MS),
      remainingMs: null,
      extensions: 0,
      delivered: false,
      seenAt: null,
      status: 'open',
      lapse: null,
      failed: [],
      rejection: null,
      record: null,
    }),
  };
}

const live = (i: Intent) => i.status === 'open' || i.status === 'paused';

export const delivered = (i: Intent): Intent => (live(i) ? with_(i, { delivered: true }) : i);
export const opened = (i: Intent, now: number): Intent => (live(i) ? with_(i, { seenAt: i.seenAt ?? now }) : i);

/** Time left in the window; a paused window doesn't run. */
export function remaining(i: Intent, now: number): number {
  if (i.status === 'paused') return i.remainingMs ?? 0;
  if (i.status !== 'open') return 0;
  return Math.max(0, i.expiresAt - now);
}

export function pauseWindow(i: Intent, now: number): Made {
  if (i.status !== 'open') return { ok: false, refused: 'not-open' };
  return { ok: true, intent: with_(i, { status: 'paused', remainingMs: Math.max(0, i.expiresAt - now) }) };
}

export function resumeWindow(i: Intent, now: number): Made {
  if (i.status !== 'paused') return { ok: false, refused: 'not-open' };
  return { ok: true, intent: with_(i, { status: 'open', expiresAt: now + (i.remainingMs ?? 0), remainingMs: null }) };
}

export function extend(i: Intent, now: number): Made {
  if (!live(i)) return { ok: false, refused: 'not-open' };
  if (i.extensions >= MAX_EXTENSIONS) return { ok: false, refused: 'no-more-extensions' };
  if (i.status === 'paused') {
    return {
      ok: true,
      intent: with_(i, { remainingMs: (i.remainingMs ?? 0) + EXTEND_MS, extensions: i.extensions + 1 }),
    };
  }
  if (now >= i.expiresAt) return { ok: false, refused: 'expired' };
  return { ok: true, intent: with_(i, { expiresAt: i.expiresAt + EXTEND_MS, extensions: i.extensions + 1 }) };
}

export function approve(i: Intent, now: number): Made {
  if (!live(i)) return { ok: false, refused: 'not-open' };
  if (i.status === 'open' && now >= i.expiresAt) return { ok: false, refused: 'expired' };
  return { ok: true, intent: with_(i, { status: 'approved', seenAt: i.seenAt ?? now }) };
}

export function cancel(i: Intent): Made {
  if (!live(i)) return { ok: false, refused: 'not-open' };
  return { ok: true, intent: with_(i, { status: 'cancelled' }) };
}

export type Due = { action: 'wait' } | { action: 'execute' } | { action: 'lapse'; lapse: Lapse };

/** What happens to an intent at `now`. */
export function due(i: Intent, now: number): Due {
  if (i.status === 'approved') return { action: 'execute' };
  if (i.status !== 'open' || now < i.expiresAt) return { action: 'wait' };
  if (i.level !== 'withinLimits') return { action: 'lapse', lapse: 'no-answer' };
  // Silence is never consent: the window only counts if the client was told and has looked.
  return i.delivered && i.seenAt !== null ? { action: 'execute' } : { action: 'lapse', lapse: 'unseen' };
}

export const lapse = (i: Intent, why: Lapse, failed: readonly string[] = []): Intent =>
  with_(i, { status: 'lapsed', lapse: why, failed: [...failed] });

/** The second check, at execution, then the broker's answer. Not retried on failure. */
export function execute(i: Intent, recheck: Result, outcome: Fill | Rejection): Intent {
  if (recheck.verdict !== 'PASS') {
    return lapse(
      i,
      'recheck',
      recheck.checks.filter((c) => c.verdict !== 'PASS').map((c) => c.id),
    );
  }
  if ('reason' in outcome) return with_(i, { status: 'rejected', rejection: { ...outcome } });
  return with_(i, {
    status: 'executed',
    record: {
      proposal: i.proposal,
      why: i.why,
      against: i.against,
      seen: i.seen,
      checksAtIntent: i.check,
      checksAtExecution: recheck,
      fill: { ...outcome },
    },
  });
}

// ---- Track record (A9): losses, fees and the do-nothing line, with stated uncertainty ----

export interface Closed {
  result: number;
  fees: number;
}

export const ENOUGH_TRADES = 30;

export function trackRecord(trades: readonly Closed[]) {
  const net = trades.reduce((s, t) => s + t.result - t.fees, 0);
  const wins = trades.filter((t) => t.result - t.fees > 0).length;
  return {
    count: trades.length,
    wins,
    losses: trades.length - wins,
    net: Math.round(net * 100) / 100,
    fees: Math.round(trades.reduce((s, t) => s + t.fees, 0) * 100) / 100,
    doNothing: 0,
    /** Below ENOUGH_TRADES the record can't tell skill from luck; the screen says so. */
    enough: trades.length >= ENOUGH_TRADES,
  };
}
