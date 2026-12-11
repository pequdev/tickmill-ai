// src/screens/Chat.tsx: the conversational entry point. Chat proposes and explains; it never saves a limit or places
// an order (A2): an answer that needs an action links to the screen that does it. Every assistant message is labelled
// as AI output. Suggested questions instead of free text, since this prototype has no model behind it.
import { useApp } from '../app';
import type { ChatMessage } from '../journey';
import { Button, Voice } from '../ui';

export function Chat() {
  const { j, s, t, price } = useApp();
  const answer = (m: ChatMessage) => {
    if (m.key === 'why') return s.record ? t.chat.answer.why(price(s.record.fill.price)) : t.chat.answer.whyNone;
    return t.chat.answer[m.key];
  };
  return (
    <>
      <p className="tm-hint">{t.chat.intro}</p>
      <ol className="tm-chat" aria-live="polite">
        {s.chat.map((m) => (
          <li key={m.id} className={m.from === 'client' ? 'tm-chat-client' : 'tm-chat-assistant'}>
            {m.from === 'client' ? (
              <p>
                <span className="tm-sr">{t.chat.you}: </span>
                {t.chat.ask[m.key]}
              </p>
            ) : (
              <>
                <Voice>{answer(m)}</Voice>
                {m.key === 'more-gold' ? <Button onClick={() => j.go('limits')}>{t.chat.openLimits}</Button> : null}
                {m.key === 'pause' && s.control.mode === 'active' ? (
                  <Button kind="primary" big onClick={() => j.pause()}>
                    {t.chat.pauseNow}
                  </Button>
                ) : null}
              </>
            )}
          </li>
        ))}
      </ol>
      <fieldset className="tm-asks">
        <legend>{t.chat.suggestions}</legend>
        {(['more-gold', 'why', 'pause', 'free'] as const).map((k) => (
          <Button key={k} kind="outline" onClick={() => j.ask(k)}>
            {t.chat.ask[k]}
          </Button>
        ))}
      </fieldset>
    </>
  );
}
