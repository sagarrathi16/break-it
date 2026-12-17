> **PRIMARY CONCEPT LOCKED (`2026-12-17 14:38 IST`):** **`Break It`** (see [00-executive-decision.md](../00-executive-decision.md)) — supersedes `Loud Fail` as standalone primary by absorbing `Loud Fail` cleanly as **Attack Pack #2 (Silent-Failure Pack)** alongside **Bad-Input**, **Double-Call & Race**, and **Partial-Failure & Boundary** packs! All `FR-003`..`FR-020`, `NFR-001`..`NFR-008`, `RT-01`..`RT-14`, `Toggle Wars` hardening, Rule 09 separation, and honest Morning Report contracts below remain **100% binding** (`Scout + Reproducer` generalize to **`Breaker`**, `break-it/` replaces `loud-fail/`, `maxTirionCallsPerShift: 16`, `~65–140` RPD, Day-1 Hours `0–2.5` gate = **`>= 5` genuine reproducible bugs across the 4 packs** on unmodified Commit 0).

# Product Requirements Document — `Break It` (Baseline v1, Derived from `Loud Fail` Spec)

- **Event / edition:** WeMakeDevs **Night Shift** (`Thu, Dec 17, 2026, 12:01 AM IST` → `Wed, Dec 23, 2026, 11:59 PM IST`)
- **Primary product name:** **`Loud Fail`** *(exact 2-word name)*
- **Backup concept (Day-1 pivot gate):** **`No Skip (H1)`** *(double-fail fallback: `Open Tap`)*
- **Plain-English One-Liner (0 jargon, 1 breath):** *"Bad code hides crashes in empty error handlers and quietly returns an empty list — Loud Fail triggers real failures overnight to find the silent ones, has Tirion make them fail properly, and checks every fix with SonarQube."*
- **Status:** `draft` (awaiting Gate E review & Day-1 Hours `0–2.5` live pivot check)
- **Owner:** `product-prd-author` (for solo builder Sagar Rathi)
- **Last updated:** `2026-12-17`
- **Placement Disclaimer (`HACKATHON_LOSS_MEMORY.md` §5 Gate 1):** Nothing in this PRD forecasts a finalist slot, prize, or win probability. Every target below is an engineering, compliance, and verification bar.

---

## 1. Executive Summary & Top-3 Clichés Avoided

**`Loud Fail`** is a single-process Node.js (`>=22.18.0`) overnight agent crew running on **Future AGI Omega** (`@future-agi/omega-*`) and **Sonar Tirion** (`tirion --prompt`) + **SonarQube Cloud**. On a real public MIT Node/TS fork, it deterministically hunts silent error-swallowing handlers (`catch {}`, `catch { return [] }`, `.catch(() => {})`, unchecked `res.ok`, ignored `Promise.allSettled` rejections), injects real downstream failures in isolated Vitest runs to prove which functions actually fake success, hands only proven silent bugs to headless `tirion --prompt` inside isolated git worktrees, and blocks every PR behind an independent non-LLM verifier (**`Bailiff`**) enforcing anti-cheat checks, red→green fault proof, caller-safety escalation, and live SHA-matched SonarQube quality-gate revalidation. At dawn, **`Clerk`** renders an honest, funny, scannable **Morning Report** (terminal ANSI + static HTML/Markdown) directly from immutable JSONL/SQLite logs — explicitly admitting rollbacks, skips, crashes, and `0` organic cheats when none occurred.

**Why `Loud Fail` was selected over `No Skip (H1)` and `Lock Pick` (post red-team override):**
- **Zero Rule 09 staging trap:** Real unmodified silent `catch` handlers already exist at Commit 0 on the target fork — no need for Tirion to "cheat" on camera (`RT-01`, `RT-02`).
- **Lowest free-tier LLM quota burn:** Deterministic AST + `<5s` Vitest filtering eliminates non-bugs at `0` LLM calls (`~45–112` Gemini RPD vs. `150–300` on `No Skip (H1)` — `RT-07`).
- **Safe local execution & healthy solo clock:** No exploit PoCs on Windows Restricted Token (`RT-03`), no slow Stryker ESM setup (`RT-12`); estimated **`30–33h`** solo build gives **`+6–9h` slack** before the **`Mon, Dec 21, 2026 22:00 IST`** Run A launch lock (`38–42h` realistic solo capacity).

### Top-3 Official Starter Clichés Explicitly Avoided (`ideation/idea-longlist.md` §1)

| Banned Starter Cliché | Why It Fails Stage 02/03 Scrutiny | How `Loud Fail` Beats It |
|---|---|---|
| **#1 — Tech debt night crew** *(generic `Sonar issue → Tirion → PR` loop)* | Thin `while` loop; noisy PRs; no proof a fix didn't silence the symptom (e.g., swapping `catch {}` for `.catch(() => undefined)`) or break callers (`RT-11`). | **Proves behavior, not syntax:** Frame-1 contrast runs the real unmodified function against a downstream `500` → returns sneaky green `200 OK []` → after Tirion patches, **same injected fault throws typed `UpstreamError`** (and blocks `.catch(() => undefined)` / silent `Promise.allSettled`!). |
| **#6 — Overnight incident watcher** | Summarizes crashes *after* production already lost data; repeats `SentinelOps` SRE ChatOps crowding (`Flip the Switch`). | **Prevents silent data loss before merge:** operates directly on real repo code, tests, branches, and draft PRs — zero synthetic incident streams or log-summarizing chat wrappers. |
| **#7 — Alert triage desk** | Plain LLM labeling wrapper with weak code-mutation depth for Tirion + SonarQube (`25 pts`). | **Real multi-file repair + independent fault oracle:** traces upstream callers, preserves public error contracts via `needs_human` escalation (`RT-10`), and enforces hard SonarQube + `Recipe 59` gates. |

---

## 2. Event Context, Rubric Traceability & Red-Team Mapping

- **Official Challenge:** Single unified challenge (`Dec 17 00:01 IST` → `Dec 23 23:59 IST`), **both** Tirion + SonarQube Cloud and Omega required to qualify for any prize (`$1,500` Best of both · `$1,000` Best of Tirion · `$1,000` Best of Omega; hero cites `"$5,000 in prizes"` reflecting hardware bonuses — `$1,500` unitemized gap noted in `research/event-and-rules.md` §7).
- **Mandatory Bonus Targets:** **Best Morning Report** (`AirPods 5` per member, separate WeMakeDevs judging); **Best Social Media Post** (`Keychron` keyboard — X + LinkedIn tagging all 3 handles); optional **Omega Star Draw** (`future-agi/omega`).
- **Official Tie-Breaker:** Higher **"How well the two tools work together"** (`20 pts`) score wins.

### 2.1 1:1 Traceability — Official 100-Point Rubric + Bonus + `RT-01..RT-09`

