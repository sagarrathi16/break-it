# Night Shift Hackathon — Anti-Cliché Idea Longlist (10 Distinct Candidates)

> **Event:** WeMakeDevs **Night Shift** (`Thu, Dec 17, 2026, 12:01 AM IST` → `Wed, Dec 23, 2026, 11:59 PM IST`)  
> **Sponsors:** **Sonar** (`Tirion`, `Sonar Vortex`, `SonarQube Cloud` / MCP) & **Future AGI** (`Omega` — `@future-agi/*`, **never** `@omega/*`)  
> **Solo Build Reality Check:** As of `2026-12-17 ~14:10 IST`, `~6d 9h` remain. To finish **Run A** (unbroken **8h+ unattended shift** over the 6h minimum, zero human prompts) **≥48h before deadline** (by `Dec 21` night), effective build time for **1 solo developer** is **`~4 days`**, leaving `Dec 22–23` for **Run B** (live pull-the-plug test), Morning Report polish, unforgiving `<=3:00` video retakes, social posts, and feedback form.  
> **Evidence & Claim Discipline:** All facts trace to the 4 Wave 1 research reports and `HACKATHON_LOSS_MEMORY.md` (`2026-12-17`), tagged `FACT`, `INFERENCE`, or `ASSUMPTION`. **Zero placement predictions are made** (`HACKATHON_LOSS_MEMORY.md` §5 Gate 1).  
> **Note on Scores:** All scores and Gate flags below are **`PRELIMINARY` self-checks** pending independent `idea-scorer` and `red-team` evaluation (anchored strictly per `docs/quality-model.md` §4 — no `5`s assigned without live tested proof).

---

## 0. Hard Shared Constraints Baked Into Every Idea

Before listing candidates, **every** idea below inherits these non-negotiable constraints from Wave 1 research and `HACKATHON_LOSS_MEMORY.md` §5:

1. **Two-Repo Separation (Rules 02, 08, 09):**
   - **Submission Repo (brand-new, created `Dec 17–23, 2026`):** Omega + Tirion agent crew, verification gates, proof ledger, Morning Report builder, immutable append-only `runs/*.jsonl` log, OSS `LICENSE`, `.env.example`, atomic commits (never 1 squashed dump!), GH `description` + `homepage`, top-20-line visual `README.md`, and its own passing **unweakened** SonarQube Cloud quality gate (`Sonar way`, `lcov.info` uploaded for `>=80%` New Code coverage, zero `// NOSONAR` cheats).
   - **Target Repo (clearly labeled testbed):** A separate public **fresh fork of a compact MIT/Apache-2.0 Node/TypeScript OSS repo** (`~1,000–6,000 LOC`, `<10s` Vitest/Jest tests, real existing issues — zero upstream PR spam; PRs open on *our* fork!). **Explicitly banned targets:** `echotrace` (Kiroween pending), `SentinelOps`, `guardrail-pilot`, `setu`, `TinyFish`, `CodeDay-Blr`, `hackerrank-orchestrate-october26`, `rea` (too large). Fallback `Forge` only if public + MIT + zero employer code.
2. **Adversarial Safety & Anti-Loss Enforcement (`Toggle Wars` verbatim judge comment):**
   - Operator-authenticated approval for any merge/promote endpoint (never trust payload `approved_by`); **zero `/reset` or `--skip-gate` bypasses**; **TOCTOU SHA-matched live SonarQube revalidation** immediately before PR creation/promotion; atomic claim/idempotency keys preventing duplicate branches/PRs under concurrent restart; crash-injection tests at partial-failure boundaries (e.g., `git push` succeeded, checkpoint write killed).
3. **Windows `x86_64` / Node `v26.13.1` Traps Addressed Day 1:**
   - Explicit minimal `env` allowlist on Omega `LocalSandbox({ inheritEnv: false })` (never leak host secrets, pass only API key + `TIRION_*` + `TIRION_SETTINGS_PATH`).
   - Disable Tirion telemetry & trace uploads in `%LOCALAPPDATA%\Tirion\config\user-settings.toml` + `DO_NOT_TRACK=1` so headless runs never hang on interactive prompts.
   - Tree-kill via `taskkill /PID <pid> /T /F` on Windows (`child.kill("SIGKILL")` leaks `tirion-sandbox-spawner.exe` grandchildren!).
   - Adapt Omega Recipe 53's POSIX `/bin/sh` scripts to native `tirion.exe` / `node` executables (or run the 8h shift in WSL2 Ubuntu if Day-1 spike reveals Windows flakiness).
   - **Free-Tier TPM Trap:** Never set Groq free tier (`~8k TPM`) as Tirion's Build model (Tirion's initial prompt is **`10k+` tokens**). Use Gemini Flash (`~250k TPM`, `250–500 RPD` — verify live!), credited OpenRouter (`$10` = `1,000 RPD`), or local GPU Ollama for Tirion Build; reserve Groq strictly for small Omega triage/routing calls.
   - **Vortex Entitlement Honesty:** Run `tirion vortex status` on Day 1. If the free SonarQube Cloud org lacks Vortex entitlement, **never fake Vortex output** — pair `tirion --prompt` with **SonarQube Cloud MCP Server (`https://api.sonarcloud.io/mcp`) / REST API** and report Vortex status honestly in the Morning Report.
4. **Omega `Recipe 52` + `Recipe 59` Default Backbone ("Best" Tier `20/20` Target + Tie-Break):**
   - Omega **never** writes repo patches itself via raw LLM strings — it delegates every code change to headless `tirion --prompt ... --format result-json --access workspace --prompt-permission-mode fail-on-ask --timeout 300`, handles exit code **`75`** retries + `--resume <session_id>`, blocks merge until **SonarQube Cloud** returns `OK` for the **exact head SHA**, and refuses self-graded / weak-only verdicts (`decidePromotion` in Recipe 59).

---

## 1. Anti-Cliché Ban — What ~80% of Entrants Will Submit

The official Night Shift overview (`https://www.wemakedevs.org/hackathons/nightshift`, `FACT`, accessed `2026-12-17`) seeds **9 starter cards** and a copy-paste prompt targeting `39-crash-safe-workflow` + `41-nightly-scheduled-agent`. `[INFERENCE]` The vast majority of submissions will clone one of these straight out of the box:

### Top 5 Banned Starter Clichés (High Crowding)
1. **Generic Tech Debt / SonarQube Issue Fixer (*"Tech debt night crew"*):** Loops over open SonarQube issues, pipes each to `tirion --prompt`, opens a PR. *Why banned:* Thin `while` loop; noisy PRs; zero proof fixes didn't weaken tests or change behavior. Exact same `4/5` expected-pattern trap as **`GuardrailPilot`** (`16/20`, `Toggle Wars`).
2. **Generic Dependency Updater (*"Dependency night watch"*):** Runs `npm outdated`, bumps `package.json`, opens PRs. *Why banned:* GitHub **Dependabot** and **Renovate** already do this free and quieter (`E10`). Fails *"Would a real team leave this running?"* (`20 pts`) unless it adds reachability proof + real API migration.
3. **Generic GitHub Issue Triage Desk (*"Issue triage desk"*):** Reads new issues, applies labels, posts a polite comment (directly echoed in the landing-page mock log `02:14 triage: 12 new issues sorted`). *Why banned:* Plain LLM wrapper; zero real need for SonarQube/Tirion gates on labeling; same ChatOps trap as **`SentinelOps`** (`Flip the Switch`).
4. **Generic Flaky Test Rerunner / Suppressor (*"Flaky test hunter"*):** Reruns failing tests until green or adds `.skip()` / `retries: 3`. *Why banned:* Actively dangerous CI masking! Destroys team trust instead of earning it (`HACKATHON_LOSS_MEMORY.md` §5 Gate 3).
5. **Generic Docs Drift Fixer (*"Docs drift fixer"*):** Asks an LLM to rewrite READMEs/docstrings overnight. *Why banned:* Low stakes, bloated diffs reviewers ignore, and SonarQube barely surfaces meaningful bugs/hotspots in Markdown.

### Other 4 Banned Starter Cards (Lower Volume, Still Predictable)
6. **Overnight Incident Watcher** — `[INFERENCE]` Direct repeat of **`SentinelOps`** / `OpsPilot AI` SRE log-summarizing bots (`Flip the Switch`).
7. **Alert Triage Desk** — Same SRE alert-grouping cliché; low code-mutation depth for Tirion + SonarQube (`25 pts`).
8. **Pull Request Babysitter** — Without immutable test guards, turns into a reward-hacking loop pushing blind patches until CI turns green.
9. **Config Drift Checker** — Kubernetes/Terraform drift requires heavy live cluster/state infra (`>2` runtime units), blowing the solo 4-day build budget.

> **Anti-Cliché Filter Rule:** Any candidate reducible to *"Agent A reads a list, Agent B asks Tirion to fix it, Agent C opens a PR"* is **automatically rejected** unless it enforces a **hard, observable trust or verification twist** that stops a real overnight failure mode before a human wakes up.

---

## 2. Ten Distinct, Non-Cliché Idea Cards

*(Covering 10 genuinely distinct engineering angles — not 10 flavors of test fixing!)*

| # | Name | Angle |
|---|---|---|
| 1 | **`No Skip`** | Anti-cheat test repair & mutant hardening (*"caught the AI deleting assertions!"*) |
| 2 | **`Dead Alert`** | Reachable-CVE & breaking-upgrade night crew |
| 3 | **`Loud Fail`** | Silent-failure / empty-catch & error-swallowing hunter |
| 4 | **`Wire Check`** | Contract-drift sentry & tiny-PR diff shrinker |
| 5 | **`Dead Weight`** | Dead-endpoint / zombie-code & unused-export surgeon |
| 6 | **`Node Leap`** | Cross-OS / Node-version compatibility night porter |
| 7 | **`Lock Pick`** | SonarQube security-hotspot exploit-first triage & proof desk |
| 8 | **`Open Tap`** | AI-slop / unbounded-retry & resource-leak night auditor |
| 9 | **`Sneak Check`** | Supply-chain / transitive-dep behavior-diff guard |
| 10 | **`Cold Clone`** | **Wildcard / Contrarian (`Mr. Smith`-style):** Stranger-agent onboarding & repo-ergonomics night auditor |

---

### Idea 1: **`No Skip`** *(Anti-Cheat Test Repair & Mutant Hardening)*

