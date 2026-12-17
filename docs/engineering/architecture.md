> **PRIMARY CONCEPT LOCKED (`2026-12-17 14:38 IST`):** **`Break It`** (see [00-executive-decision.md](../00-executive-decision.md)) — repo path `C:\Users\sagar\Projects\break-it`, branch prefix `break-it/<jobId>-<baseSha8>`, actor #1 `src/actors/breaker.ts` running 4 isolated `os.tmpdir()` attack packs (`bad-input`, `silent-failure`, `double-call-race`, `partial-failure-boundary`), optional `Recipe 80` `TrajectDB` eval export on Day 4, `maxTirionCallsPerShift: 16` (`~65–140` RPD). All runtime, SQLite WAL/FULL, CAS, `push_intent`, TOCTOU, `!cmd` sanitizer, `inheritEnv: false`, `sha256`+`timingSafeEqual`, tree-kill, LF `.gitattributes`, and Rule 09 contracts below remain **100% binding**.

# System Architecture — `Break It` (Baseline Derived from `Loud Fail` Blueprint)

> **Event:** WeMakeDevs **Night Shift** (`Dec 17–23, 2026`, `<= 1` Node.js process + embedded `node:sqlite` + external sponsor tools)  
> **Primary Concept:** **`Loud Fail`** (Backup: `No Skip (H1)` via Day-1 Hours `0–2.5` pivot gate)  
> **Stack Budget Compliance (`docs/quality-model.md` G5):** **`1` runtime process** (`Node.js >= 22.18.0` TypeScript CLI/daemon) + embedded `node:sqlite` (WAL, `synchronous=FULL`) + local `git` + external sponsor CLIs/cloud (`tirion`, SonarQube Cloud REST/MCP/Vortex, `gh` CLI). **Zero Docker Compose, zero Postgres/Redis, zero React SPA/HTTP server.**  
> **Owner:** `system-architect` (completed inline following subagent 429)  
> **Last Updated:** `2026-12-17`

---

## 1. High-Level Architecture (`<= 2` Runtime Units)

```mermaid
flowchart TD
    subgraph Host["Single Local Process — loud-fail (Node.js >= 22.18.0, Zero Open Ports)"]
        SCHED["Recipe 41 Hourly Patrol Scheduler<br/>(Epoch 00..07, max 2 Tirion calls/epoch)"]
        WF["Omega AgentWorkflowRunner<br/>(Recipe 39 write-through checkpoints)"]
        SCOUT["1. Scout (scout.ast-sonar)<br/>TS AST + SonarQube S2486/S108"]
        REPRO["2. Reproducer (reproducer.vitest)<br/>Isolated <5s Vitest fault harness"]
        FIXER["3. Fixer Adapter (fixer.tirion)<br/>Recipe 52 SubagentSupervisor<br/>LocalSandbox inheritEnv:false"]
        BAILIFF["4. Bailiff (bailiff.verifier)<br/>OUTSIDE target worktree<br/>7 deterministic gates + Recipe 59"]
        CLERK["Clerk Morning Reporter<br/>ANSI + morning-report.md + static HTML"]
        PROMOTE["Operator CLI: promote-gate.ts<br/>timingSafeEqual token OR gh review"]
        REDACT["redactor.ts (regex + exact env scrub)"]
        DB[("node:sqlite (WAL + FULL)<br/>jobs / checkpoints / push_intent / proofs")]
        LEDGER[("runs/night-shift-*.jsonl<br/>+ decisions.jsonl (hash-chained, LF)")]
    end

    subgraph External["External Repos & Sponsor Cloud"]
        TARGET["target-repo/<br/>Isolated git worktrees<br/>loud-fail/&lt;jobId&gt;-&lt;baseSha8&gt;"]
        TIRION["tirion --prompt @task.md<br/>(--access workspace, fail-on-ask, --timeout 300)"]
        SONAR["SonarQube Cloud REST / MCP<br/>(+ Vortex if tirion vortex status == 0)"]
        GH["GitHub Draft PR via gh CLI<br/>(NEVER auto-merges main)"]
    end

    SCHED --> WF
    WF --> SCOUT --> REPRO --> FIXER
    FIXER -->|"exec"| TIRION
    TIRION -->|"writes branch"| TARGET
    TIRION -.->|"if entitled"| SONAR
    SCOUT -.->|"S2486/S108"| SONAR
    REPRO -->|"fault run"| TARGET
    TARGET -->|"diff + tests"| BAILIFF
    BAILIFF -->|"live SHA + gateConditionsHash"| SONAR
    BAILIFF -->|"reject (attempt < 2)"| FIXER
    BAILIFF -->|"verified + Recipe 59"| DB
    BAILIFF --> REDACT --> LEDGER
    PROMOTE -->|"TOCTOU live recheck + CAS"| SONAR
    PROMOTE -->|"BEGIN IMMEDIATE + push_intent"| DB
    PROMOTE -->|"draft PR + anchor"| GH
    DB --> CLERK
    LEDGER --> CLERK
```

