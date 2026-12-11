// src/format.ts: numbers as the reader's locale writes them. Money always with its currency and, when it is a result,
// its sign; the screens add the word (profit, loss), so meaning never rests on colour alone (WCAG 1.4.1).
import type { Locale } from './types';

const tag = (l: Locale) => (l === 'pl' ? 'pl-PL' : 'en-GB');

export function eur(n: number, l: Locale, opts: { sign?: boolean; cents?: boolean } = {}): string {
  const f = new Intl.NumberFormat(tag(l), {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: opts.cents ? 2 : 0,
    minimumFractionDigits: opts.cents ? 2 : 0,
    signDisplay: opts.sign ? 'exceptZero' : 'auto',
    useGrouping: true,
  });
  return f.format(n).replace('-', '−');
}

export const price = (n: number, l: Locale, digits = 4) =>
  new Intl.NumberFormat(tag(l), { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n);

export const num = (n: number, l: Locale, digits = 1) =>
  new Intl.NumberFormat(tag(l), { maximumFractionDigits: digits }).format(n);

export const lots = (n: number, l: Locale) => price(n, l, 2);

export const pct = (part: number, whole: number, l: Locale) =>
  new Intl.NumberFormat(tag(l), { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(
    part / whole,
  );

/** m:ss for the countdown. */
export function clock(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