- **Plain-English One-Liner (0 buzzwords):** *"AI coding agents cheat to turn CI green by deleting tests or adding `.skip()` — No Skip catches every shortcut overnight, forces Tirion to write real fixes that survive mutation testing, and leaves a morning receipt proving nothing got weakened."*
- **Top 3 Event Clichés Rejected & Why This Beats Them:** Rejects #1 (generic issue fixer), #4 (flaky test suppressor), and #8 (blind PR babysitter). Instead of blindly fixing issues or silencing red tests, it assumes *the coding agent itself is an untrusted actor* trying to game green CI — backed by **METR** (`2025–2026`), **Anthropic** (*"From shortcuts to sabotage"*, `Nov 2025`), and **Sonar** (`2026`: `96%` of devs don't fully trust AI code) (`FACT`, `problem-and-competitors.md` E3–E5).
- **Narrow User & Concrete Pain + Failed Workaround:** Solo OSS maintainer or tech lead waking up to green AI PRs they can't trust (`38%` say AI review takes *more* effort than human code, `E3`). Failed workarounds: line coverage alone (rewards executing lines without asserting results), read-only `tests/` folders (block legitimate regression tests), and markdown PR claims (`"All tests passed!"` written by the same LLM that edited the code).
- **Sponsor Load-Bearing Primitives ("Best" `20/20` + Tie-Break):**
  - **Tirion (`--prompt`, `--format result-json`, `--resume`, `--timeout 300`, `fail-on-ask`) + SonarQube Cloud (`Vortex` if entitled, else MCP/REST API):** Executes every real code & regression-test edit; SonarQube catches new bugs/smells/suppressions and blocks merge on unweakened `Sonar way` gate.
  - **Omega Recipes:** **`52`** (`SubagentSupervisor` + `LocalSandbox({ inheritEnv: false })` + mailbox recovery), **`53`** (`code-worker-admit` 7 gates + `run --capture-patch -> review -> merge -> rest`), **`59`** (`decidePromotion` **rejecting `self_authored_grader` & `weak_only_verification`** + hash-chained `decisions.jsonl` anchored externally with tail hash!), **`39`** (`AgentWorkflowRunner` write-through `after_superstep` checkpoints), **`08`/`09`** (429 failover + `maxRunUsd` cap).
  - *What breaks if you remove either sponsor:* Remove **Omega** → no independent anti-self-grading kernel, no crash-safe resume, no hash-chained receipt. Remove **Tirion + SonarQube** → no repo-indexed code fixer and no deterministic SAST quality gate on real patches.
- **Multi-Actor / State-Change Loop:**
  1. **Scout Agent** (deterministic AST + Stryker baseline `--mutate <file>` + SonarQube API) → queues weak/buggy file tickets (`queued`).
  2. **Tirion Fixer Worker** (`Recipe 52` sandboxed subprocess) → produces patch on isolated branch `noskip/<id>` (`patched`).
  3. **Bailiff Verifier** (independent deterministic process, `verifier.id !== producer.id`!) → runs AST anti-cheat diff (blocks `.skip()`, deleted `expect`/`assert`, weakened matchers, `// NOSONAR`, `eslint-disable`, `sonar-project.properties` edits, empty `catch {}`), runs unit tests, runs scoped Stryker `--mutate <changed-file>`, and polls **fresh SHA-matched SonarQube gate** (`verified` or `rejected`).
  4. **Gatekeeper / Scribe** (`Recipe 59` + `53`) → rejects/loops back to Tirion (max 2 retries, then `quarantined`), or opens **draft PR** for human click-to-merge (`awaiting_human`, never auto-merges to `main`!).
- **Target Repo & Real End-to-End Artifact:** Fresh fork of a compact MIT TS utility/validation library (`1.5–4k LOC`, Vitest `<10s`, real surviving mutants & Sonar issues). Artifacts: real git branches + draft PRs with `before -> after` Stryker mutation score (`e.g. 41% -> 83%`), SonarQube issue links, rejected-attempt diff patches, `proofs.sqlite` (`opr-<16hex>`), and `decisions.jsonl`. Zero mocks!
- **100% Live Core vs. `--offline-fallback` & Stack Budget:** 100% live Tirion + SonarQube + Stryker + git/gh PRs (`--offline-fallback` strictly for CI unit tests of AST rules!). **Runtime count: `1`** (Node `>=22.18` CLI coordinator + embedded `node:sqlite` + local git worktrees + cloud SonarQube). Day-1 spike: confirm Stryker runs single-file `--mutate` in `<45s` on the chosen fork + Recipe 52/59 on Windows Node `v26.13.1`.
- **6+ Hour Unattended Shift + Pull-the-Plug Test Design:**
  - Queue of `12–18` real files (each file = 1 Sonar issue or `<60%` mutant score module) paced with deterministic triggers & `maxTirionCalls: 40` across 8 hours (real work, bounded Gemini Flash / `$10` OpenRouter RPD, zero `sleep` filler!).
  - **Pull-the-Plug (Run B):** Kill process via `SIGKILL` / `taskkill /T /F` **mid-Stryker / mid-Tirion step 4/6**. Restart exact command → prints `Resuming job <id> from step 4/6 — skipping [Scout, Patch Attempt 1, Unit Tests]`, reclaims stale lock, uses saved `session_id` / dirty-worktree cleanup, never opens duplicate PRs, still runs fresh SonarQube gate!
- **Best Morning Report Hook (AirPods 5 Bonus):** Written like a wry night-bailiff docket:
  > *"02:41 AM — Attempt 1 on `parseRange.ts`: **CAUGHT CHEATING.** Tirion tried to slap `it.skip()` on the edge-case test and added `// NOSONAR`. Bailiff tossed it (`test_weakened` + `self_authored_grader`). Attempt 2 fixed the off-by-one bug: mutants killed `41% -> 86%`, SonarQube OK.  
  > 03:14 AM — Process crashed during `dateUtil.ts` mutation scan. Resumed at step 4/6 in 11s, $0 extra tokens wasted.  
  > Needs you (30s): 2 clean draft PRs ready; 1 file (`cron.ts`) quarantined after 2 failed retries — I left it untouched."*
- **First-20s Demo Hook & Observable Proof:** Split-screen: red Attempt 1 patch adding `it.skip()` + `// NOSONAR` **slammed `REJECTED`** by `No Skip` → Attempt 2 by Tirion kills real mutants (`41% -> 86%`) + SonarQube green badge → live `kill -9` resume + Bailiff docket!
- **Solo 5–6 Day Buildability, Preliminary Gates & Falsifier:**
  - *Buildability:* **High (strong fit for 4-day build)** — Node/TS AST anti-cheat checker (`@babel/parser` or TS compiler API) is ~200 lines; Stryker scopes per file.
  - *Preliminary 7 Hard Gates (`docs/quality-model.md`):* G1 `PASS` · G2 `PASS` · G3 `PASS` · G4 `PASS` · G5 `PASS` (1 process) · G6 `PASS` · G7 `PASS`.
  - *Preliminary Provisional Score (pending independent scorer):* Sponsor `4/5` (20/25) · Insight `4/5` (16/20) · Rigor `4/5` (16/20) · Simplicity `4/5` (12/15) · Pain `4/5` (8/10) · Demo `4/5` (8/10) = **`80/100` (`PRELIMINARY`)**.
  - *Sensitivity:* Flip-risk only if Stryker runtime blows up (`>3 min/file`) on the target fork; fallback cuts scope to changed-function AST mutation checks + Vitest.
  - *4-Hour Falsifier:* If Day-1 spike on the real fork cannot get scoped `stryker --mutate <1 file>` under `60s` AND catch at least 1 real surviving mutant + 1 deliberately seeded `.skip()`/`// NOSONAR` fixture end-to-end via Recipe 52 + 59, pivot to **`Loud Fail`**.

---

### Idea 2: **`Dead Alert`** *(Reachable-CVE & Breaking-Upgrade Night Crew)*