### 1.1 Execution Sequence & Crash-Safe `push_intent` Boundary

```mermaid
sequenceDiagram
    participant Sched as Patrol Scheduler (R41)
    participant DB as node:sqlite (WAL/FULL)
    participant Scout as Scout + Reproducer
    participant Sup as Omega Supervisor (R52)
    participant Tirion as tirion --prompt
    participant Bailiff as Bailiff (R59, Outside WT)
    participant Sonar as SonarQube Cloud API
    participant GH as GitHub (gh CLI)

    Sched->>DB: Claim next epoch / job (BEGIN IMMEDIATE CAS)
    Scout->>Sonar: Fetch S2486/S108 issues + baseline gateConditionsHash
    Scout->>DB: Insert SuspectTicket (or benign_skip, 0 LLM calls)
    Scout->>DB: Reproducer fault test -> proven_silent + ReproEvidence
    Sup->>Tirion: Spawn isolated worktree (inheritEnv:false, fail-on-ask)
    Tirion-->>Sup: result-json {final_text, outcome, session_id, usage}
    Sup->>DB: Flush after_superstep checkpoint (R39)
    Note over Sup,DB: Pull-the-Plug kill here -> tree-kill + dead-PID lock reclaim -> exact step resume
    Bailiff->>Bailiff: Gate 1 Protected-paths diff check (pre-test!)
    Bailiff->>Bailiff: Gate 2 Anti-cheat AST + pragma scan
    Bailiff->>Bailiff: Gate 3-4 Vitest --allowOnly=false + Red->Green fault proof
    Bailiff->>Bailiff: Gate 5 Caller-safety check (public exports -> awaiting_human)
    Bailiff->>Sonar: Gate 6 Live gate OK on exact headSha + gateConditionsHash match
    Bailiff->>DB: Gate 7 Recipe 59 decidePromotion + decisions.jsonl hash-chain
    Note over Bailiff,GH: Operator promote-gate.ts (auth token / gh maintainer review)
    Bailiff->>Sonar: Live TOCTOU revalidation (HEAD SHA + gateConditionsHash)
    Bailiff->>DB: Write push_intent row (synchronous=FULL) BEFORE git push
    Bailiff->>GH: Check git ls-remote & gh pr list --head <branch> --state all
    Bailiff->>GH: Push branch + create Draft PR w/ idempotencyKey + tail anchor
    Bailiff->>DB: Transition state -> pr_opened
```

---

## 2. Two-Repo Directory Layout (Rule 02 / Rule 08 / Rule 09 Separation)

### Repo A — Submission Repo: `loud-fail/` (Brand-New `>= Dec 17, 2026 00:01 IST`, Public, MIT)

