# AGENTS.md: how to work in tickmill-ai

Read [RFC-001](docs/rfc-001-tickmill-ai-remote.md) first, then [accessibility.md](docs/accessibility.md). These rules
hold for people and agents alike; the gates below enforce most of them.

## What this is
The TM Mob trading assistant concept as a federated micro-frontend: a clickable prototype on a simulated broker.
**Concept work, not a Tickmill product**: the interface says so first. No real accounts, quotes or orders.

One build ships two Module Federation containers (`module-federation.config.ts`):
- `tickmill_ai` (`dist/`): `./mount` renders with its own React 19 into a node the host gives it; `shared: {}`.
- `tickmill_ai_react19` (`dist/react-19/`): `./Assistant` for React 19 hosts; React consumed from the host
  (`import: false`, strict singleton), never bundled.

Consumers in `shell/` are never released: the React 19 shell and `shell/public/plain.html` (no React, the pequ.dev
path). `scripts/serve.mjs` serves them with `dist/` under `/remote/`; `scripts/consumers.mjs` checks both in Chrome.

## Rules
- **Domain first.** Rules live in `packages/` as pure TypeScript with tests; the app only renders and calls them.
  A new rule from the experience design gets a test in its package before a screen uses it.
- **Fail closed.** A check without its input is UNKNOWN, never PASS. Never add a default that turns missing data into
  a pass.
- **Limits outside the conversation.** Only the limits screen changes limits (`Journey.saveLimits`); chat never calls it
  and never places an order.
- **Silence is never consent.** Nothing executes at Within limits unless the client was told and has looked.
- **Contract first.** `src/types.ts` is the API. A breaking change bumps `contract` (major), an addition its minor.
- **Who owns React.** Never add `shared` entries to `tickmill_ai`; never let `tickmill_ai_react19` bundle React.
- **Releases are immutable.** A published `/v<semver>/` never changes; rollback repoints `contract-<major>.json`.
- **Text:** every word in `src/strings.ts`, English, Polish and German, accessible names included. The assistant speaks in the
  first person, short sentences, numbers with units, no hype. Polish: no semicolons.
- **Numbers agree with the design:** €28 risk, €104 of €200 left, €320 worst week, €1,000 margin, −€29 at the stop.
- **Accessibility:** WCAG 2.2 AA; one dialog component; native radio groups; AI output labelled; the risk warning at
  body size, outside the voice.
- **Tests:** no sleeps, no real-time waits (the clock is simulated), no `.only`, no unexplained skips; no `@ts-ignore`,
  no `any`, no non-null assertions.
- **Stable keys:** React keys from ids, never generated.
- **No application framing** anywhere in this repository.

## Gates (run before every commit)
```bash
npx bun@1.4.5 install --frozen-lockfile
npx bun@1.4.5 run quality:gate   # Biome, typecheck, unit/property/journey/component tests, build, container tests,
                                 # both consumers and the keyboard journeys in Chrome (axe), release dry run
```
