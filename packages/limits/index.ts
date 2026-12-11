// @tickmill-ai/limits: the client's limits and the checks the platform runs on every intent, twice (when it is formed
// and again at execution). Pure TypeScript, no model, no network: limits live in the account, not in the conversation
// (A2). Every check fails closed: a check without its input is UNKNOWN, never PASS (A3, ACHERON § 11.3).

export type Verdict = 'PASS' | 'FAIL' | 'UNKNOWN';
export type Rule = 'A1' | 'A2' | 'A3' | 'A4' | 'A5' | 'A6' | 'A7' | 'A8' | 'A9' | 'A10';

export interface Limits {
  /** Money set aside in the assistant's sub-account, EUR. */
  budget: number;
  /** Stops new trades when reached; a trigger, not a cap (gaps can pass it). EUR. */
  weeklyLoss: number;
  /** Most the assistant may risk on one trade, entry to stop. EUR. */
  perTrade: number;
  /** Leverage cap: total notional at most `leverage` × budget. */
  leverage: number;
  tradesPerDay: number;
  instruments: readonly string[];
  direction: 'long' | 'both';
  /** Trading days (1 = Monday … 7 = Sunday) and hours, CET, `from` inclusive, `to` exclusive. */
  hours: { days: readonly number[]; from: number; to: number };
  /** No new trade within 60 minutes before a high-impact release. */
  avoidNews: boolean;
}

export interface Instrument {
  symbol: string;
  /** Size of one pip in price units. */
  pip: number;
  /** Value of one pip for 1.00 lot, in EUR. */
  pipEurPerLot: number;
  /** Notional of 1.00 lot, in EUR. */
  notionalEurPerLot: number;
}

export interface Proposal {
  symbol: string;
  side: 'buy' | 'sell';
  lots: number;
  entry: number;
  stop: number;
  target: number;
}

export interface Quote {
  symbol: string;
  bid: number;
  ask: number;
  /** When the price was observed, ms since the epoch. */
  at: number;
}

export interface Account {
  equity: number;
  marginUsed: number;
  openNotional: number;
}

export interface Week {
  lossUsed: number;
  tradesToday: number;
}

/** Day of week (1 = Monday) and hour (decimal, CET) at the time of the check. */
export interface Clock {
  now: number;
  day: number;
  hour: number;
}

/** Minutes to the next high-impact release for the instrument; null when none is scheduled in the next 24 h. */
export interface News {
  minutesToHighImpact: number | null;
}

export interface CheckInput {
  limits: Limits;
  instrument: Instrument;
  proposal: Proposal;
  quote: Quote;
  account: Account;
  week: Week;
  clock: Clock;
  news: News;
}

export type CheckId =
  | 'limits-set'
  | 'instrument'
  | 'direction'
  | 'hours'
  | 'news'
  | 'stop'
  | 'risk-per-trade'
  | 'weekly-loss'
  | 'trades-per-day'
  | 'leverage'
  | 'margin'
  | 'data-fresh';

export interface Check {
  id: CheckId;
  rule: Rule;
  verdict: Verdict;
  /** A stable reason code; the interface words come from the app's strings. */
  reason: string;
  values?: Readonly<Record<string, number | string>>;
}

export interface Result {
  verdict: Verdict;
  checks: readonly Check[];
  /** Risk entry to stop in EUR, when it could be computed. */
  risk?: number;
  margin?: number;
}

/** Older prices than this make the assistant hold (A3). */
export const STALE_MS = 5_000;
/** Minutes before a high-impact release in which no new trade starts. */
export const NEWS_WINDOW_MIN = 60;
/** Raising a limit takes effect after this long (A8). */
export const COOLING_OFF_MS = 24 * 60 * 60 * 1000;

export const round2 = (n: number) => Math.round(n * 100) / 100;

export function pipsBetween(a: number, b: number, instrument: Pick<Instrument, 'pip'>): number {
  return Math.round(Math.abs(a - b) / instrument.pip);
}

export function riskEur(p: Proposal, instrument: Instrument): number {
  return round2(pipsBetween(p.entry, p.stop, instrument) * instrument.pipEurPerLot * p.lots);
}

export function notionalEur(p: Pick<Proposal, 'lots'>, instrument: Instrument): number {
  return round2(p.lots * instrument.notionalEurPerLot);
}

export function marginEur(p: Pick<Proposal, 'lots'>, instrument: Instrument, leverage: number): number {
  return round2(notionalEur(p, instrument) / leverage);
}

/** The largest size, in 0.01 lot steps, whose risk to the stop stays within `perTrade` (sizing from maximum loss). */
export function sizeFromRisk(perTrade: number, stopPips: number, instrument: Instrument): number {
  if (!(perTrade > 0) || !(stopPips > 0) || !(instrument.pipEurPerLot > 0)) return 0;
  return Math.floor((perTrade / (stopPips * instrument.pipEurPerLot)) * 100 + 1e-9) / 100;
}