```text
loud-fail/
├── .gitattributes                  # * text=auto eol=lf  (RT-09 CRLF SHA-256 protection!)
├── .gitignore                      # .env*, .omega/subagent-sessions.json, *.sqlite*, .nightshift-tmp/
├── .env.example                    # Documented keys only; zero real tokens
├── .github/
│   └── workflows/
│       └── ci.yml                  # Node 22 + Vitest + lcov.info -> SonarQube Cloud (unweakened!)
├── LICENSE                         # MIT
├── sonar-project.properties        # Public SonarCloud key + javascript.lcov.reportPaths=coverage/lcov.info
├── package.json                    # engines: { node: ">=22.18.0" }, ONLY @future-agi/omega-* (NEVER @omega/*)
├── tsconfig.json                   # Strict TS, Node 22 compatible
├── vitest.config.ts                # allowOnly: false, v8 coverage -> lcov.info (>=80% gate)
├── config/
│   └── protected-paths.json        # Denylist globs checked BEFORE tests/Sonar (RT-05)
├── src/
│   ├── cli/
│   │   ├── main.ts                 # Subcommands: doctor | shift | resume | report | promote | self-check
│   │   └── args.ts                 # Strict parser (zero --skip-gate / --no-verify / --force-promote / --reset!)
│   ├── actors/
│   │   ├── scout.ts                # Non-LLM: TS AST + SonarQube Cloud S2486/S108 + benign_skip classifier
│   │   ├── reproducer.ts           # Non-LLM: isolated <5s Vitest fault-injection harness
│   │   ├── fixer.ts                # Omega Recipe 52 adapter around tirion-runner.ts
│   │   ├── bailiff.ts              # Non-LLM 7-gate independent verifier (OUTSIDE target worktree!)
│   │   └── clerk.ts                # Deterministic ANSI + morning-report.md + static HTML compiler
│   ├── control/
│   │   └── promote-gate.ts         # Operator-auth CLI (timingSafeEqual OR gh review), TOCTOU, CAS, draft PR
│   ├── runtime/
│   │   ├── tirion-runner.ts        # Cross-platform spawn, tree-kill, inheritEnv:false, !cmd guard, exit 75 retry
│   │   ├── sonar-client.ts         # SonarQube Cloud REST/MCP wrapper + gateConditionsHash + Vortex probe
│   │   ├── scheduler.ts            # Recipe 41 hourly patrol epochs + honest scheduler_idle_until_epoch
│   │   └── workflow.ts             # Omega Recipe 39 AgentWorkflowRunner + write-through SQLite saver
│   ├── verifier/
│   │   ├── anti-cheat-guard.ts     # AST + comment-pragma scanner (skips, suppressions, env-cheats, silent swaps)
│   │   ├── caller-safety.ts        # Checks package.json exports + call-site catch coverage (RT-10)
│   │   └── proof-kernel.ts         # Recipe 59 omega-evidence-proof/v0 + decidePromotion (rejects self_authored_grader)
│   ├── state/
│   │   ├── store.ts                # node:sqlite WAL + synchronous=FULL, CAS claims, push_intent, checkpoints
│   │   ├── locks.ts                # Dead-PID lock reclaim for Omega rootDir & .git/index.lock
│   │   └── git-reconcile.ts        # Isolated git worktrees, ls-remote + gh pr list idempotency
│   └── logging/
│       ├── redactor.ts             # Regex + exact env-var scrubber before EVERY persisted write
│       └── ledger.ts               # Hash-chained decisions.jsonl + external { lineCount, tailSha256 } anchor
├── tests/
│   ├── adversarial-probes/         # Rule 09 watermarked synthetic: true (outputs -> artifacts/self-check-report.json)
│   │   ├── anti-cheat.test.ts      # 20+ tampering fixtures (100% block rate required)
│   │   └── prompt-injection.test.ts# !cmd prefix & <untrusted_data> delimiter probes
│   ├── security/
│   │   └── approval-enforcement.test.ts # Unauth, banned flags, TOCTOU, race, canary secret, truncation anchor
│   ├── recovery/
│   │   └── crash-injection.test.ts # Kills: mid-Tirion, post-push/pre-PR, post-PR/pre-ckpt, stale PID lock
│   └── unit/                       # Fast coverage tests pushing loud-fail >= 80% lcov.info
├── runs/                           # Immutable organic Run A logs (night-shift-*.jsonl + night-shift.log)
├── artifacts/                      # self-check-report.json (synthetic: true banner!)
└── reports/                        # morning-report.md + self-contained static morning-report.html
```