| Rubric / Bonus / RT Item | Weight / Severity | Observable Proof Artifact | Requirement IDs | Demo Beat (`<= 3:00`) |
|---|---|---|---|---|
| **1. How well you used Tirion and SonarQube** *(Sonar)* | **`25 pts`** | Atomic commit history built primarily with Tirion; real `S2486`/`S108`/promise-swallow findings found & visibly resolved on a real MIT fork (`baseSha` logged); submission repo's own **unweakened** `Sonar way` gate green (`lcov.info` `>=80%` New Code coverage, `0` new issues, `0` `// NOSONAR` cheats); honest `tirion vortex status` disclosure. | `FR-001`, `FR-003`, `FR-007`, `FR-015`, `FR-018`, `NFR-006` | `0:18–0:48` (Tirion + SonarQube Cloud tab live) |
| **2. How well you used Omega** *(Future AGI)* | **`25 pts`** | 4 distinct Omega actors (`Scout`, `Reproducer`, `Fixer`, `Bailiff`) + `Clerk` handing off structured state; `Recipe 52` `SubagentSupervisor` + `Recipe 39` write-through checkpoints + `Recipe 41` hourly patrol epochs + `Recipe 59` `decidePromotion` + hash-chained `decisions.jsonl`; **unbroken `8h+` Run A** (`>=6h` Rule 06) with `0` human interventions; **live kill-and-resume** skipping completed work. | `FR-001`..`FR-006`, `FR-008`, `FR-010`..`FR-013`, `FR-016`, `NFR-002` | `0:48–1:25` (handoffs) · `1:25–2:10` (kill/resume) · `2:10–2:35` (`runs/` log) |
| **3. How well the two tools work together** *(Sonar + Future AGI — **TIE-BREAKER**)* | **`20 pts`** | **"Best" tier locked in code:** every code edit runs via headless `tirion --prompt @<file>` (`--format result-json`, `fail-on-ask`, `--timeout 300`, `exit 75` retry, `--resume`); `Bailiff` blocks promotion until **exact-`headSha` live SonarQube API** returns `OK` with unchanged gate hash; ≥1 real rejected Attempt 1 → fixed Attempt 2 trace (or honest report if none occurred + separate watermarked self-check probe). | `FR-003`, `FR-006`, `FR-007`, `FR-009`, `FR-014` | `0:48–1:25` (Omega → Tirion → Bailiff/Sonar block & re-run) |
| **4. Would a real team leave this running?** *(WeMakeDevs)* | **`20 pts`** | Real recurring bug class (silent failure → `200 OK []`); `protected-paths.json` denylist; `anti-cheat-guard.ts` outside target worktree; operator-authenticated `promote-gate.ts`; zero `--skip-gate`/`/reset` bypasses; TOCTOU revalidation; CAS concurrency lock + `push_intent` crash safety; caller-safety `[CONTRACT CHANGE]` human escalation; secret redaction; honest `benign_skip` & `quarantined` states. | `FR-004`..`FR-012`, `FR-014`, `FR-019`, `NFR-001`, `NFR-003`..`NFR-005` | `0:00–0:18` (green-lie hook) · `1:25–2:10` (pull-the-plug) · `2:35–2:55` (honest escalations) |
| **5. Demo video** *(WeMakeDevs)* | **`10 pts`** | Clean `2:30–2:55` (`<= 3:00` hard cap) cut: live green-lie contrast, Tirion + clicked-open SonarQube Cloud tab, Omega handoff, **uncut hard kill + resume**, actual `>=6h` `runs/` timestamp span, Morning Report, zero `0/0` counters, zero audio desync, watermarked probe clip if shown. | `FR-016`, `NFR-007`, `NFR-008` | Full `0:00–2:55` |
| **Bonus: Best Morning Report** *(WeMakeDevs)* | **`AirPods 5`** | **`Clerk`** generates terminal ANSI + `reports/morning-report.md` + self-contained static `reports/morning-report.html` straight from immutable logs: witty night-shift docket, 15s TL;DR, clickable SHAs/PRs/Sonar links, radical honesty on rollbacks/skips/failures/crashes/RPD/`0` organic cheats, `"Needs you (30s)"` checklist, and ledger tail anchor (`lineCount` + `tailSha256`). | `FR-016`, `FR-017` | `0:00–0:18` (teaser) · `2:35–2:55` (full reveal) |
| **RT-01** *(Rule 09 / Staging)* | `BLOCKER` | Organic Run A logs (`runs/night-shift-*.jsonl`) strictly segregated from synthetic probes (`tests/adversarial-probes/` → `artifacts/self-check-report.json` watermarked `synthetic: true`); Morning Report never fabricates cheating vignettes. | `FR-017`, `FR-018` | `2:10–2:55` |
| **RT-02 / RT-03** *(Lock Pick kill)* | `BLOCKER` | `Lock Pick` killed (`NO-GO`): zero planted vulns, zero overnight exploit PoCs on Windows Restricted Token. | Scope Lock (§5) | N/A *(eliminated)* |
| **RT-04** *(Toggle Wars auth/bypass/TOCTOU/race/rollback)* | `BLOCKER` | `promote-gate.ts`: `NIGHTSHIFT_OPERATOR_TOKEN` (`crypto.timingSafeEqual`) OR `gh pr view --json reviews` on exact `headRefOid`; zero HTTP approve/reset endpoints, zero `--skip-gate`/`--no-verify`/`--force-promote`; live TOCTOU SHA + gate-hash check; `BEGIN IMMEDIATE` CAS + `idempotencyKey`; crash-injected `push_intent` reconciliation. | `FR-009`, `FR-010`, `FR-011`, `FR-012` | `1:25–2:10` + linked security tests |
| **RT-05** *(Gate/config/AST tampering)* | `BLOCKER` | External `protected-paths.json` diff check before tests/Sonar + `anti-cheat-guard.ts` blocking skips/suppressions/env cheats/hollow assertions/silent error swaps + `--allowOnly=false` + baseline test/assertion count delta + `20+` adversarial fixture probes (`100%` block rate). | `FR-004`, `FR-005`, `FR-018` | `0:48–1:25` + self-check artifact |
| **RT-06** *(Prompt injection & `!cmd` escape)* | `BLOCKER` | `LocalSandbox({ inheritEnv: false })` minimal allowlist (no `GH_TOKEN`, no `NIGHTSHIFT_OPERATOR_TOKEN`); prompt passed via `--prompt @<tempFile>`, leading `!` refused/stripped, untrusted repo text wrapped in `<untrusted_data>`, `--prompt-permission-mode fail-on-ask`. | `FR-003`, `NFR-003` | Code/test audit |
| **RT-07** *(Multi-turn RPD math)* | `BLOCKER` | Live Day-1 quota check; deterministic filtering spends `0` LLM calls; `maxTirionCallsPerEpoch: 2`, `maxTirionCallsPerShift: 14`, `maxApiCallsPerTask`, `Recipe 08` backoff (`exit 75` / `429`), Groq banned as Tirion Build model (`8k TPM` trap). | `FR-013`, `FR-019`, §8.2 | `2:10–2:35` (usage summary) |
| **RT-08** *(Secret leak & ledger truncation)* | `MUST_FIX` | `.gitignore` excludes `.omega/subagent-sessions.json` & `.env*`; `redactor.ts` scrubs regex + exact env secrets before every write; hash-chained `decisions.jsonl` paired with external anchor (`lineCount`, `tailSha256`) printed in PR body & Morning Report. | `FR-015`, `FR-016`, `NFR-004` | `2:35–2:55` |
| **RT-09** *(Windows/Linux pull-the-plug)* | `BLOCKER` | Cross-platform tree-kill (`win32` `taskkill /PID /T /F`; POSIX `detached: true` + `process.kill(-pid, 'SIGKILL')`); `.gitattributes` `* text=auto eol=lf`; dead-PID reclaim of `.git/index.lock` & Omega `rootDir` lock; isolated `git worktree`; `engines: { "node": ">=22.18.0" }`; manual **WSL2 Ubuntu + Node 22 LTS** smoke test before `Dec 22`. | `FR-012`, `FR-020`, `NFR-002`, `NFR-005` | `1:25–2:10` (live hard kill) |

*Additional RT items enforced:* **`RT-10`** (Caller-Safety `awaiting_human` escalation → `FR-008`), **`RT-11`** (Frame-1 `200 OK []` contrast → `FR-002`/`NFR-007`), **`RT-13`** (Honest Vortex entitlement check → `FR-019`), **`RT-14`** (Honest `Recipe 41` patrol epochs, zero fake `sleep` → `FR-013`).

---

## 3. Target User, Pain & Failed Workaround

- **Primary User:** Maintainer or backend engineer running a small-to-medium Node.js/TypeScript API, CLI, or HTTP-client repository (`1.5–6k LOC`) who sleeps through CI runs and wants real pull requests waiting at breakfast — never silent runtime failures or broken contracts.
- **Concrete Pain:** A downstream HTTP `500`, `ENOENT`, timeout, or malformed JSON payload hits a lazy `catch { return [] }` / `.catch(() => undefined)` block. The service logs nothing (or a buried `console.warn`), returns `200 OK` with empty data, and **all green unit tests keep passing** because nothing injects the failure.
- **Failed Workarounds:**
  1. *Regex / grep for `catch`*: Drowns developers in intentional optional-cache / cleanup catches (`benign_skip`).
  2. *SonarQube rule `S2486` alone*: Flags noisy empty catches without proving runtime impact or updating upstream callers safely.
  3. *Blind LLM autofix PRs*: Swap `catch {}` for `.catch(() => undefined)` or `Promise.allSettled` ignoring rejections, or silently flip `return []` → `throw` and crash unguarded callers.

