// src/screens/Activity.tsx: everything the assistant and the client did, newest first, and the record so far with
// losses, fees and doing nothing (A9).
import { trackRecord } from '@tickmill-ai/intent';

import { useApp } from '../app';
import type { ActivityItem } from '../journey';
import { Card } from '../ui';

export function Activity() {
  const { s, t, eur, price, time } = useApp();
  const closed = s.activity.filter((a): a is Extract<ActivityItem, { kind: 'closed' }> => a.kind === 'closed');
  const r = trackRecord(closed.map((c) => ({ result: c.result, fees: c.fees })));
  const line = (a: ActivityItem): string => {
    const it = t.activity.items;
    switch (a.kind) {
      case 'saved-limits':
      case 'paused':
      case 'resumed':
      case 'revoked':
        return it[a.kind];
      case 'level':
        return it.level(t.levels[a.level]);
      case 'intent':
        return it.intent(a.symbol, t.activity.intentStatus[a.status] ?? a.status);
      case 'filled':
        return it.filled(a.symbol, price(a.price));
      case 'closed':
        return it.closed(a.symbol, eur(a.result, { sign: true }), t.activity.causes[a.cause]);
      case 'stop-moved':
        return it['stop-moved'](a.symbol, price(a.stop));
      case 'step-down':
        return it['step-down'](t.levels[a.level]);
    }
  };
  return (
    <>
      <Card title={t.activity.record}>
        <p className="tm-body">
          {t.activity.recordValue(r.count, r.wins, r.losses, eur(r.net, { sign: true }), eur(r.fees, { cents: true }))}{' '}
          {t.control.doingNothing}: {eur(0)}.
        </p>
        {r.enough ? null : <p className="tm-hint">{t.activity.tooFew}</p>}
      </Card>
      {s.activity.length === 0 ? (
        <p className="tm-body">{t.activity.empty}</p>
      ) : (
        <ol className="tm-log">
          {s.activity.map((a) => (
            <li key={a.id}>
              <time>{time(a.at)}</time> <span>{line(a)}</span>
            </li>
          ))}
        </ol>
      )}
    </>
  );
}
