// src/Assistant.tsx: the prototype. A phone-sized app (the assistant inside TM Mob) beside a simulation panel that
// plays the market and the phone. Exposed as `./Assistant` for React 19 hosts and rendered by `./mount` for others.
// "Concept, not a Tickmill product" is the first thing it says.
import { cssVars, themes } from '@tickmill-ai/tokens';
import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';

import { AppContext, useApp } from './app';
import { Journey } from './journey';
import { Simulation } from './Simulation';
import { Activity } from './screens/Activity';
import { Chat } from './screens/Chat';
import { Control } from './screens/Control';
import { LossDialog, RevokeDialog } from './screens/Dialogs';
import { Errors } from './screens/Errors';
import { IntentSheet } from './screens/Intent';
import { Limits } from './screens/Limits';
import { Position } from './screens/Position';
import { Replay } from './screens/Replay';
import { Goals, Risk } from './screens/Setup';
import { Shadow } from './screens/Shadow';
import { Statement } from './screens/Statement';
import { localeOr } from './strings';
import './assistant.css';
import type { AssistantProps, Screen, ThemeName } from './types';

const SETUP: Partial<Record<Screen, number>> = { goals: 1, risk: 2, limits: 3 };
const TABS = ['control', 'activity', 'chat', 'limits', 'errors'] as const;

function Body({ screen }: { screen: Screen }): ReactNode {
  switch (screen) {
    case 'goals':
      return <Goals />;
    case 'risk':
      return <Risk />;
    case 'limits':
      return <Limits />;
    case 'shadow':
      return <Shadow />;
    case 'control':
      return <Control />;
    case 'replay':
      return <Replay />;
    case 'position':
      return <Position />;
    case 'activity':
      return <Activity />;
    case 'chat':
      return <Chat />;
    case 'errors':
      return <Errors />;
    case 'statement':
      return <Statement />;
  }
}

function Phone() {
  const { j, s, t, time } = useApp();
  const title = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);
  // Moving to another screen moves focus to its title, so a screen reader starts there. Not on the first render:
  // the host page keeps its focus.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the screen changes
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    title.current?.focus();
  }, [s.screen]);

  const c = s.control;
  const status =
    c.mode === 'off'
      ? t.status.off
      : c.mode === 'paused'
        ? t.status.paused
        : c.hold
          ? t.status.hold
          : s.shadow
            ? t.status.shadow
            : t.status.level[c.level];
  const step = SETUP[s.screen];
  const modal = s.sheet || !!s.loss || s.revoking;
  const alerts = s.notices.length;
  const back = s.screen === 'replay' || s.screen === 'position' || s.screen === 'statement';

  return (
    <section className="tm-phone" aria-label={t.frame}>
      <div className="tm-phone-content" inert={modal || undefined}>
        <div className="tm-bar">
          <span>{time(s.now)}</span>
          <span>{s.setupDone ? status : !s.setupDone && step ? t.step(step, 4) : ''}</span>
        </div>
        {back && s.setupDone ? (
          <button type="button" className="tm-back" onClick={() => j.go('control')}>
            ‹ {t.screens.control}
          </button>
        ) : null}
        <h2 className="tm-screen-title" ref={title} tabIndex={-1}>
          {s.screen === 'replay' && s.record ? t.replay.title(s.record.proposal.symbol) : t.screens[s.screen]}
        </h2>
        <div className="tm-body-wrap">
          <Body screen={s.screen} />
        </div>
        {s.setupDone && s.screen !== 'shadow' ? (
          <nav className="tm-tabs" aria-label={t.sections}>
            {TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                aria-current={s.screen === tab ? 'page' : undefined}
                onClick={() => j.go(tab)}
              >
                {t.tabs[tab]}
                {tab === 'errors' && alerts > 0 ? (
                  <span className="tm-badge">
                    <span aria-hidden="true">{alerts}</span>
                    <span className="tm-sr">{`, ${t.alertsCount(alerts)}`}</span>
                  </span>
                ) : null}
              </button>
            ))}
          </nav>
        ) : null}
      </div>
      {s.sheet ? <IntentSheet /> : null}
      <LossDialog />
      <RevokeDialog />
    </section>
  );
}

function Live() {
  const { s, t } = useApp();
  return (
    <>
      <div className="tm-sr" role="status">
        {t.live[s.say.polite] ?? ''}
      </div>
      <div className="tm-sr" role="alert">
        {t.live[s.say.urgent] ?? ''}
      </div>
    </>
  );
}

/** Runs the visible countdown: one simulated second per real second while an intent window is open. */
function Ticker() {
  const { j, s } = useApp();
  const running = s.intent?.status === 'open';
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      void j.advance(1000);
    }, 1000);
    return () => clearInterval(id);
  }, [running, j]);
  return null;
}

function Frame({
  simulation,
  theme,
  setTheme,
  restart,
}: {
  simulation: boolean;
  theme: ThemeName;
  setTheme: (t: ThemeName) => void;
  restart: () => void;
}) {
  const { j, t, locale } = useApp();
  return (
    <div className="tm" lang={locale} data-theme={theme} style={cssVars(themes[theme]) as React.CSSProperties}>
      <header className="tm-head">
        <p className="tm-concept">
          <strong>{t.concept}</strong> {t.conceptDetail}
        </p>
        <button type="button" className="tm-link" onClick={() => j.go('statement')}>
          {t.statementLink}
        </button>
      </header>
      <div className="tm-layout">
        <Phone />
        {simulation ? <Simulation theme={theme} setTheme={setTheme} restart={restart} /> : null}
      </div>
      <Live />
      <Ticker />
    </div>
  );
}

export function Assistant({
  locale,
  start = 'setup',
  simulation = true,
  theme: initialTheme = 'wireframe',
  onEvent,
}: AssistantProps) {
  const [run, setRun] = useState(0);
  const [theme, setTheme] = useState<ThemeName>(initialTheme);
  const events = useRef(onEvent);
  events.current = onEvent;
  // biome-ignore lint/correctness/useExhaustiveDependencies: a new journey per restart
  const j = useMemo(() => new Journey((e) => events.current?.(e), start), [start, run]);
  const ctx = useMemo(() => ({ j, locale: localeOr(locale) }), [j, locale]);
  return (
    <AppContext.Provider value={ctx}>
      <Frame simulation={simulation} theme={theme} setTheme={setTheme} restart={() => setRun((n) => n + 1)} />
    </AppContext.Provider>
  );
}

export default Assistant;
