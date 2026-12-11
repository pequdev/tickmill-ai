// src/app.tsx: what every screen reads: the journey's state, its methods, the locale's strings and formatters.
import { createContext, useContext, useSyncExternalStore } from 'react';

import * as f from './format';
import type { Journey, State } from './journey';
import { type Strings, strings } from './strings';
import type { Locale } from './types';

export interface App {
  j: Journey;
  s: State;
  t: Strings;
  locale: Locale;
  eur: (n: number, opts?: { sign?: boolean; cents?: boolean }) => string;
  price: (n: number, digits?: number) => string;
  lots: (n: number) => string;
  num: (n: number, digits?: number) => string;
  time: (ms: number) => string;
}

export const AppContext = createContext<{ j: Journey; locale: Locale } | null>(null);

export function useApp(): App {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp outside the assistant');
  const { j, locale } = ctx;
  const s = useSyncExternalStore(j.subscribe, j.getState, j.getState);
  return {
    j,
    s,
    t: strings[locale],
    locale,
    eur: (n, o) => f.eur(n, locale, o),
    price: (n, d) => f.price(n, locale, d),
    lots: (n) => f.lots(n, locale),
    num: (n, d) => f.num(n, locale, d),
    time: (ms) => {
      const d = new Date(ms + 3600_000);
      return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`;
    },
  };
}