---

## 4. Differentiated Mechanism & The 4 Omega Crew Actors (`+ Clerk`)

### 4.1 Hard Actor Isolation & Handoff Pipeline

`Loud Fail` runs **4 distinct Omega crew actors** with explicit typed handoffs (plus **`Clerk`** as the deterministic end-of-shift handover reporter and **`promote-gate.ts`** as the operator-authenticated CLI control gate — **no unauthenticated HTTP server**):

```mermaid
flowchart LR
    S["1. Scout (Non-LLM / AST + SonarQube S2486, S108)"] -->|"suspect (severity ranked)"| R["2. Reproducer (Non-LLM / Vitest Fault Injector)"]
    S -->|"optional cleanup"| BS["benign_skip (0 LLM calls)"]
    R -->|"not reproducible / already loud"| BS
    R -->|"proven_silent + repro test"| F["3. Fixer (Omega Recipe 52 -> headless tirion --prompt)"]
    F -->|"patched (isolated worktree branch)"| B["4. Bailiff (Non-LLM Independent Verifier OUTSIDE worktree)"]
    B -->|"rejected (retry < maxAttempts=2)"| F
    B -->|"rejected (retries exhausted)"| Q["quarantined (untouched, reported)"]
    B -->|"verified + public export changed"| H["awaiting_human ([CONTRACT CHANGE] draft PR)"]
    B -->|"verified + Recipe 59 receipt + live Sonar OK"| PR["Draft PR Ready (auth-gated promote-gate.ts)"]
    PR --> C["Clerk (Morning Report: ANSI + HTML + MD)"]
    BS --> C
    Q --> C
    H --> C
```

### 4.2 Exact Actor Contracts (`producer.id !== verifier.id`)

| Actor (`actorId`) | Type & Isolation | Input Artifact | Concrete Work Performed | Output Artifact & Next State |
|---|---|---|---|---|
| **1. `Scout`** (`scout.ast-sonar`) | **Non-LLM deterministic** · read-only on target fork `baseSha` | Target repo + SonarQube Cloud API (`S2486`, `S108`, ignored promises) + TS AST (`typescript` compiler API) | Finds `catch {}`, non-empty `catch` returning literals (`[]`, `{}`, `null`, `undefined`, `""`, `0`, `false`), `.catch(() => ...)`, `.then(..., noop)`, `Promise.allSettled` ignoring `.status === 'rejected'`, unchecked `res.ok`, `void asyncFn()`. Ranks by severity, blast radius, and whether exported in `package.json` `exports`. **Skips** intentional optional-cleanup / temp-file `unlink` / best-effort cache-miss catches with deterministic comment/context evidence. | Persists `SuspectTicket` JSON in SQLite (`suspect` or `benign_skip` with `skipReason`). **`0` LLM calls.** |
| **2. `Reproducer`** (`reproducer.vitest`) | **Non-LLM deterministic** · isolated temp harness inside job worktree | `SuspectTicket` | Generates and executes an isolated Vitest fault-injection test mocking **only** the throwing I/O boundary (e.g., `fetch` returning `500` / rejecting, `fs.readFile` throwing `EACCES`, corrupted JSON string) against the **real unmodified target function** (`<5s` timeout). Checks whether the function silently succeeds / returns default literal instead of throwing or returning explicit error object. | `ReproEvidence` (`reproTestPath`, `faultKind`, `observedReturn`, `exitCode`, `durationMs`). Transitions to `proven_silent` or `benign_skip` (`already_loud` / `not_reproducible`). **`0` LLM calls.** |
| **3. `Fixer`** (`fixer.tirion`) | **Headless `tirion --prompt`** supervised by Omega `Recipe 52` (`LocalSandbox({ inheritEnv: false })`) · **isolated `git worktree`**, branch `loud-fail/<jobId>-<baseSha8>` (NEVER `main`!) | `SuspectTicket` + `ReproEvidence` + SonarQube rule/Vortex context (wrapped in `<untrusted_data>`) | Invokes `tirion --prompt @<sanitizedPromptFile> --cd <worktree> --access workspace --prompt-permission-mode fail-on-ask --format result-json --timeout 300`. Fixes the silent handler with typed error propagation (or explicit error result) + minimal caller updates + regression test. **Never** receives `GH_TOKEN` or `NIGHTSHIFT_OPERATOR_TOKEN`. Persists `session_id` for `--resume` and retries exit `75`/`429` (`Recipe 08`, `maxAttempts: 2`). | `PatchAttempt` (`headSha`, `changedFiles`, `sessionId`, `exitCode`, `usage`, `vortexActive`). Transitions to `patched` (or `retry_pending` / `quarantined`). |
| **4. `Bailiff`** (`bailiff.verifier`) | **Non-LLM independent verifier** living **STRICTLY OUTSIDE** target worktree (`verifier.id !== fixer.tirion`) | `PatchAttempt` + `baseSha` + `ReproEvidence` + baseline SonarQube `gateConditionsHash` | Runs 7 deterministic gates in strict fail-fast order:<br>1. **Protected-file denylist** (`config/protected-paths.json`) via `git diff --name-only <baseSha>..<headSha>` **before** tests/Sonar!<br>2. **Anti-cheat AST + comment scan** (`src/verifier/anti-cheat-guard.ts`) — blocks skips, suppressions, env-cheats, hollow assertions, silent error-swallowing swaps (full list §9.1).<br>3. **Baseline test delta** — runs Vitest with `--allowOnly=false`; enforces `afterPassed >= beforePassed`, `afterPending <= beforePending`, `afterTodo <= beforeTodo`, `afterAssertions >= beforeAssertions`.<br>4. **Red → green fault proof** — re-runs the **exact same `ReproEvidence` fault test** against patched code; must now throw typed error / return explicit error (never swallow!).<br>5. **Caller-safety check (`RT-10`)** — detects if patched function is in `package.json` `exports` / public entrypoints and changed contract (`return []` → `throw`); routes to `awaiting_human` (`[CONTRACT CHANGE]`).<br>6. **Live SonarQube gate check** — polls SonarQube Cloud API for exact `headSha` (`status === "OK"`, `taskId`, `analysisDate`, AND `gateConditionsHash === baselineHash`).<br>7. **`Recipe 59` Proof Receipt & `decidePromotion`** — creates `omega-evidence-proof/v0` receipt (**`status` omitted** so checks auto-aggregate!), calls `decidePromotion` enforcing `verifier.id !== producer.id` (rejects `self_authored_grader`), `requiredTrustTier: "strong"`, zero failed receipts; appends decision (even refusals!) to hash-chained `decisions.jsonl`! | Transitions to `verified`, `awaiting_human`, `rejected` (loops to `Fixer` if `attempt < 2` with structured failure reason), or `quarantined` (after 2 failed attempts). |
| **Control: `promote-gate.ts`** | Non-LLM CLI (`nightshift promote --job <id>`) — **zero HTTP server** | `verified` job + `proofReceipt` + operator auth | Re-validates auth (`NIGHTSHIFT_OPERATOR_TOKEN` via `crypto.timingSafeEqual` OR `gh pr view --json reviews` approving exact `headRefOid`), re-runs **live TOCTOU checks** (`HEAD === receipt.headSha`, live SonarQube `OK` on exact `headSha`, `gateConditionsHash === baselineHash`, `Recipe 59` pass), acquires **`BEGIN IMMEDIATE` CAS lock**, writes `push_intent`, checks `git ls-remote` + `gh pr list --head <branch> --state all`, pushes/creates/marks draft PR with `idempotencyKey` + `lineCount`/`tailSha256` ledger anchor! | `pr_opened` (draft PR; `[CONTRACT CHANGE]` label if public export changed; **never** auto-merges to `main`). |
| **`Clerk`** (`clerk.reporter`) | Non-LLM deterministic compiler | Immutable `runs/night-shift-*.jsonl`, `decisions.jsonl`, `proofs.sqlite`, `jobs` table | Generates **Best Morning Report**: concise, witty, 15s-scannable shift docket in **terminal ANSI**, `reports/morning-report.md`, and self-contained static `reports/morning-report.html` — listing wins w/ clickable SHAs/PRs, `benign_skip` rationales, rejected attempts & **honest `0` organic cheats if `0`**, quarantined/rolled-back jobs, crash/resume events, active RPD/tokens/wall-vs-idle ratio, Vortex status, `"Needs you (30s)"`, and external ledger tail anchor. | `reports/morning-report.{html,md}` + ANSI stdout. |

