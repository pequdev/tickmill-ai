// shell/bootstrap.tsx: a small React 19 host, the second consumer. It registers the React 19 container at runtime and
// renders `./Assistant` inside its own tree with React lent by the host. Never released.
import { loadRemote, registerRemotes } from '@module-federation/enhanced/runtime';
import { type ComponentType, lazy, StrictMode, Suspense, useState } from 'react';
import { createRoot } from 'react-dom/client';

import { localeOr } from '../src/strings';
import type { AssistantProps, Locale } from '../src/types';
import './shell.css';

registerRemotes([
  { name: 'tickmill_ai_react19', entry: new URL('remote/react-19/mf-manifest.json', document.baseURI).href },
]);

const Assistant = lazy(async () => {
  const mod = await loadRemote<{ Assistant: ComponentType<AssistantProps> }>('tickmill_ai_react19/Assistant');
  if (!mod) throw new Error('tickmill_ai_react19/Assistant did not load');
  return { default: mod.Assistant };
});

function Shell() {
  const params = new URLSearchParams(location.search);
  const [locale, setLocale] = useState<Locale>(localeOr(params.get('locale') ?? 'en'));
  return (
    <main className="shell" lang={locale}>
      <h1>TM Mob trading assistant in a React 19 host</h1>
      <p>
        The prototype renders inside this page's React tree, with React lent by the host. Plain host:{' '}
        <a href="/plain.html">plain.html</a>.
      </p>
      <fieldset className="shell__locale">
        <legend>Language</legend>
        {(['en', 'pl', 'de'] as const).map((l) => (
          <button key={l} type="button" aria-pressed={locale === l} onClick={() => setLocale(l)}>
            {{ en: 'English', pl: 'Polski', de: 'Deutsch' }[l]}
          </button>
        ))}
      </fieldset>
      <Suspense fallback={<p role="status">Loading the prototype…</p>}>
        <Assistant locale={locale} start={params.get('start') === 'control' ? 'control' : 'setup'} />
      </Suspense>
    </main>
  );
}

const el = document.getElementById('root');
if (el) {
  createRoot(el).render(
    <StrictMode>
      <Shell />
    </StrictMode>,
  );
}
