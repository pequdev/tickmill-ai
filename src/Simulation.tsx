// src/Simulation.tsx: the panel that plays the market and the phone, outside the app, so a reader can walk the whole
// journey. Only the moves that make sense now are offered. Not part of the product.
import { capabilities } from '@tickmill-ai/control';
import { useId } from 'react';

import { useApp } from './app';
import type { ThemeName } from './types';

export function Simulation({
  theme,
  setTheme,
  restart,
}: {
  theme: ThemeName;
  setTheme: (t: ThemeName) => void;
  restart: () => void;
}) {
  const { j, s, t, time } = useApp();
  const id = useId();
  const caps = capabilities(s.control);
  const live = s.intent && (s.intent.status === 'open' || s.intent.status === 'paused');
  const stale = s.control.hold;
  const moves: { key: string; label: string; on: boolean; run: () => unknown }[] = [
    { key: 'endShadow', label: t.sim.endShadow, on: s.shadow && s.screen !== 'shadow', run: () => j.endShadow() },
    {
      key: 'skipDay',
      label: t.sim.skipDay,
      on: !!s.control.pending || !!s.pendingLimits,
      run: () => j.advance(24 * 3600_000),
    },
    {
      key: 'breakout',
      label: t.sim.breakout,
      on: caps.proposes && !live && !s.position && !stale,
      run: () => j.breakout(),
    },
    {
      key: 'bigTrade',
      label: t.sim.bigTrade,
      on: caps.proposes && !live && !stale,
      run: () => j.breakout('GBP/USD', 0.1, 49),
    },
    { key: 'openNotification', label: t.sim.openNotification, on: !!live && !s.sheet, run: () => j.openSheet() },
    { key: 'skipWindow', label: t.sim.skipWindow, on: s.intent?.status === 'open', run: () => j.skipWindow() },
    {
      key: 'slippage',
      label: t.sim.slippage,
      on: caps.proposes && !live && !s.position,
      run: () => j.setBeat('slippage'),
    },
    {
      key: 'stale',
      label: stale ? t.sim.fresh : t.sim.stale,
      on: s.setupDone && s.control.mode !== 'off',
      run: () => j.setBeat(stale ? 'calm' : 'stale'),
    },
    { key: 'stop', label: t.sim.stop, on: !!s.position, run: () => j.marketHits('stop') },
    { key: 'target', label: t.sim.target, on: !!s.position, run: () => j.marketHits('target') },
    { key: 'marginCall', label: t.sim.marginCall, on: s.setupDone, run: () => j.marginCallMain() },
  ];
  return (
    <aside className="tm-sim" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>{t.sim.title}</h2>
      <p className="tm-hint">{t.sim.note}</p>
      <p className="tm-sim-time">{t.sim.time(time(s.now))}</p>
      <ul className="tm-sim-moves">
        {moves
          .filter((m) => m.on)
          .map((m) => (
            <li key={m.key}>
              <button type="button" className="tm-button tm-button-outline" onClick={() => void m.run()}>
                {m.label}
              </button>
            </li>
          ))}
      </ul>
      <label className="tm-option">
        <input type="checkbox" checked={s.dnd} onChange={(e) => j.setDnd(e.target.checked)} />
        <span>{t.sim.dnd}</span>
      </label>
      <fieldset className="tm-checks">
        <legend>{t.sim.theme}</legend>
        {(['wireframe', 'brand'] as const).map((th) => (
          <label key={th} className="tm-option">
            <input type="radio" name={`${id}-theme`} checked={theme === th} onChange={() => setTheme(th)} />
            <span>{t.sim.themes[th]}</span>
          </label>
        ))}
      </fieldset>
      <button type="button" className="tm-button tm-button-ghost" onClick={restart}>
        {t.sim.restart}
      </button>
    </aside>
  );
}
