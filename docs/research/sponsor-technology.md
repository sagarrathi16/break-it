# Sponsor & Technology Analysis — WeMakeDevs "Night Shift" Hackathon

> **Event:** WeMakeDevs "Night Shift" Hackathon (`Dec 17–23, 2026`, `$5,000` cash/swag pool) — Sponsors: **Sonar** (`Tirion`, `Sonar Vortex`, `SonarQube Cloud` / MCP) & **Future AGI** (`Omega`).
> **Local Environment Verified:** Windows `x86_64` · Node `v26.13.1` (`>= 22.18.0`) · `gh` CLI installed · `tirion`, `@future-agi/omega`, and `ollama` **not yet installed**.
> **Access Date:** `2026-12-17`
> **Evidence Tagging:** `FACT` (directly verified in cached primary docs or live search of official docs) · `INFERENCE` (logical deduction from cited `FACT`s) · `ASSUMPTION` (needs Day-1 verification before building).

---

## Executive Summary & Handoff

- **Core Architecture Opportunity:** Combining **Omega (`@future-agi/omega*`)** as the durable, crash-resilient, budget-capped orchestrator and proof/ledger layer with **Tirion CLI (`tirion --prompt`)** as a supervised headless coding worker (Recipe 52 + Recipe 53 + Recipe 59) creates a **genuinely sponsor-indispensable** overnight engineering system. Removing either sponsor breaks the core: without Omega you lose crash-safe checkpointing, 7-gate delegated worker admission, non-self-graded promotion receipts, and hash-chained replay; without Tirion (+ SonarQube/Vortex) you lose the repo-indexed coding agent and static/agentic quality verification loop. (`INFERENCE`)
- **Top 3 Immediate Traps Found:**
  1. **Package Scope Trap:** Omega's monorepo cookbook snippets import internal workspace aliases (`@omega/core`, `@omega/memory`, `@omega/code-worker-adapter`, `@omega/gateway`). **Published npm packages are strictly under `@future-agi/`** (`@future-agi/omega`, `@future-agi/omega-core`, `@future-agi/omega-sdk`, `@future-agi/omega-memory`, `@future-agi/omega-code-worker-adapter`, `@future-agi/omega-gateway`). Installing `@omega/*` is wrong. (`FACT`)
  2. **Tirion Context vs. Free-Tier TPM Trap:** Tirion's initial requests run **"well over 10,000 tokens before your first word"**. Groq's free tier caps text models at **~8,000 TPM**, so Groq free tier will immediately `429`/fail as Tirion's Build model even though it works well for tiny Omega routing/triage calls. (`FACT` + `INFERENCE`)
  3. **Sonar Vortex Entitlement + Windows Subprocess Traps:** Vortex requires a SonarQube Cloud org/Server that *offers Vortex* (Enterprise / entitled annual Team tier per Sonar docs) — otherwise Tirion silently skips Vortex (`tirion vortex status` exits `1`). On Windows, `child.kill("SIGKILL")` does not kill grandchild processes spawned by `tirion-sandbox-spawner.exe`, Recipe 53's reference script uses POSIX `/bin/sh`, and Recipe 52 passes `task` on `stdin` with `inheritEnv: false`. (`FACT` + `INFERENCE`)
- **Exact Output Path:** `C:\Users\sagar\Projects\hackathon-agent-orchestrator\workspace\hackathons\wemakedevs-nightshift\research\sponsor-technology.md`

---

## 1. Sponsor Incentives & Load-Bearing Capability Matrix

| Sponsor | What They Are Trying to Prove at Night Shift | Signature Load-Bearing Primitives (Hard to Fake / Replace) | Cosmetic Integration to Reject |
|---|---|---|---|
| **Sonar** (`Tirion` + `Vortex` + `SonarQube Cloud` / MCP) | That an autonomous coding agent running overnight can write real fixes *while being guided, verified, and repaired* by deterministic static/agentic SonarQube analysis and code-index token savings. (`INFERENCE`, aligned with `https://www.wemakedevs.org/` Night Shift description & `https://tirioncode.com/docs/`) | 1. Headless `tirion --prompt` with `--format result-json`/`jsonl`, `--resume`, `--timeout`, `--prompt-permission-mode fail-on-ask`<br>2. Built-in **code index** (answers at `file:line`, cost/savings tracking)<br>3. **Sonar Vortex** 3-phase loop (`Guide` → `Verify` → `Solve`) on changed files<br>4. **SonarQube MCP Server** (`https://api.sonarcloud.io/mcp`) for quality gates, issues, hotspots, and rule context<br>5. Shell sandbox (`tirion-sandbox-spawner.exe`) + `TIRION_OFFLINE=1` | Running `tirion` once manually in a terminal or pasting static Sonar JSON without invoking Tirion headlessly or reading real SonarQube findings. |
| **Future AGI** (`Omega`) | That multi-agent overnight systems stay durable, bounded in spend, safe against self-grading, auditable across crashes, and recoverable without repeating side effects or double-billing. (`INFERENCE`, aligned with `https://futureagi.com/docs/omega` & cookbook) | 1. **`CommandSubagentRunner` + `SubagentSupervisor` + `FileSubagentSessionStore`** supervising `tirion --prompt` with cancel & replay comparison (Recipe 52)<br>2. **7-Gate Delegated Worker Admission** + `patch-release-gate` (Recipe 53)<br>3. **Independent Proof Receipts + Promotion Kernel** refusing self-graded / weak-only verdicts on a hash-chained ledger (Recipe 59)<br>4. **Crash-Safe Checkpointing / Governed Process Recovery** (`after_superstep` + draft reuse, Recipes 39 & 44)<br>5. **`spendBudget: { maxRunUsd }` + `modelRouter` 429/503 failover** (Recipes 08 & 09)<br>6. **Optional high-signal polish:** `DreamingEngine` SHA-256 rollback (Recipe 77) & `TrajectDB` step-`t` counterfactual fork replay (Recipe 80) | Using `createOmega()` as a thin `openai` chat wrapper or calling `echo` model stubs in the primary demo path. |

> **Anti-Loss Memory Alignment (`HACKATHON_LOSS_MEMORY.md` §5):** To avoid repeating `GuardrailPilot` (`16/20`, unauthenticated `/approve`, `/reset` bypass, no TOCTOU revalidation) and `SentinelOps` (hardcoded decisions), the overnight system MUST produce **real external artifacts** (real git commits/diff/draft PR via `gh`, real SonarQube/Vortex findings, real `omega proof` + `promotion/decisions.jsonl`), pass the **15-second plain-English pitch test**, enforce **independent verification + live revalidation before merge/promotion**, and never ship empty stats or synthetic-only presets. (`INFERENCE`)

---

