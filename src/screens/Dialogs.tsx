// src/screens/Dialogs.tsx: the loss state (an alert dialog: it interrupts, and needs a choice) and revoke (a dialog
// that asks what happens to open positions before anything ends). After a loss the assistant explains first and
// offers smaller choices than off (A10, Dietvorst et al. 2018).
import { example } from '@tickmill-ai/broker';
import { marginEur } from '@tickmill-ai/limits';

import { useApp } from '../app';
import { Button, Card, Dialog, Pair, Rows, Voice } from '../ui';

export function LossDialog() {
  const { j, s, t, eur, price } = useApp();
  const l = s.loss;
  if (!l) return null;
  const instrument = j.broker.instrument(l.position.symbol);
  const planned = 28;
  const extra = Math.round(-l.result) - planned;
  const step = s.control.steppedDown;
  return (
    <Dialog role="alertdialog" title={t.loss.title}>
      <Card>
        <p className="tm-big-number tm-text-error">
          {eur(l.result, { sign: true })} · {l.position.symbol}
        </p>
        <Rows
          items={[
            [t.loss.closedAt, t.loss.closedAtValue(price(l.price))],
            [t.loss.cause, t.loss.causeValue],
            [t.loss.thisWeek, `${eur(-s.week.lossUsed)} / ${eur(s.limits.weeklyLoss)}`],
          ]}
        />
      </Card>
      <Voice>
        {t.loss.explain(eur(extra), eur(planned))}{' '}
        {step ? t.loss.stepDown[step](t.levels[s.control.level]) : t.loss.noStep}
      </Voice>
      <Card title={t.loss.margin}>
        <Rows
          items={[
            [t.loss.equity, eur(s.equity)],
            [t.loss.openPositions, s.position ? '1' : t.loss.none],
            [t.loss.oneTrade, instrument ? eur(marginEur(l.position, instrument, s.limits.leverage)) : '—'],
          ]}
        />
        <p className="tm-body">{t.loss.marginNote(example.mainAccount.closeOutAt)}</p>
      </Card>
      <Button
        kind="outline"
        onClick={() => {
          j.closeLoss();
          j.go('replay');
        }}
      >
        {t.loss.replay}
      </Button>
      <Pair>
        <Button
          onClick={() => {
            j.closeLoss();
            j.go('limits');
          }}
        >
          {t.loss.narrow}
        </Button>
        <Button onClick={() => j.closeLoss()}>{t.loss.keep}</Button>
      </Pair>
      <Button
        kind="danger"
        onClick={() => {
          j.closeLoss();
          j.askRevoke();
        }}
      >
        {t.loss.off}
      </Button>
    </Dialog>
  );
}

export function RevokeDialog() {
  const { j, s, t } = useApp();
  if (!s.revoking) return null;
  return (
    <Dialog title={t.revoke.title} onClose={() => j.closeRevoke()}>
      <p className="tm-body">{s.position ? t.revoke.body : t.revoke.noPositions}</p>
      {s.position ? (
        <>
          <Button kind="danger" onClick={() => j.revoke('keep')}>
            {t.revoke.keep}
          </Button>
          <Button kind="danger" onClick={() => j.revoke('close')}>
            {t.revoke.close}
          </Button>
        </>
      ) : (
        <Button kind="danger" onClick={() => j.revoke('keep')}>
          {t.control.revoke}
        </Button>
      )}
      <Button onClick={() => j.closeRevoke()}>{t.revoke.cancel}</Button>
    </Dialog>
  );
}
