// src/screens/Setup.tsx: setup steps 1 and 2: the client's goal, then the suitability questions (MiFID II Art. 25(2))
// that decide whether the assistant may suggest at all. Steps 3 and 4 are the limits and shadow mode.
import { useState } from 'react';

import { useApp } from '../app';
import { suitable } from '../journey';
import { Button, Choice, Voice } from '../ui';

export function Goals() {
  const { j, s, t } = useApp();
  const [error, setError] = useState(false);
  return (
    <>
      <Choice
        legend={t.goals.question}
        name="goal"
        value={s.goal}
        onChange={(v) => {
          setError(false);
          j.chooseGoal(v);
        }}
        options={(['plan', 'time', 'learn'] as const).map((v) => ({ value: v, label: t.goals.options[v] }))}
        error={error ? t.goals.required : null}
      />
      <p className="tm-hint">{t.goals.hint}</p>
      <Button
        kind="primary"
        onClick={() => {
          if (!s.goal) setError(true);
          else j.go('risk');
        }}
      >
        {t.next}
      </Button>
    </>
  );
}

export function Risk() {
  const { j, s, t, eur } = useApp();
  const [error, setError] = useState(false);
  const verdict = suitable(s.risk);
  const yn = [
    { value: 'yes' as const, label: t.risk.yes },
    { value: 'no' as const, label: t.risk.no },
  ];
  return (
    <>
      <p className="tm-hint">{t.risk.intro}</p>
      <Choice
        legend={t.risk.experience}
        name="experience"
        value={s.risk.experience}
        onChange={(v) => j.answer('experience', v)}
        options={(['none', 'some', 'regular'] as const).map((v) => ({ value: v, label: t.risk.experienceOptions[v] }))}
      />
      <Choice
        legend={t.risk.leverage}
        name="leverage"
        value={s.risk.leverage}
        onChange={(v) => j.answer('leverage', v)}
        options={(['right', 'wrong'] as const).map((v) => ({ value: v, label: t.risk.leverageOptions[v] }))}
      />
      <Choice
        legend={t.risk.afford(eur(s.limits.budget))}
        name="afford"
        value={s.risk.afford}
        onChange={(v) => j.answer('afford', v)}
        options={yn}
      />
      {error && verdict === null ? (
        <p className="tm-error" role="alert">
          {t.risk.required}
        </p>
      ) : null}
      {verdict !== null ? <Voice>{verdict ? t.risk.suitable : t.risk.notSuitable}</Voice> : null}
      <div className="tm-pair">
        <Button onClick={() => j.go('goals')}>{t.back}</Button>
        <Button
          kind="primary"
          onClick={() => {
            if (verdict === null) setError(true);
            else j.finishRisk();
          }}
        >
          {t.next}
        </Button>
      </div>
    </>
  );
}
