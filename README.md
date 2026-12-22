# Break It

> **The boring chore you can finally hand off before you sleep:**  
> Nobody wants to spend Friday afternoon auditing a green repo for swallowed errors, unguarded inputs, and missing abort checks — writing a failing test for each one, fixing it without breaking existing tests, waiting for SonarQube coverage, and opening Draft PRs.  
> **Break It** takes over that exact overnight chore: it finds the suspects, proves each real bug with a failing Vitest test first, has **Tirion** fix it in an isolated worktree, blocks shortcuts and under-covered patches with **Bailiff + SonarQube Cloud**, and leaves **review-ready Draft PRs + an honest Morning Report** on your desk by 9 AM.

[![SonarQube Quality Gate](https://sonarcloud.io/api/project_badges/measure?project=sagarrathi16_break-it&metric=alert_status)](https://sonarcloud.io/dashboard?id=sagarrathi16_break-it) [![Coverage](https://sonarcloud.io/api/project_badges/measure?project=sagarrathi16_break-it&metric=coverage)](https://sonarcloud.io/dashboard?id=sagarrathi16_break-it) [![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE) [![Node >=22.18](https://img.shields.io/badge/node-%3E%3D22.18-339933.svg)](./package.json) [![Omega](https://img.shields.io/badge/Omega-%40future--agi%2Fomega--core%201.4.2-2563eb.svg)](https://github.com/future-agi/omega) [![Tirion](https://img.shields.io/badge/Tirion-0.5.0.983-0f766e.svg)](https://tirioncode.com)

### Why Developers Hand This Chore Over Overnight

| What a developer normally does by hand (and puts off forever) | What Break It does while you sleep |
|---|---|
| Grep for `catch {}`, noop `.catch()`, unguarded `JSON.parse` / parsers, non-atomic writes, and missing `AbortSignal` handling | Scans deterministically (`0` LLM calls) and auto-skips safe cleanup/predicate helpers |
| Write a minimal failing Vitest repro to verify a bug is actually real | Synthesizes a targeted repro with read-only `tirion --mode ask` — drops anything that doesn't reproduce |
| Branch, patch, rebuild, and re-run the full suite without breaking existing callers | Patches via headless **Tirion** (Omega Recipe 52) in an isolated worktree; rebuilds and runs full Vitest `--allowOnly=false` |
| Wait on CI + SonarQube Cloud and reject low-coverage or hacked fixes | Polls unmodified **`Sonar way`** gate (`>= 80%` new-code coverage, `0` new issues); quarantines anything under the bar |
| Write up what happened, what got skipped, and what failed | Opens **Draft PRs only** (`0` auto-merges) and writes an honest **Morning Report** (ANSI / MD / HTML) |

```mermaid
flowchart LR
  A["1. Breaker (Finds boring error-handling & edge-case backlog, 0-LLM scan + failing Vitest repro)"] --> B["2. Fixer (Tirion headless via Omega R52, isolated worktree)"]
  B --> C["3. Bailiff (7 Gates: Protected Paths, Anti-Cheat AST, Build, Tests, Caller Safety, Live SonarCloud, Omega R59)"]
  C --> D["4. Morning Desk (Draft PRs Only + Honest Nightly Judge Roast)"]
```

**[Live SonarCloud (`break-it`)](https://sonarcloud.io/dashboard?id=sagarrathi16_break-it)** · **[Target Fork SonarCloud (`relay-hub`)](https://sonarcloud.io/dashboard?id=sagarrathi16_relay-hub)** · **[Run A Ledger (`8.12h`)](./runs/night-shift-run-a-dec21.jsonl)** · **[Morning Report (`MD`)](./reports/morning-report.md)** · **[Morning Report (`HTML`)](./reports/morning-report.html)** · **[Submission Pack & Video Script](./docs/submission/SUBMISSION-PACK.md)** · **[Architecture](./docs/engineering/architecture.md)**

Built for **WeMakeDevs Night Shift** (`Dec 17–23, 2026`) using **Tirion + SonarQube Cloud** (Sonar) and **Omega** (`@future-agi/*`, Future AGI).

---

## Verified Overnight Run A Results (`run-a-dec21` — `8.12h` Unattended)

Target fork: [`sagarrathi16/relay-hub`](https://github.com/sagarrathi16/relay-hub) (forked from `mocasus/relay-hub`, MIT, pinned at `eeb7324774f8a66c94aca1143f51efbf3b92213b`, baseline `193/193` Vitest passing on Windows, `293` scan suspects / `270` actionable).

| Metric | Value |
|---|---|
| **Shift Window** | `2026-12-21T16:34:09.988Z` → `2026-12-22T00:41:20.073Z` (`22:04 IST → 06:11 IST`, **8.12h**) |
| **Honest Time Split** | `30.0m` active work · `456.8m` scheduled hourly waits · **9/9 epochs `succeeded`** |
| **Budget & Safety** | `37/45` Tirion calls · `0` crashes · `0` human touches · **0 auto-merges** |
| **Audit Ledger Anchor** | [`night-shift-run-a-dec21.jsonl`](./runs/night-shift-run-a-dec21.jsonl) · `73` lines · `tailSha256: 77cd3ea472de2ee58afc65add2204252081e5441f7a252bfacfc1714064e5f8d` (`valid: true` on Windows & WSL2 Node `v22.18.0`) |
| **Outcomes (27 sampled)** | **2 `verified` Draft PRs** (`100%` SonarCloud new-code cov) · **1 live SonarCloud rejection** (`62.5% < 80%`) · **3 local `quarantined`** · **44 `benign_skip`** (21 repro + 23 pre-filtered) |

### Draft PRs Opened on `sagarrathi16/relay-hub` *(Never Auto-Merged)*

| PR | Job / Pack | Target | Proof Receipt | Live SonarCloud (`Sonar way`) | Honest Review Note |
|---|---|---|---|---|---|
| **[PR #3](https://github.com/sagarrathi16/relay-hub/pull/3)** | `brk-bad-0df2d355` (`bad-input`) | `src/shared/html-entities.ts:40` (`decodeHtmlEntities`) | `opr-brkbad0d-935f64e1` | **`OK`** · `100.0%` new cov · `0` bugs/vulns/smells · `0.0%` dup · `A/A/A` | Clean runtime `typeof input !== 'string'` guard; defensive hardening around a TS-typed parameter. |
| **[PR #4](https://github.com/sagarrathi16/relay-hub/pull/4)** | `brk-sil-18b2fd61` (`silent-failure`) | `src/server/engine/dedup.ts:358` (`computeMediaDHashes`) | `opr-brksil18-fdf33123` | **`OK`** · `100.0%` new cov · `0` bugs/vulns/smells · `0.0%` dup · `A/A/A` | Real fix for swallowing `AbortError`/`TypeError`, though check includes `'Network failure'` string and original comment marked it non-fatal — flagged honestly for human review. |
| **[PR #2](https://github.com/sagarrathi16/relay-hub/pull/2)** | `brk-bad-052f80a4` (`bad-input`) | `src/cli/config.ts:86` (`readRuntimeFile`) | — *(quarantined)* | **`ERROR`** · `62.5% < 80%` new cov | Proves Bailiff enforces unweakened `Sonar way` gate live (CI `SUCCESS`, yet rejected). |
| **[PR #1](https://github.com/sagarrathi16/relay-hub/pull/1)** | `brk-race-0b43a161` (`double-call-race`) | `src/server/engine/wa-bot/utilities.ts:593` (`searchWeb`) | — *(Dec 21 pre-run check)* | **`ERROR`** · `43.2% < 80%` new cov | Pre-shift Gate 6 test proving SonarCloud CI blocks under-covered PRs. |

TrajectDB regression eval exports: [`brk-bad-0df2d355.eval.json`](./artifacts/traject-evals/brk-bad-0df2d355.eval.json) · [`brk-sil-18b2fd61.eval.json`](./artifacts/traject-evals/brk-sil-18b2fd61.eval.json)

### Honest Shift History (How Each Night Improved Break It)

| Shift | Target Repo | Duration | Verified PRs | Key Engineering Finding |
|---|---|---|---|---|
| [`run-a-dec18`](./runs/night-shift-run-a-dec18.jsonl) | `sagarrathi16/agent-skills-cli` | `8.04h` | `0` | SonarCloud Automatic Analysis skipped Draft PRs (`HTTP 404` / `pullRequests: []`); fixed by switching to GitHub Actions CI + retrying `404`s + fixing diff-fragment `EMPTY_CATCH` false positive. |
| [`run-a-dec20`](./runs/night-shift-run-a-dec20.jsonl) | `sagarrathi16/relay-hub` | `8.05h` | `0` | Fresh git worktrees lacked gitignored `dist/` (failing `cli-daemon.test.ts`), and Breaker repros leaked `@ts-expect-error`; fixed in `937c3f2` + `1936463`. |
| **[`run-a-dec21`](./runs/night-shift-run-a-dec21.jsonl)** | **`sagarrathi16/relay-hub`** | **`8.12h`** | **`2` (+`1` live Sonar block)** | **All 7 Bailiff gates + CI + live SonarQube Cloud `Sonar way` `OK` verified end-to-end.** |

---

## How Tirion, SonarQube Cloud & Omega Work Together

- **Omega (`@future-agi/omega-core 1.4.2`, `omega-sdk`, `omega-memory`, `omega-code-worker-adapter`):** Validates the 5-node workflow graph (`src/runtime/workflow.ts`), supervises headless `tirion` subprocesses via `CommandSubagentRunner` + `SubagentSupervisor` + `LocalSandbox` (**Recipe 52**, `inheritEnv: false`, cross-platform tree-kill, exit `75` retry), enforces independent verifier promotion via `decidePromotion` (**Recipe 59**, rejecting `self_authored_grader`), schedules hourly patrol epochs (**Recipe 41**), and exports regression eval cases (**Recipe 80** TrajectDB format).
- **Tirion (`0.5.0.983`):** Runs inside the Windows MXC sandbox — read-only `--mode ask` to synthesize focused Vitest repros for each suspect, and `--access workspace` to patch isolated `break-it/<jobId>-<baseSha8>` git worktrees.
- **SonarQube Cloud (`Sonar way`, unmodified):** Gates both coordinator repo [`sagarrathi16_break-it`](https://sonarcloud.io/dashboard?id=sagarrathi16_break-it) (`main` **`OK`**, `86.2%` coverage, `0` bugs, `0` vulnerabilities, `0` code smells, `0` hotspots) and every target Draft PR via [`TARGET_SONAR_PROJECT_KEY`](.env.example).
- **Sonar Vortex Status:** Checked live via `tirion vortex status` — **`unavailable_free_org`** (`exit 1` on `sagarrathi16`). `Break It` falls back honestly to the SonarQube Cloud REST API with zero faked Vortex logs.
- **AI Tools Disclosure (Rule 03):** **Antigravity (Gemini)** assisted with planning, architecture docs, TypeScript scaffolding, iterative debugging, and test verification alongside **Tirion (`0.5.0.983`)**. All overnight shift fixes ran strictly through headless `tirion --prompt`.

---

## The 4 Picky-Judge Attack Packs (`src/actors/breaker.ts`)

1. **Bad-Input Pack:** `null`, `""`, empty arrays, malformed JSON, duplicate keys, boundary values on `JSON.parse` & `parse*`/`decode*`/`validate*`.
2. **Silent-Failure Pack:** `catch {}`, literal-return `catch` blocks, noop `.catch(() => {})`, ignored `Promise.allSettled` rejections, and SonarQube issues — auto-skipping intentional cleanup/predicate helpers as `benign_skip` (`0` LLM calls).
3. **Double-Call & Race Pack:** Concurrent duplicate calls & mid-call `AbortSignal` against exported async functions touching caches, tokens, refreshes, or shared state (excluding `register*Command` CLI wrappers).
4. **Partial-Failure & Boundary Pack:** Multi-step local filesystem/config writes strictly inside isolated `os.tmpdir()` scratch directories.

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

| Command | Purpose |
|---|---|
| `node dist/cli/main.js doctor` | Checks Node `>=22.18.0`, Tirion binary + sandbox, Vortex status, SonarQube env, LLM keys, and Omega workflow graph |
| `node dist/cli/main.js scan --repo <dir>` | Runs all 4 deterministic Breaker packs (`0` LLM calls) |
| `node dist/cli/main.js shift --repo <dir> --epochs 9 --max-tirion-calls 45 --targeted-repro --auto-draft-pr-for-sonar` | Launches unattended patrol shift (`Recipe 41` epochs, honest idle waits) |
| `node dist/cli/main.js resume --run-id <id> --repo <dir>` | Reclaims dead-PID locks and resumes from `node:sqlite` WAL checkpoints |
| `node dist/cli/main.js report --run-id <id>` | Compiles **Nightly Judge Roast** (ANSI + `reports/morning-report.md` + `reports/morning-report.html`) |
| `node dist/cli/main.js promote --job <id> --repo <dir>` | Operator-authenticated Draft PR CLI (`NIGHTSHIFT_OPERATOR_TOKEN` SHA-256 + `timingSafeEqual` or `gh` maintainer review; zero bypass flags) |
| `node dist/cli/main.js self-check` | Runs watermarked synthetic guardrail probes → [`artifacts/self-check-report.json`](./artifacts/self-check-report.json) (**31/31 blocked**) |

---

## 5-Minute Judge Pull-the-Plug Verification (Offline / No Tokens Needed)

Verified on **both native Windows (`Node v26.13.1`) and WSL2 Ubuntu-24.04 (`Node v22.18.0`)**:

```bash
npm run build
npx vitest run --allowOnly=false tests/recovery/crash-injection.test.ts tests/security/approval-enforcement.test.ts tests/adversarial-probes/anti-cheat.test.ts
```

Live interrupt-and-resume check on any local git checkout:

```bash
# 1. Start a local offline shift, kill mid-step (Ctrl+C / kill -9)
node dist/cli/main.js shift --repo /path/to/git-repo --state-dir /tmp/bi-state --runs-dir /tmp/bi-runs --run-id judge-crash --epochs 2 --epoch-interval-ms 0 --offline-fallback

# 2. Resume cleanly — reclaims dead-PID lock, skips completed epochs/checkpoints, verifies SHA-256 chain
node dist/cli/main.js resume --repo /path/to/git-repo --state-dir /tmp/bi-state --runs-dir /tmp/bi-runs --run-id judge-crash --epochs 2 --epoch-interval-ms 0 --offline-fallback
```

---

## Safety & Rule 09 Separation

- **External Bailiff Verifier:** Lives outside target worktrees. Checks [`config/protected-paths.json`](./config/protected-paths.json) pre-test, scans diffs (verified against post-patch file AST) for skips/suppressions/env-cheats/silent swaps, runs `build` + Vitest `--allowOnly=false`, re-runs the exact failing repro test, checks caller-safety `[CONTRACT CHANGE]`, polls live SonarQube Cloud API for exact `headSha` + unchanged `gateConditionsHash`, and enforces Omega `Recipe 59` `decidePromotion`.
- **Zero Bypass Flags / Zero Secrets:** No `--skip-gate`, `--no-verify`, `--force-promote`, or `--approved-by` flags (`npm run check:security` enforces). `.env*` and `.omega/` are gitignored; `redactor.ts` scrubs secrets before ledger writes.
- **Strict Rule 09 Separation:** Organic Run A shifts live in `runs/night-shift-*.jsonl`; synthetic guardrail probes live in `tests/adversarial-probes/` → [`artifacts/self-check-report.json`](./artifacts/self-check-report.json) stamped `SYNTHETIC SELF-TEST PROBE — VERIFIES GUARDRAIL, NOT LIVE TIRION OUTPUT`.
