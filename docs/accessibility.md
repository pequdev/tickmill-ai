# Accessibility: the bar and how each widget meets it

Target: **WCAG 2.2 AA**, in English, Polish and German, at 1440 and 375 CSS px, in the wireframe and brand themes. The same bar
the study held other trading apps to, applied to this build. Each line below is a test or a CI gate, not a promise.
The statement shown to readers is in the app (`src/screens/Statement.tsx`).

## Widgets and their ARIA Authoring Practices pattern

| Widget | Pattern | Where | How it is checked |
|---|---|---|---|
| Intent sheet | Dialog (modal): `role="dialog"`, `aria-modal`, named by its heading; focus moves to the first control, Tab is trapped, Escape closes, focus returns to the opener | `src/ui/index.tsx` `Dialog`, `src/screens/Intent.tsx` | `consumers.mjs`: focus inside, still inside after 12 Tabs; axe |
| Loss state | Alert dialog: `role="alertdialog"`, focus on the message heading, no Escape (it needs a choice) | `src/screens/Dialogs.tsx` | `consumers.mjs`: focus inside; axe |
| Revoke | Dialog; Escape closes and focus returns to Revoke | `src/screens/Dialogs.tsx` | `consumers.mjs`: Escape, focus back on Revoke |
| Level picker, goal and suitability questions, shadow choice, direction, theme | Radio group from native inputs in a `fieldset` with a `legend`: one Tab stop, arrows move and select | `src/ui/index.tsx` `Choice` | `consumers.mjs` selects with arrows only |
| Weekly loss used | Meter: `role="meter"`, `aria-valuenow/min/max`, `aria-valuetext` ("€96 of €200") | `src/ui/index.tsx` `Meter` | axe |
| Assistant sections | Navigation landmark of buttons with `aria-current="page"`; the alerts count is in the name | `src/Assistant.tsx` | axe; journeys use it from the keyboard |
| Countdown | Text, not only animation; a polite live region speaks at the start and at 60, 30 and 10 s | `src/screens/Intent.tsx` | component test reads the text |
| Order results, pause, lapses | Polite live region (`role="status"`) | `src/Assistant.tsx` `Live` | |
| Stop-out, margin call | Assertive live region (`role="alert"`) | `src/Assistant.tsx` `Live` | |
| Replay chart | `role="img"` with a one-line description of the level and the stop | `src/screens/Replay.tsx` | axe |

## The rest of the bar

- **AI output labelled** (AI Act Art. 50(1)): every message the assistant writes sits in a group named "Written by the
  assistant (AI)" with a visible AI tag. Tested in the component and browser tests.
- **Risk warning**: its own box, body size (14 px, never smaller), never inside the assistant's voice; the full
  standard warning on the limits screen and every intent sheet.
- **Not colour alone** (1.4.1): money results carry a sign and a word; states carry a label; the brand red is for the
  primary action, never for loss.
- **Contrast**: every text role at 4.5:1 on its surfaces in both themes (`packages/tokens` test; axe with contrast in
  Chrome). The observed brand red is not used under button text (`primaryStrong`).
- **Targets**: 24 px minimum (2.5.8), 44 px for Pause and Revoke, measured in the browser test. No drag-only action.
- **Focus**: visible (3 px outline), never hidden behind the sheet (the content behind a dialog is `inert`). Moving to
  another screen moves focus to its title.
- **Time limits** (2.2.1): the intent window can be paused and extended twice; when the client hasn't seen it, it
  lapses instead of executing.
- **Motion**: none that plays by itself; `prefers-reduced-motion` turns transitions off.
- **Reflow**: no sideways scroll at 375 (and 320 by the same container rule); the layout follows the prototype's own
  width (a container query), never the viewport.
- **Language**: the root carries `lang`; Polish and English strings come from one file, accessible names included.

## Known gaps

- Not yet tested with screen-reader, braille or low-vision traders, nor with VoiceOver on iOS and TalkBack. Planned
  before the concept goes further.
- The replay chart has a one-line alternative; the full series is not yet offered as a table.
- 200% zoom and text-spacing overrides (1.4.4, 1.4.12) are checked by hand, not in CI.
