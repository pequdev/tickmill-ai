// src/screens/Replay.tsx: after the fill, the reasons as they were at decision time (A5): read from the frozen
// execution record, never recomputed. Doing nothing is always on the screen (A9).
import { useApp } from '../app';
import { Button, Card, Rows } from '../ui';

export function Replay() {
  const { j, s, t, eur, price, lots, time, num } = useApp();
  const r = s.record;
  if (!r) return <p className="tm-body">{t.position.none}</p>;
  const seen = r.seen;
  const at = time(r.fill.at);
  const passed = r.checksAtExecution.checks.length;
  return (
    <>
      <svg
        className="tm-chart"
        viewBox="0 0 330 120"
        width="100%"
        height="120"
        role="img"
        aria-label={t.replay.chart(price(r.proposal.entry), price(r.proposal.stop))}
      >
        <polyline
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          points="0,80 30,76 60,82 90,70 120,72 150,66 180,58 210,50 240,54 270,46 300,40 330,42"
        />
        <line x1="0" x2="330" y1="62" y2="62" className="tm-stroke-warning" strokeDasharray="4 4" />
        <line x1="0" x2="330" y1="96" y2="96" className="tm-stroke-error" strokeDasharray="4 4" />
        <circle cx="180" cy="58" r="5" className="tm-fill-success" />
        <text x="6" y="56" className="tm-svg-warning" fontSize="11">
          {price(r.proposal.entry)}
        </text>
        <text x="6" y="112" className="tm-svg-error" fontSize="11">
          {t.replay.chartStop(price(r.proposal.stop))}
        </text>
      </svg>
      <Card title={t.replay.seen(at)}>
        <Rows
          items={[
            [t.replay.closeAbove(price(r.proposal.entry)), `${t.replay.yes}, ${price(Number(seen.close))}`, 'success'],
            [t.replay.volume, `${num(Number(seen.volume))}×`],
            [t.replay.spread, t.replay.spreadValue(num(Number(seen.spread)))],
            [t.replay.news, t.replay.newsValue(String(seen.news)), 'warning'],
            [t.replay.age, `${num(Number(seen.age))} s`],
          ]}
        />
      </Card>
      <Card title={t.replay.filled}>
        <Rows
          items={[
            [t.replay.lotAt(lots(r.fill.lots)), price(r.fill.price)],
            [t.replay.stopSet, price(r.proposal.stop)],
            [t.replay.checksAgain, t.replay.checksPassed(passed)],
          ]}
        />
      </Card>
      <p className="tm-body">{t.replay.compareNote(eur(0))}</p>
      {s.position ? (
        <Button kind="outline" onClick={() => j.go('position')}>
          {t.replay.manage}
        </Button>
      ) : null}
    </>
  );
}
