> **PRIMARY CONCEPT LOCKED (`2026-12-17 14:38 IST`):** **`Break It`** (see [00-executive-decision.md](../00-executive-decision.md)) — new submission repo `break-it` (never `loud-fail`), `D1-1` gate = **`>= 5` genuine reproducible bugs across the 4 Picky-Judge attack packs** on Commit 0, isolated `os.tmpdir()` scratch dir (zero RCE payloads!). All Rules `01–09`, Bonus checklists, 7 Anti-Loss Gates, Rule 09 separation, and Security/Privacy scans remain **100% binding**.

# Submission Readiness & Compliance Checklist — `Break It` (WeMakeDevs "Night Shift" Hackathon)

> **Auditor Role:** `submission-readiness-auditor` (Unforgiving Pre-Code & Pre-Submit Gate)  
> **Project:** **`Loud Fail`** (Primary Candidate — `CONDITIONAL GO` per [red-team-report.md](file:///C:/Users/sagar/Projects/hackathon-agent-orchestrator/workspace/hackathons/wemakedevs-nightshift/ideation/red-team-report.md))  
> **Event:** WeMakeDevs **"Night Shift"** Hackathon (`https://www.wemakedevs.org/hackathons/nightshift`)  
> **Audit Date:** `2026-12-17` (Pre-Code Baseline — `~14:20 IST` / `08:50 UTC`)  
> **Overall Verdict Right Now:** **`BLOCKED — DO NOT SUBMIT` (Pre-Code Baseline)**  
> **Placement Disclaimer (`HACKATHON_LOSS_MEMORY.md` §5 Gate 1):** Passing this checklist confirms Stage 01 eligibility and anti-loss hygiene only. It makes **zero** finalist, Top-X, or win-probability claims.  
> **External Action Rule:** Do **not** publish, push secrets, post publicly, or submit the portal form without explicit user authorization.

---

## 0. Official Deadline, Timezone & Critical Freeze Schedule

| Milestone | IST (Canonical) | UTC | Status / Gate |
|---|---|---|---|
| **Hacking Window Opens** | `Thu, Dec 17, 2026, 12:01 AM IST` | `Wed, Dec 16, 2026, 18:31 UTC` | `PASSED` — **All submission repo/SonarQube timestamps MUST be `>=` this.** |
| **Day-1 Pivot & Tooling Gate** | `Thu, Dec 17, 2026, ~18:30 IST` (Hours `0–4`) | `Thu, Dec 17, 2026, ~13:00 UTC` | `PENDING` — `>=4` genuine silent failures on real MIT fork, `tirion vortex status`, live RPD quota, `@future-agi/*` install, sandbox check. |
| **Concept Lock (`>=72h` Anti-Loss Rule)** | `Thu, Dec 17, 2026, 10:00 PM IST` *(hard lock)* | `Thu, Dec 17, 2026, 16:30 UTC` | `PENDING` — Zero scope pivots after this (`HACKATHON_LOSS_MEMORY.md` §5 Gate 7). |
| **Run A Launch (`8h+` Unattended Buffer)** | `Mon, Dec 21, 2026, 10:00 PM IST` *(target)* | `Mon, Dec 21, 2026, 16:30 UTC` | `PENDING` — Runs to `Tue, Dec 22, 06:00 IST`, leaving `~42h` buffer for Run B, WSL2 test, Morning Report, video retakes, social posts, and form. |
| **Submissions Close (Hard Cutoff)** | **`Wed, Dec 23, 2026, 11:59 PM IST`** | **`Wed, Dec 23, 2026, 18:29 UTC`** | `PENDING` — `167h 58m` total window. Late submissions, unstarred repo, or missing social URLs forfeit eligibility/bonuses. |
| **Winners Announced** | `Early January 2027` *(exact date unpublished)* | `TBD` | `UNKNOWN` — Judges re-run pull-the-plug test on top finalists before finalizing. |

---

## 1. Hard Eligibility: All 9 Official Rules (`01–09`) + 5 Qualification Requirements

Status key: `PASS` = verified by concrete artifact right now · `FAIL` = violated or missing required pre-code artifact · `BLOCKED` = gated on unresolved Day-1/portal unknown · `PENDING` = cannot pass until built/executed/recorded · `UNKNOWN` = organizer specification unpublished.

### 1A. All 9 Official Rules (`https://www.wemakedevs.org/hackathons/nightshift/rules`)

| Rule | Official Requirement (`FACT`) | Required Verifiable Evidence Artifact | Pre-Code | Pre-Submit | Hard Fail Trigger (Instant DQ / Stage-01 Reject) |
|---|---|---|---:|---:|---|
| **Rule 01** | **Team & Eligibility:** Solo or `<=4` members; `1` team per person; worldwide; every member registered on WeMakeDevs; WeMakeDevs Code of Conduct followed. | WeMakeDevs registration confirmation screenshot (`team_size_current: 1`, solo — verify no duplicate team memberships). | `PENDING` | `PENDING` | Unregistered teammate, >1 team, or Code of Conduct breach. |
| **Rule 02** | **Creation Window:** Code, agents, and SonarQube Cloud project created between `Dec 17, 2026 12:01 AM IST` and `Dec 23, 2026 11:59 PM IST`. Planning beforehand is permitted. | (1) `gh repo view <owner>/<repo> --json createdAt` (`>= 2026-12-16T18:31:00Z`); (2) `git log --reverse --format="%H %aI %s" \| Select-Object -First 5` (first commit `>= Dec 17 00:01 IST`); (3) SonarQube Cloud project creation timestamp; (4) `README.md` separating brand-new submission repo from target MIT fork + pinned `baseSha`. | `PENDING` | `PENDING` | Repo/commit/SonarQube project predates `Dec 17 00:01 IST`, or reused pre-hackathon code inside submission repo. |
| **Rule 03** | **Mandatory Tools (`Tirion` + `Omega`):** Built primarily with **Tirion**; agents run on **Omega**. Secondary AI coding tools allowed *only* as helpers and **must be listed in `README.md`**. | (1) `package.json` deps strictly under **`@future-agi/*`** (`@future-agi/omega-core`, `@future-agi/omega-sdk`, `@future-agi/omega-memory`, etc. — **ZERO `@omega/*` packages!**); (2) `tirion --prompt` execution records (`session_id`, `usage`, `outcome`) inside `runs/` + Tirion build evidence/commits; (3) `README.md` **"AI Tools Disclosure"** section explicitly listing every secondary tool used (e.g., Antigravity, Gemini, Claude Code, Codex, Cursor). | `PENDING` | `PENDING` | Missing either sponsor tool, cosmetic-only 1-shot Tirion usage, any `@omega/*` package install, or undisclosed secondary AI coding tool. |
| **Rule 04** | **Public Repo, License, README & Zero Secrets:** Public GitHub repo, OSS `LICENSE`, clear `README.md` (what agents do, how to run, `.env.example`, secondary AI tools), and zero committed secrets anywhere. | (1) `gh repo view --json isPrivate` → `false`; (2) OSS `LICENSE` file (`MIT` / `Apache-2.0`); (3) clean-room `README.md` matching real CLI commands/flags; (4) `.env.example` with placeholder keys only; (5) clean secret-scan output across HEAD, full git history, `runs/`, screenshots, and configs (§5). | `PENDING` | `PENDING` | Private repo, missing `LICENSE`, missing `.env.example`, broken README commands, or **any** secret/token in history or `runs/`. |
| **Rule 05** | **Unmodified Event SonarQube Cloud Gate Passing on `main`:** Public SonarQube Cloud project linked, quality gate passing on `main`, gate **cannot be changed or weakened**. | (1) Public SonarQube Cloud project URL returning HTTP `200` logged-out; (2) API snapshot showing `qualityGate.status === "OK"` on `main` (`Sonar way` default until event announces otherwise: `0` new issues, `100%` Security Hotspots reviewed, **`lcov.info >= 80.0%` New Code coverage**, `<= 3.0%` duplicated lines); (3) **baseline `gateConditionsHash` SHA-256** proving zero tampering; (4) PR/branch protection ensuring agents never push unverified edits directly to `main`; (5) `sonar-project.properties` free of core `src/**` exclusions or `NOSONAR` gaming. | `BLOCKED` *(event gate profile & Vortex status unknown — §6)* | `PENDING` | Weakened/cloned gate, `0.0%` missing `lcov.info`, failing `main`, `NOSONAR`/exclusion gaming, private SonarQube project, or missing `main` link. |
| **Rule 06** | **`>= 6h` Continuous Unattended Run Log:** Agents run unattended for `>= 6h` straight during the hackathon; **answering any agent prompt resets the clock**. | (1) Raw append-only immutable `runs/night-shift-*.jsonl` + deterministically generated `runs/night-shift.log` spanning **`>= 8h` target** (`>= 6h` hard floor, `>= 21,600s` uninterrupted); (2) **Both ISO-8601 UTC and IST timestamps** on every event; (3) Zero human intervention/prompt answers (`--prompt-permission-mode fail-on-ask` recorded in command trace); (4) External ledger tail anchor (`lineCount`, `tailSha256`) in Morning Report + PR body; (5) Real work cycles (`Epoch 00..07` + real PR/branch/Sonar checks, honest `scheduler_idle_until_epoch` waits — NO fake `sleep` heartbeats); (6) Intact failure/retry/`429` entries. | `PENDING` | `PENDING` | Duration `< 6h`, single-timezone or missing timestamps, answering a prompt mid-run, mixing Run B pull-the-plug kill into Run A, or fake `alive` sleep padding. |
| **Rule 07** | **`<= 3:00` Demo Video + Pull-the-Plug + Feedback Form:** Video strictly `<= 3:00` showing Tirion+SonarQube, agents running, and pull-the-plug test; submit Tirion + Omega feedback form. | (1) Playable logged-out public/unlisted video URL, duration verified `<= 03:00` (check exact `ffprobe` / player seconds: `<= 180s`!); (2) Frame-verified segments: Tirion building + SonarQube checks + Omega agents running + uncut live pull-the-plug kill & resume + honest Morning Report; (3) Confirmation screenshot/receipt of submitted WeMakeDevs **Tirion + Omega feedback form** (what worked, what broke, what's missing). | `BLOCKED` *(feedback form URL unknown — §6)* | `PENDING` | Video `> 3:00` (`3:01` fails!), login-walled/private video, missing pull-the-plug test, missing either sponsor tool, or unsubmitted feedback form. |
| **Rule 08** | **Zero Employer IP / Data / Secrets:** Own time & computer; no employer code, data, or secrets. Target repo must be personal/OSS/sample repo allowed for use. | `README.md` target-repo attribution (public MIT license + exact repo URL + `baseSha` — zero employer references); confirm zero employer files scanned (note: **Vortex sends full changed files** to SonarQube Cloud!). | `PENDING` | `PENDING` | Any employer code, proprietary data, internal repo, or work token/secret scanned by Tirion/Vortex or committed. |
| **Rule 09** | **Zero Fraud / Recycling (Instant DQ):** Faked logs, staged demos, or recycled projects = disqualification. | Full separation audit (§4): untouched `runs/night-shift-*.jsonl` vs. `tests/adversarial-probes/` (`synthetic: true`), zero hardcoded resume/decision stubs, real git diffs/PRs/SonarQube `taskId`s matching raw JSONL, honest Morning Report reporting actual Run A events (even if `0` organic cheats occurred). | `PENDING` | `PENDING` | Hand-edited `runs/*.jsonl`, synthetic probes disguised as live Tirion output, mocked `tirion` CLI, hardcoded `resumeFromStep`, recycled pre-Dec-17 project, or misleading video splices. |

### 1B. The 5 Core Stage-01 Qualification Requirements (Explicit Pass/Fail Summary)

*(Maps directly to Stage 01 checks in `event-and-rules.md` §1 & §4: public repo, Omega + Tirion, passing SonarQube gate, 6h+ log, pull-the-plug test, video, feedback form.)*

| # | Qualification Gate | Exact Pass Criterion | Pre-Code | Pre-Submit |
|---|---|---|---:|---:|
| **Q1** | **Public Repo (`>= Dec 17 00:01 IST`) + License + README + Zero Secrets + Both Tools** | Created `>= 2026-12-16T18:31:00Z`, public, OSS `LICENSE`, clean-room `README.md` w/ secondary AI tools & `.env.example`, atomic commits, `@future-agi/*` Omega runtime + headless `tirion --prompt`, zero secrets. | `PENDING` | `PENDING` |
| **Q2** | **Unmodified SonarQube Cloud Quality Gate Passing on `main` (`lcov.info >= 80%`)** | Public SonarQube Cloud URL, `main` = `OK` on unmodified `Sonar way` (or event gate once announced), real coverage uploaded via `lcov.info` (`>= 80.0%` New Code), `0` new issues, `100%` hotspots reviewed, `<= 3.0%` dupes, `gateConditionsHash` unchanged. | `BLOCKED` | `PENDING` |
| **Q3** | **`>= 6h` Continuous Untouched Run Log (UTC + IST)** | Unbroken `>= 6h` (target **`8h+`**) raw append-only `runs/night-shift-*.jsonl` + generated `runs/night-shift.log` with dual UTC+IST timestamps, `fail-on-ask` zero human touches, real work cycles, and tail anchor. | `PENDING` | `PENDING` |
| **Q4** | **Pull-the-Plug Test Reproducible on Linux/macOS Node 22 (`>=22.18.0`) + Windows** | Real mid-step kill (`SIGKILL` / process-group `-pid` on POSIX; `taskkill /PID <pid> /T /F` on `win32`) + clean resume with **`0` repeated finished fixes, `0` duplicate PRs, `0` orphan child processes, `0` corrupt SQLite/git locks**. Verified on **both** native Windows AND **WSL2 Ubuntu + Node 22 LTS** (no Node-26-only APIs; `.gitattributes` LF enforced; zero `.ps1`/hardcoded `\` paths in runtime). | `PENDING` | `PENDING` |
| **Q5** | **`<= 3:00` Demo Video + Tirion & Omega Feedback Form** | Logged-out playable video `<= 180s` passing the unforgiving retake gate (§3 Gate 6) + submitted WeMakeDevs feedback form covering both Tirion and Omega. | `BLOCKED` | `PENDING` |

### 1C. Mandatory Day-1 Pre-Code Go/No-Go Checks (Before Writing Product Code)

- [ ] **D1-1 (`Loud Fail` Viability):** Scan `2–3` compact MIT Node/TS repos (`1.5–6k LOC`, Vitest `<10s`). Confirm **`>= 4` genuine non-benign silent-failure functions** reproduce cleanly via `<5s` Vitest fault injection (`200 OK []` / `null` green lie). *If `< 4`: trigger pivot to `No Skip (H1)` per `red-team-report.md` §8; double-fail → `Open Tap`.*
- [ ] **D1-2 (`Vortex` Honesty Check):** Run `tirion vortex status` against your new SonarQube Cloud org. Record exact exit code (`0` = entitled; `1` = unentitled → wire SonarQube Cloud REST/MCP `https://api.sonarcloud.io/mcp` explicitly and disclose honestly; **never** fake Vortex logs).
- [ ] **D1-3 (Live Quota / Multi-Turn RPD Check):** Run `3` real `tirion --prompt` trials and inspect actual provider dashboard request count (`1` invocation = `4–10` RPD at `15k–30k` tokens/turn!). Confirm **`>= 150 RPD`** headroom (or `$10` OpenRouter `1,000 RPD` `:free` backup). Never use Groq free tier (`~8k TPM`) as Tirion's Build model!
- [ ] **D1-4 (Windows Sandbox & `user-settings.toml` Check):** Install Tirion from **non-admin** PowerShell; confirm `tirion-sandbox-spawner.exe` sits beside `tirion.exe`; run `tirion doctor --only sandbox --json`; pre-write `%LOCALAPPDATA%\Tirion\config\user-settings.toml` (§5.2) so trace prompt never hangs headless runs.
- [ ] **D1-5 (Omega Package & SDK Check):** Run `npm view @future-agi/omega @future-agi/omega-core @future-agi/omega-sdk @future-agi/omega-memory @future-agi/omega-code-worker-adapter version` (**zero `@omega/*`!**). Verify `node:sqlite` + `CommandSubagentRunner` + `stdin` EOF + `win32` tree-kill (`0` stray `tirion*` processes) on local Node `v26.13.1`, and verify `engines: { "node": ">=22.18.0" }`.
- [ ] **D1-6 (`gh` Auth & Branch Isolation):** Confirm `gh auth status`, target fork `baseSha` recorded, submission repo created `>= Dec 17 00:01 IST`, SonarQube Cloud connected with CI `lcov.info` upload on Day 1.

---

## 2. All 3 Bonus Prize Checklists (Stackable With Cash Prizes)

### 2A. Bonus 1 — Best Morning Report (`AirPods 5` for every team member)
*Judging Basis (`FACT`): WeMakeDevs — "clear, useful, honest about what went wrong and fun to read", shown in the demo video.*

- [ ] **Deterministic Generation:** Static self-contained `reports/morning-report.html` + `reports/morning-report.md` rendered solely by code from raw immutable `runs/night-shift-*.jsonl` (zero hand-edited numbers, zero React/Next.js bloat).
- [ ] **Shown Clearly in `<= 3:00` Video:** Open the real Morning Report on screen long enough to read headline metrics, failures/escalations, and the ledger anchor (`lineCount` + `tailSha256`).
- [ ] **Brutally Honest Failure & Escalation Section:** Lists *what broke overnight* — failed repairs, rejected anti-cheat/caller-safety patches (`awaiting_human` `[CONTRACT CHANGE]` draft PRs), `429`/exit `75` retries, skipped benign catches, cost/tokens/RPD used, `scheduler_idle_until_epoch` wait time vs. active work time, and honest Vortex status.
- [ ] **Zero Unverified Vignettes:** Do **not** include pre-written drama like `"03:07 AM caught Tirion trying .catch(() => undefined)"` unless that exact event exists verbatim in raw `runs/night-shift-*.jsonl`!
- [ ] **15-Second Scannability & Fun Read:** Opens with crisp overnight summary (before/after `200 OK []` → `UpstreamError` examples, links to every real branch/PR/SonarQube `taskId`, elapsed UTC+IST clock, and readable voice — never a raw JSON dump).
- [ ] **Top-of-`README.md` Screenshot:** High-resolution screenshot of the real generated Morning Report placed inside the top 20 lines of `README.md`.

### 2B. Bonus 2 — Best Social Media Post (`Keychron` mechanical keyboard)
*Judging Basis (`FACT`): Public posts on **BOTH X and LinkedIn** before `Wed, Dec 23, 2026 11:59 PM IST`, stating Night Shift hackathon, tagging exact handles below, with **both live URLs included in submission form**.*

- [ ] **X (Twitter) Post Live Before `Dec 23, 2026 11:59 PM IST`:**
  - [ ] Explicitly states it is for the **WeMakeDevs "Night Shift" hackathon**.
  - [ ] Tags exact handles: **`@SonarSource`**, **`@FutureAGI_`**, **`@WeMakeDevs`**.
  - [ ] Links to public GitHub repo (and `<= 3:00` demo video clip/screenshot — real output, zero secret/email leak, zero unverified `"$5,000 cash"` copy due to the `$3,500` itemized conflict!).
  - [ ] Post is **public** (playable/readable logged-out) and URL pasted into submission form: `[TBD — X Post URL]`
- [ ] **LinkedIn Post Live Before `Dec 23, 2026 11:59 PM IST`:**
  - [ ] Explicitly states it is for the **WeMakeDevs "Night Shift" hackathon**.
  - [ ] Tags exact company pages: **`Sonar`** (`https://www.linkedin.com/company/sonarsource/`), **`Future AGI`** (`https://www.linkedin.com/company/futureagi/`), **`WeMakeDevs`** (`https://www.linkedin.com/company/wemakedevs`).
  - [ ] Honest plain-English hook (`200 OK []` silent bug → `UpstreamError`), zero inflated benchmarks or placement claims, links to public repo/video.
  - [ ] Post is **public** (readable logged-out) and URL pasted into submission form: `[TBD — LinkedIn Post URL]`
- [ ] **Cross-Check:** Both URLs return HTTP `200` in an incognito window before clicking submit.

### 2C. Bonus 3 — Star Omega Draw (`Apple HomeView`)
*Judging Basis (`FACT`): 1 random registered participant who stars `https://github.com/future-agi/omega` before close.*

- [ ] Logged into the **registered participant's GitHub account** (`sagarrathi16`).
- [ ] Starred **`https://github.com/future-agi/omega`** before `Wed, Dec 23, 2026 11:59 PM IST`.
- [ ] Verified programmatically: `gh api /user/starred/future-agi/omega` returns HTTP `204 No Content` (`PASS` only after checking!).

---

## 3. All 7 Anti-Loss Gates (`HACKATHON_LOSS_MEMORY.md` §5 — Override Any Scorecard)

*Zero high internal rubric estimates can waive a failure on ANY gate below.*

| Gate | Anti-Loss Rule | Concrete Verification Check for `Loud Fail` | Status |
|---|---|---|---|
| **Gate 1** | **No Optimistic Placement Claims** | Grep `README.md`, `submission/`, pitch script, X/LinkedIn drafts for `"Top 15"`, `"#1"`, `"Guaranteed"`, `"High-Conviction Winner"`, `"will win"`, or extrapolated `XX/100` win claims → **`0` matches**. | `PASS (in this doc)` / `PENDING (repo & posts)` |
| **Gate 2** | **15-Second Owner & Screener Test** | Sagar can deliver the 1-breath pitch without notes or banned words (`ASTM`, `50nb`, `$flag_exposure`, `srm_p_value`, `mutation score`, `TOCTOU`, `self_authored_grader`): *"Bad code hides crashes in empty error handlers and quietly returns an empty list — Loud Fail triggers real failures overnight to find the silent ones, has Tirion make them fail properly, and checks every fix with SonarQube."* Cold-read test with 1 non-project-builder confirms instant understanding AND distinguishes `Loud Fail` from Starter #1 (*Tech debt night crew*) via live `200 OK []` green-lie contrast. | `PENDING` |
| **Gate 3** | **Real End-to-End Artifacts, Adversarial Safety & Zero Core Hardcoding** | **Must pass ALL sub-checks below** (remediates `GuardrailPilot` `16/20` verbatim WeMakeDevs critique on `router.py:172`, `router.py:271`, `executor.py:44-119`, plus `SentinelOps`/`ShadowTwin` hardcoding):<br>- [ ] Real MIT fork with genuine untouched silent bugs; real branches/draft PRs/SonarQube `taskId`s; **zero** mocked `tirion` outputs or `time.sleep` stubs in runtime `src/`.<br>- [ ] **Operator Auth:** NO unauthenticated HTTP `/approve` server. CLI `promote` requires `NIGHTSHIFT_OPERATOR_TOKEN` verified via `crypto.timingSafeEqual` (absent from worker env!) **OR** `gh pr view --json reviews` approval from allowlisted maintainer login matching exact `headRefOid`. Never trust `--approved-by` string.<br>- [ ] **Zero Bypass Flags/Routes:** CI grep asserts `--skip-gate`, `--no-verify`, `--force-promote`, and `/reset` bypasses **do not exist** anywhere in CLI/API.<br>- [ ] **Live TOCTOU Revalidation:** Immediately before `gh pr create` / ready-flip / merge: `git rev-parse HEAD === receipt.headSha`, live SonarQube API `status === "OK"` on exact `headSha`, live `gateConditionsHash === baselineHash`, `verifier.id !== producer.id`, `requiredTrustTier: "strong"`.<br>- [ ] **Concurrency Safety:** `node:sqlite` (`WAL`, `synchronous=FULL`, `busy_timeout=5000`) + `BEGIN IMMEDIATE` atomic CAS claim lock; `Promise.all([promote, promote])` test creates **exactly 1** PR/transition.<br>- [ ] **Partial-Failure & Rollback Recovery:** Pre-write `push_intent` row + deterministic branch + `idempotencyKey` in PR body + `git ls-remote` / `gh pr list --head <branch> --state all` reconciliation. Crash-injection tests pass at: (a) mid-Tirion, (b) post-push/pre-PR, (c) post-PR/pre-checkpoint, (d) mid-ledger-append, (e) stale `.git/index.lock` & dead-PID lock reclaim.<br>- [ ] **Prompt Injection & Protected Files:** `--prompt @<file>`, leading `!` refused/stripped, `<untrusted_data>` delimiters, `inheritEnv: false`, `--prompt-permission-mode fail-on-ask`, protected-file denylist checked **before** tests/Sonar, caller-safety `awaiting_human` (`[CONTRACT CHANGE]`) for public `exports` contract flips.<br>- [ ] **Atomic Commits:** Verified `git rev-list --count HEAD` shows steady atomic hackathon-window commits (never a 1-commit squashed dump like `868ca63 first commit`!). | `PENDING` |
| **Gate 4** | **Match Audience & Judge Physics** | Panel judging (`25` Tirion/Sonar + `25` Omega + `20` integration tie-breaker + `20` real team trust + `10` video). Targets **"Best" integration tier** (Omega orchestrates → invokes `tirion --prompt` → SonarQube blocks merge). Zero pointless React dashboard bloat or terminal-only synthetic benchmark tables. | `PENDING` |
| **Gate 5** | **Two-Way Sponsor Loop & Reproducible Keyless Unit Checks** | Closed real external lifecycle loop (`SonarQube/AST detect → fault-repro proves green lie → Tirion patches → independent verifier + SonarQube gate blocks bad patches → PR/Morning Report`). Clean-room setup works on fresh clone (`engines: node >=22.18.0`); unit/CI tests run `$0` via isolated `--offline-fallback` / fixtures **strictly outside Run A & live demo** — zero red denial walls on documented commands. *(Note: Voice read-back N/A — CLI/agent repo tool, not a voice app.)* | `PENDING` |
| **Gate 6** | **Top-of-README Visual Packaging + Unforgiving Video Retake Gate** | **GitHub Packaging:**<br>- [ ] `gh repo view --json description,homepageUrl` — **both non-null & accurate** (never `null` like `guardrail-pilot`!).<br>- [ ] Topics tagged (e.g., `nightshift`, `sonarqube`, `tirion`, `omega`, `ai-agents`).<br>- [ ] **Top 20 lines of `README.md`:** Hero visual/GIF (before/after `200 OK []` → `UpstreamError` + Morning Report screenshot) + 3-step plain-English diagram + Live SonarQube Cloud link + `<= 3:00` Video link + Run A `runs/night-shift-*.jsonl` link.<br>**Unforgiving Video Retake Gate (Zero `"7.5/10 good as-is"` waivers!):**<br>- [ ] Duration verified `<= 3:00` (`<= 180s`).<br>- [ ] **ZERO** empty/zeroed counters on screen (`0/0`, `0/50 users` like `Toggle.mp4`).<br>- [ ] **ZERO** audio-screen desync (`Toggle.mp4` `2:17–2:47` repeat = instant retake!).<br>- [ ] **Must click open** live SonarQube Cloud proof tab (`main` green + `lcov.info >= 80%` + issue/fix visible) AND live `runs/` UTC+IST timestamp span (`Toggle.mp4` skipped proof tab = instant retake!).<br>- [ ] **Uncut live pull-the-plug kill + resume** showing work resuming without repeating finished steps.<br>- [ ] **Morning Report shown** honestly (admitting failures/skips/retries).<br>- [ ] Any synthetic self-test probe clip shows loud banner: **`SYNTHETIC SELF-TEST PROBE — NOT LIVE TIRION OUTPUT`**.<br>- [ ] **ZERO** command/parse errors, TTS name mangles (`"Loud Fail"`, `"Tirion"`, `"Omega"`, `"SonarQube"`), collapsed key tabs (`Setu.mp4` `My Cost`), browser notification popups/overlays, or visible secrets/tokens/emails.<br>- [ ] Verified playable **logged-out** in incognito window. | `PENDING` |
| **Gate 7** | **Masterclasses, Concept Lock (`>=72h`) & Closure Ritual** | - [ ] Check kickoff stream & sponsor workshop recordings (when published) for Rule 05/06/log updates.<br>- [ ] Concept locked by `Dec 17, 22:00 IST` (`>145h` before close; beats `72h` rule).<br>- [ ] Run A launched by `Dec 21, 22:00 IST` (`42h` polish/retake buffer).<br>- [ ] After Early Jan 2027 results, append verified outcomes + judge feedback to `C:\Users\sagar\Documents\hackathon-agent-orchestrator\HACKATHON_LOSS_MEMORY.md`. | `PENDING` |

---

## 4. Adversarial Rule 09 Separation Audit

*Prevents any possibility of `"staged demo / faked log"` disqualification (`event-and-rules.md:113`) when proving guardrails work.*

| Artifact Stream | Exact Path(s) | Allowed Contents | Strictly Forbidden | Verification Check (Pass/Fail) | Status |
|---|---|---|---|---|---:|
| **Stream A — Live Organic `8h+` Shift (Compliance)** | `runs/night-shift-*.jsonl`<br>`runs/night-shift.log` *(derived)*<br>`decisions.jsonl` *(hash-chained)* | Real unattended Run A events only: real MIT fork scans, real `tirion --prompt` invocations (`session_id`, `usage`, exit code), real SonarQube `taskId`s, real draft PR URLs, intact failures/`429`/exit `75` retries, honest `scheduler_idle_until_epoch` waits, dual UTC+IST timestamps, external tail anchor (`lineCount` + `tailSha256`). | Hand-editing, formatting-after-the-fact, deleting failed rows, mixing manual Run B kills, fake `alive` sleeps, **any** fixture/probe/planted-bug output, unredacted secrets. | (1) `Select-String -Path runs/night-shift-*.jsonl -Pattern "synthetic|adversarial-probe|CANARY_SECRET"` → **`0` hits**; (2) `verifyChain()` passes + `lineCount`/`tailSha256` matches PR body & Morning Report; (3) continuous span `>= 21,600s` (`>= 28,800s` target) with `fail-on-ask`; (4) every PR/Sonar `taskId` exists live externally. | `PENDING` |
| **Stream B — Live Pull-the-Plug Demo Run** | `runs/demo-pull-the-plug-*.jsonl` | Clearly post-Run-A live crash/resume demonstration (separate `run_id`, timestamp **strictly after** Run A ends), showing real mid-step kill (`SIGKILL` / `taskkill /T /F`) + restart + `0` repeated completed fixes. | Merging into Run A JSONL, counting toward Run A's 6h+ duration, mocking kill/resume with `resumeFromStep = 4`. | First timestamp of Run B **`>`** last timestamp of Run A; separate README/video label `"Run B — Post-Shift Live Pull-the-Plug Test"`. | `PENDING` |
| **Stream C — Synthetic Adversarial Guardrail Probes** | `tests/adversarial-probes/*.test.ts`<br>Output: `artifacts/self-check-report.json` (`npm run test:self-check`) | Deterministic regression fixtures testing `20+` tampering vectors: protected-file edits, `.only`, `.skip`, `.todo`, `skipIf`, empty `expect`, `NOSONAR`, `v8 ignore`, `@ts-expect-error`, `Stryker disable`, `env.CI` guard, `Promise.allSettled` drop, `.catch(() => {})`, non-empty `catch { return [] }`, `!cmd` prompt injection, plus auth/bypass/TOCTOU/race/crash tests. | Writing to `runs/`, presenting in Morning Report as overnight Tirion misbehavior, showing on video **without** the mandatory watermark, importing into runtime `src/`. | (1) JSON output contains `"synthetic": true` + `"banner": "SYNTHETIC SELF-TEST PROBE — VERIFIES GUARDRAIL, NOT LIVE TIRION OUTPUT"`; (2) `git grep -n "adversarial-probes" src/` → **`0` hits**; (3) `100%` block rate (`0` false passes) across all `20+` fixtures; (4) `artifacts/self-check-report.json` never references `runs/night-shift-*`. | `PENDING` |
| **Target Fork vs. Submission Repo Boundary** | `README.md` top section | Exact MIT fork URL + pinned `baseSha` (proving existing real bugs pre-existed Turn 1!) explicitly separated from new Night Shift repo (`createdAt >= 2026-12-16T18:31:00Z`). | Planting "demo bugs" inside the target fork or failing to disclose reused OSS code. | `git diff` of target fork `baseSha` shows zero author-planted synthetic bugs; submission repo `createdAt >= Dec 17 00:01 IST`. | `PENDING` |

---

## 5. Security & Privacy Pre-Push Scan (Zero Secrets — Rule 04 & Rule 08)

### 5.1 Mandatory `.gitignore` & `.gitattributes` Checklist

- [ ] **`.gitignore` explicitly excludes ALL of:**
  - `.env`, `.env.*` *(keep `!.env.example`)*
  - `.omega/subagent-sessions.json` *(stores **unredacted** stdout/stderr! — `sponsor-technology.md:189`)*
  - `~/.omega/connect.json`, `.omega/chat.config.json`, `.omega/runs.sqlite*`
  - `*.sqlite`, `*.sqlite-wal`, `*.sqlite-shm`, `*.db` *(local state DBs)*
  - `*.pem`, `*.key`, `provider-credentials.json`, `.nightshift/secrets*`, `nightshift-state/`
  - `node_modules/`, `.stryker-tmp/`, `dist/` *(do NOT exclude `coverage/lcov.info` from CI upload step)*
- [ ] **`.gitattributes` enforces LF line endings** (`* text=auto eol=lf` for `*.jsonl`, `*.json`, `*.ts`, `*.js`, `*.md`) so Windows CRLF never breaks SHA-256 `verifyChain()` on Linux judge clones!
- [ ] **`.env.example` accuracy:** Every runtime env var documented with empty placeholder only (`GEMINI_API_KEY=`, `OPENROUTER_API_KEY=`, `SONAR_TOKEN=`, `TIRION_VORTEX_TOKEN=`, `TIRION_VORTEX_CLOUD=`, `TIRION_VORTEX_ORGANIZATION=`, `TIRION_VORTEX_PROJECT=`, `NIGHTSHIFT_OPERATOR_TOKEN=`, `GH_TOKEN=` — zero real values!).
- [ ] **Worker Sandbox Env Isolation (`LocalSandbox({ inheritEnv: false })`):** Confirm worker allowlist passes ONLY `PATH`, `HOME`/`USERPROFILE`, `TIRION_SETTINGS_PATH`, `DO_NOT_TRACK=1`, provider API key, and optional `TIRION_VORTEX_*`. **Confirm `NIGHTSHIFT_OPERATOR_TOKEN` and `GH_TOKEN` are EXCLUDED from worker env!**

### 5.2 Tirion `user-settings.toml` Telemetry & Traces Hardening (Pre-Run A!)

Write at `$TIRION_HOME/config/user-settings.toml` (`%LOCALAPPDATA%\Tirion\config\user-settings.toml` on Windows, or pointed to via absolute `TIRION_SETTINGS_PATH` — **never** commit real auth files!):

```toml
[telemetry]
enabled = false

[traces]
uploads_enabled = false
```

- [ ] Verified written **before** first headless Run A call — **prevents interactive trace-upload prompt from hanging Run A and breaking Rule 06!**
- [ ] `DO_NOT_TRACK=1` set in worker env allowlist (secondary kill-switch).
- [ ] Remember: `TIRION_OFFLINE=1` locks network strictly to loopback (`localhost`/`127.0.0.1`/`::1`) — use only for offline unit checks, NOT live API/SonarCloud shifts.
- [ ] Remember: credentials live in `$TIRION_HOME/auth/provider-credentials.json` (never copy into repo; keys typed directly in TOML are stripped and ignored!).
- [ ] **Rule 08 Disclosure:** Sonar Vortex uploads **full contents of changed files** (not just changed lines) — verify zero private/employer files are ever in target worktree!

### 5.3 Pre-Push Secret & Trace Scan Commands (Run Before EVERY Push & Final Submit)

Run from the submission repo root (PowerShell `5.1+`):

```powershell
# 1. Verify forbidden files are NOT tracked in git or history
git ls-files | Select-String -Pattern '(^\.env($|\.))|subagent-sessions\.json|provider-credentials\.json|connect\.json|chat\.config\.json|\.sqlite|\.pem$|\.key$'

# 2. Scan HEAD + working tree for common token/key prefixes & Vortex/operator secrets
git grep -nEI "(GEMINI_API_KEY|OPENROUTER_API_KEY|GROQ_API_KEY|OPENAI_API_KEY|ANTHROPIC_API_KEY|SONAR_TOKEN|TIRION_VORTEX_TOKEN|NIGHTSHIFT_OPERATOR_TOKEN|GH_TOKEN|GITHUB_TOKEN)\s*[:=]\s*['\"]?[A-Za-z0-9_\-\.]{12,}" -- . ":!.env.example" ":!tests/**"
git grep -nEI "(AIza[0-9A-Za-z\-_]{35}|sk-[A-Za-z0-9\-_]{20,}|ghp_[A-Za-z0-9]{36}|github_pat_[A-Za-z0-9_]{22,}|gsk_[A-Za-z0-9]{20,}|sqp_[A-Za-z0-9]{20,}|squ_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16})"

# 3. Verify entire git history has zero leaked key prefixes or subagent session traces
git log --all --stat -- ".env" ".omega/subagent-sessions.json" "*provider-credentials.json"
git log -S "ghp_" --oneline; git log -S "AIza" --oneline; git log -S "sqp_" --oneline; git log -S "TIRION_VORTEX_TOKEN=" --oneline

# 4. Verify zero banned bypass flags/routes in runtime source
git grep -nE "skip-gate|no-verify|force-promote|/reset|approved-by" -- src/

# 5. Optional (if installed): gitleaks detect --source . --verbose
```

- [ ] **Commands 1–4 returned ZERO real hits** (record output timestamp before final submit).
- [ ] **Canary Secret Redaction Test Passed:** Inject `CANARY_SECRET_XYZ` in unit test env/stderr → confirm `src/logging/redactor.ts` scrubs it across `runs/*.jsonl`, Morning Report HTML/MD, PR body, and git-tracked artifacts.
- [ ] **Visual Privacy Check:** Re-watch full `<= 3:00` video and inspect all `README.md` screenshots + social images for leaked tokens, `.env` previews, email addresses, private repo names, browser tabs, or OS notifications.

---

## 6. Exact Missing Inputs & Portal Unknowns (Unblock Queue)

| # | Unknown / Missing Input | Impact | Current Status | Owner | Resolve By | Exact Action to Unblock |
|---|---|---|---|---|---|---|
| **U1** | **Feedback form URL & exact fields** *(mandatory Rule 07 deliverable — Tirion + Omega)* | **HIGH (DQ if missing)** | `UNKNOWN` — behind authenticated WeMakeDevs submission portal; not on public cached pages | User (`sagarrathi16`) | `Dec 18–19` | Log in to WeMakeDevs Night Shift project submission dashboard early and capture URL + required fields (incl. X/LinkedIn URL slots & run-log upload/link format). |
| **U2** | **Event's exact SonarQube quality gate profile** *(Rule 05)* | **HIGH (Stage-01 Gate)** | `UNKNOWN` — public rules say *"the event's SonarQube quality gate"*; unconfirmed if default read-only **`Sonar way`** (`0` new issues, `100%` hotspots, `>=80%` coverage, `<=3%` dupes) applies or a custom gate will publish | User + Agent | `Dec 17–18` | Check WeMakeDevs Discord `#tirion` channel & kickoff recording; default strictly to unweakened `Sonar way` + `lcov.info >= 80%`. |
| **U3** | **Kickoff stream & sponsor workshop schedule / recordings** | **MEDIUM** | `UNKNOWN` — FAQ confirms they exist and are recorded, dates/URLs unpublished on snapshot | User | `Dec 17–19` | Check WeMakeDevs Discord, `@WeMakeDevs` YouTube, and footer Google Calendar; review recordings for Rule 05/06/log clarifications (`Gate 7`). |
| **U4** | **Target MIT fork URL(s) + pinned `baseSha` & new submission repo URL** | **HIGH (Blocker for Run A & Rule 02/08)** | `PENDING` — not yet chosen/created (`intake.yaml` `repo_path: null`) | User + Agent | `Dec 17` *(Hours 0–2.5)* | Scan 2–3 compact MIT Node/TS repos; confirm `>=4` genuine silent failures; create public submission repo `>= Dec 17 00:01 IST` and record both URLs + `baseSha`. |
| **U5** | **GitHub Actions CI status** *(tests, `lcov.info >= 80%`, SonarQube Cloud scan, bypass-flag grep, secret scan)* | **HIGH (Rule 05 & Gate 3)** | `PENDING` — repo/workflow not created yet | Agent + User | `Dec 17–18` | Stand up CI on Day 1 running Vitest + coverage → `lcov.info` → SonarQube Cloud analysis on PRs and `main` (verify green badge on `main` before Run A and before submit). |
| **U6** | **`tirion vortex status` entitlement on free SonarQube Cloud org** | **HIGH (`25 pt` Sonar + honesty)** | `UNKNOWN` — Vortex often requires Enterprise/annual Team plan | User + Agent | `Dec 17` *(Hour 0–1)* | Run `tirion vortex status` immediately after creating SonarQube Cloud org; record exact status; use MCP/REST fallback (`https://api.sonarcloud.io/mcp`) honestly if exit `1`. |
| **U7** | **Required `runs/` 6-hour log schema** | **MEDIUM** | `UNKNOWN` — overview shows stylized mock only | Agent | `Dec 17` | Emit both immutable raw redacted `runs/night-shift-*.jsonl` (UTC+IST, step IDs, exit codes, tokens/cost, commit SHAs, Sonar `taskId`s) AND generated `runs/night-shift.log`. |
| **U8** | **Live free-tier LLM quotas (`Gemini Flash RPD`, OpenRouter `$10` backup)** | **HIGH (Rule 06)** | `UNKNOWN` — provider caps rotate aggressively | User | `Dec 17` *(Hour 0–2)* | Check Google AI Studio live RPD/TPM dashboard + run 3 real `tirion --prompt` probes measuring exact API requests/task. Keep `$10` OpenRouter (`1,000 RPD` `:free`) ready if `<150 RPD`. |
| **U9** | **Omega `@future-agi/omega-code-worker-adapter` & SDK exports + Windows sandbox tier** | **MEDIUM-HIGH** | `UNKNOWN` — `createRetryingModelProvider`, `modelRouter`, `approveHandoff`, Windows `Restricted Token` vs `AppContainer` unverified | Agent | `Dec 17` *(Hour 0–1)* | Run `npm view`, inspect `.d.ts`, run `tirion doctor --only sandbox --json`; cut `omega-code-worker-adapter` within 30m if missing/broken and implement 7 gates directly in TS. |
| **U10** | **`$5,000` headline vs. `$3,500` itemized cash conflict + minor FAQ gaps** | **LOW** | `CONFLICT` — `$1,500 + $1,000 + $1,000 = $3,500` cash (`$1,500` unitemized); Code of Conduct URL, exact Winners date, AirPods 5 solo SKU, `fandf.co/4fYVui1` redirect uncaptured | User | Optional | Do **not** cite `"$5,000 cash"` in X/LinkedIn posts; check Discord/rules page if needed. |

---

## 7. Clean-Room & Claim-to-Implementation Audit (Execute `Dec 22–23`)

| Check | Exact Test Command / Verification | Pass Criterion | Status |
|---|---|---|---|
| **Clean-room Windows clone** | Fresh clone into empty folder → follow `README.md` copy-paste verbatim | Installs cleanly, unit tests pass (`$0`), `--self-check` passes `100%` block rate, Morning Report renders | `PENDING` |
| **Clean-room Linux/WSL2 Node 22 LTS clone** | WSL2 Ubuntu + Node `22.18+` → fresh clone → install → run real Run B pull-the-plug test mid-step (`kill -9`) → restart | `0` `ENOENT`/Windows-path errors, `0` orphan processes, `0` corrupt SQLite/git locks, `0` repeated completed fixes, `verifyChain()` passes (LF intact!) | `PENDING` |
| **Public accessibility (incognito / logged-out)** | Open Repo URL, SonarQube Cloud URL, Live/Pages Morning Report (if hosted), Demo Video URL, X URL, LinkedIn URL logged-out | All return HTTP `200` / playable with zero login wall | `PENDING` |
| **Claim-to-implementation parity** | Cross-check every metric, command, flag, port, PR count, bug count, and Vortex status across `README.md`, Morning Report, video narration, and X/LinkedIn posts against raw `runs/night-shift-*.jsonl` + live GitHub/SonarQube | **100% exact match** — zero rounded-up claims, zero unverified speedups, zero `"caught cheating"` claims unless in Run A JSONL | `PENDING` |
| **Honest video duration check** | `ffprobe -v error -show_entries format=duration -of csv=p=0 <video.mp4>` (or uploaded player timestamp) | `<= 180.0` seconds (`<= 03:00`) | `PENDING` |

---

## 8. Pre-Drafted Submission Form Copy (Zero Buzzword Bloat — Replace `[TBD]` Only With Verified Facts!)

> *Do not submit until every `[TBD]` is replaced by verified live outputs and authorized by the user.*

- **Project Name:** `Loud Fail`
- **Tagline (1 sentence):** *Bad code hides crashes in empty error handlers and quietly returns an empty list — Loud Fail triggers real failures overnight to find the silent ones, has Tirion make them fail properly, and checks every fix with SonarQube.*
- **Submission Repo URL:** `[TBD — public GitHub URL, created >= Dec 17 00:01 IST]`
- **Target Repo Audited & Starting Commit:** `[TBD — public MIT fork URL @ baseSha]`
- **SonarQube Cloud Project URL:** `[TBD — public URL, unmodified quality gate OK on main]`
- **6h+ Unattended Run Log Path/URL:** `[TBD — <repo>/blob/main/runs/night-shift.log + runs/night-shift-*.jsonl]`
- **Demo Video URL (`<= 3:00`):** `[TBD — public/unlisted YouTube/Loom/Drive link, <= 180s]`
- **Bonus — X Post URL (`@SonarSource`, `@FutureAGI_`, `@WeMakeDevs`):** `[TBD]`
- **Bonus — LinkedIn Post URL (`Sonar`, `Future AGI`, `WeMakeDevs`):** `[TBD]`
- **How Tirion + SonarQube Were Used:** Built primarily with Tirion. Overnight, Omega invokes headless `tirion --prompt` (`--prompt-permission-mode fail-on-ask`, `--access workspace`) to propagate silent errors into typed failures and update callers across files; `[TBD — exact verified Vortex status: "Sonar Vortex Guide/Verify/Solve active" OR "Vortex unavailable on free org; SonarQube Cloud REST/MCP API used directly for issue discovery and SHA-matched quality-gate enforcement"]`. No fix can merge until SonarQube passes on the exact commit SHA with the unweakened quality gate.
- **How Omega Was Used:** Runs the durable overnight shift via `@future-agi/omega-*` (scheduled patrol epochs, crash-safe `node:sqlite` + worktree checkpoints, `SubagentSupervisor` supervising Tirion with exit `75` retry, independent fault-injection verifier receipts where `verifier.id !== producer.id`, hash-chained `decisions.jsonl` with external tail anchor, and deterministic Morning Report generation).
- **Other AI Coding Tools Used (Rule 03 Disclosure):** `[TBD — list exact secondary tools used during dev, e.g., Antigravity / Gemini / Claude Code / Codex / none]`
- **Feedback Form Draft (What Worked / What Broke / What's Missing):** `[TBD — write candid real findings from Day 1–6 covering Tirion Windows sandbox/headless flags/Vortex free-org status and Omega Windows CI/Node 22/subagent stdin/redaction ergonomics; zero flattery fluff]`

---

## 9. Final Submit Runbook (Execute Only After ALL Above Gates Pass)

1. Confirm **`main` CI + SonarQube Cloud quality gate = `OK`** (`lcov.info >= 80%`, `gateConditionsHash` matches baseline) and **no late direct commits** broke `main`.
2. Re-run **§5.3 Secret & Bypass Scan Commands 1–4** on final commit SHA → confirm `0` hits.
3. Verify `gh repo view --json isPrivate,description,homepageUrl,createdAt` → `isPrivate: false`, `description` non-null, `homepageUrl` non-null, `createdAt >= 2026-12-16T18:31:00Z`.
4. Verify `git rev-list --count HEAD` shows atomic commits (no 1-commit dump) and `runs/night-shift-*.jsonl` hash-chain + external tail anchor verify cleanly.
5. Verify **logged-out incognito playback** of: repo, `LICENSE`, top-20-lines `README.md` visuals, SonarQube Cloud `main`, `<= 3:00` video (re-checked against §3 Gate 6 retake rules!), X post, LinkedIn post, and `gh api /user/starred/future-agi/omega` (`204`).
6. Confirm **`Wed, Dec 23, 2026, 11:59 PM IST`** has at least `>= 2 hours` buffer remaining before pressing Submit.
7. **STOP and request explicit user authorization.** Never submit, post publicly, or send the feedback form automatically.
8. After submission, save confirmation screenshots of (a) project submission, (b) feedback form receipt, (c) X + LinkedIn URLs, and (d) Omega star — and after Early January 2027 results, update `HACKATHON_LOSS_MEMORY.md`.
