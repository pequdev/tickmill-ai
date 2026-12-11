// src/screens/Position.tsx: override on a position the assistant opened. The client can move the stop or close the
// position at any time; a stop that would risk more than the per-trade limit is refused, with the numbers.
import { riskEur } from '@tickmill-ai/limits';
import { useId, useState } from 'react';

import { useApp } from '../app';
import { Button, Card, Rows, Voice } from '../ui';

export function Position() {
  const { j, s, t, eur, price, lots } = useApp();
  const id = useId();
  const p = s.position;
  const [stop, setStop] = useState(p ? price(p.stop).replace(',', '.') : '');
  const [result, setResult] = useState<{ text: string; error: boolean } | null>(null);
  if (!p) {
    return (
      <>
        <p className="tm-body">{t.position.none}</p>
        <div role="status" className="tm-result">
          {result?.text}
        </div>
      </>
    );
  }
  const move = async () => {
    const value = Number(stop.replace(',', '.'));
    const instrument = j.broker.instrument(p.symbol);
    const out = await j.moveStop(value);
    if (out === 'ok') setResult({ text: t.position.stopMoved(price(value)), error: false });
    else if (out === 'too-much-risk' && instrument) {
      const risk = riskEur({ ...p, entry: p.open, stop: value }, instrument);
      setResult({ text: t.position.tooMuchRisk(eur(Math.round(risk)), eur(s.limits.perTrade)), error: true });
    } else setResult({ text: t.position.wrongSide, error: true });
  };
  return (
    <>
      <Voice>{t.position.intro}</Voice>
      <Card title={`${p.symbol} · ${lots(p.lots)}`}>
        <Rows
          items={[
            [t.position.opened, price(p.open)],
            [t.position.stop, price(p.stop)],
            [t.position.target, price(p.target)],
          ]}
        />
      </Card>
      <Card title={t.position.moveStop}>
        <div className="tm-field">
          <label htmlFor={`${id}-stop`}>{t.position.newStop}</label>
          <input
            id={`${id}-stop`}
            type="text"
            inputMode="decimal"
            value={stop}
            aria-invalid={result?.error || undefined}
            aria-describedby={result ? `${id}-result` : undefined}
            onChange={(e) => setStop(e.target.value)}
          />
        </div>
        <Button kind="outline" onClick={move}>
          {t.position.saveStop}
        </Button>
        <p id={`${id}-result`} role="status" className={result?.error ? 'tm-error' : 'tm-result'}>
          {result?.text}
        </p>
      </Card>
      <Button
        kind="danger"
        onClick={async () => {
          await j.closeNow();
          setResult({ text: t.position.closed, error: false });
        }}
      >
        {t.position.closeNow}
      </Button>
    </>
  );
}
