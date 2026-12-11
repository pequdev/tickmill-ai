// src/screens/Limits.tsx: setup step 3 and the only place limits change (A2). Tighter values apply at once, looser
// ones after 24 hours and can be cancelled until then (A8). States the worst case in money, not only the limit.
import { example, exampleLimits } from '@tickmill-ai/broker';
import { type Limits as L, worstWeek } from '@tickmill-ai/limits';
import { useId, useState } from 'react';

import { useApp } from '../app';
import { Button, Card, RiskWarning, Rows, Voice } from '../ui';

const LEVERAGES = [5, 10, 20, 30];
const NAMES: Record<string, string> = { 'EUR/USD': 'EUR/USD', 'GBP/USD': 'GBP/USD', 'XAU/USD': 'Gold (XAU/USD)' };

export function Limits() {
  const { j, s, t, eur, time, locale } = useApp();
  const id = useId();
  const [draft, setDraft] = useState({
    weeklyLoss: String(s.limits.weeklyLoss),
    perTrade: String(s.limits.perTrade),
    tradesPerDay: String(s.limits.tradesPerDay),
    leverage: s.limits.leverage,
    instruments: [...s.limits.instruments],
    direction: s.limits.direction,
    avoidNews: s.limits.avoidNews,
  });
  const [result, setResult] = useState<string | null>(null);
  const [invalid, setInvalid] = useState<string[]>([]);
  const numbers = ['weeklyLoss', 'perTrade', 'tradesPerDay'] as const;
  const parsed = Object.fromEntries(numbers.map((k) => [k, Number(draft[k])])) as Record<
    (typeof numbers)[number],
    number
  >;
  const worst = worstWeek({
    weeklyLoss: parsed.weeklyLoss > 0 ? parsed.weeklyLoss : s.limits.weeklyLoss,
    perTrade: parsed.perTrade > 0 ? parsed.perTrade : s.limits.perTrade,
  });

  const save = () => {
    const bad = numbers.filter((k) => !(parsed[k] > 0));
    setInvalid(bad);
    if (bad.length || draft.instruments.length === 0) return;
    const next: Partial<L> = {
      weeklyLoss: parsed.weeklyLoss,
      perTrade: parsed.perTrade,
      tradesPerDay: Math.floor(parsed.tradesPerDay),
      leverage: draft.leverage,
      instruments: draft.instruments,
      direction: draft.direction,
      avoidNews: draft.avoidNews,
    };
    const setup = !s.setupDone;
    const change = j.saveLimits(next);
    if (setup) return;
    const now = Object.keys(change.now).length > 0;
    const later = change.effectiveAt !== null;
    setResult(
      [
        now ? t.limits.savedNow : '',
        later ? t.limits.savedLater(time(s.now)) : '',
        !now && !later ? t.limits.unchanged : '',
      ]
        .filter(Boolean)
        .join(' '),
    );
  };

  const field = (k: (typeof numbers)[number], label: string, hint?: string) => (
    <div className="tm-field">
      <label htmlFor={`${id}-${k}`}>{label}</label>
      <input
        id={`${id}-${k}`}
        type="number"
        inputMode="numeric"
        min={1}
        value={draft[k]}
        aria-invalid={invalid.includes(k) || undefined}
        aria-describedby={
          [hint ? `${id}-${k}-hint` : '', invalid.includes(k) ? `${id}-${k}-error` : ''].filter(Boolean).join(' ') ||
          undefined
        }
        onChange={(e) => setDraft({ ...draft, [k]: e.target.value })}
      />
      {hint ? (
        <span id={`${id}-${k}-hint`} className="tm-hint">
          {hint}
        </span>
      ) : null}
      {invalid.includes(k) ? (
        <span id={`${id}-${k}-error`} className="tm-error">
          {t.limits.invalid}
        </span>
      ) : null}
    </div>
  );

  return (
    <>
      <Voice>{t.limits.intro}</Voice>
      <Card title={t.limits.money}>
        <Rows items={[[t.limits.budget, eur(s.limits.budget)]]} />
        {field('weeklyLoss', t.limits.weeklyLoss, t.limits.weeklyLossHint)}
        {field('perTrade', t.limits.perTrade)}
        <div className="tm-field">
          <label htmlFor={`${id}-leverage`}>{t.limits.leverage}</label>
          <select
            id={`${id}-leverage`}
            value={draft.leverage}
            onChange={(e) => setDraft({ ...draft, leverage: Number(e.target.value) })}
          >
            {LEVERAGES.map((v) => (
              <option key={v} value={v}>{`1:${v}`}</option>
            ))}
          </select>
        </div>
        <p className="tm-worst">{t.limits.worstCase(eur(worst))}</p>
      </Card>
      <Card title={t.limits.ruleTitle}>
        <p className="tm-body">{example.rule[locale]}</p>
      </Card>
      <Card title={t.limits.whatWhen}>
        <fieldset className="tm-checks">
          <legend>{t.limits.instruments}</legend>
          {exampleLimits.instruments.map((sym) => (
            <label key={sym} className="tm-option">
              <input
                type="checkbox"
                checked={draft.instruments.includes(sym)}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    instruments: e.target.checked
                      ? [...draft.instruments, sym]
                      : draft.instruments.filter((x) => x !== sym),
                  })
                }
              />
              <span>{NAMES[sym] ?? sym}</span>
            </label>
          ))}
        </fieldset>
        <fieldset className="tm-checks">
          <legend>{t.limits.direction}</legend>
          {(['long', 'both'] as const).map((d) => (
            <label key={d} className="tm-option">
              <input
                type="radio"
                name={`${id}-direction`}
                checked={draft.direction === d}
                onChange={() => setDraft({ ...draft, direction: d })}
              />
              <span>{d === 'long' ? t.limits.longOnly : t.limits.both}</span>
            </label>
          ))}
        </fieldset>
        {field('tradesPerDay', t.limits.tradesPerDay)}
        <label className="tm-option">
          <input
            type="checkbox"
            checked={draft.avoidNews}
            onChange={(e) => setDraft({ ...draft, avoidNews: e.target.checked })}
          />
          <span>{t.limits.avoidNews}</span>
        </label>
        <Rows
          items={[
            [t.limits.hours, t.limits.hoursValue],
            [t.limits.account, t.limits.accountValue],
          ]}
        />
      </Card>
      <RiskWarning full />
      <Button kind="primary" onClick={save}>
        {s.setupDone ? t.limits.save : t.limits.saveSetup}
      </Button>
      <div role="status" className="tm-result">
        {result}
      </div>
      {s.pendingLimits ? (
        <div className="tm-pending">
          <p>{t.control.pendingLimits(time(s.now))}</p>
          <Button onClick={() => j.cancelLimitChange()}>{t.limits.cancelChange}</Button>
        </div>
      ) : null}
    </>
  );
}