## 2. Sonar: Tirion CLI, Sonar Vortex & SonarQube Cloud Integration

### 2.1 Verified Windows Install & Binary Verification
- **Supported Systems (`FACT`):** Windows `x86_64`, and `ARM64` on Windows 11+; macOS Apple Silicon (12+); Linux `x86_64` / `ARM64` (glibc 2.31+). Source: `https://github.com/tirioncode/tirion` & `https://tirioncode.com/reference/getting-started/platforms/` (`tirion_readme.md`, accessed `2026-12-17`).
- **Exact Windows Install Command (`FACT`):** Run in PowerShell opened **without** "Run as administrator":
  ```powershell
  $installer = (iwr -UseBasicParsing -ErrorAction Stop 'https://raw.githubusercontent.com/tirioncode/tirion/main/install.ps1').Content; & ([scriptblock]::Create([string] $installer))
  ```
  Options appended at the end on Windows: `-Help`, `-Version 0.2.0`, `-Uninstall` (and `-Repair` referenced in troubleshooting docs). Source: `https://github.com/tirioncode/tirion` (`tirion_readme.md` L53–L78, accessed `2026-12-17`).
- **Updates (`FACT`):** `tirion update install` in a shell, `/update` in a session, or re-running the installer.
- **License (`FACT`):** Proprietary Preview Offering by SonarSource Sàrl, free of charge (model provider charges still apply when using hosted models). Source: `https://github.com/tirioncode/tirion` (`tirion_readme.md` L207–L210).
- **Signature Verification Caveat on Windows (`FACT`):**
  - The Windows installer checks SonarSource's **Authenticode** signature on `tirion.exe`, `tirion-sandbox-spawner.exe`, and Tirion Desktop Setup.
  - **Note:** On Windows (and macOS without `gpg`/`gpgv`), the installer **does not verify the release manifest's GPG signature** (and `installer/install.ps1` is not listed in any manifest — it is trusted as served at the release tag). Tirion's *own* built-in updater verifies manifest signatures on every platform. Source: `https://github.com/tirioncode/tirion` (`tirion_readme.md` L166–L173).

### 2.2 Exact Headless CLI Flags, Output & Exit Codes
All flags below are directly verified in Tirion Docs → *Scripts and CI* (`https://tirioncode.com/docs/`, cached `tirion_automation.txt`, accessed `2026-12-17`):

| Flag / Command | Exact Verified Behavior (`FACT`) |
|---|---|
| `--prompt "<text>"` / `-p "<text>"` | Non-interactive single-prompt execution; exits when done. **Piped `stdin` is added to the prompt.** Repeat `-p` to queue multiple prompts in one session. `stdout` carries the final answer only; progress & cost go to `stderr`. |
| `--prompt @path` | Sends a file (text, image, or PDF). |
| `-o <file>` | Writes the final answer to a file. |
| `--cd <dir>` | Runs as if started in another folder (critical when invoked by Omega on a target repo/worktree). |
| `--access <level>` | Selects Access preset: `manual` (reads/searches only; edits/shell require approval — refused headless), `workspace` (default: reads/edits/shell/git/builds/tests inside workspace + allowed package registries), `auto` (`workspace` + automated background reviewer blocking risky actions), `full` (no per-call approval cards, bounded by deny rules & shell sandbox). *(Levels cross-verified via `tirioncode.com` search, `2026-12-17`.)* |
| `--mode ask` | Read-only mode: answers and changes nothing (ideal for Planning / Triage / Verification passes!). |
| `--timeout <seconds>` | Caps run duration in seconds; near deadline the agent is instructed to wrap up. Exceeding `--timeout` exits **`143`**. |
| `--prompt-permission-mode fail-on-ask` | Refuses every request that would normally prompt interactively and exits **`1`** (`permission_fail`). Default headless behavior (`allow-and-record`) allows eligible requests once and prints a `permission:` line to `stderr`. |
| `--allow-network` | Required when a headless run needs network access beyond default allowlists (otherwise refused). |
| `--format result-json` | Prints one JSON object to `stdout` when done with: `final_text`, `outcome`, `session_id`, and `usage` (cost/tokens). |
| `--format jsonl` | Prints one JSON event per line as the run progresses (great for live dashboard streaming!). |
| `--resume <session_id>` | Resumes a prior session using `session_id` from `result-json`. |
| `--json` (subcommands) | Every answering subcommand (e.g., `tirion doctor --json`) outputs `{ schema, command, data \| error }`. |
| `tirion ci status` / `tirion ci failures` / `tirion pr watch` | Read-only CI/PR inspection helpers on GitHub Actions / GitLab CI (`pr watch` delegates through `gh` CLI — which is already installed locally!). |
| `tirion auth login --setup` / `providers list` / `auth set <provider>` / `auth status` / `auth remove <PROVIDER>` / `auth logout` | Shell credential management (never prints secret values in `auth status`). |
| `tirion doctor --only sandbox` / `--only network` | Checks Windows sandbox spawner / offline loopback boundary. |

**Headless Exit Codes (`FACT`, `tirion_automation.txt` L136–L157):**
- `0`: Completed
- `1`: Stopped short or failed (e.g., provider error, `permission_fail`, `vortex status` not ready)
- `2`: Malformed command / unknown flag
- `3`: Unknown name (e.g., nonexistent `session_id`)
- `75`: Provider connection lost — **safe to retry** (wire directly into Omega retry policy!)
- `130` / `143`: Cancelled by signal (`--timeout` expiry exits `143`)

**CI / Headless Special Escapes (`FACT`, `tirioncode.com` search):**
- `--prompt '!command'` runs a shell command outside the sandbox; `--prompt '!!command'` also omits it from conversation history. **Do not expose user-controlled strings to `!` prefixes** (command-injection / sandbox-escape risk).

### 2.3 Sonar Vortex (3-Phase Flow) & SonarQube Cloud MCP / API
Verified from Tirion Docs → *SonarQube checks* (`https://tirioncode.com/docs/`, cached `tirion_vortex.txt`, accessed `2026-12-17`):

| Vortex Phase | When It Runs | What Happens (`FACT`) | Granular TOML Toggle |
|---|---|---|---|
| **1. Guide** | Before & while the agent writes | Injects project **coding guidelines** before first edit and **intended architecture** while planning; checks every newly added dependency for **vulnerabilities, malware, and license**. | `vortex.guide.coding_guidelines`<br>`vortex.guide.intended_architecture`<br>`vortex.guide.dependencies` |
| **2. Verify** | When the agent completes the task (and on `/review`) | SonarQube analyzes the **full changed files** (not only changed lines!) against CI-restored context. Pre-existing issues are context, not fix targets. | `vortex.verify.agentic_analysis`<br>`vortex.verify.rule_descriptions` |
| **3. Solve** | Immediately after Verify | The agent fixes issues *its change introduced*, then analysis re-runs until clean. | Master switch: `vortex.enabled` |