/** Worst week the setup states in money: the limit (it stops new trades only) plus `open` trades gapping to
 *  `gapFactor` times their risk. With the example client: €200 + 2 × (2 × €30) = €320. */
export function worstWeek(limits: Pick<Limits, 'weeklyLoss' | 'perTrade'>, open = 2, gapFactor = 2): number {
  return limits.weeklyLoss + open * gapFactor * limits.perTrade;
}

const isNum = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);

function limitsComplete(l: Partial<Limits> | undefined): l is Limits {
  return (
    !!l &&
    [l.budget, l.weeklyLoss, l.perTrade, l.leverage, l.tradesPerDay].every((n) => isNum(n) && n > 0) &&
    Array.isArray(l.instruments) &&
    l.instruments.length > 0 &&
    (l.direction === 'long' || l.direction === 'both') &&
    !!l.hours &&
    typeof l.avoidNews === 'boolean'
  );
}

const unknown = (id: CheckId, rule: Rule, reason = 'no-input'): Check => ({ id, rule, verdict: 'UNKNOWN', reason });
const pass = (id: CheckId, rule: Rule, values?: Check['values']): Check => ({
  id,
  rule,
  verdict: 'PASS',
  reason: 'ok',
  ...(values ? { values } : {}),
});
const fail = (id: CheckId, rule: Rule, reason: string, values?: Check['values']): Check => ({
  id,
  rule,
  verdict: 'FAIL',
  reason,
  ...(values ? { values } : {}),
});

/** FAIL wins (it says why); otherwise any UNKNOWN holds; PASS only when every check passed. */
export function combine(checks: readonly Check[]): Verdict {
  if (checks.length === 0) return 'UNKNOWN';
  if (checks.some((c) => c.verdict === 'FAIL')) return 'FAIL';
  if (checks.some((c) => c.verdict === 'UNKNOWN')) return 'UNKNOWN';
  return 'PASS';
}

/** Every check on an intent. Any missing input makes its checks UNKNOWN, so the result can't be PASS. */
export function checkIntent(input: Partial<CheckInput>): Result {
  const { limits, instrument, proposal: p, quote, account, week, clock, news } = input;
  const checks: Check[] = [];
  const set = limitsComplete(limits);
  checks.push(set ? pass('limits-set', 'A1') : unknown('limits-set', 'A1', 'limits-missing'));
  const L = set ? limits : undefined;

  // Price data: missing or older than STALE_MS is a hold (A3).
  if (!quote || !clock || !isNum(quote.at) || !isNum(clock.now) || !(quote.bid > 0) || !(quote.ask > 0)) {
    checks.push(unknown('data-fresh', 'A3'));
  } else {
    const age = clock.now - quote.at;
    checks.push(
      age > STALE_MS || age < 0
        ? {
            id: 'data-fresh',
            rule: 'A3',
            verdict: 'UNKNOWN',
            reason: 'stale',
            values: { seconds: Math.round(age / 1000) },
          }
        : pass('data-fresh', 'A3', { ms: age }),
    );
  }

  if (!L || !p) {
    checks.push(unknown('instrument', 'A1'), unknown('direction', 'A1'));
  } else {
    checks.push(
      L.instruments.includes(p.symbol)
        ? pass('instrument', 'A1')
        : fail('instrument', 'A1', 'not-allowed', { symbol: p.symbol }),
      L.direction === 'both' || p.side === 'buy' ? pass('direction', 'A1') : fail('direction', 'A1', 'long-only'),
    );
  }

  if (!L || !clock || !isNum(clock.day) || !isNum(clock.hour)) {
    checks.push(unknown('hours', 'A1'));
  } else {
    const open = L.hours.days.includes(clock.day) && clock.hour >= L.hours.from && clock.hour < L.hours.to;
    checks.push(open ? pass('hours', 'A1') : fail('hours', 'A1', 'outside-hours'));
  }

  if (!L) {
    checks.push(unknown('news', 'A3'));
  } else if (!L.avoidNews) {
    checks.push(pass('news', 'A3', { off: 'yes' }));
  } else if (!news || (news.minutesToHighImpact !== null && !isNum(news.minutesToHighImpact))) {
    // The calendar is an input like any other: unreadable means hold.
    checks.push(unknown('news', 'A3', 'calendar-missing'));
  } else if (news.minutesToHighImpact !== null && news.minutesToHighImpact <= NEWS_WINDOW_MIN) {
    checks.push(fail('news', 'A3', 'news-soon', { minutes: news.minutesToHighImpact }));
  } else {
    checks.push(pass('news', 'A3'));
  }

  let risk: number | undefined;
  let margin: number | undefined;
  if (!p || !instrument || !isNum(p.entry) || !isNum(p.stop) || !isNum(p.lots) || p.lots <= 0) {
    checks.push(unknown('stop', 'A1'), unknown('risk-per-trade', 'A1'));
  } else {
    const wrongSide = p.side === 'buy' ? p.stop >= p.entry : p.stop <= p.entry;
    if (wrongSide) {
      checks.push(fail('stop', 'A1', 'no-stop'), unknown('risk-per-trade', 'A1', 'no-stop'));
    } else {
      risk = riskEur(p, instrument);
      checks.push(pass('stop', 'A1', { pips: pipsBetween(p.entry, p.stop, instrument) }));
      checks.push(
        !L
          ? unknown('risk-per-trade', 'A1')
          : risk <= L.perTrade
            ? pass('risk-per-trade', 'A1', { risk, limit: L.perTrade })
            : fail('risk-per-trade', 'A1', 'too-much-risk', { risk, limit: L.perTrade }),
      );
    }
  }

  if (!L || !week || !isNum(week.lossUsed)) {
    checks.push(unknown('weekly-loss', 'A10'));
  } else if (week.lossUsed >= L.weeklyLoss) {
    checks.push(fail('weekly-loss', 'A10', 'limit-reached', { used: week.lossUsed, limit: L.weeklyLoss }));
  } else if (risk === undefined) {
    checks.push(unknown('weekly-loss', 'A10'));
  } else {
    const left = round2(L.weeklyLoss - week.lossUsed);
    checks.push(
      risk <= left
        ? pass('weekly-loss', 'A10', { left, limit: L.weeklyLoss })
        : fail('weekly-loss', 'A10', 'not-enough-left', { left, risk }),
    );
  }

  if (!L || !week || !isNum(week.tradesToday)) {
    checks.push(unknown('trades-per-day', 'A1'));
  } else {
    checks.push(
      week.tradesToday < L.tradesPerDay
        ? pass('trades-per-day', 'A1', { today: week.tradesToday, limit: L.tradesPerDay })
        : fail('trades-per-day', 'A1', 'cap-reached', { today: week.tradesToday, limit: L.tradesPerDay }),
    );
  }

  if (!L || !p || !instrument || !account || !isNum(account.openNotional) || !isNum(account.equity)) {
    checks.push(unknown('leverage', 'A1'), unknown('margin', 'A3'));
  } else {
    const notional = notionalEur(p, instrument) + account.openNotional;
    const effective = round2(notional / L.budget);
    checks.push(
      effective <= L.leverage
        ? pass('leverage', 'A1', { effective, cap: L.leverage })
        : fail('leverage', 'A1', 'over-cap', { effective, cap: L.leverage }),
    );
    margin = marginEur(p, instrument, L.leverage);
    const free = round2(account.equity - account.marginUsed);
    checks.push(
      margin <= free
        ? pass('margin', 'A3', { margin, free })
        : fail('margin', 'A3', 'not-enough-margin', { margin, free }),
    );
  }

  return {
    verdict: combine(checks),
    checks: Object.freeze(checks.map((c) => Object.freeze(c))),
    ...(risk !== undefined ? { risk } : {}),
    ...(margin !== undefined ? { margin } : {}),
  };
}