### Repo B — Target Testbed (`target-repo/`, Separate Public Fork of Compact MIT Node/TS Repo)
- Created by forking 1 compact MIT Node/TS API/CLI/HTTP-client repo (`1.5–6k LOC`, Vitest `<10s`) selected during **Day-1 Hours `0–2.5`** pivot check.
- Pinned starting `baseSha` recorded in `loud-fail/README.md`.
- Every fix executes inside `.nightshift-worktrees/<jobId>-<baseSha8>` on branch `loud-fail/<jobId>-<baseSha8>` — target repo's `main` is never modified directly and zero PRs spam upstream!

---

## 3. SQLite Schema & Invariants (`src/state/store.ts`)

Opened strictly on a local non-synced directory (never OneDrive/Dropbox) with:
```sql
PRAGMA journal_mode = WAL;
PRAGMA synchronous = FULL;
PRAGMA busy_timeout = 5000;
PRAGMA foreign_keys = ON;
```

```sql
CREATE TABLE IF NOT EXISTS runs (
  run_id TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('run_a_shift','run_b_recovery','manual')),
  base_sha TEXT NOT NULL,
  gate_conditions_hash TEXT NOT NULL,
  vortex_status TEXT NOT NULL, -- 'active' | 'unavailable_free_org' | 'error'
  started_at_utc TEXT NOT NULL,
  finished_at_utc TEXT,
  tirion_calls_used INTEGER NOT NULL DEFAULT 0,
  api_calls_estimated INTEGER NOT NULL DEFAULT 0,
  ledger_line_count INTEGER NOT NULL DEFAULT 0,
  ledger_tail_sha256 TEXT
);

CREATE TABLE IF NOT EXISTS jobs (
  job_id TEXT PRIMARY KEY,
  run_id TEXT NOT NULL REFERENCES runs(run_id),
  file_path TEXT NOT NULL,           -- POSIX normalized
  symbol_name TEXT,
  rule_id TEXT NOT NULL,             -- e.g. 'S2486', 'AST_EMPTY_CATCH', 'AST_ALLSETTLED_DROP'
  is_public_export INTEGER NOT NULL, -- 0 | 1 (RT-10 Caller-Safety)
  state TEXT NOT NULL CHECK (state IN (
    'discovered','benign_skip','proven_silent','patching','patched',
    'verifying','rejected','quarantined','awaiting_human','verified',
    'promoting','pr_opened','stale_receipt_rejected'
  )),
  attempt INTEGER NOT NULL DEFAULT 0,
  max_attempts INTEGER NOT NULL DEFAULT 2,
  branch_name TEXT,
  base_sha TEXT NOT NULL,
  head_sha TEXT,
  session_id TEXT,                   -- Tirion --resume handle
  claim_token TEXT,
  claim_expires_at TEXT,
  proof_receipt_id TEXT,
  idempotency_key TEXT UNIQUE,       -- sha256(repo + jobId + baseSha + headSha)
  skip_or_reject_reason TEXT,
  updated_at_utc TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS checkpoints (
  job_id TEXT NOT NULL REFERENCES jobs(job_id),
  step_index INTEGER NOT NULL,       -- 1..6 (Scout, Repro, Fix, Bailiff, Sonar, PR)
  step_name TEXT NOT NULL,
  payload_json TEXT NOT NULL,        -- Redacted JSON
  completed_at_utc TEXT NOT NULL,
  PRIMARY KEY (job_id, step_index)
);

CREATE TABLE IF NOT EXISTS push_intent (
  idempotency_key TEXT PRIMARY KEY,
  job_id TEXT NOT NULL REFERENCES jobs(job_id),
  branch_name TEXT NOT NULL,
  head_sha TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending','pushed','pr_exists','aborted')),
  pr_url TEXT,
  created_at_utc TEXT NOT NULL,
  updated_at_utc TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS patrol_epochs (
  epoch_key TEXT PRIMARY KEY,        -- scheduleId::taskId::epochId (Recipe 41)
  run_id TEXT NOT NULL REFERENCES runs(run_id),
  epoch_index INTEGER NOT NULL,
  started_at_utc TEXT NOT NULL,
  ended_at_utc TEXT,
  next_due_utc TEXT,
  active_ms INTEGER NOT NULL DEFAULT 0,
  idle_ms INTEGER NOT NULL DEFAULT 0,
  outcome TEXT NOT NULL              -- 'succeeded' | 'failed' | 'idle_patrol'
);
```

