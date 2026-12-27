// src/screens/Errors.tsx: what went wrong, one card each: can't act within limits, order not filled, a lapse, stale
// prices, a margin call in the client's main account (the assistant's sub-account can't reach close-out).
import { useApp } from '../app';
import { percent } from '../format';
import type { Notice } from '../journey';
import { Button, Card, Pair, Rows, Voice } from '../ui';

function One({ n }: { n: Notice }) {
  const { j, t, eur, locale } = useApp();
  const dismiss = <Button onClick={() => j.dismiss(n.id)}>{t.errors.dismiss}</Button>;
  switch (n.kind) {
    case 'too-much-risk':
      return (
        <Card title={t.errors.tooMuchRisk.title} tone="warning">
          <Voice>{t.errors.tooMuchRisk.body(eur(Math.round(n.risk)), eur(n.limit))}</Voice>
          <Pair>
            <Button onClick={() => j.dismiss(n.id)}>{t.errors.tooMuchRisk.keep}</Button>
            <Button onClick={() => j.go('limits')}>{t.errors.tooMuchRisk.review}</Button>
          </Pair>
        </Card>
      );
    case 'price-moved':
      return (
        <Card title={t.errors.priceMoved.title} tone="error">
          <Rows
            items={[
              [t.errors.priceMoved.planned, n.symbol],
              [t.errors.priceMoved.moved, t.errors.priceMoved.movedValue(n.pips)],
              [t.errors.priceMoved.result, t.errors.priceMoved.resultValue],
            ]}
          />
          {dismiss}
        </Card>
      );
    case 'recheck':
      return (
        <Card title={t.errors.recheck.title} tone="warning">
          <Voice>{t.errors.recheck.body(n.failed.map((c) => t.errors.checks[c] ?? c).join(', '))}</Voice>
          {dismiss}
        </Card>
      );
    case 'stale':
      return (
        <Card title={t.errors.stale.title} tone="warning">
          <Voice>{t.errors.stale.body(n.seconds)}</Voice>
          {dismiss}
        </Card>
      );
    case 'lapsed':
      return (
        <Card title={t.errors.lapsed.title} tone="warning">
          <Voice>{t.errors.lapsed.body[n.lapse]}</Voice>
          {dismiss}
        </Card>
      );
    case 'margin-main':
      return (
        <Card title={t.errors.margin.title} tone="error">
          <Rows
            items={[
              [t.errors.margin.level, percent(n.level, locale)],
              [t.errors.margin.closeOut, percent(n.closeOut, locale)],
              [t.errors.margin.sub, t.errors.margin.subValue],
            ]}
          />
          <Voice>{t.errors.margin.body}</Voice>
          <Pair>
            <Button onClick={() => j.dismiss(n.id)}>{t.errors.margin.add}</Button>
            <Button kind="primary" onClick={() => j.dismiss(n.id)}>
              {t.errors.margin.see}
            </Button>
          </Pair>
        </Card>
      );
  }
}

export function Errors() {
  const { s, t } = useApp();
  if (s.notices.length === 0) return <p className="tm-body">{t.errors.empty}</p>;
  return (
    <>
      {s.notices.map((n) => (
        <One key={n.id} n={n} />
      ))}
    </>
  );
}
