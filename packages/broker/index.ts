// @tickmill-ai/broker: the port the assistant talks to for quotes, orders, margin and positions, and a deterministic
// simulated adapter with the example client's scenario as fixtures. Nothing here reaches a real broker: no accounts,
// quotes or orders. A real adapter implements the same port later.
import {
  type Account,
  type Clock,
  type Instrument,
  type Limits,
  type News,
  type Proposal,
  pipsBetween,
  type Quote,
  round2,
} from '@tickmill-ai/limits';

export interface Position {
  id: string;
  symbol: string;
  side: 'buy' | 'sell';
  lots: number;
  open: number;
  stop: number;
  target: number;
  openedAt: number;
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
export interface ClosedTrade {
  position: Position;
  price: number;
  at: number;
  result: number;
  fees: number;
  cause: 'stop' | 'target' | 'client' | 'revoke';
}

export interface BrokerPort {
  instrument(symbol: string): Instrument | undefined;
  quote(symbol: string): Promise<Quote>;
  news(symbol: string): Promise<News>;
  account(): Promise<Account>;
  positions(): Promise<readonly Position[]>;
  place(p: Proposal): Promise<{ fill: Fill; position: Position } | Rejection>;
  modifyStop(id: string, stop: number): Promise<Position>;
  close(id: string, cause?: ClosedTrade['cause']): Promise<ClosedTrade>;
}

// ---- The example client (data/research/tickmill-ai/experience-design.md). Illustrative values. ----

export const instruments: Record<string, Instrument> = {
  // One pip on 1.00 lot is $10, about €9.22 at 1.085; notional in the base currency.
  'EUR/USD': { symbol: 'EUR/USD', pip: 0.0001, pipEurPerLot: 10 / 1.085, notionalEurPerLot: 100_000 },
  'GBP/USD': { symbol: 'GBP/USD', pip: 0.0001, pipEurPerLot: 10 / 1.085, notionalEurPerLot: 117_000 },
  // 100 oz a lot; one pip (0.01) is $1.
  'XAU/USD': { symbol: 'XAU/USD', pip: 0.01, pipEurPerLot: 1 / 1.085, notionalEurPerLot: 244_000 },
};

export const exampleLimits: Limits = {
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

export const example = {
  rule: {
    en: "Breakout: buy when a 1-hour candle closes above the previous day's high with volume above its 20-bar average; stop 30 pips, target 60.",
    pl: 'Wybicie: kupuj, gdy świeca godzinowa zamknie się powyżej wczorajszego maksimum przy wolumenie wyższym niż średnia z 20 świec — stop 30 pipsów, cel 60.',
    de: 'Ausbruch: kaufen, wenn eine 1-Stunden-Kerze über dem Vortageshoch schließt und das Volumen über dem Schnitt von 20 Kerzen liegt. Stop 30 Pips, Ziel 60.',
  },
  week: { lossUsed: 96, tradesToday: 1, resultInclFees: -41 },
  mainAccount: { marginLevel: 62, closeOutAt: 50 },
  // Tickmill Europe Ltd's figure as served on 4–5 Dec 2026; a live build uses the live figure.
  lossRate: { pct: 74, entity: 'Tickmill Europe Ltd' },
  // The shadow fortnight: 9 proposals the rule would have made, with costs.
  shadow: [
    { result: 52, fees: 1 },
    { result: 49, fees: 1 },
    { result: 55, fees: 1 },
    { result: 31, fees: 1 },
    { result: 12, fees: 1 },
    { result: -28, fees: 1 },
    { result: -29, fees: 1 },
    { result: -86, fees: 1 },
    { result: -61, fees: 1 },
  ],
  // The trade the rule finds at 10:40 CET on Tuesday 8 December 2026.
  breakout: {
    symbol: 'EUR/USD',
    side: 'buy' as const,
    entry: 1.085,
    stopPips: 30,
    targetPips: 60,
    close: 1.0852,
    volume: 1.6,
  },
  news: { label: 'ECB', at: '14:30' },
  fill: { price: 1.0851, spread: 0.1 },
};

/** 10:40 CET (09:40 UTC) on Tuesday 8 December 2026. */
export const START = Date.UTC(2026, 11, 8, 9, 40);

/** CET in December is UTC+1. */
export function clockAt(now: number): Clock {
  const d = new Date(now + 60 * 60 * 1000);
  const day = d.getUTCDay() === 0 ? 7 : d.getUTCDay();
  return { now, day, hour: d.getUTCHours() + d.getUTCMinutes() / 60 };
}

export function timeOf(now: number): string {
  const d = new Date(now + 60 * 60 * 1000);
  return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`;
}

// ---- The simulated adapter ----

/** What the market does next. The prototype's simulation panel sets it; tests set it directly. */
export type Beat = 'calm' | 'breakout' | 'stale' | 'slippage' | 'reversal' | 'target';

export interface SimulationState {
  now: number;
  beat: Beat;
  equity: number;
  positions: Position[];
  mid: Record<string, number>;
  /** Minutes to the next high-impact release, per symbol. */
  news: Record<string, number | null>;
  nextId: number;
  /** The next order meets a price that moved (slippage beyond tolerance); used once. */
  slipNext: boolean;
}

const SPREAD: Record<string, number> = { 'EUR/USD': 0.00001, 'GBP/USD': 0.00002, 'XAU/USD': 0.2 };
const FEE_PER_LOT = 7;

export class SimulatedBroker implements BrokerPort {
  private s: SimulationState;

  constructor(state?: Partial<SimulationState>) {
    this.s = {
      now: START,
      beat: 'calm',
      equity: exampleLimits.budget + example.week.resultInclFees,
      positions: [],
      mid: { 'EUR/USD': 1.0846, 'GBP/USD': 1.27, 'XAU/USD': 2650 },
      news: { 'EUR/USD': 230, 'GBP/USD': 230, 'XAU/USD': 230 },
      nextId: 1,
      slipNext: false,
      ...state,
    };
  }

  /** A copy of the simulation, for the prototype's state and for tests. */
  snapshot(): SimulationState {
    return structuredClone(this.s);
  }

  setNow(now: number) {
    this.s.now = now;
  }

  /** Moves the market to the next beat. Deterministic: the same beats give the same prices. */
  setBeat(beat: Beat) {
    if (beat === 'slippage') {
      this.s.slipNext = true;
      return;
    }
    this.s.beat = beat;
    const eu = example.breakout;
    if (beat === 'breakout') this.s.mid['EUR/USD'] = eu.close;
    if (beat === 'reversal') this.s.mid['EUR/USD'] = 1.0818;
    if (beat === 'target') this.s.mid['EUR/USD'] = 1.0912;
  }

  setNews(symbol: string, minutes: number | null) {
    this.s.news[symbol] = minutes;
  }

  instrument(symbol: string) {
    return instruments[symbol];
  }

  async quote(symbol: string): Promise<Quote> {
    const mid = this.s.mid[symbol];
    if (mid === undefined) throw new Error(`no market for ${symbol}`);
    const half = (SPREAD[symbol] ?? 0) / 2;
    const age = this.s.beat === 'stale' ? 40_000 : 400;
    return { symbol, bid: round2x(mid - half), ask: round2x(mid + half), at: this.s.now - age };
  }

  async news(symbol: string): Promise<News> {
    const m = this.s.news[symbol];
    return { minutesToHighImpact: m === undefined ? null : m };
  }

  async account(): Promise<Account> {
    let marginUsed = 0;
    let openNotional = 0;
    for (const p of this.s.positions) {
      const i = instruments[p.symbol];
      if (!i) continue;
      openNotional += p.lots * i.notionalEurPerLot;
      marginUsed += (p.lots * i.notionalEurPerLot) / exampleLimits.leverage;
    }
    return { equity: round2(this.s.equity), marginUsed: round2(marginUsed), openNotional: round2(openNotional) };
  }

  async positions() {
    return this.s.positions.map((p) => ({ ...p }));
  }

  async place(p: Proposal): Promise<{ fill: Fill; position: Position } | Rejection> {
    if (this.s.slipNext) {
      this.s.slipNext = false;
      return { reason: 'price-moved', pips: 6 };
    }
    const price = p.symbol === example.breakout.symbol ? example.fill.price : (this.s.mid[p.symbol] ?? p.entry);
    const position: Position = {
      id: `p${this.s.nextId++}`,
      symbol: p.symbol,
      side: p.side,
      lots: p.lots,
      open: price,
      stop: p.stop,
      target: p.target,
      openedAt: this.s.now,
    };
    this.s.positions.push(position);
    return { fill: { price, at: this.s.now, spread: example.fill.spread, lots: p.lots }, position: { ...position } };
  }

  async modifyStop(id: string, stop: number) {
    const p = this.s.positions.find((x) => x.id === id);
    if (!p) throw new Error(`no position ${id}`);
    p.stop = stop;
    return { ...p };
  }

  async close(id: string, cause: ClosedTrade['cause'] = 'client'): Promise<ClosedTrade> {
    const at = this.s.positions.findIndex((x) => x.id === id);
    const p = this.s.positions[at];
    if (!p) throw new Error(`no position ${id}`);
    const i = instruments[p.symbol];
    if (!i) throw new Error(`no instrument ${p.symbol}`);
    // A stop fills at the stop (no gap in this scenario), a target at the target, the client at the market.
    const price = cause === 'stop' ? p.stop : cause === 'target' ? p.target : (this.s.mid[p.symbol] ?? p.open);
    const signed = (p.side === 'buy' ? price - p.open : p.open - price) >= 0 ? 1 : -1;
    const result = round2(signed * pipsBetween(price, p.open, i) * i.pipEurPerLot * p.lots);
    const fees = round2(FEE_PER_LOT * p.lots);
    this.s.positions.splice(at, 1);
    this.s.equity += result - fees;
    return { position: { ...p }, price, at: this.s.now, result, fees, cause };
  }
}

const round2x = (n: number) => Math.round(n * 100_000) / 100_000;