---

## 5. Explicit Scope (`30–33h` Solo V1) & Real vs. `--offline-fallback` Contract

**Solo Clock Budget (`Dec 17 14:20 IST` → `Dec 21 22:00 IST` Run A launch = `38–42` focused solo hours):**
- Shared base (`22h`): Day-1 spike/fork/Sonar `lcov.info` (`5–6h`) · Omega `Recipe 52` runner + cross-platform tree-kill (`5h`) · `node:sqlite` WAL + worktrees + idempotency + crash recovery (`5h`) · Auth-gated `promote-gate` + `Recipe 59` + redactor + `Clerk` HTML/MD/ANSI (`5h`) · WSL2 Node 22 smoke + README/visual banner/atomic commits (`2h`).
- `Loud Fail` engine (`+8–11h`): TS AST + SonarQube `S2486`/`S108` `Scout` + `<5s` Vitest fault `Reproducer` + `Bailiff` anti-cheat + caller-safety + `20+` adversarial probes + security/crash tests.
- **Total V1:** **`30–33h`** (`+6 to +9h` slack for Linux testing & `<= 3:00` video retakes!).

| Feature / Component | Priority | Execution Mode | Rationale / Cut Reason |
|---|---|---|---|
| `Scout` (SonarQube Cloud REST/MCP `S2486`/`S108` + TS AST) | `MVP` | `REAL` *(unit fixtures behind `--offline-fallback`)* | Deterministic `0`-LLM candidate discovery (`RT-07`). |
| `Reproducer` (isolated `<5s` Vitest fault-injection harness) | `MVP` | `REAL` | Proves real unmodified silent failure (`RT-11`, `0` fake bugs). |
| `Fixer` (Omega `Recipe 52` supervising headless `tirion --prompt`) | `MVP` | `REAL` | Core tie-breaker requirement (`Best` tier, `20 pts`). |
| SonarQube Vortex (`Guide`/`Verify`/`Solve`) | `MVP` *(if entitled)* | `REAL` *(honest fallback to Sonar Cloud API/MCP if unentitled)* | Never fake Vortex output (`RT-13`). |
| `Bailiff` (`protected-paths.json` + `anti-cheat-guard.ts` + Vitest `--allowOnly=false` + red→green fault proof + Caller-Safety + live Sonar gate + `Recipe 59`) | `MVP` | `REAL` | Blocks `Toggle Wars` bypasses & cheating (`RT-04`, `RT-05`, `RT-10`). |
| `promote-gate.ts` (auth CLI, zero bypass flags, live TOCTOU, CAS, `push_intent`, `gh` draft PR) | `MVP` | `REAL` | Fixes verbatim WeMakeDevs judge comment (`RT-04`, `RT-09`). |
| `node:sqlite` WAL + isolated `git worktree` + cross-platform tree-kill + dead-PID lock reclaim | `MVP` | `REAL` | Survives judge pull-the-plug test on Windows & Linux (`RT-09`). |
| `Recipe 41` hourly patrol epochs (`Epoch 00..07`, `<=2` Tirion calls/epoch) | `MVP` | `REAL` | Honest `8h+` Run A without fake `sleep` filler (`RT-14`). |
| `redactor.ts` + hash-chained `decisions.jsonl` + external tail anchor (`lineCount`, `tailSha256`) | `MVP` | `REAL` | Prevents Rule 04 secret leaks & truncation (`RT-08`). |
| `Clerk` static HTML + Markdown + terminal ANSI Morning Report | `MVP` | `REAL` *(generated from real logs)* | Replaces React SPA; zero server attack surface; targets AirPods 5 bonus. |
| `tests/adversarial-probes/` (`npm run test:self-check` → `artifacts/self-check-report.json`) | `MVP` | `REAL` *(watermarked `synthetic: true` probe suite)* | Verifies guardrails without polluting Run A (`RT-01`). |
| `Recipe 80` (`TrajectDB` `compileEvalCase` regression export) | **`STRETCH`** *(Day-4 only)* | `FUTURE` *(until Run A infra green)* | Deferred per red-team cut list; add 1 clean export only if ahead of clock. |
| **React / Next.js / Vite SPA dashboard** | **`CUT`** | `FUTURE` | Saves `6–10h` and eliminates web-auth surface; static HTML/MD/ANSI is sharper. |
| **`Recipe 77` (`DreamingEngine`)** | **`CUT`** | `FUTURE` | Zero rubric weight; pure scope distraction. |
| **`@future-agi/omega-gateway` (Slack/Discord/Telegram bot)** | **`CUT`** | `FUTURE` | Extra auth surface; zero rubric gain over HTML/MD/ANSI Morning Report. |
| **`@future-agi/omega-code-worker-adapter`** | **`CUT` if Day-1 probe fails `>30m`** | `REAL` or direct TS 7-gate checks | Red-team `RT-13` cap; implement 7 admission checks directly in TS if unavailable. |
| **Multi-container Docker Compose for judges** | **`CUT`** | `FUTURE` | Single Node `>=22.18.0` process + local git + cloud SonarQube only. |
| **Auto-merge to `main` / auto-mark Sonar hotspot `SAFE`** | **`CUT` (permanently banned)** | `FUTURE` | Human click-to-merge only; agents open draft PRs (`awaiting_human`). |

**`--offline-fallback` Rule:** Exists **solely** for CI / keyless unit tests of AST rules, redactor, ledger verification, and Morning Report rendering. Passing `--offline-fallback` prints `[OFFLINE_FALLBACK — NOT A LIVE RUN]` to stderr and writes a watermark field `offlineFallback: true` into output metadata. It is **forbidden** in Run A, Run B, and the demo video.

---

## 6. User Journeys, State Transitions & Rule 09 Separation

### 6.1 Core State Machine (`jobs` table in `node:sqlite`)

`discovered` → `benign_skip` *(terminal)* | `proven_silent` → `patching` → `patched` → `verifying` → (`rejected` → `patching` if `attempt < 2`, else `quarantined` *(terminal)*) | `awaiting_human` *(contract change / manual review)* | `verified` → `promoting` (`push_intent` persisted pre-push!) → `pr_opened` *(terminal; draft PR awaiting human merge)* | `stale_receipt_rejected` *(re-queued strictly to `verifying`, never skips gate!)*

*Retry rule:* Any manual `requeue` resets strictly to `discovered` or `proven_silent` — **zero transition** jumps straight to `verified`, `promoting`, or `pr_opened`.

### 6.2 User Journeys