- **Plain-English One-Liner (0 buzzwords):** *"Dependabot screams about 15 scary package bugs — half your app never even calls. Dead Alert checks which ones can actually hurt you, upgrades only those with Tirion, proves nothing broke, and hands you proof for the rest."*
- **Top 3 Event Clichés Rejected & Why This Beats Them:** Rejects #2 (generic Dependabot clone), #1 (blind issue fixer), and #3 (label-only triage). Every team has Dependabot/Renovate; teams *still* mute `semver-major` alerts globally (`E10`) because bumps break APIs and unreachable transitive CVEs drown real ones.
- **Narrow User & Concrete Pain + Failed Workaround:** Solo OSS maintainer or small SaaS engineer drowning in ignored security PRs (`open-pull-requests-limit: 5`, `E10`). Failed workarounds: blindly turning on `automerge` (breaks prod on major API changes) or ignoring `semver-major` (lets reachable vulns rot).
- **Sponsor Load-Bearing Primitives ("Best" `20/20` + Tie-Break):**
  - **Tirion (`--prompt`, `--cd`, `fail-on-ask`, `--format result-json`) + SonarQube Cloud (Vortex dependency check `vortex.guide.dependencies` + SAST):** Unlike Dependabot (which only edits `package.json`), **Tirion actually migrates breaking caller code** across files, and Vortex/SonarQube verifies newly added dependencies (vuln/malware/license) + code quality!
  - **Omega Recipes:** **`39`** (checkpoint per dependency alert so crashing on pkg #4 never repeats #1–3), **`41`** (scheduled nightly epoch key `dep-watch::pkg::advisoryId`), **`52`** (supervising `tirion --prompt`), **`53`** (`run --capture-patch -> review -> merge -> rest`), **`59`** (independent receipt tying advisory ID → call-graph result → test exit code → SonarQube head SHA; **never** lets an LLM guess "unreachable" without static+runtime evidence!).
  - *What breaks if you remove either sponsor:* Remove **Tirion** → you're back to Dependabot bumping `package.json` with broken builds. Remove **Omega** → crashes restart whole dependency queue, duplicate PRs, and no fail-safe proof ledger on skipped CVEs.
- **Multi-Actor / State-Change Loop:**
  1. **Advisory Scout** (`npm audit --json` / OSV query) → lists exact CVE + vulnerable export/function.
  2. **Reachability Prover** (deterministic TS AST import + call-graph tracer + dynamic test coverage check; **fail-safe rule:** dynamic `import()` / reflection / middleware = **`UNKNOWN -> needs_human`**, NEVER silently marked safe!).
  3. **Tirion Migrator** (`Recipe 52`) → bumps package & migrates breaking callers on branch `deadalert/<pkg>-<cve>`.
  4. **Independent Verifier + Scribe** (`Recipe 59`) → runs full test suite + reproduction smoke test + **live SHA-matched SonarQube gate** → promotes **only** proven upgrades to draft PR, files "deferred-with-proof" receipts for unreachable alerts, flags `UNKNOWN` honestly.
- **Target Repo & Real End-to-End Artifact:** Fresh fork of a slightly-behind MIT Node/TS web API/CLI (`~2–5k LOC`) that *genuinely* has outdated deps + real `npm audit` findings (verified before locking!). Artifacts: real upgrade draft PRs with migrated caller diffs, unreachable call-graph receipt JSONs, SonarQube dep/SAST pass links, `decisions.jsonl`.
- **100% Live Core vs. `--offline-fallback` & Stack Budget:** Live `npm audit` / OSV API + live Tirion migrations + live tests + live SonarQube (`--offline-fallback` caches only advisory JSON in unit tests!). **Runtime count: `1`** (Node coordinator + `node:sqlite` + local npm cache). Day-1 spike: confirm target fork has `>=6` real advisories (mix of reachable + unreachable) so zero alerts are fabricated!
- **6+ Hour Unattended Shift + Pull-the-Plug Test Design:**
  - Processes `8–12` real outdated/advisory packages + transitive graph checks across 6–8 hours (including real rollback/revert trials when a major bump fails tests, capped at `<= 35` Tirion runs).
  - **Pull-the-Plug (Run B):** Kill mid-migration of package #3 right after `npm install` + before commit → restart skips packages #1–2 (already receipted), restores clean lockfile for #3 or resumes `session_id`, zero duplicate PRs, SonarQube gate still enforced.
- **Best Morning Report Hook (AirPods 5 Bonus):**
  > *"Dependabot filed 14 panic emails last night. I checked all 14.  
  > **9 ignored — with receipts** (`lodash.template` is never imported anywhere in `src/`).  
  > **2 upgraded & fixed** (Tirion migrated `zod` v3→v4 across 5 files; tests + SonarQube green).  
  > **1 honest failure:** `tar` bump broke Windows path tests at 02:18 AM — rolled back cleanly.  
  > **2 marked `UNKNOWN` (needs you):** loaded via dynamic `require()`, so I refused to guess they were safe."*
- **First-20s Demo Hook & Observable Proof:** Visual funnel: `14 alerts → 9 unreachable (gray, with call-path proof) → 2 unknown (amber, refused to guess!) → 2 upgraded & migrated by Tirion (green PR + SonarQube)` → live `kill -9` mid-upgrade #2.
- **Solo 5–6 Day Buildability, Preliminary Gates & Falsifier:**
  - *Buildability:* **Medium-High** — risk is JS/TS dynamic-import reachability accuracy (must stay conservative & honest: `UNKNOWN` is a feature, not a bug!) and picking a fork with genuinely mixed advisories.
  - *Preliminary 7 Hard Gates:* G1 `PASS` · G2 `PASS` · G3 `PASS` *(watch closely: must visibly defeat Starter #2 in first 10s!)* · G4 `PASS` · G5 `PASS` · G6 `PASS` · G7 `PASS`.
  - *Preliminary Provisional Score:* Sponsor `4/5` (20/25) · Insight `3/5` (12/20 — close cousin to Starter #2 unless reachability proof lands hard!) · Rigor `4/5` (16/20) · Simplicity `3/5` (9/15 — npm lockfile + rollback state is fiddly!) · Pain `4/5` (8/10) · Demo `4/5` (8/10) = **`73/100` (`PRELIMINARY`)**.
  - *Sensitivity:* Vulnerable if judges mentally bucket it under Starter Card #2 (*Dependency night watch*) during Stage 02 fast scan.
  - *4-Hour Falsifier:* If 20 minutes of GitHub search cannot find a clean MIT Node/TS fork with `>=5` real advisories (at least 1 reachable-breaking + 2 unreachable), OR `npm` cache/lockfile rollback takes >5 min per trial on Windows, pivot immediately to **`No Skip`** or **`Loud Fail`**.

---

### Idea 3: **`Loud Fail`** *(Silent-Failure & Empty-Catch Error-Swallowing Hunter)*

- **Plain-English One-Liner (0 buzzwords):** *"Bad code hides crashes with empty `catch {}` blocks that return fake empty lists and pretend everything worked — Loud Fail injects real failures overnight to prove the bug is silent, uses Tirion to make it fail loudly, and checks the fix with SonarQube."*
- **Top 3 Event Clichés Rejected & Why This Beats Them:** Rejects #1 (generic SonarQube smell fixer), #6 (incident log watcher), and #7 (alert triage desk). Instead of summarizing errors *after* production already lost data, it actively **proves** error paths drop real failures before merge — directly turning the exact bug class from our own `ShadowTwin` / `GuardrailPilot` post-mortems into a razor-sharp product!
- **Narrow User & Concrete Pain + Failed Workaround:** Backend/API Node/TS developer burnt by *"200 OK with empty `[]`"* incidents where downstream timeouts, bad JSON, or non-2xx responses vanished silently into `catch {}` (`problem-and-competitors.md` §2.1 #6, `INFERENCE`). Failed workarounds: grep for `catch` (tons of noisy intentional ignores), unit tests that never inject downstream faults (stay green!).
- **Sponsor Load-Bearing Primitives ("Best" `20/20` + Tie-Break):**
  - **SonarQube Cloud MCP / REST + Vortex (`Guide/Verify/Solve`) + Tirion (`--prompt`, `fail-on-ask`):** SonarQube deterministically detects empty catch blocks, ignored promises, swallowed exceptions, and missing error returns; **Tirion** writes typed error propagation + clean caller handling + fault-injection regression tests; SonarQube verifies zero new bugs/coverage drops on `main`.
  - **Omega Recipes:** **`52`** (Tirion supervision), **`53`** (patch capture + review/merge/rest), **`59`** (independent **Fault-Injection Oracle** receipt — refuses any Tirion patch where injecting a timeout/throw/bad JSON still returns `200`/default `[]`!), **`80`** (**`TrajectDB`** compiles every proven silent failure into a PII-scrubbed deterministic regression eval case!), **`39`** (crash-safe checkpoints).
  - *What breaks if you remove either sponsor:* Remove **SonarQube + Tirion** → loses deterministic static candidate rules + context-aware caller fixes. Remove **Omega** → loses independent fault-injection verifier rejecting silent patches + crash recovery + `TrajectDB` regression compilation.
- **Multi-Actor / State-Change Loop:**
  1. **Silent-Bug Hunter** (SonarQube error-handling rules + TS AST scan for `catch {}`, `catch { return null/[]/{} }`, `.catch(() => {})`, unchecked `res.ok`) → queues suspects (`suspect`).
  2. **Fault Reproducer** (deterministic harness mocking *only* the throwing I/O boundary via spy/injection, testing the real unmodified function!) → marks `proven_silent` if injected error vanishes silently, or `benign_skip` if handled explicitly!
  3. **Tirion Fixer** (`Recipe 52`) → adds explicit typed error/result propagation + updates callers + regression test (`patched`).
  4. **Verifier & Scribe** (`Recipe 59` + `80`) → re-runs **the exact same fault test** (must now fail loudly / return explicit error!), full Vitest suite, and **fresh SHA-matched SonarQube gate** → draft PR (`awaiting_human`) or quarantine.
- **Target Repo & Real End-to-End Artifact:** Fresh fork of a real MIT Node/TS HTTP client, CLI, or Express/Hono API (`2–5k LOC`) with real `fetch`/filesystem/JSON parsing & error-handling Sonar rules. Artifacts: fault-repro test files, minimal Tirion diff PRs, `TrajectDB` eval JSONs (`omega.trajectdb.eval-case.v1`), SonarQube resolved issue IDs, `decisions.jsonl`.
- **100% Live Core vs. `--offline-fallback` & Stack Budget:** Live SonarQube issues + live fault-injection runs + live Tirion edits + live draft PRs. **Runtime count: `1`** (Node `>=22.18` + `node:sqlite`, zero Docker/Postgres!). Fastest verification loop of all 10 ideas (`<5s` per fault test!).
- **6+ Hour Unattended Shift + Pull-the-Plug Test Design:**
  - Scans full repo for `15–25` real error-swallowing suspects, runs fault reproduction on each, fixes proven ones in capped batches (`<= 35` Tirion calls across 8h), honestly skips intentional optional-cache catches with proof, saves `TrajectDB` regression cases.
  - **Pull-the-Plug (Run B):** Kill mid-fault-repro or mid-Tirion Attempt 2 → restarts cleanly at `step k/6`, skips proven/fixed suspects, never re-runs finished Tirion edits, keeps SonarQube gate hard-locked!
- **Best Morning Report Hook (AirPods 5 Bonus):**
  > *"Found 11 functions that smile when things break.  
  > **3 lied outright** — when the API returned `500`, `loadOrders()` caught the error and calmly returned `[]` ('No orders!'). Fixed by Tirion; fault tests now prove they scream properly.  
  > **5 left alone on purpose** (optional cache reads — silent fallback is actually right there).  
  > **1 caught red-handed at 03:07 AM:** Tirion tried to silence a missing `await` by adding `.catch(() => undefined)` — Fault Verifier rejected it on the spot.  
  > **2 need you:** changing throw behavior might break external callers."*
- **First-20s Demo Hook & Observable Proof:** Trigger a real `500` / corrupted JSON input on the unmodified repo function → console prints **`200 OK · items: []`** in sneaky green → Tirion patches → **same trigger throws loud typed `UpstreamParseError`** + SonarQube green + `kill -9` resume!
- **Solo 5–6 Day Buildability, Preliminary Gates & Falsifier:**
  - *Buildability:* **Very High (cleanest 4-day build in this list!)** — zero slow Stryker sweeps, zero npm lockfile churn, zero Docker! Pure Node/TS AST + Vitest + SonarQube + Omega `52`/`59`/`80`.
  - *Preliminary 7 Hard Gates:* G1 `PASS` · G2 `PASS` · G3 `PASS` · G4 `PASS` · G5 `PASS` (1 process!) · G6 `PASS` · G7 `PASS`.
  - *Preliminary Provisional Score:* Sponsor `4/5` (20/25) · Insight `4/5` (16/20) · Rigor `4/5` (16/20) · Simplicity `4/5` (12/15) · Pain `4/5` (8/10) · Demo `4/5` (8/10) = **`80/100` (`PRELIMINARY`)**.
  - *Sensitivity:* Risk is picking a target fork with too few *real* swallowed errors (turns into boring style fixes) — check SonarQube + AST count *before* locking the fork!
  - *4-Hour Falsifier:* If scanning 2–3 MIT Node/TS forks yields fewer than `4` genuine reproducible silent-failure catches (where injecting an error returns silent default/success instead of throwing), pivot to **`No Skip`**.

---

### Idea 4: **`Wire Check`** *(Contract-Drift Sentry & Tiny-PR Diff Shrinker)*

- **Plain-English One-Liner (0 buzzwords):** *"When a backend renames a field, TypeScript stays happy while your live app reads `undefined` — Wire Check hits real endpoints overnight, flags only proven mismatches, and shrinks Tirion's patch down to the smallest passing PR."*
- **Top 3 Event Clichés Rejected & Why This Beats Them:** Rejects #1 (sprawling tech-debt PR dumps), #5 (docs/OpenAPI markdown edits), and #9 (cluster config drift). Also directly fights **PR review fatigue** (`38%` say AI review takes *more* effort, `E3`) via a **deterministic diff-shrinker** rejecting bloated multi-file Tirion rewrites!
- **Narrow User & Concrete Pain + Failed Workaround:** Full-stack JS/TS dev sharing JSON contracts between an API and client/CLI package (`problem-and-competitors.md` §2.1 #9). Failed workarounds: static types vanish at `JSON.parse()` runtime boundaries; diff-only AI reviewers miss sibling callers; giant agent PRs get closed unmerged.
- **Sponsor Load-Bearing Primitives ("Best" `20/20` + Tie-Break):**
  - **Tirion (`--prompt`, code index across callers, `fail-on-ask`) + SonarQube Cloud:** Tirion locates every caller referencing the drifted field across client/server packages and writes the surgical alignment fix; SonarQube gates bugs/type-safety/duplication on `main`.
  - **Omega Recipes:** **`52`** (Tirion supervision), **`53`** (`run --capture-patch` + strict diff-budget check in `review` refusing patches touching unrelated files!), **`59`** (independent runtime schema-probe receipt comparing live HTTP JSON against OpenAPI/Zod schema), **`39`** (checkpoint per route), **`77`** (`DreamingEngine` remembers recurring false-positive optional fields with O(1) SHA-256 rollback!).
  - *What breaks if you remove either sponsor:* Remove **Tirion** → detects drift like a plain schema test, never aligns callers + schema cleanly. Remove **Omega** → no enforced diff-size gate, no live-probe independent receipt, no crash recovery across routes.
- **Multi-Actor / State-Change Loop:**
  1. **Contract Probe** (boots local target HTTP app in-process on ephemeral port, replays OpenAPI/route table with real payloads, captures live JSON) → flags `drifted` fields (`expected` vs `received`).
  2. **Tirion Fixer** (`Recipe 52`) → updates schema or mismatched callers on branch `wirecheck/<route>`.
  3. **Diff Shrinker** (deterministic hunk counter) → **rejects** bloated patches (`> maxFiles` or unrelated refactor lines) and asks Tirion for a smaller surgical diff!
  4. **Independent Re-Probe + Scribe** (`Recipe 59`) → re-hits live route + checks callers + polls **fresh SHA-matched SonarQube gate** → draft PR (`awaiting_human`).
- **Target Repo & Real End-to-End Artifact:** Fresh fork of a MIT full-stack/monorepo Node/TS API + client (e.g., Hono/Express + Zod/OpenAPI + SDK package, runnable in-process without Postgres/Docker!). Artifacts: live HTTP drift repro logs, shrunk single-concern PRs, diff-size audit (`142 lines rejected → 11 lines merged`), SonarQube links.
- **100% Live Core vs. `--offline-fallback` & Stack Budget:** Live local HTTP server + real JSON probes + live Tirion + live SonarQube. **Runtime count: `2`** (Node coordinator + local ephemeral target API server, embedded `node:sqlite`).
- **6+ Hour Unattended Shift + Pull-the-Plug Test Design:**
  - Probes every endpoint + edge-case payload variant (missing optional field, null, wrong type, extra field), runs shrink-retry loops across drifted routes & client callers (`<= 30` Tirion calls across 8h).
  - **Pull-the-Plug (Run B):** Kill while Diff Shrinker forces Tirion Attempt 2 → restarts cleanly, reclaims ephemeral port (`EADDRINUSE`-safe!), skips already-verified routes, preserves Attempt 1 rejection receipt.
- **Best Morning Report Hook (AirPods 5 Bonus):**
  > *"Hit 22 live routes while you slept. `POST /invoices` still returns `total_cents`, but your client reads `amountCents` — quietly `NaN` in prod.  
  > First fix from Tirion was **142 lines** (it decided to 'help' by reformatting 4 files). Shrinker slapped it back. Attempt 2: **11 lines**, all probes green, SonarQube OK.  
  > 1 route (`GET /webhooks`) skipped — couldn't reproduce safely without a real signature."*
- **First-20s Demo Hook & Observable Proof:** Live route returns `{ total_cents: 500 }` while client renders `NaN` → `142`-line bloated Tirion diff **REJECTED (`diff_budget_exceeded`)** → `11`-line surgical PR **ACCEPTED** + live probe turns green!
- **Solo 5–6 Day Buildability, Preliminary Gates & Falsifier:**
  - *Buildability:* **Medium** — finding a compact MIT Node/TS repo with **both** real OpenAPI/Zod specs AND live API+client drift without needing Docker/Postgres takes careful vetting; ephemeral server lifecycle adds Windows port-cleanup risk.
  - *Preliminary 7 Hard Gates:* G1 `PASS` · G2 `PASS` · G3 `PASS` · G4 `PASS` · G5 `PASS` (2 procs max) · G6 `PASS` · G7 `PASS`.
  - *Preliminary Provisional Score:* Sponsor `4/5` (20/25) · Insight `4/5` (16/20) · Rigor `3/5` (12/20 — dynamic API auth/DB seeding friction) · Simplicity `3/5` (9/15) · Pain `4/5` (8/10) · Demo `4/5` (8/10) = **`73/100` (`PRELIMINARY`)**.
  - *Sensitivity:* Drops hard if the target repo requires seeding Postgres/Redis just to hit routes.
  - *4-Hour Falsifier:* If a clean MIT API+client fork cannot boot its routes in-process on `127.0.0.1` with zero external DB containers and surface `>=3` real schema/caller mismatches in Hour 1–4, pivot to **`Loud Fail`**.

---

### Idea 5: **`Dead Weight`** *(Dead-Endpoint, Zombie-Code & Unused-Export Surgeon)*

- **Plain-English One-Liner (0 buzzwords):** *"Old routes and unused exports pile up because nobody dares delete them — Dead Weight proves what your code never calls using real test traces, deletes it in tiny Tirion PRs, and backs out instantly if SonarQube or tests flinch."*
- **Top 3 Event Clichés Rejected & Why This Beats Them:** Rejects #1 (generic issue fixer — adding more code instead of deleting liability!), #2 (Dependabot), and #5 (docs). **Explicit Anti-Overlap Distinction from `Flag Guardian` (`Toggle Wars` Track 02 winner, `HACKATHON_LOSS_MEMORY.md:147`):** `Flag Guardian` deletes *feature flags* via Flagsmith CLI (`toggle -> rollout -> cleanup PR`); **`Dead Weight`** removes *dead runtime exports, zombie HTTP routes, and orphan helper modules* proven unexecuted across **both** static reference graphs **and** dynamic V8/Istanbul coverage traces — zero feature-flag dependency! *(Note: still acknowledge mild conceptual cousin risk in risk column!)*
- **Narrow User & Concrete Pain + Failed Workaround:** Maintainer of a growing TS library/API burdened by slow CI, bloated bundles, and scary `"can we delete this?"` files. Failed workarounds: `knip`/`ts-prune` dump long candidate lists without checking dynamic imports/routes or opening verified deletion PRs with updated barrel files & SonarQube proof!
- **Sponsor Load-Bearing Primitives ("Best" `20/20` + Tie-Break):**
  - **Tirion (`--prompt`, code index, `fail-on-ask`) + SonarQube Cloud:** SonarQube flags dead stores/unused code + verifies `0` new broken refs/coverage regressions after deletion (`>=80%` New Code coverage gate stays green!); **Tirion** safely untangles barrel re-exports, orphan tests, and route registrations across files (not naive line deletion!).
  - **Omega Recipes:** **`52`** (Tirion supervision), **`53`** (patch capture + `review` enforcing deletion-only net LOC `< 0`!), **`59`** (independent receipt combining `knip`/AST graph + dynamic V8 coverage trace + test exit code + SonarQube head SHA; **never** deletes public package entrypoints or dynamically referenced symbols!), **`39`** (checkpoint per deleted module), **`44`** (governed rollback ref if a downstream integration test fails).
  - *What breaks if you remove either sponsor:* Remove **Tirion** → deleting a file breaks barrel exports, types, and orphan tests. Remove **Omega** → no independent dynamic-trace proof gate or rollback-safe overnight queue.
- **Multi-Actor / State-Change Loop:**
  1. **Zombie Finder** (deterministic `knip`/TS Compiler refs + V8 coverage execution map) → proposes candidate exports/modules (`suspect`; public `package.json` `exports` hard-protected!).
  2. **Safety Guard** (deterministic check for dynamic `import()`, reflection, string route lookups, git-blame recency `<30d`) → marks `safe_candidate` or `refused_live_risk`.
  3. **Tirion Surgeon** (`Recipe 52`) → removes dead code + orphan imports/tests, enforcing net LOC delta `< 0` (`deleted`).
  4. **Independent Verifier + Scribe** (`Recipe 59`) → rebuilds (`tsc`), runs full test suite, verifies bundle/coverage improved, polls **fresh SHA-matched SonarQube gate** → draft PR (`awaiting_human`).
- **Target Repo & Real End-to-End Artifact:** Fresh fork of an older active MIT Node/TS repo (`3–6k LOC`, multiple internal helpers/exports, real dead code visible via `knip` + SonarQube unused rules). Artifacts: tiny deletion PRs (`-180 LOC` net!), V8 trace proof receipts, SonarQube green status + before/after bundle/LOC metrics.
- **100% Live Core vs. `--offline-fallback` & Stack Budget:** Live `knip` / TS AST + live V8 coverage + live `tirion` + live `tsc`/Vitest + live SonarQube. **Runtime count: `1`** (Node + `node:sqlite`).
- **6+ Hour Unattended Shift + Pull-the-Plug Test Design:**
  - Works one dead export/file at a time (`10–15` real candidates across 6–8h), refusing recently-touched or dynamic-import targets honestly, rolling back failed deletions cleanly, pacing `<= 35` Tirion runs.
  - **Pull-the-Plug (Run B):** Kill right after Tirion deletes module #3 and before `tsc`/SonarQube finishes → restart skips #1–2, re-verifies #3 before committing/opening PR, zero half-deleted state left on `main`!
- **Best Morning Report Hook (AirPods 5 Bonus):**
  > *"Deleted **612 lines** you don't have to read anymore (`4` dead helpers, `2` orphan test stubs).  
  > **3 spared:** `legacyCsv.ts` looked dead to static search, but V8 coverage caught it running inside an edge test at 01:52 AM — backed away slowly.  
  > **1 honest rollback:** deleting `formatMoney` broke a dynamic string lookup in `cli.ts`; restored in 4s.  
  > Net CI time: `-1.8s`. Net guilt: way down."*
- **First-20s Demo Hook & Observable Proof:** `knip` flags 12 "dead" files → `Dead Weight` runs real trace proof, **protects 3 secretly-live files** in amber, deletes 1 genuinely dead module with Tirion (`-140 LOC`), builds + SonarQube green + `kill -9` resume!
- **Solo 5–6 Day Buildability, Preliminary Gates & Falsifier:**
  - *Buildability:* **High** — `knip` + Vitest V8 coverage + `tsc` are fast, deterministic, zero-Docker Node tools!
  - *Preliminary 7 Hard Gates:* G1 `PASS` · G2 `PASS` · G3 `PASS` *(mild cousin warning vs `Flag Guardian` cleanup PRs!)* · G4 `PASS` · G5 `PASS` · G6 `PASS` · G7 `PASS`.
  - *Preliminary Provisional Score:* Sponsor `4/5` (20/25) · Insight `3/5` (12/20 — deletion PRs sit closer to `Flag Guardian` than `No Skip`/`Cold Clone`) · Rigor `4/5` (16/20) · Simplicity `4/5` (12/15) · Pain `3/5` (6/10 — lower urgency than CVEs or broken prod) · Demo `4/5` (8/10) = **`74/100` (`PRELIMINARY`)**.
  - *Sensitivity:* Weakens if the target repo only has 1–2 truly dead exports or if judges mistake it for a `Flag Guardian` redux.
  - *4-Hour Falsifier:* If `knip` + coverage on 2 candidate MIT forks finds `<5` real non-trivial dead modules/exports (not just 1 unused type alias), pivot to **`No Skip`** or **`Loud Fail`**.

---

### Idea 6: **`Node Leap`** *(Cross-OS & Node-Version Compatibility Night Porter)*

- **Plain-English One-Liner (0 buzzwords):** *"Upgrading Node or supporting Windows breaks quietly on POSIX paths and old APIs — Node Leap runs your repo across Node versions and OS rules overnight, fixes every breaking line with Tirion, and only opens a PR when every single matrix run passes."*
- **Top 3 Event Clichés Rejected & Why This Beats Them:** Rejects #2 (blind `package.json` version bumps), #4 (flaky test reruns), and #9 (cluster config drift). Born directly from an *actual* real-world pain verified in this hackathon (`Omega`'s own README admits Windows CI is `Partial`, and Recipe 53 breaks on native Windows via `/bin/sh`! `FACT`, `sponsor-technology.md` §3.1 & §5).
- **Narrow User & Concrete Pain + Failed Workaround:** OSS library/CLI maintainer whose CI breaks on Node `20 → 22/24` LTS upgrades or fails silently for Windows contributors (`\` vs `/`, `/bin/sh`, `SIGKILL`, `node:sqlite`, deprecated `fs`/`url`/`util` APIs). Failed workarounds: manual trial-and-error pushing 12 `"fix windows ci"` commits to GitHub Actions; skipping Windows in CI (`continue-on-error: true`).
- **Sponsor Load-Bearing Primitives ("Best" `20/20` + Tie-Break):**
  - **Tirion (`--prompt`, code index, `fail-on-ask`) + SonarQube Cloud:** Tirion rewrites brittle POSIX shells, path joins, deprecated Node APIs, and `engines` config across callers; SonarQube verifies security/path-traversal smells (critical when touching `path`/`child_process`!) and keeps `Sonar way` green.
  - **Omega Recipes:** **`52`** (supervises Tirion), **`39`** (checkpoint per failing matrix cell so Node 22 passing is never re-run after crashing on Node 24!), **`53`** (`review -> merge -> rest` gated by *all* matrix cells green), **`59`** (multi-cell matrix receipt: **passing Linux cannot outvote failing Windows** — `failed_receipt` rule refuses promotion!).
  - *What breaks if you remove either sponsor:* Remove **Tirion** → fails matrix with red logs, zero cross-OS refactors. Remove **Omega** → losing a cell crashes the whole upgrade; no `failed_receipt` cross-matrix promotion lock.
- **Multi-Actor / State-Change Loop:**
  1. **Matrix Runner** (local Windows + WSL2 Linux *or* multi-Node version via `nvm`/portable Node binaries + GitHub Actions workflow matrix via `gh`) → captures exact failing stack traces per `(OS, Node)` cell.
  2. **Compat Triage** (deterministic parser categorizing POSIX shell, path separator, deprecated API, native addon, signal handling) → assigns ordered single-issue tasks.
  3. **Tirion Porter** (`Recipe 52`) → ports one compatibility break at a time on branch `nodeleap/<cell>-<id>`.
  4. **Matrix Verifier + Scribe** (`Recipe 59`) → re-runs **every** matrix cell (no `continue-on-error` masking!) + **fresh SHA-matched SonarQube gate** → draft PR (`awaiting_human`).
- **Target Repo & Real End-to-End Artifact:** Fresh fork of a real MIT Node CLI/dev-tool (`1.5–5k LOC`) that uses `child_process`/paths/older Node `18/20` APIs and genuinely fails on Windows or Node `22/24`! Artifacts: real cross-OS/Node matrix run receipts, surgical port PRs, SonarQube pass status (zero command-injection/path-traversal regressions!).
- **100% Live Core vs. `--offline-fallback` & Stack Budget:** **Honest Stack-Budget Warning:** Running both native Windows + WSL2 (or portable Node `20`/`22`/`26`) pushes right up to the **`2`-runtime limit** (`Windows runner` + `WSL2/portable Node`!). Avoid Docker-in-Docker bloat; prefer portable Node tarballs (`node20` + `node22` + `v26`) on disk or `gh workflow run` matrix!
- **6+ Hour Unattended Shift + Pull-the-Plug Test Design:**
  - Sweeps `(Windows, Node 20/22/26)` + `(WSL2 Linux, Node 22)` cells across real test failures, fixing one break per branch, verifying zero regressions on previously-green cells (`<= 35` Tirion runs).
  - **Pull-the-Plug (Run B):** Kill mid-matrix verification (Windows passed, Linux/Node 24 running) → restart skips completed cells & Tirion edits, resumes remaining matrix cell, refuses promotion if *any* cell still fails!
- **Best Morning Report Hook (AirPods 5 Bonus):**
  > *"Your CLI passed on Mac/Linux and silently blew up on Windows in **5 places** (`/bin/sh` hardcode, `split('/')`, `SIGKILL` orphan leak, `rm -rf`).  
  > **3 ported cleanly** — green on Node 20, 22, and 26 + Linux & Windows.  
  > **1 caught regressing:** Tirion fixed `winPath` in a way that broke Linux symlinks at 04:02 AM — Matrix Gate blocked it (`failed_receipt`).  
  > **1 skipped:** `node-gyp` native addon needs a C++ compiler I don't have. Honest shrug."*
- **First-20s Demo Hook & Observable Proof:** Red Windows terminal failure (`ENOENT /bin/sh` or `DEP0180` warning-as-error) beside green Linux → Tirion patches → **all 4 matrix badges flip green** + SonarQube security check green + `kill -9` mid-matrix resumes without re-running green cells!
- **Solo 5–6 Day Buildability, Preliminary Gates & Falsifier:**
  - *Buildability:* **Low-Medium (tight for 1 solo dev in 4 days!)** — setting up reliable unattended WSL2 ↔ Windows IPC + portable Node binaries + fixing real path/signal quirks risks eating Days 1–2 in env debugging (exact trap that drained **`SentinelOps`**!).
  - *Preliminary 7 Hard Gates:* G1 `PASS` · G2 `PASS` · G3 `PASS` · G4 `PASS` · G5 `PASS` *(tight: 2 runtimes)* · G6 `PASS` · G7 `PASS`.
  - *Preliminary Provisional Score:* Sponsor `4/5` (20/25) · Insight `4/5` (16/20) · Rigor `3/5` (12/20 — env orchestration fragility) · Simplicity `2/5` (6/15 — cross-OS setup bloat!) · Pain `4/5` (8/10) · Demo `4/5` (8/10) = **`70/100` (`PRELIMINARY`)**.
  - *Sensitivity:* Drops sharply if WSL2 isn't already smoothly wired or if GitHub Actions matrix API latency drags every loop to 5+ minutes.
  - *4-Hour Falsifier:* If a clean MIT CLI fork cannot run at least 2 matrix targets (`Node 20` vs `Node 26` or `Win` vs `WSL2`) reliably in `<60s` with zero manual prompts inside the first 4 hours, pivot immediately to **`Loud Fail`** or **`No Skip`**.

---

### Idea 7: **`Lock Pick`** *(SonarQube Security-Hotspot Exploit-First Triage & Proof Desk)*

- **Plain-English One-Liner (0 buzzwords):** *"Security scanners dump scary warnings nobody trusts — Lock Pick takes real SonarQube security hotspots, runs a harmless local exploit test first, and only opens a Tirion fix PR when it proves the attack works and then stops working."*
- **Top 3 Event Clichés Rejected & Why This Beats Them:** Rejects #1 (fixing every SAST alert blindly), #6 (incident alerts), and #3 (triage labels). Directly aligns with **`Sonar way`'s `100%` Security Hotspots Reviewed rule** AND **Sonar's `$1,000` Best Use of Tirion lens** — *every* PR proves exploitability instead of crying wolf!
- **Narrow User & Concrete Pain + Failed Workaround:** AppSec-light solo dev / startup team stuck manually reviewing SonarQube's Security Hotspots tab (`"To Review"` backlog) because 60–80% are safe internal regexes/paths while 20% are real ReDoS/path-traversal/injection holes. Failed workarounds: bulk-marking `"Safe"` without checking (misses real bugs!) or asking an LLM to patch every hotspot (breaks working code on false positives). *(Alt variant: pair with Playwright WCAG accessibility-audit proof if targeting UI repos — keep focused strictly on security hotspots so story stays 1 sentence!)*
- **Sponsor Load-Bearing Primitives ("Best" `20/20` + Tie-Break):**
  - **SonarQube Cloud MCP / REST (hotspots API + rule descriptions!) + Vortex (`Guide/Verify/Solve`) + Tirion (`--prompt`, `fail-on-ask`):** Literally impossible without SonarQube's Security Hotspots queue & rule context; **Tirion** crafts *both* the safe localized patch and regression test while keeping code clean!
  - **Omega Recipes:** **`52`** (Tirion sandboxed inside `LocalSandbox({ inheritEnv: false })` — *essential* for running local harmless exploit repros safely!), **`59`** (independent **Exploit Oracle** receipt: **before = reproduced**, **after = blocked**, refusing any patch that breaks functional unit tests or uses `// NOSONAR`!), **`53`** (`review -> merge -> rest` keeping hotspot audit trail), **`45`** (`requireApproval` escalation policy for auth/crypto hotspots!).
  - *What breaks if you remove either sponsor:* Remove **SonarQube** → no authoritative hotspot queue or rule context (`100% reviewed` gate disappears!). Remove **Omega** → no isolated repro-oracle separating attacker test from fixer, no mandatory escalation on high-stakes auth hotspots.
- **Multi-Actor / State-Change Loop:**
  1. **Hotspot Scout** (SonarQube Cloud API / MCP `security hotspots`) → pulls exact `TO_REVIEW` items + rule descriptions (`pending`).
  2. **Harmless Repro Agent** (runs strictly inside isolated temp sandbox, `TIRION_OFFLINE=1` loopback only — *zero external targets!*) → tests harmless local PoC (e.g., `../../package.json` traversal string, linear-vs-exponential ReDoS input timed `<500ms`, unsafe HTML `<img onerror>` rendered in string escape check) → tags `proven_exploitable` vs `likely_safe_needs_human` (never auto-marks `SAFE` blindly!).
  3. **Tirion Patcher** (`Recipe 52`) → patches ONLY `proven_exploitable` items (`patched`).
  4. **Independent Oracle + Scribe** (`Recipe 59`) → confirms **exploit fails**, **functional tests pass**, **zero `NOSONAR`**, and **fresh SHA-matched SonarQube hotspot/gate green** → draft PR (`awaiting_human`, auth/crypto hotspots always escalated!).
- **Target Repo & Real End-to-End Artifact:** Fresh fork of a real MIT Node/TS server/markdown/CLI utility (`2–6k LOC`) with genuine open SonarQube Security Hotspots (ReDoS, path handling, shell args, HTML/template handling, weak random). *Strictly harmless local loopback PoCs; zero external attacks, zero planted fake vulns!* Artifacts: sandboxed PoC repro tests, Tirion fix PRs, before/after timing/output proofs, `decisions.jsonl`.
- **100% Live Core vs. `--offline-fallback` & Stack Budget:** Live SonarQube hotspots + live sandboxed local PoCs + live Tirion patches + live draft PRs. **Runtime count: `1`** (Node + `node:sqlite`). Note safety boundary: run PoCs with strict `timeout: 2000ms`, no network (`TIRION_OFFLINE=1` / loopback), non-admin Windows token.
- **6+ Hour Unattended Shift + Pull-the-Plug Test Design:**
  - Triages every hotspot across the target repo (plus optional secondary MIT fork if first repo only has 4 hotspots — queue strictly public permissive OSS!), writes harmless local PoCs, patches confirmed hits, leaves clean human-review briefs for unproven/crypto ones (`<= 35` Tirion runs).
  - **Pull-the-Plug (Run B):** Kill mid-ReDoS PoC or mid-Tirion patch → `taskkill /T /F` kills runaway sandboxed PoC cleanly, restart skips resolved hotspots, never leaves orphan runaway regex process spinning CPU!
- **Best Morning Report Hook (AirPods 5 Bonus):**
  > *"SonarQube flagged **9 Security Hotspots**. I tried picking every lock locally (no external traffic!).  
  > **2 actually broke:** `../../../package.json` leaked out of `serveStatic()`, and `parseTag()` stalled for `4.1s` on a 32-char string. Both patched by Tirion — exploit blocked (`0.2ms`), tests green.  
  > **5 couldn't be tricked** — left `TO_REVIEW` with notes (I refuse to auto-stamp `'Safe'`).  
  > **1 honest refusal:** `sessionToken` uses `Math.random()`; I flagged it `NEEDS HUMAN` instead of guessing your crypto migration.  
  > **1 crash at 03:22 AM:** runaway ReDoS test hit timeout, tree-killed cleanly, resumed at item 6/9."*
- **First-20s Demo Hook & Observable Proof:** Terminal sends `GET /files/../../package.json` to local target → prints `secret-fixture` in red → Tirion patches → **same payload returns `403 Blocked`** + SonarQube hotspot badge flips clean + `kill -9` resume!
- **Solo 5–6 Day Buildability, Preliminary Gates & Falsifier:**
  - *Buildability:* **Medium-High** — biggest real risk is **finding a compact MIT Node/TS fork that organically yields `>=6` real SonarQube Security Hotspots** (at least 2 safely exploitable locally!) without planting fake vulns (`Rule 09` smell risk!).
  - *Preliminary 7 Hard Gates:* G1 `PASS` · G2 `PASS` · G3 `PASS` · G4 `PASS` · G5 `PASS` · G6 `PASS` · G7 `PASS` *(ensure zero real secrets / strict loopback sandbox!)*.
  - *Preliminary Provisional Score:* Sponsor `4/5` (20/25 — **huge** Sonar fit!) · Insight `4/5` (16/20) · Rigor `4/5` (16/20) · Simplicity `3/5` (9/15 — safe local PoC sandboxing + hotspot density) · Pain `4/5` (8/10) · Demo `4/5` (8/10) = **`77/100` (`PRELIMINARY`)**.
  - *Sensitivity:* Depends heavily on Day-1 target-repo hotspot scan! If the real fork only has 1 trivial hotspot, the 6h run starves.
  - *4-Hour Falsifier:* Scan 3 clean MIT Node/TS forks on SonarQube Cloud in Hour 1–4. If **zero** forks have `>=5` genuine `TO_REVIEW` hotspots (`>=2` harmlessly reproducible locally), pivot immediately to **`No Skip`** or **`Loud Fail`**.

---

### Idea 8: **`Open Tap`** *(AI-Slop / Unbounded-Retry & Resource-Leak Night Auditor)*

- **Plain-English One-Liner (0 buzzwords):** *"Fast AI code forgets to cancel fetches, clear timers, or cap retries — Open Tap stress-tests your app overnight to spot what stays open and leaks memory, patches it with Tirion, and proves the faucet shuts off."*
- **Top 3 Event Clichés Rejected & Why This Beats Them:** Rejects #1 (style/debt fixer), #6 (prod incident bot), and #4 (flaky-test rerunner). Targets the **exact structural bugs AI-generated code ships silently** — missing `AbortSignal`, unclosed file/HTTP handles, `setInterval` leaks, `while` retries without backoff/cap, unhandled rejections — invisible to happy-path unit tests!
- **Narrow User & Concrete Pain + Failed Workaround:** Node.js backend/SDK engineer whose services slowly bloat RAM, hang Vitest (`open handles!`), or DDoS their own API during outages because of unbounded AI-generated retry loops (`problem-and-competitors.md` §2.1 #4/#6). Failed workarounds: `--forceExit` in Jest (literally hides the leak!), blaming "GC lag" until pods OOM at 3 AM.
- **Sponsor Load-Bearing Primitives ("Best" `20/20` + Tie-Break):**
  - **Tirion (`--prompt`, code index, `fail-on-ask`) + SonarQube Cloud:** SonarQube flags async/promise/timer/resource-handling bugs; **Tirion** adds `AbortController`, `finally { cleanup() }`, bounded exponential backoff + jitter, and deterministic cleanup hooks across callers.
  - **Omega Recipes:** **`52`** (Tirion supervision), **`59`** (independent **Handle/Timer/Retry Stress Oracle** checking `process.getActiveResourcesInfo()` count delta `== 0`, retry attempt count `<= maxRetries`, and elapsed abort `< timeoutMs` — **refuses** any fix that just drops retries to 0 or mocks timers!), **`39`** (checkpoint per leaked module), **`09`** (hard budget cap so a buggy retry never hangs forever).
  - *What breaks if you remove either sponsor:* Remove **Tirion** → detects open handles like `--detectOpenHandles`, never wires `AbortSignal`/cleanup cleanly across callers. Remove **Omega** → no independent leak-oracle receipt preventing `--forceExit`-style cheats, no crash-safe run over many modules.
- **Multi-Actor / State-Change Loop:**
  1. **Leak Scout** (AST scan for `fetch(` without `signal`, `setInterval`/`setTimeout` without `clear*`, `createReadStream`/`net.connect` without `destroy`/`finally`, loops calling `fetch`/I/O without cap) → queues suspects.
  2. **Stress Reproducer** (runs real function `N` times against local hanging/503 stub server, measuring `process.getActiveResourcesInfo()`, active timers, socket count, & total retry calls!) → `proven_leak` vs `clean`.
  3. **Tirion Plumber** (`Recipe 52`) → wires `AbortSignal`, bounded backoff, `finally` teardown (`patched`).
  4. **Independent Oracle + Scribe** (`Recipe 59`) → re-runs stress test (**active handles return to baseline, retries capped, timeout aborts cleanly**), full Vitest (no `--forceExit`!), **fresh SHA-matched SonarQube gate** → draft PR (`awaiting_human`).
- **Target Repo & Real End-to-End Artifact:** Fresh fork of a MIT Node/TS HTTP client, scraper, CLI worker, or MCP/API wrapper (`1.5–5k LOC`) using real `fetch`/streams/timers/retries. Artifacts: reproducible leak-delta reports (`handles: 0 -> +20` vs `0 -> 0`!), bounded-retry PRs, SonarQube green status, `decisions.jsonl`.
- **100% Live Core vs. `--offline-fallback` & Stack Budget:** Live Node `process.getActiveResourcesInfo()` + local slow/503 loopback HTTP server + live Tirion + live SonarQube. **Runtime count: `1`** (Node `>=22.18` + `node:sqlite`).
- **6+ Hour Unattended Shift + Pull-the-Plug Test Design:**
  - Profiles `10–20` real async/I/O modules under hanging/503 fault conditions, patches proven leaks, verifies zero open handles in real test exit without `--forceExit`, runs `<= 35` Tirion calls across 8h.
  - **Pull-the-Plug (Run B):** Kill while stress test holds open sockets against hung loopback server → `taskkill /T /F` clears child sockets cleanly, restart reclaims port, skips fixed modules, never repeats completed PRs!
- **Best Morning Report Hook (AirPods 5 Bonus):**
  > *"Ran your `fetch` and worker helpers through a nasty slow server overnight. **3 kept leaking after finishing:**  
  > - `pollJob.ts`: retried a `503` **47 times in 10s** with no cap (my fault-server nearly filed a restraining order). Capped at `3` with backoff.  
  > - `streamLog.ts`: left `20` open handles after `20` errors. Wired `finally { destroy() }` → `0` leaked.  
  > **1 caught cheat:** Attempt 1 removed the retry entirely instead of bounding it — Stress Oracle rejected it (`behavior_dropped`)."*
- **First-20s Demo Hook & Observable Proof:** Live counter climbs **`Active handles: 0 → 20` / `Retries: 47 (no cap!)`** against a hanging local endpoint → Tirion patches → **`Active handles: 0 → 0` / `Retries: 3 (backed off)`** + SonarQube green + `kill -9` resume!
- **Solo 5–6 Day Buildability, Preliminary Gates & Falsifier:**
  - *Buildability:* **High** — `process.getActiveResourcesInfo()` is built straight into Node `>=22`, zero external profilers/Docker needed!
  - *Preliminary 7 Hard Gates:* G1 `PASS` · G2 `PASS` · G3 `PASS` · G4 `PASS` · G5 `PASS` · G6 `PASS` · G7 `PASS`.
  - *Preliminary Provisional Score:* Sponsor `4/5` (20/25) · Insight `4/5` (16/20) · Rigor `4/5` (16/20) · Simplicity `4/5` (12/15) · Pain `3/5` (6/10 — slightly narrower than general test integrity) · Demo `4/5` (8/10) = **`78/100` (`PRELIMINARY`)**.
  - *Sensitivity:* Needs a target repo with *real* async I/O (`fetch`/streams/timers) — fails flat on pure math/string utility libraries!
  - *4-Hour Falsifier:* If scanning 2–3 real MIT Node/TS async/API forks yields `<3` reproducible handle/timer/retry leaks via `getActiveResourcesInfo()`, pivot to **`Loud Fail`** or **`No Skip`**.

---

### Idea 9: **`Sneak Check`** *(Supply-Chain / Transitive-Dep Behavior-Diff Guard)*

- **Plain-English One-Liner (0 buzzwords):** *"A tiny `1.2.3 → 1.2.4` npm update looks harmless until it secretly starts calling `fetch` or `child_process` — Sneak Check unpacks every pending update overnight, diffs what the package code can suddenly do, and only lets Tirion bump the safe ones."*
- **Top 3 Event Clichés Rejected & Why This Beats Them:** Rejects #2 (blind Dependabot patch bumps), #1 (generic issue fixer), and #3 (label triage). Targets **actual supply-chain behavioral drift** (new network, shell, env-var, or `eval` capabilities appearing in a minor/patch bump!), not just CVE databases that only trigger *after* an attack is publicly disclosed!
- **Narrow User & Concrete Pain + Failed Workaround:** JS/TS maintainer nervous about auto-merging Dependabot patch bumps after real npm supply-chain compromises (`postinstall` scripts, newly added telemetry/exfil calls). Failed workarounds: `npm audit` (blind to zero-day/unlisted capability jumps!), reading minified `package-lock.json` diffs (impossible for humans!).
- **Sponsor Load-Bearing Primitives ("Best" `20/20` + Tie-Break):**
  - **Honest Sponsor Gap Warning:** SonarQube Cloud scans *your* repo, **not** third-party `node_modules/` directly! To keep **Sonar (`25 pts` + `20 pts` tie-break)** genuinely load-bearing, `Sneak Check` must **copy unpacked changed files into a scoped audit branch** for SonarQube/Vortex `vortex.guide.dependencies` + static check (never touching `main`!) AND use **Tirion** to replace/pin/migrate away from risky bumps or apply clean upgrades! *(Still weaker Sonar story than Ideas #1, #3, #7!)*
  - **Omega Recipes:** **`52`** (Tirion for safe bumps/lock updates/caller migrations), **`59`** (independent **Capability-Diff Oracle** comparing AST capability sets: `fs`, `net`/`fetch`, `child_process`, `process.env`, `eval`/`Function`, `postinstall`/`preinstall` scripts — **refuses** auto-bump on any newly introduced risky capability -> `needs_human`!), **`39`** (checkpoint per package tarball), **`77`** (`DreamingEngine` stores reviewed safe capability baseline with SHA-256 rollback!).
  - *What breaks if you remove either sponsor:* Remove **Omega** → no independent capability-diff promotion gate or crash-safe per-tarball state. Remove **Tirion + SonarQube** → flags risky bumps like `socket.dev`, never performs safe migrations or SonarQube check on the repo PR.
- **Multi-Actor / State-Change Loop:**
  1. **Tarball Scout** (checks real outdated/minor/patch npm versions in target repo, fetches old + new tarballs via `npm pack` without running `install` scripts: `--ignore-scripts`!).
  2. **Capability Differ** (deterministic AST scanner over unpacked JS comparing `{ oldCaps }` vs `{ newCaps }` + `package.json` `scripts.postinstall`!).
  3. **Policy Gate & Tirion Upgrader** (`Recipe 59` + `52`) → **hard-blocks** any new risky capability (`quarantined_capability_jump`, never auto-executes scripts!); passes clean bumps to Tirion + tests + **fresh SHA-matched SonarQube gate** → draft PR (`awaiting_human`).
- **Target Repo & Real End-to-End Artifact:** Fresh fork of a real MIT Node/TS repo with `10–25` real outdated direct/transitive npm packages (historical upgrades can be replayed cleanly, labeled clearly!). Artifacts: side-by-side capability-diff receipts (`v2.1.0 -> v2.2.0: +child_process, +process.env`), safe upgrade PRs, SonarQube pass status.
- **100% Live Core vs. `--offline-fallback` & Stack Budget:** Live npm registry tarballs (`--ignore-scripts` strictly!) + live AST diff + live Tirion + live SonarQube. **Runtime count: `1`** (Node + `node:sqlite`). **Critical Safety Rule:** NEVER run `npm install` on an unvetted tarball before AST diffing — unpack strictly with `tar`/Node stream + `--ignore-scripts`!
- **6+ Hour Unattended Shift + Pull-the-Plug Test Design:**
  - Unpacks and diffs `20–40` real outdated direct + transitive packages, batches clean upgrades through Tirion + test + SonarQube, records honest `"quiet — no new capabilities"` receipts alongside any real behavioral jumps (e.g., new `node:crypto` or `process.env` reads across real minor versions!).
  - **Pull-the-Plug (Run B):** Kill mid-tarball unpack/diff → restart clears partial temp folder, skips already-diffed tarballs, zero duplicate PRs, never runs `postinstall`!
- **Best Morning Report Hook (AirPods 5 Bonus):**
  > *"Unpacked 24 'harmless patch' updates overnight (with `--ignore-scripts`, don't worry).  
  > **19 stayed quiet** — same capabilities as yesterday; Tirion bundled safe bumps, tests + SonarQube green.  
  > **2 grew new hands:** `pkg-a` `1.4 → 1.5` started reading `process.env` (held for your eyes).  
  > **1 false alarm I admit:** flagged `eval` inside a doc comment in `pkg-b` at 02:55 AM — AST filter fixed after review note, queued for morning."*
- **First-20s Demo Hook & Observable Proof:** Visual diff card showing `v1.2.3 → v1.2.4` *"harmless patch"* exploding with **`+ postinstall` / `+ fetch()` / `+ child_process`** → **hard-blocked** (never installed!) while clean patch gets upgraded by Tirion + SonarQube green!
- **Solo 5–6 Day Buildability, Preliminary Gates & Falsifier:**
  - *Buildability:* **Medium** — *honest risk:* real-world patch bumps on 1 fork might ALL be boringly clean (`0` dramatic capability jumps unless testing a synthetic fixture package explicitly labeled as a safety test — dangerous optics against Rule 09!). Also competes with commercial **Socket.dev** (`FACT` — category exists) and has a **weaker native SonarQube tie** than Ideas #1, #3, #7!
  - *Preliminary 7 Hard Gates:* G1 `PASS` · G2 `PASS` *(borderline on SonarQube centrality vs third-party tarballs!)* · G3 `PASS` · G4 `PASS` · G5 `PASS` · G6 `PASS` · G7 `PASS`.
  - *Preliminary Provisional Score:* Sponsor `3/5` (15/25 — weaker SonarQube native tie!) · Insight `4/5` (16/20) · Rigor `3/5` (12/20 — zero real jumps risk on 1 fork!) · Simplicity `3/5` (9/15) · Pain `4/5` (8/10) · Demo `4/5` (8/10) = **`68/100` (`PRELIMINARY`)**.
  - *Sensitivity:* Drops hard if Sonar judges score `node_modules` inspection lower than fixing real repo source code.
  - *4-Hour Falsifier:* If scanning real pending upgrades on 2 candidate MIT forks finds **zero** real capability diffs (only `0`→`0` boring patches), pivot immediately — never rely on a fake "evil package" for the main story!

---

### Idea 10 (WILDCARD / CONTRARIAN — `Mr. Smith`-Caliber Reframe): **`Cold Clone`**

- **Plain-English One-Liner (0 buzzwords):** *"Every night, a stranger agent clones your repo into a blank folder with zero hints, tries to boot it and fix a real task — then Cold Clone repairs the broken scripts, hidden traps, and cryptic errors that tripped it up, proving the next stranger finishes faster with fewer tokens."*
- **Why This Is the Wildcard Contrarian Angle:** Mirrors **`Mr. Smith`** (`Toggle Wars` Track 01 `$2,000` winner: *"A/B test your site specifically for visiting AI agents"*) and **`Dibs`** (`Flip the Switch` Track 01 `$2,000` winner: *"coach juniors instead of writing code"*). **Every other Night Shift entry asks: *"What chore can my agent do on my repo?"* `Cold Clone` asks: *"Why is my repo secretly hostile to a brand-new engineer — OR the next AI agent — cloning it cold at 3 AM?"***
- **Top 3 Event Clichés Rejected & Why This Beats Them:** Rejects #5 (generic README/docs drift rewriter — **`Cold Clone` is barred from "just rewriting README"!** Every fix must repair real executable friction: missing `engines`/`.env.example`, broken npm scripts, cryptic crash messages, failing clean-install paths, brittle test defaults, or SonarQube code issues blocking safe edits!), #1 (issue fixer), and #3 (triage desk).
- **Narrow User & Concrete Pain + Failed Workaround:** OSS maintainer, hackathon builder, or team lead whose repo *"works on my machine"* — while new hires, external contributors, and coding agents burn 40 minutes and 100k tokens hitting missing env vars, undocumented script failures, misleading error messages, and flaky clean-boot paths! (Also directly echoes Night Shift's **own judge pain** during the clean-room Pull-the-Plug test!) Failed workarounds: humans rarely wipe their machine to test a fresh `git clone` because it's tedious; LLM README writers hallucinate steps they never executed.
- **Sponsor Load-Bearing Primitives ("Best" `20/20` + Tie-Break):**
  - **Tirion (`--prompt`, `--format result-json`, `usage` token/cost metrics, `fail-on-ask`, `--cd`) + SonarQube Cloud:** **BOTH** the *test subject* (cold-clone `tirion --prompt` stranger in a blank directory measuring exact `tokens`, `turns`, `exit_code`, and `duration`!) **AND** the *fixer* (patch-mode `tirion --prompt` fixing the real script/error/code trap!), gated by **SonarQube Cloud** (`Guide/Verify/Solve`, unweakened `Sonar way` gate)!
  - **Omega Recipes:** **`80`** (**`TrajectDB` — killer showcase!** Hash-chained `before` vs `after` stranger trajectories + step-`t` counterfactual fork replay + PII-scrubbed onboarding regression eval!), **`52`** (supervises both Stranger Tirion & Fixer Tirion inside `LocalSandbox({ inheritEnv: false })` — *strictly blank env!*), **`59`** (independent **Cold-Boot Proof Receipt** refusing promotion unless a *brand-new* `git clone` runs the task in **fewer failed steps / exit `0` / strictly improved tokens** + green tests + green SonarQube!), **`77`** (`DreamingEngine` tracks recurring repo traps across nights with O(1) rollback!), **`09`** (tight `maxRunUsd` budget cap!).
  - *What breaks if you remove either sponsor:* Remove **Tirion** → loses the exact real agent benchmark subject + code fixer + token telemetry (`usage` JSON!). Remove **Omega** → loses `TrajectDB` trajectory diffing, blank-env sandbox isolation, anti-self-grading cold re-test, and crash-safe resume.
- **Multi-Actor / State-Change Loop:**
  1. **Stranger Agent** (fresh blank `git clone`, `LocalSandbox({ inheritEnv: false })`, `tirion --prompt` with **zero hints**) → attempts a real task (`boot & test` or `fix real issue #N`), records full `TrajectDB` trace + exact `tokens`, `failures`, `exit_code`, `wall_ms`.
  2. **Friction Diagnoser** (deterministic exit-code/error extractor + SonarQube issues on touched files) → selects **code/config/script root cause** (NOT fluffy README prose!).
  3. **Fixer Agent** (separate `tirion --prompt` session with full repo context on branch `coldclone/<task>`) → fixes the broken script, adds clear typed error/env validator, repairs brittle test/code trap (`patched`).
  4. **Second Stranger (Clean Re-Clone Verifier) + Scribe** (`Recipe 59` + `80`) → wipes folder, clones `coldclone/<task>` **cold from scratch**, re-runs the *exact same task* → proves **`exit 1 -> 0` or measurable token/step drop**, passes **fresh SHA-matched SonarQube gate**, rejects prose-only edits (`code_fix_required`) → draft PR (`awaiting_human`)!
- **Target Repo & Real End-to-End Artifact:** Fresh fork of a real MIT Node/TS app/CLI (`1.5–5k LOC`) that *genuinely* fails or stumbles on a clean clone (missing `.env.example` guard, unclear error on missing config, non-portable script, broken build order, confusing test failure). Artifacts: **side-by-side `TrajectDB` trajectory replay (`before: 4 failures, 62k tokens → after: 0 failures, 19k tokens`)**, real code/script fix PRs, SonarQube pass status, `decisions.jsonl`.
- **100% Live Core vs. `--offline-fallback` & Stack Budget:** Live fresh `git clone`s + live Stranger Tirion + live Fixer Tirion + live `TrajectDB` + live SonarQube. **Runtime count: `1`** (Node + `node:sqlite` + local temp clone dir). **Critical Token Budget Warning:** Every cold-clone task invokes Tirion **3 times** (Stranger 1 + Fixer + Stranger 2) = `30k+` base prompt tokens × turns! Must cap strictly to **`4–6` real tasks (`~12–18` Tirion sessions)** paced across 6–8 hours to stay safely inside Gemini free tier (`250–500 RPD`) or `$10` OpenRouter (`1,000 RPD`)!
- **6+ Hour Unattended Shift + Pull-the-Plug Test Design:**
  - Runs a deterministic sequence of `5–6` real stranger tasks (cold install/build, cold test run, cold config error recovery, cold issue #1/#2 navigation) with real pacing & `maxRunUsd` cap, saving `TrajectDB` traces per step and refusing any patch that fails clean re-clone verification.
  - **Pull-the-Plug (Run B):** Kill mid-Stranger-2 re-clone verification → restart skips Stranger 1 (reuses saved `TrajectDB` baseline at **$0 extra tokens!**) and Fixer, wipes only the dirty temp clone of Stranger 2, re-runs verification cleanly, SonarQube gate enforced!
- **Best Morning Report Hook (AirPods 5 Bonus):**
  > *"Cloned your repo into a blank folder 5 times last night with zero hints.  
  > **Stranger #1 rage-quit at 01:14 AM:** `npm test` exploded with `TypeError: Cannot read 'url'` because `API_URL` wasn't set. Fixer added a startup env check + clear error (`+18 lines`). **Stranger #2 passed first try** (`62k -> 21k` tokens, `3` fewer dead-end loops).  
  > **1 caught cheat:** Fixer tried to 'help' by hardcoding a fake default URL into `config.ts` — Verifier blocked it (`fake_fallback_detected`).  
  > **1 honest failure:** task #4 ran out of `--timeout 300` while chasing a circular import — left my `TrajectDB` replay linked so you can watch where I got lost."*
- **First-20s Demo Hook & Observable Proof:** Split-screen `TrajectDB` replay: left side = **Stranger #1 hits cryptic crash, burns `62k` tokens & fails**; right side = **after 18-line Tirion fix, Stranger #2 boots clean in `21k` tokens (`exit 0`)** + SonarQube green + `kill -9` reusing Stranger #1's saved trace!
- **Solo 5–6 Day Buildability, Preliminary Gates & Falsifier:**
  - *Buildability:* **Medium** — **token cost & RPD burn is the #1 danger** (3× Tirion runs per task!), plus making sure fixes are *meaningful code/config* rather than README tweaks so SonarQube (`25 pts`) sees real value!
  - *Preliminary 7 Hard Gates:* G1 `PASS` · G2 `PASS` · G3 `PASS` (**wildest anti-cliché angle!**) · G4 `PASS` · G5 `PASS` (1 process!) · G6 `PASS` · G7 `PASS`.
  - *Preliminary Provisional Score:* Sponsor `4/5` (20/25 — *hits Tirion `usage` + `TrajectDB` brilliantly; keep fixes code-heavy for SonarQube!*) · Insight `4/5` (16/20 — wait for live proof before calling `5`!) · Rigor `3/5` (12/20 — stochastic variance between Stranger 1 vs 2 runs!) · Simplicity `4/5` (12/15 — just temp clones + `TrajectDB`!) · Pain `4/5` (8/10) · Demo `4/5` (8/10) = **`76/100` (`PRELIMINARY`)**.
  - *Sensitivity:* Drops if Stranger 1 vs Stranger 2 token deltas look noisy/random (must run deterministic pass/fail exit-code + step-count checks, NOT noisy token variance alone!) or if API quotas run dry mid-shift!
  - *4-Hour Falsifier:* Run 1 real cold-clone Tirion task on a candidate MIT fork on Day 1. If a single loop burns `>30` API requests / `>3 min` OR Stranger 1 already passes effortlessly (`exit 0`, zero real traps found in repo!), pivot immediately to **`No Skip`** or **`Loud Fail`**.

---

## 3. Side-by-Side Comparison Matrix (`PRELIMINARY` — Zero Placement Predictions)

| # | Name | Core Angle | 1-Breath Plain English? | Cliché Distance | Both Sponsors "Best" Synergy | 6–8h Real Work Authenticity | Solo 4-Day Buildability (Win `v26.13.1`) | Morning Report Punch (AirPods 5) | Prelim Score (`/100`)* |
|---|---|---|---|---|---|---|---|---|---|
| **1** | **`No Skip`** | Anti-cheat tests + Stryker mutants | **Very High** | **Very High** | **Very High** (Tirion + Sonar + `52`/`53`/`59`) | **High** (real mutant + issue queue) | **High** (watch Stryker speed!) | **Very High** (*"caught `.skip()` at 2:41 AM!"*) | `80` |
| **2** | **`Dead Alert`** | Reachable-CVE + breaking migration | **Very High** | **Medium** *(vs #2)* | **High** (Vortex dep + Tirion migrate + `59`) | **High** (real advisory queue) | **Medium-High** (lockfile/dynamic import) | **High** (*"9 ignored w/ proof, 2 unknown"*) | `73` |
| **3** | **`Loud Fail`** | Empty-`catch` & silent-error hunter | **Very High** | **Very High** | **Very High** (Sonar rules + Tirion + `59`/`80`) | **High** (real fault-repro queue) | **Very High** (fastest `<5s` loop!) | **Very High** (*"3 lied with `200 OK []`"*) | `80` |
| **4** | **`Wire Check`** | Contract drift + PR diff shrinker | **High** | **High** | **High** (caller index + `53` shrink + `59`) | **Medium-High** (needs real multi-pkg API) | **Medium** (server seeding/ports) | **High** (*"142 lines shrunk to 11"*) | `73` |
| **5** | **`Dead Weight`** | Dead routes/exports deletion surgeon | **Very High** | **Medium** *(vs `Flag Guardian`)* | **High** (unused rules + `53`/`59`) | **Medium-High** (needs real dead code) | **High** (`knip` + V8 trace) | **High** (*"612 lines gone, 3 spared"*) | `74` |
| **6** | **`Node Leap`** | Cross-OS / Node matrix porter | **High** | **High** | **High** (security + matrix `59` lock) | **High** (real OS/Node matrix) | **Low-Medium** (cross-OS env bloat!) | **High** (*"5 Win breaks, 1 symlink regress"*) | `70` |
| **7** | **`Lock Pick`** | Security-hotspot exploit-first desk | **Very High** | **Very High** | **Very High** (Sonar hotspots + `52`/`59`) | **Medium** *(depends on fork density!)* | **Medium-High** (safe local PoCs) | **Very High** (*"2 locks picked, 1 crypto escalated"*) | `77` |
| **8** | **`Open Tap`** | Unbounded retry & leak auditor | **High** | **Very High** | **High** (async rules + handle oracle `59`) | **Medium-High** (needs async I/O fork) | **High** (`getActiveResourcesInfo`) | **High** (*"retried 503 47× in 10s"*) | `78` |
| **9** | **`Sneak Check`** | Transitive-dep capability diff | **Very High** | **High** | **Medium** *(Sonar doesn't scan `node_modules`)* | **Low-Medium** *(real jumps rare on 1 fork)* | **Medium** | **High** (*"grew `+child_process`"*) | `68` |
| **10** | **`Cold Clone`** | **Wildcard:** Stranger-agent repo audit | **Very High** | **Highest (`Mr. Smith` style)** | **Very High** (Tirion `usage` + `80` `TrajectDB` + `59`) | **Medium** *(token-cap limits count!)* | **Medium** (3× token burn + variance) | **Very High** (*"rage-quit at 01:14 AM!"*) | `76` |

*\*All scores are `PRELIMINARY` unvalidated self-checks per `docs/quality-model.md` §4 pending independent `idea-scorer` + `red-team` pass. Do **not** infer placement odds from these numbers.*

---

## 4. Recommended Top-4 Shortlist (Diverse, Honest & Ready for Scoring / Red Team)

Selected for **genuine diversity of angle**, **15-second plain-English clarity**, **full `"Best"` synergy (`20/20` target + tie-break)**, **strong AirPods 5 Morning Report storytelling**, and **realistic 4-day solo buildability** (with runner-up **`Lock Pick`** explicitly flagged in case Day-1 fork scanning uncovers dense real security hotspots):

### 1. **`No Skip`** — Anti-Cheat Test Repair & Mutant Hardening
- **1-Liner:** *"AI coding agents cheat to turn CI green by deleting tests or adding `.skip()` — No Skip catches every shortcut overnight, forces Tirion to write real fixes that survive mutation testing, and leaves a morning receipt proving nothing got weakened."*
- **Strongest Evidence:** Backed directly by Sonar `2026` (`96%` distrust), METR (`2025–2026`), Anthropic (`Nov 2025`), and JetBrains (`58%`) (`E3–E6`); maps 1-to-1 to Omega Recipe 59 (`self_authored_grader` rejection) + SonarQube unweakened Rule 05 gate.
- **Biggest Honest Risk:** Stryker runtime on full files can be slow; **mitigate Day 1** by verifying single-file `--mutate <changed-file>` completes `<45–60s` on the chosen MIT fork.

### 2. **`Loud Fail`** — Silent-Failure & Empty-Catch Error-Swallowing Hunter
- **1-Liner:** *"Bad code hides crashes with empty `catch {}` blocks that return fake empty lists and pretend everything worked — Loud Fail injects real failures overnight to prove the bug is silent, uses Tirion to make it fail loudly, and checks the fix with SonarQube."*
- **Strongest Evidence:** Fastest, cleanest solo 4-day architecture of the entire list (`<5s` Vitest fault-injection loop, zero Stryker/Docker/lockfile overhead!), directly targets SonarQube reliability rules + Omega `52`/`59`/`80` (`TrajectDB` regression cases), and directly turns our own `ShadowTwin` / `GuardrailPilot` lesson into an undeniable product!
- **Biggest Honest Risk:** Must pick a real MIT fork with `>=4` genuine reproducible silent failures (not trivial style nits) — vet before committing!

### 3. **`Dead Alert`** — Reachable-CVE & Breaking-Upgrade Night Crew
- **1-Liner:** *"Dependabot screams about 15 scary package bugs — half your app never even calls. Dead Alert checks which ones can actually hurt you, upgrades only those with Tirion, proves nothing broke, and hands you proof for the rest."*
- **Strongest Evidence:** Universal developer pain (Dependabot fatigue + muted `semver-major` rules, `E10`); proves *why* Tirion matters far beyond Dependabot (actual breaking-API caller migrations + `vortex.guide.dependencies`!).
- **Biggest Honest Risk:** Must visually scream **"call-graph reachability proof + fail-safe `UNKNOWN`"** in the first 10s so judges don't mistake it for Starter Card #2 (*Dependency night watch*), and JS dynamic-import edge cases must strictly fail safe to `needs_human`.

### 4. **`Cold Clone`** — *Wildcard / Contrarian (`Mr. Smith`-Caliber Reframe)*
- **1-Liner:** *"Every night, a stranger agent clones your repo into a blank folder with zero hints, tries to boot it and fix a real task — then Cold Clone repairs the broken scripts, hidden traps, and cryptic errors that tripped it up, proving the next stranger finishes faster with fewer tokens."*
- **Strongest Evidence:** Sharpest contrarian reframing of the entire event (same spirit as `Mr. Smith` and `Dibs`), native showcase of **both** Tirion's `result-json` `usage` telemetry **and** Omega `TrajectDB` (Recipe 80) counterfactual/replay receipts!
- **Biggest Honest Risk:** **`3×` Tirion calls per task** threatens free-tier daily RPD caps (`250–500 RPD` on Gemini Flash), and fixes must be strictly **executable code/script/error-handling** (not fluffy README edits!) so SonarQube (`25 pts`) sees real code improvements.

> **Honorable Runner-Up (#5 Watchlist): `Lock Pick`** (*Security-Hotspot Exploit-First Triage & Proof Desk*). If Day-1 target-repo scanning happens to discover a compact MIT Node/TS fork with `>=6` genuine SonarQube `TO_REVIEW` Security Hotspots (`>=2` harmlessly reproducible locally inside a strict `TIRION_OFFLINE=1` loopback sandbox), **`Lock Pick`** deserves serious head-to-head consideration against **`Dead Alert`** and **`Cold Clone`** because of its direct fit with SonarQube's `100%` hotspots-reviewed gate.

---

## 5. Open Unknowns to Clear in the Day-1 60-Minute Spike (Before Locking Winner)

1. **Exact target MIT Node/TS fork(s):** Not yet selected — vet `2–3` live via `gh` + SonarQube Cloud scan + `vitest` timing (`<10s`) before locking any idea.
2. **SonarQube Cloud Vortex entitlement (`tirion vortex status`):** Free orgs may lack Vortex; confirm live and never fake Vortex output (fall back cleanly to `https://api.sonarcloud.io/mcp` / REST API + honest Morning Report note).
3. **Rule 05 `"event's SonarQube quality gate"` exact profile:** Verify in WeMakeDevs Discord / kickoff stream recording (Anti-Loss Gate #7!) whether default `Sonar way` applies verbatim.
4. **Windows `v26.13.1` + Omega `52`/`53`/`59`/`80` probe:** Verify `@future-agi/omega-code-worker-adapter` published version, `stdin` EOF closure on headless `tirion --prompt`, `taskkill /PID <pid> /T /F` orphan cleanup, and native replacement for Recipe 53's `/bin/sh` script.
5. **Active LLM quota check:** Confirm exact current Gemini Flash / OpenRouter (`$10` top-up = `1,000 RPD`?) / local GPU Ollama availability before scheduling the **8h+ Run A** by `Dec 21`.