// ---- Changing limits (A2, A8): tighten at once, loosen after a cooling-off ----

export type LimitField = keyof Limits;

export interface LimitChange {
  /** Applied now: every field that got tighter. */
  now: Partial<Limits>;
  /** Applied at `effectiveAt` if not cancelled: every field that got looser. */
  later: Partial<Limits>;
  effectiveAt: number | null;
}

const subset = (a: readonly (string | number)[], b: readonly (string | number)[]) => a.every((x) => b.includes(x));

/** True when `next` allows no more than `current` for this field. */
export function isTighter<K extends LimitField>(field: K, next: Limits[K], current: Limits[K]): boolean {
  switch (field) {
    case 'instruments':
      return subset(next as Limits['instruments'], current as Limits['instruments']);
    case 'direction':
      return next === current || next === 'long';
    case 'avoidNews':
      return next === current || next === true;
    case 'hours': {
      const n = next as Limits['hours'];
      const c = current as Limits['hours'];
      return subset(n.days, c.days) && n.from >= c.from && n.to <= c.to;
    }
    default:
      return (next as number) <= (current as number);
  }
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** Splits an edit of the limits into what applies now and what waits 24 h (A8). Chat never calls this; only the
 *  limits screen does (A2). */
export function changeLimits(current: Limits, next: Partial<Limits>, now: number): LimitChange {
  const tighter: Partial<Limits> = {};
  const looser: Partial<Limits> = {};
  for (const field of Object.keys(next) as LimitField[]) {
    const value = next[field];
    if (value === undefined || same(value, current[field])) continue;
    const target = isTighter(field, value as never, current[field] as never) ? tighter : looser;
    (target as Record<string, unknown>)[field] = value;
  }
  const waits = Object.keys(looser).length > 0;
  return { now: tighter, later: looser, effectiveAt: waits ? now + COOLING_OFF_MS : null };
}

export function freezeLimits(l: Limits): Readonly<Limits> {
  return Object.freeze({
    ...l,
    instruments: Object.freeze([...l.instruments]),
    hours: Object.freeze({ ...l.hours, days: Object.freeze([...l.hours.days]) }),
  });
}