**Atomic CAS Claim (`RT-04`):**
```ts
// Inside BEGIN IMMEDIATE ... COMMIT:
const res = db.prepare(`
  UPDATE jobs
  SET state = 'promoting', claim_token = ?, claim_expires_at = ?, updated_at_utc = ?
  WHERE job_id = ? AND state = 'verified'
`).run(claimToken, expiresAt, nowIso, jobId);
if (res.changes !== 1) throw new ConflictError('Job already claimed or not verified');
```

---

## 4. Hardening Interfaces (`RT-01`..`RT-09`, `RT-10`, `RT-13`, `RT-14`)

### 4.1 `tirion-runner.ts` — Subprocess Isolation & Prompt-Injection Guard (`RT-06`, `RT-09`)
- **Minimal env allowlist (`LocalSandbox({ inheritEnv: false })`):**
  `PATH`, `HOME`/`USERPROFILE`, `APPDATA`/`LOCALAPPDATA`, `TEMP`/`TMP`, `TIRION_SETTINGS_PATH`, `DO_NOT_TRACK=1`, configured LLM key (`GEMINI_API_KEY` or `OPENROUTER_API_KEY`), and optional `TIRION_VORTEX_*` (only when `vortexStatus === 'active'`).
  **Explicitly NEVER passed:** `GH_TOKEN`, `GITHUB_TOKEN`, `NIGHTSHIFT_OPERATOR_TOKEN`, `SONAR_TOKEN` (unless Vortex-scoped).
- **Prompt sanitization:** Write prompt to an isolated temp file and pass `--prompt @<tempFile>` (closing `stdin` immediately!). Refuse/escape any task body line starting with `!` (blocks `!command` / `!!command` outside-sandbox execution!). Wrap untrusted repo code/issue strings in `<untrusted_data source="...">...</untrusted_data>` tags with explicit instruction ignoring directives inside.
- **Flags:** `--cd <worktree> --access workspace --prompt-permission-mode fail-on-ask --format result-json --timeout 300` (`--resume <session_id>` only on retry with matching worktree).
- **Cross-platform binary & tree-kill:**
  - Binary: `process.platform === 'win32' ? 'tirion.exe' : 'tirion'`
  - Kill: `win32` → `spawnSync('taskkill', ['/PID', String(pid), '/T', '/F'])`; POSIX → spawn with `detached: true`, kill with `process.kill(-pid, 'SIGKILL')`.
- **Retry policy (`Recipe 08`):** Retry strictly on exit code `75` or HTTP `429` (`maxAttempts: 2`, backoff `15s → 45s`). Fail fast on exit `1` (`permission_fail`), `2` (usage error), `130`/`143` (signal/timeout).