- **Interactive Setup (`FACT`):**
  - Terminal: `/config vortex` → choose `SonarQube Cloud` (`eu`, `us`, or custom URL) or `SonarQube Server` → browser sign-in, token, or import SonarQube CLI connection → select org & project.
  - Desktop: `Config` → `Vortex`.
  - Credentials stay in protected OS storage, **never exposed to the agent**.
- **Headless / CI Setup (`FACT`):** `tirion --prompt` **never** opens the setup screen. Either pass in-memory env vars:
  - `TIRION_VORTEX_TOKEN`
  - `TIRION_VORTEX_CLOUD` (`eu` or `us`) + `TIRION_VORTEX_ORGANIZATION` *(OR `TIRION_VORTEX_SERVER_URL` for self-hosted Server)*
  - `TIRION_VORTEX_PROJECT`
  - OR persist once (token read from stdin):
    ```bash
    printf '%s' "$SONAR_TOKEN" | tirion vortex setup --cloud eu --organization acme --project acme_api
    ```
  - **Pre-flight Gate (Zero LLM Spend):** Run `tirion vortex status` — exits `1` when Vortex is not ready.
- **Data Disclosure Note (`FACT`):** Vortex sends the **full contents of changed files** (not just diffs) to the connected SonarQube instance.
- **Critical Entitlement Limitation (`FACT`, Sonar docs via web search `2026-12-17`):**
  - *"Your SonarQube Cloud organization or SonarQube Server must offer Vortex. Where it does not, your prompts go ahead without it."*
  - SonarQube Cloud's Vortex agentic analysis typically requires an entitled **Enterprise or annual Team plan** (not basic free tier). Verify entitlement during the Day-1 spike via `tirion vortex status` — **and never fake Vortex output if unentitled**.
- **SonarQube Cloud MCP Server & REST API Fallback (`FACT`, Sonar docs via web search `2026-12-17`):**
  - Finishing Vortex sign-in automatically registers Sonar's hosted **SonarQube MCP Server** (if no `sonarqube` MCP server is configured yet); otherwise add manually via `/config mcp-servers` → `Add SonarQube`.
  - Hosted cloud MCP endpoint reported by Sonar docs: `https://api.sonarcloud.io/mcp` (also supports local Docker/stdio mode for self-managed Server).
  - MCP tools expose project quality gate status, issues, security hotspots, metrics/coverage, and issue status management — **usable directly from Omega too** (via Recipe 16 `connectAndRegisterMcpServer` or SonarQube Web API) even if Vortex entitlement is unavailable on a free org! (`INFERENCE` — verify exact free-org MCP auth scope on Day 1.)

### 2.4 Telemetry, Traces & Privacy (`user-settings.toml`)
- **Config File Path (`FACT`):** `$TIRION_HOME/config/user-settings.toml` — defaults to `%LOCALAPPDATA%\Tirion\config\user-settings.toml` on Windows (or override via absolute path in `TIRION_SETTINGS_PATH`). Credentials are stored separately at `$TIRION_HOME/auth/provider-credentials.json` (any key typed directly into TOML is stripped on load and never used!).
- **Telemetry (ON by default) (`FACT`):** Counts of sessions/tools/models/features under a random install ID; never holds prompts, answers, file contents/names, repo names, shell commands, or credentials.
- **Session Traces (OFF until approved) (`FACT`):** Full session including prompts, answers, commands, files, and **unmasked images** (text secrets recognized by Tirion are masked). Tirion asks on setup and every launch until answered — **explicitly disable in TOML so headless runs never trigger a prompt!**
- **Recommended Overnight Config (`FACT`):**
  ```toml
  [telemetry]
  enabled = false

  [traces]
  uploads_enabled = false
  ```
- **Env Kill-Switches (`FACT`):** `DO_NOT_TRACK=1` or `TIRION_OFFLINE=1` suppresses telemetry & trace uploads (CI environments also suppress them automatically). `TIRION_OFFLINE=1` locks network strictly to loopback (`localhost`, `127.0.0.1`, `::1`), turns off web search/fetch, browser, hooks, updates, and non-local MCP servers; check via `TIRION_OFFLINE=1 tirion doctor --only network`.

### 2.5 Windows-Specific Caveats for Tirion
1. **Non-Admin PowerShell (`FACT`):** Install specifically from a non-elevated PowerShell window.
2. **Co-located Sandbox Spawner (`FACT`):** `tirion-sandbox-spawner.exe` **must reside directly beside `tirion.exe`** (do not copy only `tirion.exe` onto `PATH`). Missing/misplaced spawner causes Tirion to refuse sandboxed commands until repaired (`-Repair`).
3. **Restricted Token vs. Process Container (`FACT`):** Depending on Windows tier/configuration, Tirion's Windows sandbox uses either a **Restricted Token** (isolates writes, *may leave general reads and network open*) or a **Windows process container / AppContainer + Job Objects** (stronger file/network isolation). Always verify active tier via `tirion doctor --only sandbox` — and keep secrets out of env via Omega's `LocalSandbox({ inheritEnv: false })`!
4. **No Manifest GPG Check on Windows Install (`FACT`):** Noted in §2.1 — Authenticode verifies binaries, updater verifies manifests on self-update.

---

## 3. Future AGI: Omega Packages, CLI & High-Signal Recipes

### 3.1 Exact Verified npm Packages (NEVER `@omega` Scope!)
> **CRITICAL WARNING (`FACT`):** The `future-agi/omega` monorepo cookbook uses internal workspace aliases like `@omega/core`, `@omega/memory`, `@omega/code-worker-adapter`, and `@omega/gateway`. **Never run `npm install @omega/...`!** All published npm packages live strictly under the **`@future-agi/`** scope. Source: `https://futureagi.com/docs/omega` & live npm/docs verification (`2026-12-17`).

| Published npm Package (`@future-agi/*`) | Role | Install Note |
|---|---|---|
| `@future-agi/omega` | CLI (`omega` binary) + local Studio dev/serve tooling | `npm i -g @future-agi/omega` or `npx @future-agi/omega --version` |
| `@future-agi/omega-core` | Core runtime, workflows, `defineHarness`, `CommandSubagentRunner`, `SubagentSupervisor`, `TrajectDB`, `decidePromotion`, `modelRouter`, `spendBudget` | Core app dependency |
| `@future-agi/omega-sdk` | Higher-level TypeScript SDK helpers | App dependency |
| `@future-agi/omega-memory` | Governed multi-scope memory stores, `DreamingEngine`, temporal/erasure/BAR-Mem modules | App dependency |
| `@future-agi/omega-code-worker-adapter` | `createOmegaCodeWorkerAdapterManifest` & 7-gate admission kit (Recipe 53) | Optional — verify exact published version on Day 1 (`ASSUMPTION` until `npm view` run) |
| `@future-agi/omega-gateway` | Messaging gateway (Telegram/Slack/WhatsApp/signed webhooks — **NOT** an LLM router!) | Optional if shipping morning-report webhook/bot |