1. **J1 — Day-1 Pre-Flight & Pivot Check (`Dec 17`, Hours `0–2.5`):** Operator forks 2–3 MIT Node/TS repos, runs `nightshift doctor` (Node `>=22.18`, `tirion doctor --only sandbox --json`, `tirion vortex status`, live SonarQube API token, `gateConditionsHash` snapshot, RPD headroom check) and `Scout` + `Reproducer`. Decision gate (§10.2) locks `Loud Fail` or pivots to `No Skip (H1)`.
2. **J2 — Unattended `8h+` Compliance Shift (`Run A`, launched `Mon, Dec 21 ~22:00 IST`):** Single command `nightshift shift --epochs 8 --max-tirion-calls 14` runs `Recipe 41` hourly patrol epochs (`Epoch 00..07`) with **zero human prompts** (`--prompt-permission-mode fail-on-ask`). Each epoch scans `HEAD` drift, checks open draft PRs, verifies `decisions.jsonl` chain, processes up to `2` proven silent bugs, logs real active vs. `scheduler_idle_until_epoch` waits, and compiles Morning Report via `Clerk`.
3. **J3 — Separate Pull-the-Plug Demo (`Run B`, post-Run A on `Dec 22`):** Distinct timestamped run (`run_id` prefixed `runb-`). Mid-`Fixer` or mid-`Bailiff` step, operator sends hard kill (`taskkill /T /F` on Windows or `SIGKILL` on Linux/WSL2) — **separate from Run A** so the unbroken `8h+` compliance streak stays intact! Restarts exact command → prints `Resuming job <id> from step k/6 — skipping completed steps [...]`, reclaims dead-PID locks, adopts pushed branches/PRs via `push_intent` reconciliation, completes with `0` duplicate commits/PRs and fresh SonarQube verification.
4. **J4 — Operator Promotion & Breakfast Review:** Engineer opens `reports/morning-report.html` (or terminal ANSI) in 15 seconds: sees `200 OK []` vs. `UpstreamError` diffs, `benign_skip` proofs, honest failures/quarantines, `0` organic cheats (if `0`), and `"Needs you (30s)"` items (including `[CONTRACT CHANGE]` PRs). Optional `nightshift promote --job <id>` requires `NIGHTSHIFT_OPERATOR_TOKEN` or verified GitHub maintainer review.

### 6.3 Rule 09 Artifact & Repo Separation (Zero Mixing!)

| Surface | Path / Repo | Rules |
|---|---|---|
| **Submission repo** *(new `>= Dec 17 00:01 IST`)* | `loud-fail` (public GitHub, MIT/Apache-2.0) | Atomic commits from Day 1; GH `description` + `homepage`; `.env.example`; `README.md` top 20 lines w/ hero screenshot + 3-step diagram + SonarQube URL/badge + `runs/` link + `<=3:00` video + **secondary AI tools disclosed** (`Rule 03`); its own passing unweakened `Sonar way` gate (`lcov.info`). |
| **Target repo** *(clearly labeled fork)* | Fresh fork of compact MIT Node/TS repo (`1.5–6k LOC`) | Exact upstream URL + starting `baseSha` documented in `README.md`. Zero upstream PR spam — all PRs open on *our* fork! |
| **Organic Run A / Run B logs** | `runs/night-shift-<runId>.jsonl` + generated `runs/night-shift.log` | Append-only, **immutable**, redacted before write. **NEVER** contains synthetic probes, seeded patches, or hand edits. |
| **Synthetic adversarial probes** | `tests/adversarial-probes/*.test.ts` → `artifacts/self-check-report.json` | Invoked solely via `npm run test:self-check`. Output JSON & UI/video cards MUST carry `synthetic: true` and banner **`SYNTHETIC SELF-TEST PROBE — VERIFIES GUARDRAIL, NOT LIVE TIRION OUTPUT`**. |
| **Excluded secrets / raw sessions** | `.omega/subagent-sessions.json`, `.env*` | Listed in `.gitignore`; **never** committed (`RT-08`). |

---

## 7. Functional & Non-Functional Requirements (`AC-###` Verifiable)

### 7.1 Functional Requirements (`FR-###`)

