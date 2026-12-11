// src/screens/Control.tsx: the control centre. Pause is the first control on the page and 44 px tall; Revoke the
// last, also 44 px (A7). The level picker is a native radio group; raising to Within limits waits 24 hours and can be
// cancelled, lowering is immediate (A8). The week shows the loss used, the result with fees and doing nothing (A9).
import { LEVELS } from '@tickmill-ai/control';
import { remaining } from '@tickmill-ai/intent';

import { useApp } from '../app';
import { clock } from '../format';
import { Button, Card, Choice, Meter, Rows, Voice } from '../ui';

export function Control() {
  const { j, s, t, eur, price, lots, time } = useApp();
  const c = s.control;
  const off = c.mode === 'off';
  const live = s.intent && (s.intent.status === 'open' || s.intent.status === 'paused') ? s.intent : null;
  const levelName = (l: (typeof LEVELS)[number]) => t.levels[l];

  if (off) {
    return (
      <Card title={t.control.offTitle} tone="error">
        <p className="tm-body">{t.control.offNote}</p>
      </Card>
    );
  }

  return (
    <>
      {c.mode === 'paused' ? (
        <>
          <Button kind="primary" big onClick={() => j.resume()}>
            {t.control.resume}
          </Button>
          <p className="tm-body">{t.control.pausedNote}</p>
        </>
      ) : (
        <Button kind="primary" big onClick={() => j.pause()}>
          {t.control.pause}
        </Button>
      )}
      {c.hold ? (
        <Card tone="warning">
          <Voice>{t.control.holdNote}</Voice>
        </Card>
      ) : null}
      {s.shadow ? (
        <Card title={t.control.shadowTitle} tone="info">
          <Voice>{t.control.shadowNote}</Voice>
        </Card>
      ) : null}
      {live && !s.sheet ? (
        <Card tone="info">
          <p className="tm-body">{t.control.pending(live.proposal.symbol, clock(remaining(live, s.now)))}</p>
          <Button kind="outline" onClick={() => j.openSheet()}>
            {t.control.open}
          </Button>
        </Card>
      ) : null}
      {c.steppedDown ? <Voice>{t.control.steppedDown[c.steppedDown](levelName(c.level))}</Voice> : null}
      <Card title={t.control.level}>
        <Choice
          legend={<span className="tm-sr">{t.control.level}</span>}
          name="level"
          value={c.level}
          onChange={(v) => j.setLevel(v)}
          options={LEVELS.map((l) => ({
            value: l,
            label: levelName(l),
            hint: t.control.levelHelp[l],
            disabled: c.mode === 'paused',
          }))}
        />
        <p className="tm-hint">{t.control.raiseWaits}</p>
        {c.pending ? (
          <div className="tm-pending">
            <p>{t.control.pendingRaise(levelName(c.pending.to), time(c.pending.at))}</p>
            <Button onClick={() => j.cancelRaise()}>{t.control.cancelRaise}</Button>
          </div>
        ) : null}
        {s.lastRefusal ? (
          <p className="tm-error" role="alert">
            {t.control.refused[s.lastRefusal]}
          </p>
        ) : null}
      </Card>
      <Card title={t.control.week}>
        <Rows items={[[t.control.lossUsed, t.control.lossUsedValue(eur(s.week.lossUsed), eur(s.limits.weeklyLoss))]]} />
        <Meter
          value={s.week.lossUsed}
          max={s.limits.weeklyLoss}
          tone="warning"
          label={t.control.lossUsed}
          text={t.control.lossUsedValue(eur(s.week.lossUsed), eur(s.limits.weeklyLoss))}
        />
        <Rows
          items={[
            [t.control.tradesToday, t.control.tradesTodayValue(s.week.tradesToday, s.limits.tradesPerDay)],
            [t.control.result, eur(s.week.resultInclFees, { sign: true })],
            [t.control.doingNothing, eur(0)],
          ]}
        />
      </Card>
      {s.position ? (
        <Card title={t.control.position}>
          <p className="tm-body">
            {t.control.positionValue(
              s.position.symbol,
              lots(s.position.lots),
              price(s.position.open),
              price(s.position.stop),
            )}
          </p>
          <Button kind="outline" onClick={() => j.go('position')}>
            {t.control.manage}
          </Button>
        </Card>
      ) : null}
      <Card title={t.control.limitsTitle}>
        <p className="tm-chips">
          {s.limits.instruments.map((i) => (
            <span key={i} className="tm-chip">
              {i}
            </span>
          ))}
        </p>
        <Rows items={[[t.control.perTradeWeek, `${eur(s.limits.perTrade)} / ${eur(s.limits.weeklyLoss)}`]]} />
        {s.pendingLimits ? <p className="tm-hint">{t.control.pendingLimits(time(s.now))}</p> : null}
        <Button onClick={() => j.go('limits')}>{t.control.change}</Button>
      </Card>
      <Button kind="danger" big onClick={() => j.askRevoke()}>
        {t.control.revoke}
      </Button>
    </>
  );
}