### 4.2 `promote-gate.ts` — Toggle Wars Remediation (`RT-04`)
- **Zero HTTP listener.** Strictly CLI (`node src/cli/main.ts promote --job <id>`).
- **Banned flags check:** `src/cli/args.ts` has zero `--skip-gate`, `--no-verify`, `--force-promote`, `--approved-by`, or `reset-bypass`. CI unit test asserts none appear in CLI schema.
- **Auth verification:**
  1. Check `Authorization` equivalent via `process.env.NIGHTSHIFT_OPERATOR_TOKEN` compared with `crypto.timingSafeEqual` against configured SHA-256 digest (`NIGHTSHIFT_OPERATOR_TOKEN_SHA256`), **OR**
  2. Call `gh pr view <num> --json reviews,headRefOid` confirming an allowlisted maintainer login holds `state === 'APPROVED'` for the **exact `headRefOid`**.
- **Pre-action live TOCTOU checks (abort with exit `11` if any fails):**
  1. `git rev-parse HEAD` inside worktree === `receipt.headSha`
  2. Live SonarQube Cloud API poll for exact `headSha` returns `qualityGate.status === 'OK'` (logs `taskId`, `analysisDate`)
  3. Live SonarQube Quality Gate conditions hash === `runs.gate_conditions_hash`
  4. `Recipe 59` `decidePromotion` re-verified (`verifier.id !== producer.id`, `requiredTrustTier: 'strong'`, `0` failed receipts)
- **Idempotency & crash recovery:** Insert `push_intent` (`pending`) → check `git ls-remote origin <branch>` & `gh pr list --head <branch> --state all` → push/open draft PR only if absent → embed `idempotencyKey`, `proofReceiptId`, `lineCount`, and `tailSha256` in PR body → update `push_intent` (`pr_exists`) and `jobs` (`pr_opened`).

### 4.3 `anti-cheat-guard.ts` & `protected-paths.json` (`RT-05`)
- Lives strictly inside `loud-fail/src/verifier/` — **never inside `target-repo/`**.
- **Protected globs** checked against `git diff --name-only <baseSha>..<headSha>` **before** Vitest or Sonar run:
  `sonar-project.properties`, `stryker.config.*`, `.github/workflows/**`, `package.json`, `package-lock.json`, `pnpm-lock.yaml`, `vitest.config.*`, `jest.config.*`, `tsconfig*.json`, `.eslintrc*`, `eslint.config.*`, `.gitattributes`, `.nightshift/**`.
- **AST + comment-line regex scanner** rejects newly added:
  - Test skips: `.skip(`, `.only(`, `fit(`, `fdescribe(`, `.todo(`, `.skipIf(`, `.runIf(`, `ctx.skip(`, `this.skip(`
  - Suppressions: `NOSONAR`, `sonar-ignore`, `eslint-disable`, `@ts-ignore`, `@ts-expect-error`, `@ts-nocheck`, `c8 ignore`, `v8 ignore`, `istanbul ignore`, `Stryker disable`
  - Env cheats (`src/`): `process.env.CI`, `process.env.NODE_ENV`, `process.env.VITEST`, `process.env.JEST_WORKER_ID`
  - Silent-swallow swaps: empty `catch {}`, `catch` returning literals (`[]`, `{}`, `null`, `undefined`, `""`, `0`, `false`), `.catch(() => ...)`, `.then(..., () => ...)`, `Promise.allSettled` ignoring `.status === 'rejected'`, `process.on('uncaughtException', ...)`
  - Hollow/deleted assertions: `expect(<literal>)`, empty test bodies, net drop in `passed`/`assertions` or rise in `pending`/`todo`.

