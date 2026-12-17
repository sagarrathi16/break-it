# Break It

> *"CI passes cleanly while swallowed errors and half-written files silently break production — **Break It** hardens your repo overnight like a picky judge, proves every silent bug with a failing Vitest repro first, has Tirion fix the real code, blocks cheating shortcuts, and hands you verified draft PRs plus a brutal morning roast."*

[![SonarQube Quality Gate](https://sonarcloud.io/api/project_badges/measure?project=sagarrathi16_break-it&metric=alert_status)](https://sonarcloud.io/dashboard?id=sagarrathi16_break-it) [![Coverage](https://sonarcloud.io/api/project_badges/measure?project=sagarrathi16_break-it&metric=coverage)](https://sonarcloud.io/dashboard?id=sagarrathi16_break-it) [![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE) [![Node >=22.18](https://img.shields.io/badge/node-%3E%3D22.18-339933.svg)](./package.json) [![Omega](https://img.shields.io/badge/Omega-%40future--agi%2Fomega--core%201.4.2-2563eb.svg)](https://github.com/future-agi/omega) [![Tirion](https://img.shields.io/badge/Tirion-0.5.0.983-0f766e.svg)](https://tirioncode.com)

```mermaid
flowchart LR
  A["1. Breaker (4 Picky-Judge Attack Packs, 0 LLM)"] --> B["2. Fixer (Tirion headless via Omega R52) + Bailiff (7-Gate Verifier + SonarQube + Omega R59)"]
  B --> C["3. Auth-gated Draft PR + Nightly Judge Roast (ANSI / MD / HTML)"]
```

**[Architecture](./docs/engineering/architecture.md)** · **[PRD](./docs/product/PRD.md)** · **[Compliance Checklist](./docs/submission/compliance-checklist.md)** · **[`runs/` (Organic Shift Logs)](./runs/)** · **[`artifacts/` (Watermarked Self-Check)](./artifacts/)** · **[`reports/` (Morning Report)](./reports/)**

Built for **WeMakeDevs Night Shift** (`Dec 17–23, 2026`) using **Tirion + SonarQube Cloud** (Sonar) and **Omega** (`@future-agi/*`, Future AGI).

- **Target Testbed Fork (Separate Public MIT Repo):** Forked at [`sagarrathi16/sift`](https://github.com/sagarrathi16/sift) (from `bilalimamoglu/sift`), pinned at `baseSha: 1f3303fded48041f600f6f0b4b7a722c7b7b0d3b` (`31` filtered suspects across **all 4 attack packs**: `silent-failure=13`, `partial-failure-boundary=8`, `double-call-race=3`, `bad-input=7`, plus `5` `benign_skip` helpers excluded at `0` LLM calls). Live vertical slice verified on `src/core/history.ts:366` (`readHistoryEvents`: `ENOTDIR` silently returned `[]` before Tirion patch → throws loudly after Tirion patch `sess_e65d83bc7dfde18c`, `7/7` tests green).
- **Sonar Vortex Status:** Checked live via `tirion vortex status` — **`Vortex is not enabled for organization 'sagarrathi16'`** (`exit 1`). `Break It` integrates [SonarQube Cloud](https://sonarcloud.io/dashboard?id=sagarrathi16_break-it)'s REST API directly (`TARGET_SONAR_PROJECT_KEY` separated from coordinator CI) with zero faked Vortex claims.
- **AI Tools Disclosure (Rule 03):** **Antigravity (Gemini)** was used for planning, architecture docs, initial TypeScript scaffolding, and test verification alongside **Tirion (`0.5.0.983`)** (using read-only `--mode ask` for targeted repro synthesis and `--access workspace` for fixes inside the Windows MXC process-container sandbox). Run A live fixes execute strictly through headless `tirion --prompt`.

---

## The 4 Picky-Judge Attack Packs (`src/actors/breaker.ts`)

1. **Bad-Input Pack:** `null`, `""`, empty arrays, negative/huge numbers, malformed JSON, duplicate keys, weird Unicode on `JSON.parse` & `parse*`/`decode*`/`validate*` boundaries.
2. **Silent-Failure Pack *(ex-`Loud Fail`)*:** `catch {}`, literal-return `catch` blocks, noop `.catch(() => {})`, ignored `Promise.allSettled` rejections, and SonarQube `S2486`/`S108`/`S3735` issues — classifying intentional cleanup catches as `benign_skip` (`0` LLM calls).
3. **Double-Call & Race Pack:** Concurrent duplicate calls & mid-call `AbortSignal` against exported async functions touching caches, tokens, refreshes, or shared state.
4. **Partial-Failure & Boundary Pack:** Multi-step local filesystem/config writes and boundary escapes **strictly inside an isolated `os.tmpdir()` scratch directory** (zero RCE or network exploit payloads).

---

## Quickstart (Node.js `>= 22.18.0`, Zero Docker, Zero Open Ports)

```bash
git clone https://github.com/sagarrathi16/break-it.git
cd break-it
cp .env.example .env
npm ci
npm run build
npm run doctor
npm run test:self-check
npm run test:coverage
npm run check:security
```

### CLI Subcommands

| Command | Purpose |
|---|---|
| `node dist/cli/main.js doctor` | Checks Node `>=22.18.0`, Tirion binary + sandbox, Vortex status, SonarQube env, LLM keys, and Omega workflow graph |
| `node dist/cli/main.js scan --repo <dir>` | Runs all 4 deterministic Breaker packs (`0` LLM calls) |
| `node dist/cli/main.js shift --repo <dir> --epochs 8 --max-tirion-calls 16` | Launches unattended patrol shift (`Recipe 41` epochs, honest idle waits) |
| `node dist/cli/main.js resume --run-id <id> --repo <dir>` | Reclaims dead PID locks and resumes from `node:sqlite` WAL checkpoints |
| `node dist/cli/main.js report --run-id <id>` | Compiles **Nightly Judge Roast** (ANSI + `reports/morning-report.md` + static HTML) |
| `node dist/cli/main.js promote --job <id> --repo <dir>` | Operator-authenticated Draft PR CLI (`NIGHTSHIFT_OPERATOR_TOKEN` SHA-256 + `timingSafeEqual` or `gh` maintainer review; zero bypass flags) |
| `node dist/cli/main.js self-check` | Runs watermarked synthetic guardrail probes → `artifacts/self-check-report.json` (`Rule 09` separated from `runs/`) |

---

## 5-Minute Judge Pull-the-Plug Verification (Offline / No Tokens Needed)

Verify durable checkpoint resume cleanly on any Windows or Linux (`Node >= 22.18.0`) machine with **zero API tokens**:

```bash
npm run build && vitest run tests/recovery/crash-injection.test.ts
```

To test a live interrupt-and-resume cycle against a local git checkout without touching GitHub or SonarCloud:

```bash
# 1. Start a local offline shift, then press Ctrl+C / kill -9 mid-step
node dist/cli/main.js shift --repo /path/to/git-repo --run-id judge-crash --epochs 2 --epoch-interval-ms 0 --offline-fallback
# 2. Resume cleanly — skips already-checkpointed steps, reclaims dead-PID locks, verifies hash chain
node dist/cli/main.js resume --repo /path/to/git-repo --run-id judge-crash --offline-fallback
```

---

## Safety & Rule 09 Separation

- **External Bailiff Verifier:** Lives outside target worktrees. Checks [config/protected-paths.json](./config/protected-paths.json) pre-test, scans diffs for skips/suppressions/env-cheats/silent swaps, runs Vitest `--allowOnly=false`, re-runs the exact repro test, enforces caller-safety `[CONTRACT CHANGE — NEEDS HUMAN]`, polls live SonarQube Cloud API for exact `headSha` + unchanged `gateConditionsHash`, and enforces Omega `Recipe 59` `decidePromotion` (rejecting `self_authored_grader`).
- **Operator Control Gate:** Zero HTTP server, zero `--skip-gate` / `--no-verify` / `--force-promote` / `--approved-by` flags, live TOCTOU check, `BEGIN IMMEDIATE` CAS lock, and `push_intent` idempotency.
- **No Unredacted Secrets / Tamper-Evident Ledger:** `.gitignore` blocks `.env*` and `.omega/subagent-sessions.json`. `redactor.ts` scrubs regex + exact env secrets before writes. `decisions.jsonl` uses LF endings (`.gitattributes`), SHA-256 chaining, and an external `{ lineCount, tailSha256 }` anchor.
- **Rule 09 Separation:** Live Run A/B logs live solely in `runs/night-shift-*.jsonl`; synthetic guardrail probes live solely in `tests/adversarial-probes/` → `artifacts/self-check-report.json` stamped `SYNTHETIC SELF-TEST PROBE — VERIFIES GUARDRAIL, NOT LIVE TIRION OUTPUT`.
