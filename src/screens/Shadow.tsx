// src/screens/Shadow.tsx: the shadow review, the trust moment (A9, A10). The record shows every would-have trade with
// costs, next to doing nothing, and says plainly when there are too few trades to tell skill from luck. The client
// chooses the level; Within limits is not offered here.
import { example } from '@tickmill-ai/broker';
import { trackRecord } from '@tickmill-ai/intent';
import { useState } from 'react';

import { useApp } from '../app';
import { Button, Card, Choice, Voice } from '../ui';

export function Shadow() {
  const { j, s, t, eur } = useApp();
  const r = trackRecord(example.shadow);
  const allowed = s.control.suitability;
  const [level, setLevel] = useState<'watch' | 'suggest' | 'askFirst'>(allowed ? 'askFirst' : 'watch');
  return (
    <>
      <Voice>
        {t.shadow.intro} {t.shadow.summary(r.count, r.wins, r.losses, eur(r.net, { sign: true }))}{' '}
        {r.enough ? null : t.shadow.tooFew}
      </Voice>
      <Card title={t.shadow.results}>
        <table className="tm-table">
          <caption className="tm-sr">{t.shadow.results}</caption>
          <tbody>
            {example.shadow.map((x, i) => {
              const net = x.result - x.fees;
              return (
                // biome-ignore lint/suspicious/noArrayIndexKey: a fixed list of fixtures in order
                <tr key={i}>
                  <th scope="row">{t.shadow.trade(i + 1)}</th>
                  <td className={net < 0 ? 'tm-text-error' : 'tm-text-success'}>{eur(net, { sign: true })}</td>
                </tr>
              );
            })}
            <tr className="tm-table-total">
              <th scope="row">{t.shadow.doNothing}</th>
              <td>{eur(0)}</td>
            </tr>
          </tbody>
        </table>
      </Card>
      <Choice
        legend={t.shadow.choose}
        name="after-shadow"
        value={level}
        onChange={setLevel}
        options={(['watch', 'suggest', 'askFirst'] as const).map((v) => ({
          value: v,
          label: t.shadow.options[v],
          disabled: v !== 'watch' && !allowed,
          hint: v !== 'watch' && !allowed ? t.shadow.notSuitable : undefined,
        }))}
      />
      <p className="tm-hint">{t.shadow.within}</p>
      <Button kind="primary" onClick={() => j.chooseAfterShadow(level)}>
        {t.shadow.confirm}
      </Button>
    </>
  );
}