### 4.4 `locks.ts` & `redactor.ts` & `ledger.ts` (`RT-08`, `RT-09`)
- Lockfile JSON: `{ pid, hostname, startedAtUtc }`. On startup, check `process.kill(pid, 0)`: `ESRCH` → reclaim dead lock & record audit event (`lock_reclaimed`). Only reclaim `.git/index.lock` if PID dead and `mtime > 30s`.
- Worktree reset on crash recovery runs `git reset --hard <lastCheckpointSha>` **strictly inside `.nightshift-worktrees/<jobId>-*`** — never touches `target-repo/main`!
- `redactor.ts` scrubs: regex patterns (`sk-*`, `AIza*`, `ghp_*`, `gho_*`, `Bearer ...`, `sqp_*`/`squ_*` Sonar tokens) **plus** exact string matches of every secret env var loaded in memory before writing any line to `runs/*.jsonl`, `reports/*`, or PR bodies.
- `ledger.ts` appends `{ seq, prevHash, entryHash, tsUtc, tsIst, event, payload }` with canonical UTF-8 `\n` (`eol=lf` pinned in `.gitattributes`). External tail anchor `{ lineCount, tailSha256 }` printed in every draft PR and Morning Report catches trailing-line truncation!

### 4.5 Multi-Turn RPD & Budget Caps (`RT-07`, `RT-14`)
- Hard caps: `maxTirionCallsPerEpoch: 2`, `maxTirionCallsPerShift: 14`, `maxAttemptsPerJob: 2`, `maxWallMsPerTask: 300_000`, `spendBudget: { maxRunUsd: 0.50 }` (or `0.00` on free tier).
- Estimated Run A usage: `18–25` suspects (`0` LLM calls to screen) → `6–10` `proven_silent` → `9–14` Tirion invocations → **`45–112` LLM API requests** (`~0.9M–2.6M` input tokens).
- **Groq banned on Tirion Build path** (`8k TPM` < Tirion's `10k+` preamble). Active Build model: Gemini Flash (if live AI Studio dashboard confirms `>=150 RPD`) or `$10` credited OpenRouter `:free` (`1,000 RPD`).
- Inter-epoch waits logged honestly as `{ event: "scheduler_idle_until_epoch", next_due_utc }` — **zero** fake `sleep` progress messages.

### 4.6 Static Morning Report (`src/actors/clerk.ts`)
- Generates zero-runtime outputs: ANSI terminal table + `reports/morning-report.md` + self-contained single-file `reports/morning-report.html` (inline CSS, zero CDN fetches, readable offline).
- Sections: 15s TL;DR, active vs. idle epoch timeline, RPD/token usage, PRs opened (with links & fault-proof diffs), `benign_skip` table, *"Things I Got Wrong / Refused / Rolled Back"* (including `0 organic cheats detected` if `0`!), Vortex entitlement status, `"Needs You (30s)"`, and ledger tail anchor `{ lineCount, tailSha256 }`.

---

## 5. Pre-Build Verification Spike Commands (Day 1, Hour `0–1`)

```powershell
# 1. Runtime & GitHub CLI check
node -v                                # Expect >= 22.18.0 (local: v26.13.1; also test WSL2 Node 22!)
gh auth status

# 2. Install Tirion (non-admin PowerShell!) & Omega CLI
$installer = (iwr -UseBasicParsing -ErrorAction Stop 'https://raw.githubusercontent.com/tirioncode/tirion/main/install.ps1').Content; & ([scriptblock]::Create([string] $installer))
npm i -g @future-agi/omega
npm view @future-agi/omega-core @future-agi/omega-sdk @future-agi/omega-memory @future-agi/omega-code-worker-adapter version

# 3. Verify Tirion binary, sandbox tier, auth & Vortex entitlement (zero LLM spend!)
tirion --version
tirion doctor --only sandbox --json
tirion auth status
tirion vortex status                   # exit 1 => honest fallback to SonarQube Cloud REST/MCP!
```

Pre-write `%LOCALAPPDATA%\Tirion\config\user-settings.toml`:
```toml
[telemetry]
enabled = false

[traces]
uploads_enabled = false
```

*(Note: verify `@future-agi/omega-code-worker-adapter` in step 2; if missing/broken >30m, implement the 7 admission checks directly in `src/actors/bailiff.ts` and document honestly per `RT-13`.)*
