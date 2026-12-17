# Break It — Build Status & Remaining Manual Steps

Generated `2026-12-17` after end-to-end build, CLI installs, candidate repo scan, and verification.

## Completed Today (Verified)
- Installed **Tirion `0.5.0.983`** (SonarSource Authenticode-verified, MXC process container sandbox: `ok`, `warnings=0`, `failures=0`).
- Pre-wrote `%LOCALAPPDATA%\Tirion\config\user-settings.toml` (`telemetry.enabled = false`, `traces.uploads_enabled = false`) so headless runs cannot hang on trace-upload prompts.
- Installed **`@future-agi/omega@1.4.2`** globally and installed `@future-agi/omega-core`, `@future-agi/omega-sdk`, `@future-agi/omega-memory`, and `@future-agi/omega-code-worker-adapter` at **`1.4.2`** (zero `@omega/*` packages).
- Built the complete single-process Node.js `>=22.18.0` TypeScript codebase (`src/`):
  - `src/state/store.ts` (`node:sqlite` WAL + `synchronous=FULL` + `BEGIN IMMEDIATE` CAS + `push_intent`)
  - `src/state/locks.ts` & `src/state/git-reconcile.ts` (dead-PID lock reclaim, isolated worktrees, `ls-remote`/`gh pr list` idempotency)
  - `src/logging/redactor.ts` & `src/logging/ledger.ts` (secret scrubber + LF SHA-256 chain + tail anchor)
  - `src/actors/breaker.ts` (4 deterministic Picky-Judge Attack Packs + `benign_skip` + Vitest repro generator)
  - `src/runtime/tirion-runner.ts` (Omega `Recipe 52` `CommandSubagentRunner` + `SubagentSupervisor` + `LocalSandbox`, `!cmd` guard, `<untrusted_data>`, cross-platform tree-kill, exit `75` retry)
  - `src/actors/fixer.ts`, `src/actors/bailiff.ts`, `src/verifier/anti-cheat-guard.ts`, `src/verifier/caller-safety.ts`, `src/verifier/proof-kernel.ts` (`Recipe 59` + `Recipe 80` `TrajectDB` eval export)
  - `src/control/promote-gate.ts` (SHA-256 + `timingSafeEqual` / `gh` review, TOCTOU, CAS, zero bypass flags)
  - `src/runtime/scheduler.ts` (`Recipe 41` honest hourly epochs), `src/runtime/workflow.ts` (Omega-validated crash-safe pipeline), `src/actors/clerk.ts` (Nightly Judge Roast ANSI/MD/HTML), `src/self-check/runner.ts`, `src/cli/main.ts`
- Scanned 4 candidate MIT TS repos (`0` LLM calls):
  - **`bilalimamoglu/sift`**: **59 suspects (55 actionable, 4 benign_skip)** — hits **all 4 attack packs** (`bad-input=35`, `silent-failure=13`, `double-call-race=3`, `partial-failure-boundary=8`).
  - **`productdevbook/misina`**: **67 suspects (61 actionable, 6 benign_skip)** (`bad-input=21`, `silent-failure=28`, `double-call-race=18`, `partial-failure-boundary=0`).
  - `kuitos/axios-extensions`: 5 suspects. `privatenumber/type-flag`: 0 suspects.

## Manual Steps Required From You (Credentials / External Accounts / Event Rules)
1. **LLM API key** (do **not** use Groq free tier for Tirion Build):
   - Set `GEMINI_API_KEY` (verify live AI Studio RPD `>= 150`) **or** `OPENROUTER_API_KEY` (recommended `$10` top-up for `1,000 RPD` `:free` headroom), and run `tirion auth login` / `tirion auth set <provider>` if desired.
2. **SonarQube Cloud (Rule 05):**
   - Import `https://github.com/sagarrathi16/break-it` into **SonarQube Cloud** (public project, **do NOT weaken `Sonar way` gate**).
   - Update `sonar-project.properties` (`sonar.projectKey`, `sonar.organization`).
   - Add `SONAR_TOKEN` to GitHub repo Secrets (`Actions`) so `.github/workflows/ci.yml` uploads `coverage/lcov.info` and passes `main`.
   - Set `SONAR_ORG`, `SONAR_PROJECT_KEY`, `SONAR_TOKEN` in local `.env`.
   - *(Optional)* Once connected, re-run `tirion vortex status` to check whether your org offers Vortex (if disabled/exit `1`, keep honest REST fallback).
3. **Target testbed fork:**
   - Fork **`bilalimamoglu/sift`** (recommended, all 4 packs hit) or **`productdevbook/misina`** into your GitHub account, clone locally, install deps, record `TARGET_REPO_PATH`, `TARGET_REPO_SLUG`, and pinned `baseSha` in `.env` and `README.md`.
4. **Operator promote token:**
   - Generate a random token locally, store only its SHA-256 hex digest in `NIGHTSHIFT_OPERATOR_TOKEN_SHA256` (never commit the token itself!).
5. **Mandatory Night Shift deliverables (cannot be faked or skipped):**
   - **Rule 06 (`>= 6h` continuous unattended Run A):** Once keys & fork are set, run `node dist/cli/main.js shift --repo <fork> --run-id run-a-dec17 --epochs 8 --max-tirion-calls 16` with sleep/hibernate disabled and zero manual prompt answers (target `8h+`, immutable log saved under `runs/`).
   - **Rule 07 (`<= 3:00` video + pull-the-plug test + feedback form):** Record a separate **Run B** live force-kill + resume clip, show SonarQube Cloud live + `runs/` timestamps + Nightly Judge Roast, verify `<= 2:55`, submit the WeMakeDevs Tirion + Omega feedback form.
   - **WSL2 Node 22 smoke test** (before final submit): install Node 22 LTS inside your existing `Ubuntu-24.04` WSL2 distro and verify `npm ci`, `npm test`, and LF `verifyChain()`.
   - **Bonuses:** Star `https://github.com/future-agi/omega`, post public X (`@SonarSource`, `@FutureAGI_`, `@WeMakeDevs`) & LinkedIn (`Sonar`, `Future AGI`, `WeMakeDevs`) threads with real Run A numbers only.