- **Runtime Baseline (`FACT`):** `"engines": { "node": ">=22.18.0" }` — required for **native TypeScript type stripping** (`omega dev`) and built-in **`node:sqlite`** (zero native addon builds on Windows!). Source: `futureagi.com` docs (`2026-12-17`).
- **Windows Support Tier (`FACT`):** Official CI matrix marks Windows x64 (`windows-latest`) as **Partial** — `subagents-windows` runs in CI but is **non-blocking**. Test every chosen Omega feature on local Windows Node `v26.13.1` on Day 1!

### 3.2 Exact Verified Omega CLI Commands
| Command | Purpose (`FACT`) | Key Flags / Notes |
|---|---|---|
| `omega setup` | Guided first-run provider connection (`~/.omega/connect.json`, `.omega/chat.config.json`) | `--provider`, `--add`, `--force`, `--check`, `--smoke`, `--live`, `--answers`, `--apply` |
| `omega init` | Scaffolds new agent project (`omega.agent.json`, specs, workflows, evals) | `--model <vendor:model\|echo>`, `--sandbox <local\|docker\|none\|auto>`, `--force` |
| `omega worker` | Drains durable queued runs from SQLite store | `--run-store .omega/runs.sqlite`, `--max-runs 10`, `--watch`, `--fail-on-idle`, `--provider echo\|chat-completions\|anthropic`, `--json` (exit `0` ok/idle, `1` `--fail-on-idle`, `2` run failed) |
| `omega durable-task due-run` | Idempotently queues a scheduled epoch (`scheduleId::taskId::epochId`) | `--spec`, `--schedule-file`, `--run-store`, `--input-template`, `--now`, `--force`, `--json` |
| `omega subagent run` / `replay` / `replay-compare --check` | Runs CLI worker under `SubagentSupervisor`, stores session, gates regressions | `--command`, `--arg`, `--task`, `--store`, `--pass-env NAME`, `--inherit-env`, `--max-duration-regression-ms`, `--check`, `--json` |
| `omega agent-mailbox open\|send\|claim\|ack\|deliveries` | Persistent inter-agent delegation & claim-lease mailbox | `--store mailboxes.json`, `--lease-ms`, `--evidence-ref`, `--json` |
| `omega delegated-work interactive-session-save` / `code-worker-admit` / `run --capture-patch` / `review` / `merge` / `rest` / `patch-release-gate` | Full admitted coding-worker lifecycle & receipt trail | `--cwd`, `--capture-patch`, `--redaction-secret`, `--forbidden-substring`, `--pass-env`, `--rollback-ref`, `--learning-artifact-ref`, `--check`, `--json` |
| `omega workers recovery-plan` / `apply-recovery` | Read-only orphan detection (`>5m` default stale) & idempotent redelivery | `--sessions`, `--mailbox-store`, `--session-store`, `--at`, `--stale-after-ms`, `--out`, `--check`, `--json` (`--server` targets hosted Future AGI, not local `omega serve`) |
| `omega proof validate` / `save` / `list` / `get` | Validates & stores `omega-evidence-proof/v0` receipts (`opr-<16hex>`) | `--require-passed` (alias `--check`), `--store <file.json\|.sqlite>`, `--source`, `--tag`, `--passed`, `--json` |
| `omega dev` / `omega serve` | Local Omega Studio UI for inspecting runs/traces | Open-source CLI `omega serve` does **not** serve `omega os promotions` daemon endpoints! |

### 3.3 Exact Verified High-Signal Recipes Beyond the Starter Prompt
All recipes below are verified from cached primary cookbook docs (`omega_cookbook.md`, `omega_r39.md`–`omega_r80.md`, accessed `2026-12-17`). *(Remember: cookbook imports show `@omega/*`; map to `@future-agi/omega-*` in real apps.)*

#### Resilience, Cost & Routing (Foundations)
- **Recipe 08 — `08-router-and-retry` (`FACT`):** Wraps providers with `createRetryingModelProvider` (429 exponential backoff) + `modelRouter` failover on hard outages (`503`) to a backup provider/model. Essential for surviving free-tier 429s over a 6-hour run. *(Verify exact constructor options in installed `@future-agi/omega-core` types on Day 1.)*
- **Recipe 09 — `09-budget-capped-agent` (`FACT`):** Enforces hard dollar caps via `spendBudget: { maxRunUsd }` (plus a shared ledger across multiple runs!). Pre-computes worst-case cost before dispatch, clamps `max_tokens` to remaining funds, and throws `OmegaSpendBudgetExceededError` if nothing fits.
- **Recipe 39 — `39-crash-safe-workflow` (`FACT`):** `defineWorkflow` + `AgentWorkflowRunner` with synchronous write-through `onEvent` saver on `workflow.checkpointed` (`after_superstep`, atomic write-to-`.tmp` + `renameSync`). Process killed mid-step resumes via `runner.resume(wf, { input: checkpoint.state.input }, { checkpoint })` without repeating completed steps. Also uses `tools: []` strict allowlist on writer agents and step-level `retry: { maxAttempts, backoffMs }`.
  - **Key Limits (`FACT`):** Step *in flight* at crash re-runs unless paired with a durable tool journal (use idempotency keys for external effects like PR creation!); **`omega workflow run` CLI saves only when returning**, so use `AgentWorkflowRunner` + custom saver for crash recovery; checkpoints store plain text.
- **Recipe 41 — `41-nightly-scheduled-agent` (`FACT`):** `omega durable-task due-run` + `nightly.schedule.json` (`cadence: "daily" | "hourly" | "weekly" | "interval"`) + `omega worker --run-store .omega/runs.sqlite --max-runs 10 --json`. Epoch key `scheduleId::taskId::epochId` deduplicates double-firings; `lastRunAt` moves forward **only** on `succeeded`.
  - **Key Limits (`FACT`):** Failed epoch retries at most **3 times** before returning `alreadyQueued` (requires `--force`); CLI worker only serves `echo`, `chat-completions`, or `anthropic` and **stubs declared tools** (`status: "stubbed"`). For real tools + Vertex/Gemini/custom providers during overnight shifts, use an **in-process `DurableRunWorker`** (Recipe 40 pattern)!
