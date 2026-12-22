# Break It

**Your CI is green. Break It still finds the bugs you keep putting off.**

An overnight maintenance agent that hunts for swallowed errors, bad inputs, race conditions, and partial file writes, **proves each real bug with a failing test first**, fixes it with **Tirion**, checks it against unmodified **SonarQube Cloud**, and leaves **review-ready Draft PRs** (never auto-merged) plus a clean **Morning Report** waiting at 9 AM.

[![SonarQube Quality Gate](https://sonarcloud.io/api/project_badges/measure?project=sagarrathi16_break-it&metric=alert_status)](https://sonarcloud.io/dashboard?id=sagarrathi16_break-it) [![Coverage](https://sonarcloud.io/api/project_badges/measure?project=sagarrathi16_break-it&metric=coverage)](https://sonarcloud.io/dashboard?id=sagarrathi16_break-it) [![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE) [![Node >=22.18](https://img.shields.io/badge/node-%3E%3D22.18-339933.svg)](./package.json) [![Omega](https://img.shields.io/badge/Omega-1.4.2-2563eb.svg)](https://github.com/future-agi/omega) [![Tirion](https://img.shields.io/badge/Tirion-0.5.0.983-0f766e.svg)](https://tirioncode.com)

**[Morning Report (`HTML`)](./reports/morning-report.html)** · **[Live SonarCloud (`break-it`)](https://sonarcloud.io/dashboard?id=sagarrathi16_break-it)** · **[Target Fork (`relay-hub`)](https://sonarcloud.io/dashboard?id=sagarrathi16_relay-hub)** · **[Run A Ledger (`8.12h`)](./runs/night-shift-run-a-dec21.jsonl)**

---

## Why Developers Actually Leave Break It Running

Most overnight coding bots chase big PR counts. Real teams turn them off after week one because nobody wants to wake up to 40 auto-merged PRs, noisy lint tweaks, or broken branches.

Break It is built around the opposite rule: **2 Draft PRs you can review over coffee beat 44 auto-merges you have to revert at 9 AM.**

| What goes wrong with typical overnight bots | What Break It does instead |
|---|---|
| Auto-merges dozens of PRs straight into your branch | **Opens Draft PRs only.** Nothing merges without a human click. |
| Only fixes issues SonarQube already flagged | **Scans green repos** for 4 bug classes static rules miss: bad inputs, silent failures, races, and partial writes. |
| Edits code first and hopes tests still pass | **Writes a failing Vitest test first** to prove a bug is real, or skips it cleanly. |
| Pushes weak, under-tested patches or loosens gates | **Enforces unmodified SonarQube Cloud** (`>= 80%` new-code coverage, `0` new issues) from outside the worktree. |
| Requires Docker, servers, or a massive setup | **Single local Node.js CLI.** Zero Docker, zero open ports, zero cloud infra to host. |
| Hides failures behind cherry-picked summaries | **Shows every blocked patch** and honest active vs. wait time in the Morning Report. |

---

## How It Works (4 Simple Steps)

```mermaid
flowchart LR
  A["1. Find & Prove<br/>Scan 4 bug types, skip safe code,<br/>write a failing Vitest test"] --> B["2. Fix in Isolation<br/>Tirion patches inside a<br/>separate git worktree"]
  B --> C["3. Verify from Outside<br/>Full tests, anti-cheat checks,<br/>and live SonarQube Cloud"]
  C --> D["4. Morning Desk<br/>Draft PRs only + honest<br/>Morning Report at 9 AM"]
```

If a candidate does not reproduce, Break It leaves your code alone. If a fix breaks existing tests or drops below 80% new-code coverage on SonarQube Cloud, Break It blocks it before a PR ever stays open.

---

## What Happened Overnight (`8.12h` Unattended Run)

Target: [`sagarrathi16/relay-hub`](https://github.com/sagarrathi16/relay-hub) (fork of `mocasus/relay-hub`, MIT, `193/193` baseline tests passing).  
Window: `21 Dec, 22:04 IST` to `22 Dec, 06:11 IST` (`9/9` hourly epochs, `30.0m` active work, `456.8m` scheduled waits, `0` crashes, `0` human touches, **`0` auto-merges**).

| Outcome | Count | What it means |
|---|---:|---|
| **Verified Draft PRs** | **2** | Passed failing repro, full Vitest suite, CI, and live SonarCloud (`100%` new-code coverage, `0` issues) |
| **Blocked by SonarCloud** | **1** | Passed local tests and CI, then rejected live at `62.5%` coverage (`< 80%` required) |
| **Blocked locally** | **3** | Broke existing baseline tests; stopped before leaving the worktree |
| **Left alone safely** | **44** | 23 safe cleanup helpers pre-filtered + 21 probes that did not reproduce |

**Draft PRs on `sagarrathi16/relay-hub`:**

- **[PR #3](https://github.com/sagarrathi16/relay-hub/pull/3)** (`decodeHtmlEntities`, bad input): `OK` on SonarCloud, `100%` new coverage, `0` issues. *Note: defensive runtime guard around a TypeScript-typed parameter.*
- **[PR #4](https://github.com/sagarrathi16/relay-hub/pull/4)** (`computeMediaDHashes`, silent failure): `OK` on SonarCloud, `100%` new coverage, `0` issues. *Note: stops swallowing `AbortError` and `TypeError`; includes a `'Network failure'` check flagged for human review against the original comment.*
- **[PR #2](https://github.com/sagarrathi16/relay-hub/pull/2)** (`readRuntimeFile`, bad input): **Quarantined live** by SonarCloud (`ERROR`, `62.5% < 80%` coverage), proving the quality gate was never weakened.
- **[PR #1](https://github.com/sagarrathi16/relay-hub/pull/1)** (`searchWeb`, pre-run check): **Quarantined live** by SonarCloud (`ERROR`, `43.2% < 80%` coverage).

Open **[`reports/morning-report.html`](./reports/morning-report.html)** in any browser for the full interactive briefing (PR cards, blocked patches, clickable 9-epoch timeline, and filterable skipped checks). A plain text copy is in [`reports/morning-report.md`](./reports/morning-report.md).

---

## Verify in 2 Minutes

No API keys needed to verify tests, security hygiene, crash recovery, and the real `8.12h` ledger:

1. **Check live SonarCloud gates:**
   - [`sagarrathi16_break-it`](https://sonarcloud.io/dashboard?id=sagarrathi16_break-it) (`main` `OK`, `86.2%` coverage, `0` bugs, `0` vulnerabilities, `0` code smells, `0` hotspots)
   - [`sagarrathi16_relay-hub`](https://sonarcloud.io/dashboard?id=sagarrathi16_relay-hub) (PR #3 and #4 `OK` at `100%`, PR #2 `ERROR` at `62.5%`)
2. **Build, test, and run security checks:**
   ```bash
   npm ci
   npm run build
   npm test
   npm run check:security
   ```
3. **Verify the `8.12h` SHA-256 ledger (`73` lines, `valid: true`):**
   ```bash
   node --input-type=module -e "import { verifyLedgerChain } from './dist/logging/ledger.js'; console.log(verifyLedgerChain('runs/night-shift-run-a-dec21.jsonl'))"
   ```
4. **Run the offline pull-the-plug recovery and guardrail tests:**
   ```bash
   npx vitest run --allowOnly=false tests/recovery/crash-injection.test.ts tests/security/approval-enforcement.test.ts tests/adversarial-probes/anti-cheat.test.ts
   ```
5. **View the Morning Report:** open [`reports/morning-report.html`](./reports/morning-report.html) locally (works completely offline).

---

## Run It Yourself

Requires **Node.js `>= 22.18.0`**. Copy `.env.example` to `.env` for live Tirion + SonarQube Cloud runs.

```bash
git clone https://github.com/sagarrathi16/break-it.git
cd break-it
cp .env.example .env
npm ci
npm run build
npm run doctor
```

| Command | What it does |
|---|---|
| `npm run doctor` | Checks Node, Tirion, Vortex status, SonarQube env, and Omega workflow |
| `node dist/cli/main.js scan --repo <dir>` | Scans all 4 bug classes locally without making any edits |
| `node dist/cli/main.js shift --repo <dir> --epochs 9 --max-tirion-calls 45 --targeted-repro --auto-draft-pr-for-sonar` | Runs an unattended overnight shift |
| `node dist/cli/main.js resume --run-id <id> --repo <dir>` | Reclaims a stale lock after a crash and continues without repeating completed steps |
| `node dist/cli/main.js report --run-id <id>` | Regenerates the Morning Report (terminal, Markdown, and HTML) |

---

## Built For WeMakeDevs Night Shift (`Dec 17–23, 2026`)

- **Tirion (`0.5.0.983`):** Writes repro tests in read-only mode and patches isolated git worktrees during overnight shifts.
- **SonarQube Cloud:** Enforces the unmodified `Sonar way` quality gate on both `break-it` and target fork Draft PRs.
- **Omega (`@future-agi/* 1.4.2`):** Orchestrates the multi-step agent loop, schedules hourly epochs, supervises Tirion subprocesses, and gates promotion independently.
- **Sonar Vortex note:** Returned `unavailable_free_org` on `sagarrathi16`, so Break It falls back honestly to the SonarQube Cloud REST API with zero faked logs.
- **AI disclosure:** Gemini assisted with code implementation and debugging alongside Tirion (`0.5.0.983`). All overnight shift fixes ran strictly through headless `tirion --prompt`.

---

<details>
<summary><strong>Technical details (for reviewers who want to dig deeper)</strong></summary>

### The 4 Bug Categories (`src/actors/breaker.ts`)
1. **Bad Input:** `null`, `""`, empty arrays, malformed JSON, duplicate keys, and boundary values on `JSON.parse` and `parse*`/`decode*`/`validate*`.
2. **Silent Failure:** Empty `catch {}` blocks, literal-return `catch` blocks, noop `.catch(() => {})`, ignored `Promise.allSettled` rejections, and SonarQube issues. Safe cleanup/predicate helpers are skipped automatically.
3. **Double-Call & Race:** Concurrent duplicate calls and mid-call `AbortSignal` against exported async functions touching caches, tokens, refreshes, or shared state.
4. **Partial-Failure Writes:** Multi-step local filesystem/config writes tested strictly inside `os.tmpdir()` scratch directories.

### Earlier Overnight Runs (How Break It Improved)
| Shift | Target Repo | Duration | Verified PRs | What we learned and fixed |
|---|---|---|---|---|
| [`run-a-dec18`](./runs/night-shift-run-a-dec18.jsonl) | `sagarrathi16/agent-skills-cli` | `8.04h` | `0` | SonarCloud Automatic Analysis skipped Draft PRs; switched to GitHub Actions CI, added `404` retry, and fixed an empty-catch false positive. |
| [`run-a-dec20`](./runs/night-shift-run-a-dec20.jsonl) | `sagarrathi16/relay-hub` | `8.05h` | `0` | Fresh worktrees lacked gitignored `dist/`, and generated repros leaked `@ts-expect-error`; fixed both before Run A. |
| **[`run-a-dec21`](./runs/night-shift-run-a-dec21.jsonl)** | **`sagarrathi16/relay-hub`** | **`8.12h`** | **`2` (+`1` Sonar block)** | **All 7 Bailiff checks + CI + live SonarCloud `Sonar way` gate verified end-to-end.** |

### Safety, Omega Recipes & Log Separation
- **External Bailiff verifier:** Lives outside target worktrees. Checks [`config/protected-paths.json`](./config/protected-paths.json), runs AST anti-cheat checks (blocking test skips, suppressions, env cheats, and silent swaps), rebuilds and runs Vitest with `--allowOnly=false`, re-runs the exact repro test, flags `[CONTRACT CHANGE]`, polls live SonarCloud for the exact commit SHA and unchanged gate hash, and enforces Omega Recipe 59 (`decidePromotion`).
- **Omega integration:** `@future-agi/omega-core 1.4.2`, `omega-sdk`, `omega-memory`, `omega-code-worker-adapter` covering workflow graph validation (`src/runtime/workflow.ts`), supervised `tirion` execution (Recipe 52), hourly patrol epochs (Recipe 41), independent promotion (Recipe 59), and TrajectDB eval exports (Recipe 80: [`brk-bad-0df2d355.eval.json`](./artifacts/traject-evals/brk-bad-0df2d355.eval.json), [`brk-sil-18b2fd61.eval.json`](./artifacts/traject-evals/brk-sil-18b2fd61.eval.json)).
- **Live crash test on any local git repo** (verified on Windows `Node v26.13.1` and WSL2 Ubuntu-24.04 `Node v22.18.0`):
  ```bash
  node dist/cli/main.js shift --repo /path/to/git-repo --state-dir /tmp/bi-state --runs-dir /tmp/bi-runs --run-id judge-crash --epochs 2 --epoch-interval-ms 0 --offline-fallback
  node dist/cli/main.js resume --repo /path/to/git-repo --state-dir /tmp/bi-state --runs-dir /tmp/bi-runs --run-id judge-crash --epochs 2 --epoch-interval-ms 0 --offline-fallback
  ```
- **Zero bypass flags / zero secrets:** `npm run check:security` blocks bypass flags (`--skip-gate`, `--no-verify`, `--force-promote`, `--approved-by`) and secret patterns. `promote` requires `NIGHTSHIFT_OPERATOR_TOKEN` (SHA-256 + `timingSafeEqual`) or `gh` maintainer review.
- **Separate real vs. synthetic logs:** Real runs live in `runs/night-shift-*.jsonl`; synthetic guardrail probes live strictly in `tests/adversarial-probes/` and write [`artifacts/self-check-report.json`](./artifacts/self-check-report.json) (**31/31 blocked**).
- **Ledger anchor (`run-a-dec21`):** `tailSha256: 77cd3ea472de2ee58afc65add2204252081e5441f7a252bfacfc1714064e5f8d` · Base SHA: `eeb7324774f8a66c94aca1143f51efbf3b92213b` · [Architecture notes](./docs/engineering/architecture.md)

</details>
