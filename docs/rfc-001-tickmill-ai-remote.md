# RFC-001: the TM Mob trading assistant as a federated micro-frontend

Status: **accepted** (11 December 2026). Host: [pequ.dev](https://pequ.dev), where the concept is shown as a case
study. Pattern: [EDZIO Ledger](https://github.com/pequdev/edzio-ledger), RFC-001 of that repo.

Concept work, not a Tickmill product. No real accounts, quotes or orders: a simulated broker plays one example client.

## 1. Problem

The concept (an AI assistant in TM Mob that trades only inside limits the client sets) exists as research, a written
experience design and a static mockup. A static mockup can't show what matters most about it: the rules. The limit
check that holds when data is stale, the intent window that lapses when the client hasn't looked, the step-down after
three losses, the revoke that asks about open positions first. Those are behaviour, not screens.

We want a clickable prototype that:
- runs those rules as code with tests, so the screens are a client of the domain, not a drawing of it;
- is shaped so it could grow into the real feature: the broker sits behind a port, the rules in packages;
- mounts in pequ.dev (React 16) and in a React 19 host alike, and ships and rolls back independently of both;
- meets the accessibility bar the research held other trading apps to.

Non-goals: a real broker connection, a model behind the chat, accounts, analytics, anything a reader could mistake
for a Tickmill product.

## 2. Constraints

| Constraint | Source |
|---|---|
| Host React 16, no upgrade in this work | pequ.dev's MUI v4 peer range |
| Static hosting only, no server | pequ.dev on GitHub Pages |
| This repository is private; GitHub Pages from a private repo needs a paid plan | GitHub's plans |
| Third-party code never gates the host's rendering; a static fallback stays | pequ.dev's rules (EDZIO Ledger, BRO-241) |
| A concept, not a product: say so in the interface, first | the ticket's rules |
| No real money, no real quotes, no person-level data | the ticket's rules |
| The numbers agree with the written design (€28 risk, €320 worst week, €1,000 margin, −€29 stop-out) | `experience-design.md` in the study |

## 3. Options

| | Option | For | Against |
|---|---|---|---|
| A | iframe of a separately deployed page | total isolation | no shared focus flow or height, a second scroll context, poor accessibility across the boundary |
| B | Build-time package in the host | simplest | React 19 code can't run in a React 16 tree; releases only with the host |
| C | Module Federation, React as a shared singleton | one React | impossible across React 16 and 19 |
| D | **Module Federation, `mount(el, props) → unmount`, the remote owns its React**, plus a second container that shares React for React 19 hosts | independent releases, React versions isolated, a typed contract, a real failure surface to test | the remote ships its own React (about 60 kB gzip) |

## 4. Decision

**D**, as in EDZIO Ledger. One build ships two containers (`module-federation.config.ts`), because `shared` is set per
container:
- `tickmill_ai` at `/v<semver>/embedded.js`: exposes `./mount` and `./types`, `shared: {}`. For pequ.dev and any host
  on another React major.
- `tickmill_ai_react19` at `/v<semver>/react-19/embedded.js`: exposes `./Assistant` and `./types`; `react`,
  `react-dom`, `react/jsx-runtime` and `react-dom/client` are consumed from the host as strict singletons
  (`import: false`, `^19.3.0`). For a React 19 host, such as a future TM web app; the shell in `shell/` proves it.

Stack: React 19, TypeScript strict, Bun, Rsbuild with `@module-federation/rsbuild-plugin`, Rstest (happy-dom),
Playwright with the installed Chrome, Biome, axe-core.

**Hosting.** Three choices: a paid plan for Pages from this private repo; publishing the build to a public release
location; or serving the release from pequ.dev's own deploy. **Decision: pequ.dev's deploy.** The release script
writes an immutable `/v<semver>/` and the pointer into pequ.dev's repository under `remotes/tickmill-ai/`, and the
host's build copies that folder to `/remotes/tickmill-ai/`. Same origin, no CORS, no second deploy to watch; the source
stays private and only the built bundle is public, which it is on any choice. A move to another location later only
changes the host's base URL.

## 5. The contract (1.1.0)

`src/types.ts` is the API between host and remote.

```ts
mount(el: HTMLElement, props: {
  locale: 'en' | 'pl' | 'de';   // 'de' since 1.1; any other value renders in English
  scenario?: 'example';            // the only scenario in 1.x
  theme?: 'wireframe' | 'brand';   // default wireframe
  start?: 'setup' | 'control';     // default setup
  simulation?: boolean;            // the market panel, default true
  onEvent?: (e: AssistantEvent) => void;
}): () => void
```

Events: `mounted` (release, ms), `screen`, `level` (level and mode), `intent` (status, symbol), `error`. A breaking
change bumps the contract major; an addition its minor. A host checks the pointer's contract before loading anything
(`src/contract.ts`: same major loads, an older minor warns, another major is refused).

## 6. Release path and loading

- `bun run release -- --pages <pequ.dev>/remotes/tickmill-ai` writes `v<version>/` (both containers) and
  `contract-<major>.json`: `{ release, contract, manifest, react19Manifest, sha256 }`, the sha256 of the manifest.
- A published `/v<semver>/` is never changed; the script refuses to overwrite one. A fix is a new version.
- The host follows the pointer: read it (an HTML 200 is not a pointer), check the contract, fetch the manifest,
  compare its sha256, load the entry script, `init({})`, `get('./mount')`, mount. Each step has a reason code
  for the fallback (timeout, pointer, contract, manifest, integrity, script, mount); the host keeps its static
  content on any of them.
- Bundles are ASCII-escaped, so Polish text survives any host charset.

## 7. Architecture

| Package | What it owns | Tests |
|---|---|---|
| `packages/limits` | The client's limits; the checks on an intent (A1–A3, A8, A10); sizing from the maximum loss; the worst week in money; tighten now, loosen after 24 h. Fail closed: a check without input is UNKNOWN, never PASS. | example values, every failure reason, property tests (seeded): a missing input is never PASS; PASS implies every limit holds; tightening never turns a refusal into PASS; sizing never risks more than the limit |
| `packages/control` | The autonomy ladder (Watch, Suggest, Ask first, Within limits), pause, hold and revoke as a state machine. Suggest needs suitability, Ask first the shadow review, Within limits waits 24 h; lowering is immediate; weekly limit → Suggest; 3 losses → one level down; pause only the client lifts; stale data is a hold; revoke is absorbing. | every transition and refusal, revoke absorbing for every event |
| `packages/intent` | Preview → intent → execution record. No intent without a passed check and the case against (A6). A 2-minute window that can be paused and extended twice (WCAG 2.2.1). Within limits executes only if the client was told and has looked: silence is never consent. A second check at execution. The record is frozen (A5). The track record with fees, doing nothing and "too few to tell" (A9). | each rule, the frozen record |
| `packages/broker` | The port (quotes, news, account, positions, place, modify stop, close) and a deterministic simulated adapter with the example client as fixtures. | the example's numbers, determinism |
| `packages/tokens` | Tickmill's observed colour roles with the contrast fixes; `wireframe` and `brand` themes as `--tm-*` custom properties. | AA for every text role on its surfaces |
| `src/journey.ts` | The prototype's state, outside React: composes the packages, keeps the activity, notices and chat. | the five journeys without a browser |
| `src/screens` | Setup (goal, suitability, limits), shadow review, control centre, intent sheet, replay, position override, loss, revoke, alerts, activity, chat, accessibility statement. | axe and roles in happy-dom; keyboard and axe in Chrome |

## 8. Tests: what, where

| Level | Where | Gate |
|---|---|---|
| Unit and property | `packages/*/index.test.ts` | `bun run test` |
| Journey | `src/journey.test.ts` | `bun run test` |
| Component, axe without contrast | `src/Assistant.test.tsx` | `bun run test` |
| Containers: names, exposes, who owns React, ASCII, pointer | `tests/containers.federation.test.ts` | `bun run test:federation` |
| Both consumers in Chrome, 1440 and 375, en, pl and de, axe with contrast; keyboard journeys with axe on every screen and dialog, both themes | `scripts/consumers.mjs` | `bun run test:consumers` |
| Release dry run | `scripts/release.mjs --dry-run` | `bun run release -- --dry-run` |

`bun run quality:gate` runs them all; CI runs the same list. No sleeps, no real-time waits: the clock is simulated and
tests move it explicitly.

## 9. Rollback and failure

- Rollback is repointing `contract-1.json` at an earlier `/v<semver>/`. Nothing else changes.
- In the host, every failure keeps the static case study (text and images); the prototype is an addition, never the
  only way to read it. A watchdog falls back if `mounted` never arrives.

## 10. Accessibility

The bar and the map of every widget to its ARIA pattern are in [accessibility.md](accessibility.md). Automated checks
can't stand in for people: before the concept goes further, sessions with screen-reader, braille and low-vision
traders, on VoiceOver (iOS, macOS) and TalkBack.

## 11. Open questions

- Whether "Within limits" is discretionary portfolio management under the client's mandate, and what licence it needs:
  for compliance (R1 in the study).
- The live CFD loss figure: the prototype shows the figure Tickmill Europe served on 4–5 December 2026.
- A model behind the chat: out of scope; the chat here answers from fixed text so it can't promise anything.