- **Recipe 44 — `44-crash-recovering-governed-process` (`FACT`):** `defineHarness({ name, rootDir, sandboxOptions: { baseDir }, sandbox: "local" }).start()` persists 4 files under `rootDir`: `process/kernel.snapshot.json`, `memory/events.jsonl` (hash-chained), `artifacts/` (SHA-256 content-addressed), and `promotion/decisions.jsonl`. Use `ctx.recordSpend({ tokens, costUsd })` + `budget: { maxCostUsd, maxTokens, maxWallMs }` and immediately save expensive LLM outputs to `ctx.memory.append(..., { tags: ["draft"] })` so next boot marks orphaned `running` processes `failed` (or uses `heartbeat` + `markStale`) and **reuses the draft at 0 extra tokens**!
  - **Key Limits (`FACT`):** Spend is self-reported (forgot `ctx.recordSpend` = invisible cost); catching `budget_exceeded` hides `error` even though `record.status === "killed"` (always check `record.status`!); `main()` itself is never resumed; one live harness lock per `rootDir`; use `harness.defineAgentProcess(...)`, **not** top-level `defineAgentProcess(...)`.

#### Multi-Agent Coordination, Tirion Supervision & Safety Gates (Differentiators)
- **Recipe 45 — `45-triage-handoff-desk` (`FACT`):** Dynamic multi-agent routing via `omega_handoff` tool with allowlists, `maxHandoffs`, and `handoffPolicies: { requireApproval }` gated by an operator `approveHandoff` callback (sensitive escalations refused until operator approves). *(Exact callback signature marked `ASSUMPTION` until verified in installed SDK types.)*
- **Recipe 46 — `46-planner-solver-verifier-team` (`FACT`):** Fixed-order `defineTeam({ name, agents: [planner, solver, verifier], handoff: "previous" })` yielding `input → agent_1_planner → agent_2_solver → agent_3_verifier → final`. Give `verifier` an **independent deterministic tool** (not just re-reading solver text!).
  - **Key Limits (`FACT`):** `handoff: "previous"` hides original task from later agents (prefer `"input-and-previous"` or explicit `defineWorkflow` templates when tool outputs are needed); **CRITICAL: verifier is advisory only** — a `REJECTED` verdict still exits `status: "succeeded"`! Always wire verdict into a decision gate / Recipe 59 promotion kernel. Also, JSON-copied team graphs strip agent tools unless passed via `options.agents`.
- **Recipe 52 — `52-supervise-cli-subagents` ⭐ (`FACT` — Flagship Tirion Bridge!):**
  - Library: `createShellSubagentProfile({ id, name, command: "tirion", args: ["--prompt", "...", "--format", "result-json", "--access", "workspace", "--prompt-permission-mode", "fail-on-ask", "--timeout", "300"], env: { ... }, timeoutMs })` + `new LocalSandbox({ mode: "local", root, inheritEnv: false })` + `CommandSubagentRunner` + `SubagentSupervisor({ store: new FileSubagentSessionStore(path), supervisorId })`.
  - Lifecycle: `start()` → `wait()` / `cancel(id, reason)` → `sweepStaleSessions()` (needs fixed `supervisorId` across restarts!) → `compareSubagentSessionReplays(baseline, candidate, { maxDurationRegressionMs })`.
  - CLI & Crash Recovery: `omega subagent run` + `omega subagent replay-compare --check` (exits `1` on critical status regression) + `omega agent-mailbox` + `omega delegated-work interactive-session-save` + `omega workers recovery-plan` (read-only) + `omega workers apply-recovery` (idempotent redelivery; **must manually `ack` the original claimed delivery as superseded**).
  - **Key Trap (`FACT`):** `inheritEnv: false` hides parent API keys and `TIRION_VORTEX_TOKEN`! Explicitly pass only the needed env keys via `profile.env` or `--pass-env`. Also note `task` is written to **stdin**, which Tirion appends to `--prompt`.
- **Recipe 53 — `53-delegated-worker-admission` ⭐ (`FACT` — Real Code-Worker Lifecycle!):**
  - Uses `createOmegaCodeWorkerAdapterManifest` (`omega-delegated-worker-adapter-manifest/v0`) + `omega delegated-work code-worker-admit` to run a trial task and score **7 admission gates**: `manifest`, `lane_policy`, `redaction`, `delegated_work_execution`, `worker_pool_receipt`, `worker_pool_eval`, `no_forbidden_substrings` (exits `0` only if `kit.ready === true`).
  - Then executes `run --capture-patch` (records git diff vs `HEAD`, untracked files included!) → lead runs real tests/Sonar checks → `review --check` (`approved` vs `changes_requested`) → `merge --check` (`merged` vs `blocked`) → `rest --check` (archives transcript ref + `--learning-artifact-ref`) → `patch-release-gate --check` (progresses `captured → review_pending → reviewed → merge_pending → merged → consolidated`, exiting `0` **only at `consolidated`**!).
  - **Key Limits (`FACT`):** Admission is **evidence, not a runtime lock** (`run --command` executes whatever you pass — your orchestrator MUST enforce `kit.ready === true`!); `review`/`merge` record statuses you pass and **never execute checks themselves** (missing status = `not_run` = still `approved`!); raw stdout/stderr goes **unredacted** into `.omega/subagent-sessions.json` (`--redaction-secret` only guards manifest & kit result!); `merge` applies nothing in git; `kit.json` fingerprint is an unkeyed hash; **the cookbook script uses `/bin/sh` — must adapt to Windows native executable!**
- **Recipe 59 — `59-proof-receipts-and-promotion-ledger` ⭐ (`FACT` — Directly Fixes Our `GuardrailPilot` Judge Critique!):**
  - `createOmegaEvidenceProofReceipt` (`omega-evidence-proof/v0`, **omit explicit `status`** so it auto-aggregates from checks!) → `omega proof validate --require-passed` → `omega proof save --store proofs.sqlite` (`opr-<16hex>`).
  - `createGroundTruthContract({ subjectKind, requiredTrustTier: "strong", allowedOracleKinds })` + `createGroundTruthReceipt` + `decidePromotion({ subject, producer, receipts, contract, customRules, proofReceiptRefs })`:
    - **Refuses self-graded evidence** (`verifier.id === producer.id` → `reject`, `self_authored_grader`).
    - **Refuses LLM-judge-only evidence** below required trust tier (`weak_only_verification`).
    - **Refuses if ANY receipt failed** (`failed_receipt` — passing tests can never outvote a failed Sonar/security check!).
    - **Sends missing evidence to human** (`needs_human`, `no_receipt`).
    - Supports **additive-only** `customRules` (cannot weaken the 15 built-in rules!).
  - Appends every decision (including refusals!) and `decideRollback` to `createPromotionLedger` (hash-chained JSONL v2; `verifyChain()` catches in-place tampering with `content_hash_mismatch`).
  - **Key Limits (`FACT`):** Proof receipts are **not cryptographically signed** (FNV-1a store fingerprint only); **truncating the newest line** still passes `verifyChain()` (anchor chain length/HEAD externally, e.g., in morning report / git tag!); `proofReceiptRefs` aren't auto-verified by kernel; `omega os promotions` requires Future AGI's hosted daemon (call library functions directly in OSS).