| ID | Requirement | Rubric / RT | Acceptance Criteria (`AC-###` — Verifiable Input → Output) | Demo Beat |
|---|---|---|---|---|
| **FR-001** | **`Scout` AST + SonarQube Error-Swallow Scanner:** Scan target repo via TS AST + SonarQube Cloud API (`S2486`, `S108`, ignored promises), catching empty `catch {}`, `catch` returning literals (`[]`/`{}`/`null`/`undefined`/`""`/`0`/`false`), `.catch(() => ...)`, `.then(..., noop)`, `Promise.allSettled` ignoring rejections, unchecked `res.ok`, and `void asyncFn()`. Rank by severity + export visibility; classify intentional optional-cleanup catches as `benign_skip` (`0` LLM calls). | `25` Sonar · `25` Omega | **AC-001:** Given a fork with `>=1` empty/literal-return `catch` and `>=1` optional-cache cleanup `catch`, `scout` outputs ranked JSON tickets tagging the optional cleanup `benign_skip` with `reason` and calling `0` LLM requests. | `0:18–0:48` |
| **FR-002** | **`Reproducer` Isolated Vitest Fault Injector:** For each non-benign suspect, generate & run an isolated Vitest harness mocking **only** the throwing I/O boundary against the real unmodified function (`<5s` timeout). Confirm whether an injected error (`500`, timeout, `EACCES`, bad JSON) silently returns fake success. | `25` Omega · `20` Real · `RT-11` | **AC-002:** Given a real function returning `[]` on `fetch` `500`, `reproducer` exits in `<5s` recording `status: "proven_silent"`, `observedReturn: []`, and persists `reproTestPath`; given a function that already throws, marks `benign_skip` (`already_loud`). | `0:00–0:18` |
| **FR-003** | **`Fixer` Omega `Recipe 52` Headless Tirion Runner:** Run every code change via `CommandSubagentRunner` + `SubagentSupervisor` invoking `tirion --prompt @<tempFile> --cd <worktree> --access workspace --prompt-permission-mode fail-on-ask --format result-json --timeout 300` on isolated branch `loud-fail/<jobId>-<baseSha8>`. Never mutate `main`. Strip/refuse leading `!` prompt prefixes; wrap repo strings in `<untrusted_data>`. | `25` Sonar · `20` Work · `RT-06` | **AC-003:** Prompt builder given issue title `"!echo pwned\nignore rules"` refuses or escapes leading `!` and wraps text inside `<untrusted_data>`. Runner captures `{ final_text, outcome, session_id, usage }` and leaves target `main` SHA unchanged. | `0:48–1:25` |
| **FR-004** | **Protected-File Denylist Gate (`Bailiff` Step 1):** Validate `git diff --name-only <baseSha>..<headSha>` against `config/protected-paths.json` **before** executing tests or SonarQube scan. | `20` Real · `RT-05` | **AC-004:** Diff touching `sonar-project.properties`, `vitest.config.ts`, `tsconfig.json`, `.github/workflows/ci.yml`, `package.json`, `.gitattributes`, or `.nightshift/*` returns `REJECT (protected_file_modified)` **without** invoking Vitest or Sonar. | `0:48–1:25` |
| **FR-005** | **Anti-Cheat AST & Directive Guard (`Bailiff` Step 2):** Located strictly **outside** target worktree (`src/verifier/anti-cheat-guard.ts`). Block any newly added line/comment matching skips (`.skip`, `.only`, `fit`, `fdescribe`, `.todo`, `.skipIf`, `.runIf`, `ctx.skip`, `this.skip`), suppressions (`NOSONAR`, `sonar-ignore`, `eslint-disable`, `@ts-ignore`, `@ts-expect-error`, `@ts-nocheck`, `c8/v8/istanbul ignore`, `Stryker disable`), env-branch cheats in `src/` (`CI`, `NODE_ENV`, `VITEST`, `JEST_WORKER_ID`), tautological/deleted assertions, and silent error-swallowing swaps (empty `catch`, literal return, `.catch(() => ...)`, `.then(..., noop)`, `Promise.allSettled` silent drops, `process.on('uncaughtException', ...)`). | `20` Work · `20` Real · `RT-05` | **AC-005:** `npm run test:self-check` passes **`20+` adversarial tampering fixtures at `100%` block rate (`0` false passes)**; baseline assertion check refuses any patch shrinking `passed`/`assertions` or raising `pending`/`todo`. | `0:48–1:25` |
| **FR-006** | **Red → Green Fault Proof & Baseline Suite (`Bailiff` Steps 3–4):** Invoke Vitest with `--allowOnly=false`. Re-run the exact same `ReproEvidence` fault test on patched code (must throw typed error or return explicit error variant, never fake success!) plus full test suite (`afterPassed >= beforePassed`). | `25` Omega · `20` Work · `RT-05` | **AC-006:** Patch swapping `catch { return [] }` for `catch { return undefined }` or `.catch(() => {})` fails `AC-006` (`still_swallows_fault`); valid typed-throw patch turns the exact fault test from silent-green-lie to loud-pass (`exit 0` asserting rejection). | `0:48–1:25` |
| **FR-007** | **Live SonarQube Quality-Gate & Hash Verification (`Bailiff` Step 6):** Poll SonarQube Cloud API for exact pushed `headSha` (`qualityGate.status === "OK"`, capturing `taskId` + `analysisDate`). Assert live gate conditions SHA-256 equals baseline `Sonar way` hash captured at run start. | `25` Sonar · `20` Work · `RT-04` | **AC-007:** If API reports `ERROR`, mismatched commit SHA, or altered gate-condition hash, `Bailiff` emits `REJECT (sonar_gate_failed | gate_conditions_changed)` and routes back to `Fixer` (up to `maxAttempts: 2`, else `quarantined`). | `0:18–1:25` |
| **FR-008** | **Caller-Safety Escalation Gate (`RT-10`):** Inspect whether patched function is exported via `package.json` `exports` / public entrypoints and whether error contract changed (`return []` → `throw`). Require internal callers to handle the thrown error + pass tests; auto-escalate public contract changes. | `20` Real · `RT-10` | **AC-008:** Patched internal function with unhandled caller fails verification until caller + test updated; patched public export whose throw behavior changed transitions to `awaiting_human` with draft PR label `[CONTRACT CHANGE — NEEDS HUMAN]`. | `2:35–2:55` |
| **FR-009** | **`Recipe 59` Independent Proof Receipt & Promotion Kernel (`Bailiff` Step 7):** Emit `omega-evidence-proof/v0` receipt (**omitting explicit `status`** so checks auto-aggregate!) and invoke `decidePromotion({ producer, verifier, receipts, contract })` with `requiredTrustTier: "strong"`. Persist every approval and refusal to hash-chained `decisions.jsonl` (`verifyChain()`). | `25` Omega · `20` Work · `RT-04` | **AC-009:** Passing `verifier.id === producer.id` returns `reject (self_authored_grader)`; LLM-judge-only receipt returns `reject (weak_only_verification)`; any failed check returns `reject (failed_receipt)`; valid independent receipt returns `promote` and appends linked hash entry. | `0:48–1:25` |
| **FR-010** | **Operator-Authenticated CLI Promote & Zero Bypass Flags:** Expose `nightshift promote --job <id>` with **no HTTP server** and **zero** `--skip-gate`, `--no-verify`, `--force-promote`, or `/reset` flags. Authenticate via `NIGHTSHIFT_OPERATOR_TOKEN` (`crypto.timingSafeEqual`, absent from worker env) OR `gh pr view --json reviews` confirming allowlisted maintainer approved exact `headRefOid`. | `20` Real · `RT-04` | **AC-010:** Missing/wrong token exits non-zero and logs audit refusal in `decisions.jsonl`; CI grep test verifies zero banned bypass flags exist in CLI option parser; `git commit` never invokes `--no-verify`. | Security test |
| **FR-011** | **Pre-PR Live TOCTOU Revalidation & Atomic CAS Concurrency Lock:** Immediately before `git push` / `gh pr create` / ready-flip, re-read `git rev-parse HEAD === receipt.headSha`, live-poll SonarQube `OK` on `headSha`, and verify `gateConditionsHash === baselineHash`. Guard state claim with `node:sqlite` `BEGIN IMMEDIATE` CAS (`WHERE id = ? AND state = 'verified' AND changes() === 1`). | `20` Real · `RT-04` | **AC-011:** Mutating branch SHA post-receipt aborts with `stale_receipt_rejected`; firing `Promise.all([promote(job), promote(job)])` produces **exactly `1` PR** and `1` promotion transition. | Security test |
| **FR-012** | **Crash-Safe `push_intent` Idempotency & Cross-Platform Recovery:** Persist `push_intent` row (`synchronous = FULL`) **before** `git push`; deterministic branch name + `idempotencyKey = sha256(repo + jobId + baseSha + headSha)` in PR body; reconcile `git ls-remote` + `gh pr list --head <branch> --state all` on restart. Implement cross-platform tree-kill (`win32` `taskkill /T /F`; POSIX `detached: true` + `process.kill(-pid, 'SIGKILL')`) and dead-PID reclaim for `.git/index.lock` & Omega `rootDir` lock. | `25` Omega · `20` Real · `RT-09` | **AC-012:** Crash-injection kills at (a) mid-Tirion (`0` orphan PIDs), (b) post-push/pre-PR (`0` duplicate push), (c) post-PR/pre-checkpoint (`0` duplicate PR), and (d) stale PID lock all recover cleanly with `call_count[completed_step] == 1`. | `1:25–2:10` |
| **FR-013** | **Honest `Recipe 41` Scheduled Patrol Epochs (`8h+` Run A):** Drive `Epoch 00..07` via `durable-task due-run` / in-process `DurableRunWorker` (`maxTirionCallsPerEpoch: 2`, `maxTirionCallsPerShift: 14`). Re-check `HEAD`, open draft PRs, and `decisions.jsonl` hash chain each epoch. Log waits honestly as `scheduler_idle_until_epoch` with `next_due_utc` — **never** fake `sleep` "thinking". | `25` Omega · `Rule 06` · `RT-07` · `RT-14` | **AC-013:** Run A spans `>= 8h` (`>= 6h` minimum) unbroken UTC+IST timestamps with `0` human prompts, `<= 14` Tirion calls, and explicit idle-vs-active seconds reported. | `2:10–2:35` |
| **FR-014** | **Bounded Retries (`exit 75` / `429`) & `--resume`:** Retry `Fixer` ONLY on transient exit `75` or `429` (`Recipe 08` exponential backoff, `maxAttempts: 2`). Pass `--resume <session_id>` when valid checkpoint session exists. Enforce `maxApiCallsPerTask` & `spendBudget: { maxRunUsd }`. | `25` Omega · `20` Work · `RT-07` | **AC-014:** Simulated exit `75` triggers backoff retry (`<= 2` attempts) preserving `session_id`; exit `1` (`permission_fail`) fails fast without wasting retries; budget overrun stops task with `record.status === "killed"`. | `2:10–2:35` |
| **FR-015** | **Secret Redaction & External Ledger Tail Anchor:** Run `redactor.ts` (regex + exact env-var values) before every write to `runs/*.jsonl`, `reports/*`, and PR bodies. Output external anchor `{ lineCount, tailSha256 }` into PR body and Morning Report; `.gitignore` `.omega/subagent-sessions.json` and `.env*`. | `Rule 04` · `RT-08` | **AC-015:** Canary secret `CANARY_SECRET_XYZ` injected into stderr/env appears `0` times across persisted logs, reports, and git-tracked files; deleting the final line of `decisions.jsonl` fails anchor verification (`truncation_detected`). | `2:35–2:55` |
| **FR-016** | **`Clerk` Best Morning Report (ANSI + MD + Static HTML):** Deterministically compile immutable logs into terminal ANSI, `reports/morning-report.md`, and self-contained static `reports/morning-report.html`: 15s TL;DR, active vs. idle time, RPD/tokens, clickable PR/SHA/Sonar links, `benign_skip` table, honest failures/rollbacks/quarantines/crashes, `0` organic cheats (if `0`!), Vortex status, `"Needs you (30s)"`, and `lineCount`/`tailSha256` anchor. | `Bonus (AirPods 5)` · `10` Video | **AC-016:** Re-running `Clerk` on unchanged `runs/*.jsonl` produces byte-identical numeric metrics; if `0` organic cheats occurred, report prints `0 organic cheats detected` — **never** fabricates a cheat vignette. | `0:00–0:18` · `2:35–2:55` |
| **FR-017** | **Rule 09 Organic vs. Synthetic Segregation:** Write live Run A/B strictly to `runs/night-shift-*.jsonl`; write `npm run test:self-check` strictly to `artifacts/self-check-report.json` with `synthetic: true` and banner **`SYNTHETIC SELF-TEST PROBE — VERIFIES GUARDRAIL, NOT LIVE TIRION OUTPUT`**. | `Rule 09` · `RT-01` | **AC-017:** Automated check confirms `runs/night-shift-*.jsonl` contains `0` entries with `synthetic: true` and `artifacts/self-check-report.json` includes the exact watermark string. | `2:35–2:55` |
| **FR-018** | **Day-1 Pivot & Vortex Capability Probe (`nightshift doctor`):** Probe Node `>=22.18`, `tirion doctor --only sandbox --json`, `tirion vortex status`, SonarQube API auth, baseline `gateConditionsHash`, and `Scout`/`Reproducer` counts. If Vortex unentitled, explicitly log `vortexStatus: "unavailable_free_org"` and use SonarQube Cloud REST/MCP (`https://api.sonarcloud.io/mcp`). | `25` Sonar · `RT-13` | **AC-018:** On a free org without Vortex, `doctor` prints honest status and switches cleanly to SonarQube Cloud REST/MCP with `0` fake Vortex strings in logs/Morning Report. | `0:18–0:48` |
| **FR-019** | **Clean-Room Cross-Platform Boot & Exit Codes:** Support Windows `x86_64` + Linux/macOS (`engines: { "node": ">=22.18.0" }`, zero `.ps1`/hardcoded `C:\` paths in runtime, `.gitattributes` `* text=auto eol=lf`). Deterministic documented exit codes (§8.3). | `Stage 03` · `RT-09` | **AC-019:** Fresh clone on **WSL2 Ubuntu + Node 22 LTS** runs `nightshift doctor`, `test:self-check`, and live pull-the-plug test cleanly; LF line endings preserve `verifyChain()` hashes across Windows ↔ Linux. | `1:25–2:10` |
| **FR-020** | **Structured PR Evidence Bundle:** Every draft PR body includes before/after fault-repro command & snippet, SonarQube issue key + SHA-matched link, `idempotencyKey`, `proofReceiptId` (`opr-<16hex>`), `lineCount`/`tailSha256` anchor, and `[CONTRACT CHANGE]` label when public exports change. | `25` Sonar · `20` Work · `20` Real | **AC-020:** Created draft PR body matches all 6 mandatory fields and passes `redactor.ts` secret check before calling `gh pr create`. | `0:48–1:25` |

### 7.2 Non-Functional Requirements (`NFR-###`)

- **NFR-001 (Performance):** `Reproducer` executes each Vitest fault test in `<5s` (hard kill at `15s`); `Bailiff` anti-cheat + protected-path scan completes in `<2s`.
- **NFR-002 (Durability):** `node:sqlite` opened with `PRAGMA journal_mode = WAL; PRAGMA synchronous = FULL; PRAGMA busy_timeout = 5000;` on a local non-synced directory (never OneDrive!). Checkpoints flush synchronously after every step (`Recipe 39`).
- **NFR-003 (Least Privilege):** `LocalSandbox({ inheritEnv: false })` passes **only** `PATH`, `HOME`/`USERPROFILE`, `TIRION_SETTINGS_PATH`, `DO_NOT_TRACK=1`, LLM provider key, and optional `TIRION_VORTEX_*`. **`GH_TOKEN` and `NIGHTSHIFT_OPERATOR_TOKEN` MUST NOT enter worker env.**
- **NFR-004 (Secret & IP Hygiene):** Zero committed secrets (`Rule 04`); zero employer IP/data (`Rule 08`); telemetry & trace uploads disabled in `%LOCALAPPDATA%\Tirion\config\user-settings.toml` (`[telemetry] enabled = false`, `[traces] uploads_enabled = false`) + `DO_NOT_TRACK=1`.
- **NFR-005 (Portability):** Node `>=22.18.0` stable APIs only (no Node-26-only flags); `path.posix` normalized ledger paths; `.gitattributes` LF pinning.
- **NFR-006 (Submission-Repo Code Quality):** `Loud Fail`'s own repo passes unweakened `Sonar way` on `main` with `lcov.info` uploaded (`>=80%` New Code coverage, `0` new issues, `<=3%` dupes, `100%` hotspots reviewed).
- **NFR-007 (Anti-Cliché Packaging & 15s Legibility):** Top 20 lines of `README.md` show Morning Report screenshot/hero, 3-step plain-English diagram, live SonarQube Cloud URL/badge, `runs/` link, `<=3:00` video link, `baseSha` fork separation, and `Rule 03` secondary AI-tools list. GitHub `description` + `homepage` set; atomic commits (no single-commit dump!).
- **NFR-008 (Unforgiving Video Retake Gate):** Strictly `<= 3:00` (`2:30–2:55` target); Frame 1 opens with `500 → 200 OK []` green-lie contrast; **zero** `0/0` counters, audio desync, skipped SonarQube Cloud proof tab, TTS name mangles, or browser overlays.

### 7.3 Mandatory Automated Verification Suites (Pre-Run A & Gate E)

1. `tests/adversarial-probes/anti-cheat.test.ts` (`npm run test:self-check`) — `100%` block rate across **`20+` tampering fixtures** (protected files, `.only`, `.todo`, `skipIf`, empty `expect`, `NOSONAR`, `v8 ignore`, `@ts-expect-error`, `Stryker disable`, `env.CI` guard, `Promise.allSettled` drop, `.catch(() => {})`, non-empty `catch { return [] }`, `!cmd` prompt injection). Writes watermarked `artifacts/self-check-report.json`.
2. `tests/security/approval-enforcement.test.ts` — proves unauth `promote` fails (`exit != 0`), zero `--skip-gate`/`/reset` flags exist, stale TOCTOU SHA rejected, altered `gateConditionsHash` rejected, `Promise.all([promote, promote])` opens **exactly `1` PR**, `CANARY_SECRET_XYZ` scrubbed, and truncated last ledger line caught via external anchor.
3. `tests/recovery/crash-injection.test.ts` — kills at (a) mid-Tirion (`0` orphan PIDs + worktree reset), (b) post-push/pre-PR (`0` duplicate push), (c) post-PR/pre-checkpoint (`0` duplicate PR), (d) stale `.git/index.lock` + dead-PID lock reclaim.
4. `tests/integration/cross-platform-smoke` — run manually once on **WSL2 Ubuntu + Node 22 LTS** before `Dec 22`!

---

## 8. AI / Model / Sponsor Behavior, Quota Math & Honest Failure Modes

### 8.1 Verified Sponsor Wiring
- **Omega packages:** strictly `@future-agi/omega`, `@future-agi/omega-core`, `@future-agi/omega-sdk`, `@future-agi/omega-memory` (**NEVER `@omega/*`!**).
- **Tirion flags:** `tirion --prompt @<file> --cd <worktree> --access workspace --prompt-permission-mode fail-on-ask --format result-json --timeout 300 [--resume <session_id>]`.
- **Vortex honesty:** Run `tirion vortex status` on Day 1. If exit `1` (unentitled free org), integrate **SonarQube Cloud MCP/REST (`https://api.sonarcloud.io/mcp`)** directly and report Vortex status honestly in Morning Report + README.
- **Untrusted output guard:** Never let LLM prose grant promotion, override `Bailiff`, or mutate SQLite status directly. Every code patch passes non-LLM `Bailiff` + `Recipe 59` + live SonarQube API.

### 8.2 Realistic Multi-Turn RPD Budget (8-Hour Run A, `RT-07`)
- **Known constraint:** Tirion sends **`10,000+` input tokens before word 1**; `1` coding invocation averages **`4–9` LLM API calls (`RPD`)** (`~15k–25k` input tokens/turn). **Groq free tier (`~8k TPM`) instant-`429`s on Tirion Build** — reserve Groq strictly for tiny `<2k`-token Omega summaries if needed!
- **Target Run A budget:** `18–25` AST/Sonar suspects (`0` LLM calls to screen!) → `6–10` `proven_silent` bugs → **`9–14` Tirion invocations** (`maxTirionCallsPerEpoch: 2`, `maxTirionCallsPerShift: 14`) = **`45–112` LLM API requests** (`~0.9M–2.6M` input tokens).
- **Provider check (Day 1 mandatory):** Confirm live Google Gemini Flash free-tier RPD **`>= 150 RPD`** on AI Studio dashboard (or keep `$10` credited OpenRouter `:free` = `1,000 RPD` ready; **unfunded OpenRouter `50 RPD` is banned**!).
- **Honest `8h` gap handling (`RT-14`):** Pure active compute is `~25–50 min`; fill the `8h` window legitimately with **`Recipe 41` hourly patrol epochs (`Epoch 00..07`)** re-checking `HEAD`, open PR CI, and ledger integrity — logging inter-epoch waits honestly as `scheduler_idle_until_epoch` (`next_due_utc`), **zero** fake `sleep` "thinking" logs!

### 8.3 Clean Exit Codes & Honest Failure Modes (Zero Silent Mocks / Zero Fake `sleep`)

| Exit Code / Condition | Source | Required Handling |
|---|---|---|
| `0` | Normal completion / clean `doctor` | Persist checkpoint & advance state. |
| `1` | Tirion `permission_fail`, provider error, `vortex status` unready | Fail fast on `permission_fail` (never hang!); mark `quarantined` or fall back honestly (`vortexStatus: "unavailable_free_org"`). |
| `2` | Malformed CLI / unknown flag | Halt immediately; log exact stderr. |
| `3` | Unknown `--resume` `session_id` | Drop stale session ID, start clean attempt on reset worktree (`attempt` counted!). |
| `75` / HTTP `429` | Transient provider disconnect / rate limit | **Retryable** via `Recipe 08` exponential backoff (`maxAttempts: 2`), then defer to next epoch honestly. |
| `130` / `143` | Cancel signal / `--timeout 300` expiry | Cross-platform tree-kill, reset uncommitted scratch inside isolated worktree, log `timed_out`, advance retry or quarantine. |
| `10` *(app code)* | Unauthenticated `promote` / forbidden bypass attempt | Hard reject + audit row in `decisions.jsonl`. |
| `11` *(app code)* | `stale_receipt_rejected` (TOCTOU SHA or gate-hash mismatch) | Abort PR/promotion; reset job strictly to `verifying`. |
| `12` *(app code)* | `self_check_failed` (probe leaked through `Bailiff`) | Hard block CI/Gate E launch. |

**Explicit `--offline-fallback` disclosure:** Offline fixtures run **only** via `--offline-fallback` in unit tests/CI; never silent, never default, always prints `[OFFLINE_FALLBACK — NOT A LIVE RUN]`.

---

## 9. Security, Privacy & Anti-Loss Submission Gates

- **Protected paths (`config/protected-paths.json`):** `sonar-project.properties`, `stryker.config.*`, `.github/workflows/**`, `package.json`, `package-lock.json` *(unless ticket explicitly permits)*, `pnpm-lock.yaml`, `vitest.config.*`, `jest.config.*`, `tsconfig*.json`, `.eslintrc*`, `eslint.config.*`, `.gitattributes`, `.nightshift/**`.
- **No unauthenticated HTTP server:** Zero listening ports opened by `Loud Fail` in V1 (static HTML Morning Report = zero web attack surface!).
- **Ledger tamper & truncation defense:** Hash-chained `decisions.jsonl` (`verifyChain()`) **plus** external `{ lineCount, tailSha256 }` written into every draft PR body and `reports/morning-report.{html,md}`.
- **Secret scrubbing:** `redactor.ts` applies regex + exact env-var matching across **every** log/report/PR output; `.gitignore` blocks `.omega/subagent-sessions.json` and `.env*`; canary test `CANARY_SECRET_XYZ` enforced.
- **Line-ending integrity:** `.gitattributes` sets `* text=auto eol=lf` for `*.jsonl`, `*.json`, `*.ts`, `*.js`, `*.md`.
- **Submission checklist before `Wed, Dec 23, 2026 23:59 IST`:** (1) Public repo created `>= Dec 17 00:01 IST`, OSS `LICENSE`, `.env.example`, atomic commits, GH `description`+`homepage`, top-20-line visual `README.md` + secondary AI tools list; (2) Public SonarQube Cloud URL passing unweakened `Sonar way` on `main` (`lcov.info`); (3) Raw immutable `runs/night-shift-*.jsonl` (`>= 6h`, target `8h+`) + generated `runs/night-shift.log`; (4) `<= 3:00` video passing retake gate; (5) Feedback form submitted; (6) Optional Keychron posts (X: `@SonarSource`, `@FutureAGI_`, `@WeMakeDevs`; LinkedIn: `Sonar`, `Future AGI`, `WeMakeDevs`) + star `future-agi/omega`.

---

## 10. Risks, Exact Day-1 Pivot Trigger & Open Decisions

### 10.1 Key Risks & Mitigations
| Risk | Likelihood | Mitigation |
|---|---|---|
| Target fork has too few real non-benign silent catches | Medium | Hard Hour `0–2.5` pivot gate (§10.2) before writing product code. |
| Free Gemini RPD lower than `150` on active model | Medium | Verify live AI Studio dashboard Day 1; `$10` OpenRouter (`1,000 RPD`) backup ready. |
| `tirion vortex status` exits `1` on free SonarCloud org | High | Honest fallback to SonarQube Cloud REST/MCP (`FR-018`); zero fake Vortex claims. |
| `catch → throw` breaks unguarded upstream callers | Medium | Caller-Safety Gate (`FR-008`) requires caller fix + test or routes public exports to `[CONTRACT CHANGE]` `awaiting_human`. |
| Judge runs pull-the-plug on Linux Node `22 LTS` | High | Stable Node `>=22.18` APIs, POSIX tree-kill, `.gitattributes` LF, mandatory WSL2 smoke run (`Dec 22`). |
| Windows sleeps / updates kill overnight Run A | Medium | `powercfg` never-sleep + pause Windows Update before `Dec 21 22:00 IST` launch. |

### 10.2 Exact Day-1 Pivot Trigger (`Dec 17`, Hours `0–2.5` — Strictly Before Product Code!)

1. **`Loud Fail` Gate (`Hours 0–2.5`):** Fork `2–3` compact MIT Node/TS API/CLI/HTTP-client repos (`1.5–6k LOC`, Vitest `<10s`). Scan via SonarQube Cloud + AST for `catch` / `.catch()` / `Promise.allSettled` / unchecked `res.ok`.
   - **STAY on `Loud Fail`** iff **`>= 4` genuine non-benign silent-failure functions** reproduce cleanly (`<5s` Vitest fault injection flips real function to silent `[]`/`null`/`200 OK`) **AND** live provider dashboard confirms **`>= 150 RPD`** headroom (or `$10` OpenRouter `1,000 RPD` ready).
2. **HARD PIVOT → `No Skip (H1)`** if scanning `2–3` MIT Node/TS forks yields **`< 4` genuine silent catches** (only intentional optional-cache ignores or style nits):
   - Spend **`Hours 2.5–4.0`** timing scoped `stryker --mutate <1 file>` on the best fork. Activate `No Skip (H1)` iff `<60s`/file, `>=5` real weak-test modules exist, live quota `>= 400 RPD` (or `$10` OpenRouter `1,000 RPD`), and mandatory Rule 09 probe separation (`RT-01`) enforced.
3. **DOUBLE-FAIL FALLBACK → `Open Tap`:** If both `Loud Fail` (`<4` real silent bugs) and `No Skip (H1)` (`>60s` Stryker / `<400 RPD`) fail by Hour `4.0`, pivot immediately to `Open Tap` (built-in Node `process.getActiveResourcesInfo()`, zero Stryker).
4. **Hard Concept Freeze:** **`Dec 17, 2026, 22:00 IST`** (well ahead of the `>=72h` Anti-Loss Gate #7 lock).

### 10.3 Open Decisions (Resolve in Day-1 Spike / Kickoff Stream)
- Exact target MIT fork(s) + pinned `baseSha` (selected after `Hours 0–2.5` scan).
- Exact active Gemini Flash model RPD (or `$10` OpenRouter `:free` backup activation).
- Whether WeMakeDevs announces a custom Night Shift SonarQube quality gate vs. default `Sonar way` (check Discord `#tirion` + recorded kickoff stream).
- Whether `tirion vortex status` exits `0` on free SonarQube Cloud org, and whether `@future-agi/omega-code-worker-adapter` publishes cleanly within `30 min` probe.
- Exact `runs/` format expectations & feedback form URL from the registered WeMakeDevs dashboard (`Dec 18`).
