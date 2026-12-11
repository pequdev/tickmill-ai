// src/screens/Intent.tsx: the intent sheet (A4, A6): what the assistant plans, why, and why it might be wrong, before
// anything happens. A dialog with its countdown as text; the window can be paused and extended (WCAG 2.2.1). The live
// region speaks at the start and at 60, 30 and 10 seconds, not every second. The risk warning sits outside the voice.
import { example } from '@tickmill-ai/broker';
import { MAX_EXTENSIONS, remaining } from '@tickmill-ai/intent';
import { riskEur } from '@tickmill-ai/limits';
import { useEffect, useRef, useState } from 'react';

import { useApp } from '../app';
import { clock, pct } from '../format';
import { Against, Button, Card, Dialog, Pair, RiskWarning, Rows, Voice } from '../ui';

const MARKS = [60, 30, 10];

export function IntentSheet() {
  const { j, s, t, eur, price, lots, locale } = useApp();
  const i = s.intent;
  const [said, setSaid] = useState('');
  const last = useRef<number | null>(null);
  const left = i ? remaining(i, s.now) : 0;
  const secs = Math.ceil(left / 1000);

  useEffect(() => {
    if (!i) return;
    if (last.current === null) {
      last.current = secs;
      setSaid(t.intent.announce(i.proposal.symbol, clock(left)));
      return;
    }
    const crossed = MARKS.find((m) => (last.current ?? 0) > m && secs <= m);
    last.current = secs;
    if (crossed !== undefined && i.status === 'open') setSaid(t.intent.announceLeft(clock(crossed * 1000)));
  }, [i, secs, left, t]);

  if (!i) return null;
  const p = i.proposal;
  const instrument = j.broker.instrument(p.symbol);
  const risk = instrument ? riskEur(p, instrument) : 0;
  const paused = i.status === 'paused';
  const lvl = i.level;
  return (
    <Dialog title={t.intent.title[lvl]} onClose={() => j.closeSheet()}>
      <Card>
        <p className="tm-big-number">{t.intent.lot(p.symbol, lots(p.lots))}</p>
        <Rows
          items={[
            [t.intent.at, price(p.entry)],
            [t.intent.stopTarget, `${price(p.stop)} / ${price(p.target)}`],
            [t.intent.risk, t.intent.riskValue(eur(Math.round(risk)), pct(Math.round(risk), s.limits.budget, locale))],
            [
              t.intent.weeklyLeft,
              t.intent.weeklyLeftValue(eur(s.limits.weeklyLoss - s.week.lossUsed), eur(s.limits.weeklyLoss)),
            ],
          ]}
        />
      </Card>
      <Voice>{t.intent.why(price(example.breakout.entry))}</Voice>
      <Against>{t.intent.against}</Against>
      <p className="tm-countdown">{paused ? t.intent.paused : t.intent.countdown[lvl](clock(left))}</p>
      <div className="tm-sr" role="status">
        {said}
      </div>
      <Pair>
        <Button onClick={() => j.pauseWindow()}>{paused ? t.intent.resumeTimer : t.intent.pauseTimer}</Button>
        <Button onClick={() => j.extendWindow()} disabled={i.extensions >= MAX_EXTENSIONS}>
          {t.intent.extend}
        </Button>
      </Pair>
      <p className="tm-hint">{t.intent.extendsLeft(MAX_EXTENSIONS - i.extensions)}</p>
      <Pair>
        <Button onClick={() => j.cancelIntent()}>{lvl === 'suggest' ? t.intent.notNow : t.intent.cancel}</Button>
        <Button kind="primary" onClick={() => j.approveIntent()}>
          {t.intent.approve[lvl]}
        </Button>
      </Pair>
      <RiskWarning full />
    </Dialog>
  );
}