#### Differentiator Memory & Debugging Primitives (Morning-Report Wow Factor)
- **Recipe 77 — `77-dreaming-rollback` (`FACT`):** `DreamingEngine.runDreamCycle` (`omega-memory-dreaming/v1`, 4-phase consolidation evicting unused operational notes & expired lessons from `recordOperationalLesson` with `ttlMs`) + O(1) `rollbackDreamCycle(receipt.dreamId)` proving **byte-exact SHA-256 restoration** via `computeRecordsStateSha256`. Swap `InMemoryMemoryStore` → `FileMemoryStore` for restart persistence. Perfect for **"what the team learned overnight — with 1-click undo if a rule went bad"**.
- **Recipe 80 — `80-trajectdb-replay` (`FACT`):** `createTrajectDB()` (`omega.trajectdb.v1`) records tool/state trajectories on a SHA-256 PCAE hash chain (`verifyTrajectoryIntegrity`), supports **step-`t` counterfactual forks (`forkAtStep`) with zero prefix replays** (`replayedPrefix=0`) against VCR tool caches (`causalLift`), and compiles **PII-scrubbed deterministic regression eval cases** (`compileEvalCase`, `omega.trajectdb.eval-case.v1`). Ideal for turning an overnight failure directly into a morning-report regression test with zero re-spend!

---

## 4. Zero-Cost / Low-Cost Model & API Strategy (6+ Hour Unattended Run)

**Hard Constraint (`FACT`):** Tirion sends **"well over 10,000 tokens before your first word"** (`tirion_local.txt` L142–L147). Therefore, **split model roles** between heavy repo-coding (`Tirion`) and lightweight orchestration/triage (`Omega`).

### 4.1 Provider Free-Tier & Local Comparison (`FACT` — Live Web Search `2026-12-17`)

| Provider / Path | Supported by Tirion (31 Services) | Supported by Omega | Free-Tier Limits (Approx.; Verify Live Dashboard!) | Safe for Tirion (10k+ Prompt)? | Safe for Omega Orchestrator? | Cost / Privacy Risk |
|---|---|---|---|---|---|---|
| **Local Ollama** (`qwen3-coder:latest` or similar) | Yes (`http://localhost:11434/api`, no auth) | Yes (`openai-compatible:<model>`, `OMEGA_LIVE_BASE_URL=http://localhost:11434/v1`) | Unlimited requests / $0 marginal cost; **Ollama asks for `num_ctx = 65536` unless overridden** | **Only with strong GPU VRAM** (CPU offload slows every turn several×!) | **Yes** if hardware handles it | $0, 100% private; verify GPU/RAM before committing! (`ASSUMPTION` — hardware specs unverified) |
| **Google Gemini API** (AI Studio free tier) | Yes (`Google Gemini API`) | Yes (`google:<model>` + `GEMINI_API_KEY`) | ~**5–15 RPM**, **250–500 RPD**, **~250k TPM** (model-dependent; Flash > Pro) | **Yes (with pacing!)** — 250k TPM fits 10k+ prompt easily, though low RPM needs backoff | **Yes** — pair with Recipe 08 backoff | $0; **Google may use free-tier prompts to improve products** (never send private secrets!) |
| **Groq** (free tier) | Yes (`Groq`) | Yes (`groq:<model>` + `GROQ_API_KEY`) | **~30 RPM**, **1,000 RPD**, **~8k TPM / 200k TPD** (org-wide across keys) | **NO (`429` trap!)** — 8k TPM < Tirion's 10k+ base prompt! | **Yes** for small JSON triage/routing/summary calls | $0; fast LPU inference, hits TPM ceiling on big diffs |
| **OpenRouter (`:free`)** | Yes (`OpenRouter`, 1 key many models) | Yes (`openrouter:<model>` + `OPENROUTER_API_KEY`) | **20 RPM** · **50 RPD unfunded** (**1,000 RPD** after $10 lifetime top-up!) | **Yes if $10 credited** (1,000 RPD); **NO** on unfunded 50 RPD for 6h run | **Yes** as fallback tier | $0 unfunded (too small) or $10 one-time credit unlocks 20× RPD |
| **Subscriptions** (ChatGPT / Claude / Copilot / Kimi Code / MiniMax) | Yes (`ChatGPT sign-in`, `Claude plan`, `GitHub Copilot`, etc.) | Partial / depends on vendor API key | Subject to plan rolling windows | **Yes** if already subscribed | Use API key or Tirion-only | Check ToS & rolling cap for unattended overnight loops |

*(Sources: `tirion_providers.txt`, `tirion_local.txt`, `omega_cookbook.md`, live search of `ai.google.dev`, `console.groq.com`, `openrouter.ai`, accessed `2026-12-17`. Exact model quotas rotate frequently — confirm active limits on your dashboard before launching the 6h run!)*

### 4.2 Recommended Zero/Near-Zero Budget Guardrail Stack
1. **Model Routing & Backoff (Recipe 08):** Wrap Omega calls with `createRetryingModelProvider` + `modelRouter` falling back across free providers (e.g., Gemini Flash → OpenRouter `:free` → Groq for compact steps → local Ollama) on `429` / `503` (and retry Tirion automatically on exit code **`75`**!).
2. **Hard Dollar & Token Ceilings (Recipes 09 & 44):**
   - Set `spendBudget: { maxRunUsd: 0.50 }` (or `0.00` on free/local) with a shared ledger file across the entire overnight shift.
   - Set per-process `budget: { maxCostUsd, maxTokens, maxWallMs }` inside `harness.defineAgentProcess`, **and always check `record.status`**, never just `error`.
   - Use **Tirion `--timeout 300`** per coding task so one stuck task never loops for 6 hours burning daily RPD!
3. **Pacing & Work-Cap Design:** Instead of polling an LLM every 30 seconds, run **deterministic triggers first** (git diff, failing test, SonarQube issue API, `tirion vortex status`) and invoke Tirion / LLM **only** when a concrete work item exists — capping e.g. `<= 60` total Tirion invocations across 6 hours so Gemini free tier (`250–500 RPD`) or a `$10`-tier OpenRouter account (`1,000 RPD`) finishes cleanly with headroom. (`INFERENCE`)
4. **Offline Mode (`--offline-fallback` Boundary):** Mirror Omega's own `liveOrScripted()` adapter pattern (`@future-agi/omega-core/testing` or explicit `--offline-fallback` CLI flag) **strictly for unit tests & CI replay**, never for the primary Night Shift run or demo! Ensure keyless unit tests run at `$0`, while the real overnight shift + demo run **live**.

