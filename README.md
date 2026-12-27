# tickmill-ai

The TM Mob trading assistant concept as a federated micro-frontend: an AI assistant that trades only inside limits
the client sets, says what it plans before it acts, explains after, and steps down on its own after losses.

**Concept work, not a Tickmill product.** A simulated broker plays one example client; no real accounts, quotes or
orders. Shown on [pequ.dev](https://pequ.dev) as a case study.

- Design and decisions: [RFC-001](docs/rfc-001-tickmill-ai-remote.md)
- Accessibility: [docs/accessibility.md](docs/accessibility.md)
- Working rules: [AGENTS.md](AGENTS.md)

```bash
npx bun@1.4.5 install
npx bun@1.4.5 run dev            # the prototype on :3020 (?locale=pl or de, ?start=control, ?theme=brand)
npx bun@1.4.5 run quality:gate   # everything CI runs
npx bun@1.4.5 run release -- --pages ../bro/remotes/tickmill-ai   # an immutable /v<version>/ and the pointer
```

| Folder | |
|---|---|
| `packages/limits` | the limits and the checks, fail closed, property-tested |
| `packages/control` | the autonomy ladder, pause, hold, revoke |
| `packages/intent` | intent window, execution record, track record |
| `packages/broker` | the broker port and the simulated adapter |
| `packages/tokens` | colour roles from tickmill.com with contrast fixes |
| `src` | the prototype (React 19), its strings (en, pl, de) and the two federation entries |
| `shell` | a React 19 host and a plain host, never released |