---

## 5. Concrete Architectural Traps & Windows Pitfalls Checklist

| # | Trap / Risk | Severity | Impact During 6h Unattended Shift on Windows | Concrete Mitigation |
|---|---|---|---|---|
| 1 | **`SIGKILL` vs `taskkill /T /F` (Orphan Grandchildren)** | High | Node's `child.kill("SIGKILL")` on Windows calls `TerminateProcess` on the direct child PID only — grandchild processes (`tirion-sandbox-spawner.exe`, `cmd.exe`, test runners, dev servers) leak and hold file locks across the 6h run. (`INFERENCE` from Win32 semantics + Omega `SIGKILL` docs) | On cancel/timeout on `process.platform === "win32"`, execute `taskkill /PID <pid> /T /F` (tree kill) alongside `supervisor.cancel()`, and also pass Tirion's native `--timeout <sec>` so it wraps up cleanly first! |
| 2 | **Node `v26.13.1` Compatibility** | High | Local machine is Node `v26.13.1` (`>=22.18.0`). Omega targets `>=22.18.0` and CI `windows-latest` is **Partial / non-blocking**. Potential deprecation/API drift in `node:sqlite` or native TS stripping warnings. (`FACT` + `INFERENCE`) | Run `omega init`, `node:sqlite` store write/read, Recipe 39/44/52/59 minimal probes on `v26.13.1` in Hour 1. Keep `nvm`/Node 22 LTS fallback ready only if a runtime bug surfaces. |
| 3 | **Headless Tirion Interactive Hang** | Critical | Unanswered trace-upload prompt, missing API key (`error: no provider is configured`), or interactive permission request can stall or abort the overnight run. (`FACT`) | Pre-write `%LOCALAPPDATA%\Tirion\config\user-settings.toml` (`[telemetry] enabled = false`, `[traces] uploads_enabled = false`) + set `DO_NOT_TRACK=1` + verify `tirion auth status` + `tirion doctor` + always pass `--prompt`, `--prompt-permission-mode fail-on-ask`, `--access workspace`, `--timeout`. |
| 4 | **`CommandSubagentRunner` `inheritEnv: false` + `stdin` Behavior** | High | Recipe 52 strips parent env vars (hiding `GEMINI_API_KEY`, `TIRION_VORTEX_TOKEN`, `TIRION_SETTINGS_PATH`!) and writes `task` to child `stdin`, which Tirion **appends to `--prompt`**. (`FACT`) | Pass explicit minimal `env` allowlist in `createShellSubagentProfile({ env })` (or `--pass-env`), never `inheritEnv: true` (secret leak!). Test on Day 1 that `stdin` EOF closes cleanly so `tirion --prompt` doesn't block waiting for stdin! |
| 5 | **Recipe 53 POSIX `/bin/sh` Hardcoding** | High | Reference Recipe 53 calls `/bin/sh worker.sh` and `sh greet.sh` — **fails outright on native Windows** (`omega_r53.md` L315: *"Nothing here runs on Windows"*). (`FACT`) | Configure manifest `command` directly to `tirion.exe` (or `process.execPath` wrapping Tirion) with no shell wrapper, and run checks directly via `node` / native binaries. |
| 6 | **Windows Sandbox Spawner & Permission Tier** | Medium | Missing `tirion-sandbox-spawner.exe` blocks all sandboxed commands; Restricted Token mode leaves reads/network open. (`FACT`) | Run `tirion doctor --only sandbox --json` at boot; fail pre-flight if degraded beyond acceptable policy. Do **not** run Tirion from an elevated Admin PowerShell. |
| 7 | **Groq 8k TPM Choking Tirion 10k+ Prompt** | High | Instant `429` loop on turn 1 if Groq free tier is set as Tirion's Build model. (`FACT` + `INFERENCE`) | Use Gemini Flash / credited OpenRouter / local GPU Ollama for Tirion Build; reserve Groq strictly for short Omega triage/classification calls. |
| 8 | **Vortex Free-Org Unentitled Silent Skip** | High | If SonarQube Cloud org lacks Vortex entitlement, Tirion proceeds **without** Vortex checks — silently breaking the Sonar verify claim! (`FACT`) | Gate startup on `tirion vortex status` (exits `1` if unready). If unentitled, integrate SonarQube Cloud **MCP Server / REST API** explicitly and label Vortex status honestly in the morning report (never fabricate Vortex runs!). |
| 9 | **Advisory Team Verifier & Self-Graded Promotion** | High | `defineTeam` (Recipe 46) returns `succeeded` even when verifier says `REJECTED`; `review`/`merge` (Recipe 53) pass if check status is omitted (`not_run`). (`FACT`) | Never rely on LLM text verdict alone! Feed real deterministic test exit codes + SonarQube API/Vortex status into `decidePromotion` (Recipe 59) with `producer.id !== verifier.id`, `requiredTrustTier: "strong"`, and explicit `status` omitted on proof receipts so any failed check fails validation. |
| 10 | **Raw Output Secret Leakage & Ledger Truncation** | Medium | `.omega/subagent-sessions.json` stores **unredacted** stdout/stderr; `verifyChain()` cannot detect dropped trailing lines; `omega proof` receipts are unsigned FNV-1a. (`FACT`) | Scrub/redact before publishing any logs/morning report; record ledger `length` + tail `hash` in the morning report / git tag / PR body; treat `kit.json` and `decisions.jsonl` as read-only outside worker sandbox. |
| 11 | **Omega `LocalSandbox` Symlink / `rootDir` Lock** | Medium | `sandboxOptions.baseDir` refuses symlinked dirs; opening two harnesses on the same `rootDir` throws `invalid_options`. (`FACT`) | Use a concrete non-symlink Windows folder (e.g., `C:\...\nightshift-state\sandboxes`) and single coordinator process owning `rootDir`. |
| 12 | **Single-Shot `omega worker` Provider Limit** | Medium | CLI `omega worker` only supports `echo`, `chat-completions`, `anthropic` and stubs declared tools (`status: "stubbed"`). (`FACT`) | Use an in-process Node coordinator running `DurableRunWorker` / `AgentWorkflowRunner` / `SubagentSupervisor` for real tools, Gemini/OpenRouter, and Tirion spawning. |

---

## 6. Recommended Day-1 60-Minute Integration Spike Plan

Run this **before** locking feature scope or writing product code (strictly after Gate E approval if writing repo product code):

1. **Min 0–15 — Install & Pre-Flight Tools (Windows non-admin PowerShell):**
   - Install Tirion via the exact `install.ps1` command (§2.1); verify `tirion --version`, `tirion doctor --only sandbox --json`, and confirm `tirion-sandbox-spawner.exe` sits beside `tirion.exe`.
   - Write `%LOCALAPPDATA%\Tirion\config\user-settings.toml` disabling telemetry & trace uploads (§2.4); configure chosen Build provider key via `tirion auth set <provider>` (or env var) and confirm `tirion auth status`.
   - Install/verify Omega CLI & packages on Node `v26.13.1`: `npm i -g @future-agi/omega` + probe `omega --version` + check `npm view @future-agi/omega-core @future-agi/omega-sdk @future-agi/omega-memory @future-agi/omega-code-worker-adapter version`.
2. **Min 15–30 — Test Headless Tirion + Vortex / SonarQube Cloud:**
   - Run a single harmless read-only call: `tirion --prompt "List top-level files" --mode ask --format result-json --timeout 60` (verify JSON fields `final_text`, `outcome`, `session_id`, `usage` and exit code `0`).
   - Check `tirion vortex status` against your SonarQube Cloud org; if entitled, test a 1-file edit triggering `Guide → Verify → Solve`. If not entitled, test `https://api.sonarcloud.io/mcp` / REST API read access against a real test repo using a SonarCloud token.
3. **Min 30–45 — Prove the Load-Bearing Bridge (Omega Recipe 52 + Windows Tree Kill):**
   - Minimal Node script running `CommandSubagentRunner` + `SubagentSupervisor` + `LocalSandbox({ inheritEnv: false })` spawning `tirion --prompt ... --format result-json --prompt-permission-mode fail-on-ask --timeout 60`.
   - Verify: (a) `stdin` closes cleanly without hanging, (b) `profile.env` passes the API key + `TIRION_SETTINGS_PATH` without leaking unrelated host env vars, (c) `FileSubagentSessionStore` persists the session, (d) simulated timeout triggers `taskkill /PID <pid> /T /F` leaving **zero** stray `tirion*` processes in Task Manager / `Get-Process`.
4. **Min 45–60 — Prove Admission + Promotion + Crash Recovery (Recipes 44, 53, 59):**
   - Check `node:sqlite` + `omega proof validate --require-passed` on Node `v26.13.1`.
   - Verify `decidePromotion` rejects a `self_authored_grader` receipt (`producer.id === verifier.id`) and promotes only an independent passing test/Sonar receipt, writing `decisions.jsonl` and passing `verifyChain()`.
   - Confirm `gh auth status` works for drafting real PRs / morning-report issues.

**Go / No-Go Exit Criteria for Spike:** Real `tirion --prompt --format result-json` completes via Omega `SubagentSupervisor` with exit `0`, zero stray child processes on timeout, SonarQube/Vortex entitlement explicitly confirmed (`ready` vs `MCP fallback`), and zero Node `v26.13.1` crashes.

---

## 7. Open Unknowns (Flagged for Verification in Spike)

1. **`ASSUMPTION` — Exact Local GPU / RAM:** Whether local Ollama (`qwen3-coder:latest` at 32k–64k ctx) runs fast enough on this Windows machine without CPU offload is unverified.
2. **`ASSUMPTION` — SonarQube Cloud Vortex Entitlement:** Whether the user's SonarQube Cloud account/org (or hackathon-provided org/voucher) includes Vortex entitlement or only standard SonarQube Cloud Free + MCP Server (`https://api.sonarcloud.io/mcp`).
3. **`ASSUMPTION` — Exact Published Version of `@future-agi/omega-code-worker-adapter` & SDK Exports for Recipes 08/45:** Need `npm view` + `.d.ts` inspection on Day 1 for `createRetryingModelProvider`, `modelRouter`, `approveHandoff`, and whether `omega-code-worker-adapter` is published identically under `@future-agi/` on npm.
4. **`ASSUMPTION` — Live Rate Limits for Hackathon Window:** Google Gemini, Groq, and OpenRouter free-tier RPM/RPD/TPM caps rotate frequently — re-check dashboard limits right before starting the 6-hour run.
5. **`ASSUMPTION` — Tirion Headless `stdin` EOF + Windows AppContainer vs Restricted Token Tier:** Confirm via `tirion doctor --only sandbox` and a real `CommandSubagentRunner` call on Windows `x86_64`.

---

## 8. Cited Primary Sources (Accessed `2026-12-17`)

- **Tirion Repository, Windows Install, Signatures, Privacy & License:** `https://github.com/tirioncode/tirion` · `https://tirioncode.com` · `https://tirioncode.com/changelog/` · `https://tirioncode.com/reference/getting-started/platforms/` *(cached snapshot: `tirion_readme.md`)*
- **Tirion Docs — Scripts and CI (Headless Flags, Exit Codes, JSON Output):** `https://tirioncode.com/docs/` & `https://tirioncode.com/reference/` *(cached snapshot: `tirion_automation.txt`)*
- **Tirion Docs — SonarQube Checks / Vortex (3 Phases, CI Env Vars, MCP):** `https://tirioncode.com/docs/` *(cached snapshot: `tirion_vortex.txt`)*
- **Tirion Docs — Providers (31 Services, Auth Commands, Key Storage):** `https://tirioncode.com/docs/` *(cached snapshot: `tirion_providers.txt`)*
- **Tirion Docs — Local Models & Offline Mode (`10,000+` tokens, `TIRION_OFFLINE=1`):** `https://tirioncode.com/docs/` *(cached snapshot: `tirion_local.txt`)*
- **SonarQube Cloud MCP Server & Vortex Entitlement:** SonarSource docs via live search (`https://api.sonarcloud.io/mcp`, Enterprise/annual Team Vortex requirement)
- **Future AGI Omega Repository & Docs (Packages, CLI, Node `>=22.18.0`, Windows CI tier):** `https://github.com/future-agi/omega` · `https://futureagi.com/docs/omega`
- **Future AGI Omega Cookbook & Recipes (08, 09, 39, 41, 44, 45, 46, 52, 53, 59, 77, 80):** `https://futureagi.com/docs/omega` / `https://github.com/future-agi/omega` *(cached snapshots: `omega_cookbook.md`, `omega_r39.md`, `omega_r41.md`, `omega_r44.md`, `omega_r46.md`, `omega_r52.md`, `omega_r53.md`, `omega_r59.md`, `omega_r77.md`, `omega_r80.md`; Recipes 08, 09, 45 cross-checked via live search)*
- **WeMakeDevs "Night Shift" Event Context:** `https://www.wemakedevs.org/` (live search `2026-12-17`)
- **Free-Tier Provider Rate Limits (Verify Live Before Run):** Google Gemini Developer API (`ai.google.dev`), Groq API (`console.groq.com`), OpenRouter (`openrouter.ai`) via live web search (`2026-12-17`)
