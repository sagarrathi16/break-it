> **PRIMARY CONCEPT LOCKED (`2026-12-17 14:38 IST`):** **`Break It`** (see [00-executive-decision.md](../00-executive-decision.md)) — Frame 1 shows green CI checkmark → 10-line **`Break It`** attack breaks the app live (*"Green tests lie."*). Morning Report becomes **The Nightly Judge Roast** (*"Your CI stayed green. I broke your app N times anyway."*). All 10 unforgiving Retake Gates, Track A/B Vortex honesty, Rule 09 separation, social handles, and `[LIVE_RUN_DATA]` rules remain **100% binding**.

# Pitch, Demo Script, README Blueprint & Bonus Drafts — `Break It` (Baseline Derived from `Loud Fail`)

> **Event:** WeMakeDevs **Night Shift** (`Thu, Dec 17, 2026, 12:01 AM IST` → `Wed, Dec 23, 2026, 11:59 PM IST`)  
> **Primary Product:** **`Loud Fail`** (Red-Team Verdict: `CONDITIONAL GO` — Primary)  
> **Hard Video Ceiling:** **`<= 3:00`** (target runtime: **`2:55`**, leaving a `5s` safety buffer)  
> **Grounded Sources:** `red-team-report.md`, `judges-winners-and-rubric.md`, `event-and-rules.md`, `sponsor-technology.md`, `HACKATHON_LOSS_MEMORY.md`  
> **Honesty & Placement Standard (`HACKATHON_LOSS_MEMORY.md` §5 Gate 1 & Rule 09):** Zero placement predictions (`"Top 15"`, `"#1"`, `"Guaranteed Finalist"`) appear in this document. Every metric, file path, issue key, SHA, PR URL, and timestamp that depends on the live build or `8h+` Run A is marked `[LIVE_RUN_DATA: ...]` or `[CONFIRM_...]` — **never fabricate or pre-fill results before Run A finishes.**

- **Jargon-Free Title:** `Loud Fail`
- **Target Repo Scope:** Clean hackathon submission repo (`>= Dec 17, 2026 12:01 AM IST`) scanning a separate real public MIT Node/TS fork pinned at `[BASE_SHA]` (`>=4` genuine reproducible silent-failure functions verified on Day 1)
- **Clean-Room Boot Command:** `[VERIFY_SCRIPT_NAME_BEFORE_RECORDING — e.g. npm ci && npm run nightshift:start]` (Node `>= 22.18.0`, zero Docker required)

---

## 1. Plain-English 1-Liner & 15-Second Opening Hook

> **Banned in the first 20 seconds (zero exceptions):** `AST`, `TOCTOU`, `self_authored_grader`, `Vortex`, `mutation score`, `SARIF`, `CAS`, `WAL`, `idempotency`, `FNV-1a`, `POSIX`, `worktree`, `JSONL`, `MCP`.

### One-Breath Owner Test (1 Sentence, 36 words)
> *"Bad code hides crashes inside empty error handlers and quietly returns an empty list — Loud Fail triggers real failures overnight to find the silent ones, has Tirion make them fail loudly, and checks every fix with SonarQube."*

### 15-Second Opening Hook (`0:00–0:15`, 34 words · ~136 wpm spoken)
> *"Watch what happens when this API throws a 500 error. Nothing crashes. Nothing alerts. It returns an empty list and looks green. **Your app didn't crash — it lied to your users.**"*

**Immediate 5-Second Bridge (`0:15–0:20`, 11 words):**
> *"Loud Fail hunts those silent lies overnight — so you wake up to honest code."*

**Plain-English Why-Not-Just-a-Linter Answer (1 breath, if asked):**
> *"Grep and linters drown you in harmless optional-cache catches; Loud Fail actually breaks the dependency to prove the bug is lying, fixes callers with Tirion, and never merges without a fresh SonarQube check."*

---

## 2. Exact `<= 2:55` Second-by-Second Demo Video Script

> **Format Rule (`demo-pitch-strategist.md`):** Live working software and real state changes — **zero static slide decks**. Total script budget: **`175s` (`2:55`)**. Spoken lines are sized at **`130–145 wpm`** so audio stays unhurried and locked to every screen transition.  
> **Critical Rule 09 Recording Guard (`RT-13` Vortex Entitlement):** Check `tirion vortex status` on Day 1. Follow **Track A (Vortex Entitled)** ONLY if `exit 0`. If `exit 1` on a free org, record **Track B (Honest Fallback)** — **never fake Vortex output**.

| Time | Dur. | On-Screen Action (Exact Window / Clicks) | Visible State Change / Proof | Spoken Narration (Word Count Verified) | Rubric Served |
|---|---:|---|---|---|---|
| **`0:00–0:20`** | `20s` | **Terminal split-screen** on the untouched target fork (`[TARGET_REPO]` at `[BASE_SHA]`). Show the real empty/swallowing `catch` block (`[FILE:LINE]`) on top. Run the real fault trigger (`npm run demo:before -- [JOB_ID]` or live Vitest repro) on bottom injecting a real `500`/timeout/bad-JSON response. | Console returns **`200 OK · []`** (or `[ACTUAL_FAKE_SUCCESS_VALUE]`) in calm green — unmodified OSS code silently hiding a real crash. Zero buzzwords, zero empty counters. | *"Look at this app when the API crashes with a 500 error. It didn't crash. It didn't alert anyone. It returned an empty list and painted everything green. Your app didn't crash — it lied to your users. Loud Fail hunts those silent lies overnight."* *(45 words)* | Real Team (`20`) · Demo (`10`) · 15s Hook |
| **`0:20–0:55`** | `35s` | **0:20–0:35:** Switch to **Tirion session / build log** (`Loud Fail` repo, atomic git log) showing Tirion writing core `Loud Fail` modules.<br>• **Track A (if `tirion vortex status` = `0`):** show real Vortex `Guide` → `Verify` → `Solve` trace.<br>• **Track B (if `exit 1`, free org):** show real `tirion` CLI building `Loud Fail` + querying SonarQube Cloud MCP/REST (`api.sonarcloud.io/mcp`).<br>**0:35–0:55:** **Click directly into public SonarQube Cloud browser tab** (`[SONARQUBE_URL]`). Hover **Quality Gate: `PASSED`** (`Sonar way` unchanged), **New Code Coverage (`[LIVE_COVERAGE]%`, must be `>=80%`)**, and open **Resolved Issues** list showing real issue key `[ISSUE_KEY]` fixed by commit `[FIX_SHA]`. | Real LOC (not an empty stub), real issue **Open → Fixed**, default gate strictly unweakened, zero `NOSONAR`/exclusion cheats. **Never skip this tab!** | **Track A:** *"First, Sonar's Tirion built Loud Fail itself — and SonarQube Vortex guided, checked, and fixed issues as we wrote it. Here's our live SonarQube Cloud dashboard: real code, zero exclusions, default Sonar way quality gate untouched, passing at [LIVE_COVERAGE] percent coverage. You can see real issues Tirion caught, fixed, and re-scanned green — not an empty repo."* *(59 words)*<br>**Track B:** *"First, Sonar's Tirion built Loud Fail itself — Vortex isn't enabled on our free org, so we wired SonarQube Cloud's API directly. Here's the live dashboard: real code, zero exclusions, default Sonar way quality gate untouched, passing at [LIVE_COVERAGE] percent coverage, with real issues caught, fixed, and re-scanned green."* *(53 words)* | Tirion + SonarQube (`25`) |
| **`0:55–1:40`** | `45s` | **Terminal / live structured trace** showing the **4-actor Omega crew** running end-to-end on one real silent-catch bug (`[JOB_ID]` on `[TARGET_REPO]`):<br>1. `0:55–1:04` **`Scout`** queues `[FILE:LINE]` (`S2486`/AST finding).<br>2. `1:04–1:15` **`Reproducer`** injects fault → prints `PROVEN_SILENT` (returned `[]` on `500`).<br>3. `1:15–1:28` **`Fixer`** spawns headless `tirion --prompt` (`--prompt-permission-mode fail-on-ask`, `--format result-json`) → prints diff changing silent `catch` to explicit typed error + caller update.<br>4. `1:28–1:40` **`Bailiff`** (separate actor ID!) re-runs exact same fault test (`NOW FAILS LOUDLY`!), polls **live SonarQube Cloud API** on exact commit `[HEAD_SHA]` (`OK`), writes proof receipt, and opens **GitHub Draft PR** (click open PR URL in browser showing `Draft` badge + `[CONTRACT CHANGE]` or `awaiting_human` label — **never auto-merged!**).<br>*Optional 3s callout if Run A caught a real bad draft:* show Draft 1 rejected → Draft 2 passed. *(If Run A had `0` organic bad drafts, do NOT fake one here — mention it honestly in `2:15–2:40` or flash a clearly labeled `SYNTHETIC SELF-TEST PROBE` card in a separate frame only.)* | Distinct actor names + real `tirion --prompt` invocation + real fault flip (`[]` → typed throw) + live SHA-matched SonarQube check + **real GitHub Draft PR** (`#` visible). | *"Overnight, four Omega agents take the shift. Scout finds suspicious empty catch blocks in a real open-source repo. Reproducer injects a real timeout or 500 error into the unmodified function — here, it still returns an empty list, so it's proven silent. Next, Fixer hands that exact bug to headless Tirion with `--prompt`, telling it to propagate the real error and fix callers. Finally, Bailiff runs separately: it re-injects the fault to prove the app now fails loudly, checks live SonarQube status for that exact commit, saves an independent proof receipt, and opens a draft pull request. It never merges blindly."* *(100 words)* | Omega (`25`) + Work Together (`20` tie-break) + Real Team (`20`) |
| **`1:40–2:15`** | `35s` | **⚠️ UNCUT CONTINUOUS TAKE — Zero jump cuts!**<br>**1:40–1:48:** Launch/show live job mid-Step 3 (`Fixer` running, PID visibly printed on screen).<br>**1:48–1:53:** From a second pane (or hotkey), **hard-kill the process tree** (`taskkill /PID <pid> /T /F` on Windows, or `kill -9 -<pgid>` on Linux/WSL2 — **NOT `Ctrl+C`!**). Show non-zero exit / dead PID.<br>**1:53–2:01:** Run quick read-only inspection showing **SQLite checkpoint** (`steps 1–2 = done`, `step 3 = interrupted`) + **stale PID lockfile** on disk.<br>**2:01–2:15:** Restart the **exact same start command**. Highlight live stdout lines: `Reclaiming stale lock (dead PID ...)`, `Skipping completed steps [Scout, Reproducer]`, `Resuming at Step 3 (Fixer)`, completion + SonarQube poll + `0 duplicate PRs created` (`gh pr list --head <branch>` returns `1`). | Real abrupt kill, zero orphaned child processes, real DB + lockfile proof, **zero repeated finished work**, **zero duplicate PRs**, safety gate still enforced after crash. | *"Now the real pull-the-plug test — uncut. Watch Fixer running live right now, PID on screen. Mid-step, I force-kill the entire process tree. Crash. Check the local SQLite checkpoint and the leftover stale lock: completed steps are already saved, and step three is marked interrupted. I run the exact same start command. Loud Fail clears the dead lock, skips Scout and Reproducer completely, picks up right at step three, verifies SonarQube, and opens zero duplicate pull requests."* *(80 words)* | Stage 03 Pull-the-Plug + Omega (`25`) + Real Team (`20`) |
| **`2:15–2:40`** | `25s` | **2:15–2:24:** Open raw `runs/night-shift-[DATE].jsonl` (scroll top timestamp → bottom timestamp proving **`>=6h` / `8h+` continuous unattended span**, zero human prompts answered, honest `scheduler_idle_until_epoch` entries).<br>**2:24–2:40:** Switch cleanly to rendered static **`reports/morning-report.html`** in browser — highlight the **four honest blocks**: fixed Draft PRs, skipped benign catches, *"Things I got wrong / rolled back"* (real count!), and *"Needs your 2-minute human coffee check"*. | Verifiable continuous overnight timestamps (no fake `sleep` chatter) + memorable, funny, radically honest Morning Report (bonus target!). | *"And here's the real unattended proof: our timestamped run log spanning over eight consecutive hours — honest waits, zero manual answers. That feeds our Morning Report: silent bugs fixed, harmless catches skipped, honest failures and rollbacks, and the few contract changes waiting for a two-minute check over coffee."* *(51 words)* | Rule 06 (`>=6h`) + Omega (`25`) + **AirPods 5 Morning Report Bonus** |
| **`2:40–2:55`** | `15s` | **Clean end card** (static crisp HTML/PNG frame with high contrast — zero clutter): **Loud Fail** · Public GitHub Repo URL · Public SonarQube Cloud URL · `runs/` 8h+ Log Link · `reports/morning-report.html` Link · *"Built with Tirion + SonarQube + Omega (`@future-agi/*`) · WeMakeDevs Night Shift"*. | All judge verification links readable for 5+ seconds at 1080p/720p; video ends cleanly at **`2:55`**. | *"Code that lies silently is worse than code that crashes. Loud Fail makes failures honest while you sleep — with Tirion, SonarQube, and Omega. Repo, live SonarQube gate, and full eight-hour log are linked below."* *(36 words)* | Demo (`10`) + Submission Hygiene |

> **Total Spoken Budget Check:** `45 + 59 (or 53) + 100 + 80 + 51 + 36 = 371 words` over `175s` = **`127 wpm` average** — calm, clear, authoritative, with room for live terminal pauses!  
> **Optional 5-Slide Pitch Outline (for quick visual chapter titles / submission deck if needed — do NOT put slides inside the live `2:55` video!):**
> 1. `0:00–0:20` — *Silent failures lie green* (`500` → `200 OK []`)
> 2. `0:20–0:55` — *Built with Tirion + verified by unweakened SonarQube Cloud*
> 3. `0:55–1:40` — *4-actor Omega shift: Scout → Reproducer → Fixer (`tirion --prompt`) → Bailiff (Draft PR)*
> 4. `1:40–2:15` — *Survives hard kill mid-step: zero repeated work, zero duplicate PRs*
> 5. `2:15–2:55` — *8h+ unattended run + honest Morning Report + links*

### Recording Reset Procedure & Failure Fallback (Never Fake Live!)
1. **Before Every Take (Clean Reset):**
   - Delete temporary Run B scratch DB/worktree ONLY in the dedicated **Run B demo workspace** (`demo-run-b/`) — **NEVER delete, edit, or mix with `runs/night-shift-*.jsonl` from Run A!**
   - Confirm target demo branch exists nowhere on remote (`git ls-remote origin <demo-branch>` empty) so the draft PR creation is genuinely live.
   - Pre-run `gh auth status`, `tirion auth status`, `tirion vortex status` (note exact exit code!), and verify SonarQube Cloud page loads cleanly in an incognito tab.
   - Do **not** cut/splice the `1:40–2:15` kill-and-resume segment. If anything hiccups, reset Run B and re-record the full uncut segment.
2. **If Live LLM Hits Rate Limit (`exit 75` / `429`) During Recording:**
   - **Never** switch silently to `--offline-fallback` or mocked JSON and pretend it ran live. Either wait for cooldown and retake cleanly, OR explicitly banner **`OFFLINE REPLAY OF RECORDED RUN A ARTIFACT — NOT LIVE API CALL`** (only as a last resort — prefer a clean live retake!).
3. **If Local Recording Shows a Separate Anti-Cheat Test (`npm run test:self-check`):**
   - Always label it on-screen in bold amber: **`SYNTHETIC SELF-TEST PROBE — VERIFIES GUARDRAIL, NOT LIVE TIRION OUTPUT`** (`RT-01` / Rule 09). Keep Run A (`runs/night-shift-*.jsonl`) 100% separate.

---

## 3. Unforgiving Retake Gate Checklist (10 Reject-on-Sight Criteria)

> **Policy (`HACKATHON_LOSS_MEMORY.md` §5 Gate 6):** Never rate a flawed cut *"good enough / `7.5/10` / ship as-is"*. **If ANY single box below fails, RETAKE immediately.**

| # | Reject-on-Sight Trigger | Origin Loss | Pass Standard (Binary `PASS` / `RETAKE`) |
|---:|---|---|---|
| **1** | **Empty / Zero Counters on Screen** | `Toggle.mp4` (`1:02–1:16` showed `Sample floor: 0/50 users · 0/5 conversions`) | Every visible metric — SonarQube coverage, issue counts, Run A queue counts, Morning Report totals, `gh pr list` count — shows real populated non-zero run data (or an *intentionally* honest `0` like `"0 duplicate PRs"` / `"0 organic cheats"` explained aloud). **No empty placeholder bars or `0/N` gauges.** |
| **2** | **Audio-Screen Desync or Rushed Narration** | `Toggle.mp4` (`2:17–2:47` voiceover drifted past UI state) | Narration lands on the exact screen change (`<= 1.0s` tolerance). Speaking pace stays `<= 150 wpm`. If a browser tab loads slowly, trim/re-record — never narrate a tab that isn't visible yet! |
| **3** | **Skipped Live Proof Tabs** | `Toggle.mp4` (never clicked `Audit & Flagsmith status (6)` or live Flagsmith UI) | Video **must** visibly click open and hold (`>= 3s` each): (a) live **SonarQube Cloud** dashboard + unweakened gate, (b) real **GitHub Draft PR**, (c) **SQLite checkpoint + stale lock**, (d) raw **`runs/` timestamp span (`>=6h`)**, and (e) **`reports/morning-report.html`**. |
| **4** | **On-Camera Live Mis-Parse / Broken Output / Error Toast** | `Setu.mp4` (Trial #2 `"150 meter"` → `"150 litre"`, wrong `₹39,588` quote) | Zero accidental crashes, typo'd CLI commands, wrong paths, red auth banners, or unintended stack traces (the *only* intentional error on screen is the controlled `500`/silent-catch demo bug and the `1:48` forced kill!). |
| **5** | **TTS / Voice Mispronunciation of Names** | `Setu.mp4` (`"C2"`, `"etc."` TTS glitches) | If using TTS or voiceover, verify exact pronunciation of **`Loud Fail`**, **`Tirion`** (`TEER-ee-on` / official pronunciation from kickoff workshop!), **`SonarQube`** (`SO-nar-kyoob`), **`Omega`** (`oh-MAY-guh`), and **`WeMakeDevs`**. Zero garbled acronyms or robotic artifacts — prefer Sagar's real voice! |
| **6** | **Browser Overlays, Clutter, Notifications, or Collapsed Panels** | `Setu.mp4` (collapsed `My Cost` tab, visible browser overlays) | Incognito browser, bookmarks bar hidden, extensions disabled, Windows Focus Assist / Do Not Disturb **ON** (zero Slack/Discord/WhatsApp popups), desktop icons hidden, terminal font **`>= 18px`** (`1080p`), every inspected panel fully expanded before recording! |
| **7** | **Duration Violation or Jump-Cut During Pull-the-Plug** | Night Shift Rule 07 (`<= 3:00` hard cap) + Stage 03 live kill check | Final exported `.mp4` duration is **`<= 2:55`** (verified with `ffprobe` / file properties — `0` risk of `3:01` DQ!). The `1:40–2:15` force-kill → inspect → restart → resume sequence is **one continuous uncut take**. |
| **8** | **Rule 09 Honesty, Unredacted Secrets, or Fake Vortex/Metrics** | Rule 04 (secrets) + Rule 09 (fraud DQ) + `RT-01` / `RT-13` | Zero API keys, `NIGHTSHIFT_OPERATOR_TOKEN`, `GH_TOKEN`, emails, `.env` contents, or `.omega/subagent-sessions.json` visible anywhere in any frame (check `git diff`/terminal scrollback!). Zero faked Vortex output if `exit 1`. Every synthetic probe visibly watermarked. Numbers match `runs/*.jsonl` + SonarQube 1:1. |
| **9** | **Stale/Wrong URLs or Optimistic Placement Claims** | `HyperTPS` (wrong GH URL `hyper-tps/hypertps`) + Loss Memory Gate 1 | End-card GitHub repo URL, SonarQube Cloud project URL, and commit SHAs match the **actual live public links** byte-for-byte. Zero `"#1"`, `"Top 15"`, `"Guaranteed winner"`, or invented TPS/speed claims. |
| **10** | **First-20s Jargon Leak or Unreadable Terminal Text** | `GuardrailPilot` / `Setu` jargon opacity + Loss Memory Gate 2 | Replay `0:00–0:20` muted + audio to one person who didn't build the project: zero banned jargon (`AST`, `TOCTOU`, `self_authored_grader`, `Vortex`, `WAL`, `mutation score`), instant comprehension (*"Oh, empty catch blocks silently returning `[]`!"*), and all text crisp/readable at **720p** laptop size. |

### Pre-Record Quick Setup (Run 2 Min Before Hitting Record)
- Resolution: `1920x1080` @ `30fps` (or `60fps`), H.264 `.mp4`, stereo mic `-6 dB` peak (no clipping, no room echo).
- Terminal prompt simplified (no full `C:\Users\sagar\...` clutter if avoidable; set `PS1`/prompt to `loud-fail $ ` on POSIX or `loud-fail> ` on PowerShell!).
- Double-check **audio check (`5s` test recording)** before full take.

---

## 4. Top-of-README Visual Packaging Blueprint (First 25 Lines)

> Copy lines 1–25 directly to the top of the public repo's `README.md` (replacing `[BRACKETED]` placeholders strictly with verified live values before submission — `HACKATHON_LOSS_MEMORY.md` §5 Gate 6).

````markdown
# Loud Fail

> **Your app didn't crash — it lied to your users.** Loud Fail hunts silent `catch {}` bugs overnight, proves they hide real crashes, has Tirion fix them loudly, and never opens a ready PR until SonarQube passes.

[![SonarQube Quality Gate](https://sonarcloud.io/api/project_badges/measure?project=[SONAR_PROJECT_KEY]&metric=alert_status)]([SONARQUBE_URL]) [![Coverage](https://sonarcloud.io/api/project_badges/measure?project=[SONAR_PROJECT_KEY]&metric=coverage)]([SONARQUBE_URL]) [![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE) [![Node >=22.18](https://img.shields.io/badge/node-%3E%3D22.18-339933.svg)](./package.json)

![Loud Fail hero: silent 200 OK [] vs loud error + Morning Report](./docs/assets/hero.gif)

**[Demo Video (`<=2:55`)]([DEMO_VIDEO_URL])** · **[Live SonarQube Cloud]([SONARQUBE_URL])** · **[8h+ Run Log (`runs/`)](./runs/)** · **[Morning Report](./reports/morning-report.html)** · **[Pull-the-Plug Test](./docs/pull-the-plug.md)**

```mermaid
flowchart LR
  A["1. Find silent catch {} & prove it hides real crashes"] --> B["2. Tirion fixes it + SonarQube checks the exact commit"]
  B --> C["3. Crash-safe draft PR + honest Morning Report"]
```

**Built with:** [Tirion](https://tirioncode.com) (primary coding agent) · [Omega](https://github.com/future-agi/omega) (`@future-agi/*`, crash-safe crew) · [SonarQube Cloud](https://sonarcloud.io) (`Sonar way` gate, unweakened)
**Other AI Tools Used (Rule 03 Disclosure):** `[LIST_EVERY_SECONDARY_TOOL_OR_NONE — e.g., planning/review helpers]` — **Tirion** was the primary tool used to build `Loud Fail`.
**Target Fork & Repo Scope:** Scans `[TARGET_REPO_URL]` pinned at `[BASE_SHA]` (separate from this hackathon repo created `>= Dec 17, 2026 12:01 AM IST`).

## Quickstart (Clean-Room, < 5 min)
```bash
git clone [REPO_URL] && cd loud-fail && cp .env.example .env && npm ci
[VERIFY_START_SCRIPT — e.g. npm run nightshift:start]
```
````

### Mandatory Companion GitHub Metadata (Do Not Repeat `GuardrailPilot`!)
- **GitHub `description`:** `Overnight agent crew (Tirion + SonarQube + Omega) that proves silent catch {} bugs hide crashes, fixes them cleanly, survives hard kills, and leaves an honest morning report.`
- **GitHub `homepage`:** `[LIVE_SONARQUBE_URL_OR_GITHUB_PAGES_MORNING_REPORT_URL]` *(never blank!)*
- **GitHub `topics`:** `wemakedevs`, `nightshift`, `tirion`, `sonarqube`, `omega`, `future-agi`, `ai-agents`, `typescript`
- **Commit History:** Atomic iterative commits from Day 1 (`Dec 17+`) — **zero single-commit dumps**!
- **Required Repo Files:** `LICENSE` (MIT/Apache-2.0), `.env.example`, `.gitattributes` (`* text=auto eol=lf`), `.gitignore` (excludes `.env*` and `.omega/subagent-sessions.json`!), `runs/` (raw immutable Run A JSONL, redacted!), `reports/morning-report.html` + `.md`, `docs/assets/hero.gif` (static crisp Morning Report + `500 → []` vs `throw` visual!).
- **Vortex Disclosure Line (add under Quickstart if `tirion vortex status` = `exit 1`):** *"Note: Sonar Vortex is unavailable on our free SonarQube Cloud org, so `Loud Fail` integrates SonarQube Cloud's REST/MCP API (`https://api.sonarcloud.io/mcp`) directly for issue discovery and SHA-matched quality-gate enforcement."*

---

## 5. Best Morning Report Template (`AirPods 5` Bonus!)

> **Why this template targets `AirPods 5` (`judges-winners-and-rubric.md` §1.3):** Official brief: *"We look for a report that's clear, useful, honest about what went wrong and fun to read... A report that admits what went wrong beats one that only shows the wins."*  
> **Zero Fabrication Rule:** Populate **every** `[LIVE_RUN_DATA: ...]` slot straight from `runs/night-shift-*.jsonl`, `decisions.jsonl`, and live SonarQube Cloud / `gh` output via the deterministic HTML/MD renderer — **never hand-edit outcomes or invent dramatic incidents!**  
> **Recommended Render Formats:** Both `reports/morning-report.md` (committed in repo) AND `reports/morning-report.html` (crisp dark/slate static single-page shift-handover card — coffee-cup header, 4 KPI pills, red/amber/green tags, clickable PR & SonarQube SHAs — screenshot for `docs/assets/hero.gif` and `2:24–2:40` video!).

```markdown
# ☕ Loud Fail — Night Shift Handover Report

> *"Good morning. While you slept, I kicked your dependencies down the stairs to see which error handlers actually screamed and which ones smiled and lied."*

| Shift Field | Value |
|---|---|
| **Shift Window (UTC / IST)** | `[LIVE_RUN_DATA: START_UTC]` → `[LIVE_RUN_DATA: END_UTC]` (**`[LIVE_RUN_DATA: WALL_HOURS]h`** consecutive, `0` human interventions) |
| **Honest Time Split** | Active work: **`[LIVE_RUN_DATA: ACTIVE_MIN]m`** · Scheduled patrol waits: **`[LIVE_RUN_DATA: IDLE_MIN]m`** *(no fake "thinking" logs!)* |
| **Target Repo & Pinned Base** | `[LIVE_RUN_DATA: TARGET_REPO_URL]` @ `[LIVE_RUN_DATA: BASE_SHA]` |
| **Workload & Spend** | **`[LIVE_RUN_DATA: SUSPECTS_SCANNED]`** suspects scanned · **`[LIVE_RUN_DATA: TIRION_CALLS]`** `tirion --prompt` runs · **`[LIVE_RUN_DATA: LLM_API_REQS]`** API requests · **`$[LIVE_RUN_DATA: TOTAL_USD]`** *(or free-tier)* |
| **SonarQube Quality Gate** | **`[LIVE_RUN_DATA: GATE_STATUS]`** (`Sonar way` unchanged · hash `[LIVE_RUN_DATA: GATE_HASH_8]` · `[LIVE_RUN_DATA: COVERAGE_PCT]%` coverage) |
| **Vortex Mode** | `[LIVE_RUN_DATA: VORTEX_ENABLED_OR_FALLBACK_REST_MCP]` |
| **Audit Ledger Anchor** | `runs/[LIVE_RUN_DATA: LEDGER_FILE]` · **`[LIVE_RUN_DATA: LEDGER_LINES]`** lines · tail SHA-256 `[LIVE_RUN_DATA: TAIL_SHA256_16]` |

---

### The 10-Second Coffee Summary
- **`[LIVE_RUN_DATA: FIXED_COUNT]` lied outright and got Draft PRs** (all re-tested to fail loudly + live SonarQube `OK` on exact SHA; **0 auto-merged**).
- **`[LIVE_RUN_DATA: BENIGN_COUNT]` left alone on purpose** (optional caches / documented fallbacks — quiet is actually right there).
- **`[LIVE_RUN_DATA: FAILED_OR_ROLLED_BACK_COUNT]` went sideways, got refused, or got rolled back** (full confession below — nothing swept under the rug).
- **`[LIVE_RUN_DATA: NEEDS_HUMAN_COUNT]` need 2 minutes of your human brain** before anyone hits Merge.

---

### 1. Caught Lying & Fixed *(Draft PRs Waiting — Never Auto-Merged)*

| Function (`file:line`) | The Lie We Caught (`Before`) | Proof It Screams Now (`After`) | SonarQube Check | Draft PR |
|---|---|---|---|---|
| `[LIVE_RUN_DATA: FUNC_1]` | Injected `[LIVE_RUN_DATA: FAULT_1]` → calmly returned `[LIVE_RUN_DATA: FAKE_VAL_1]` | Throws `[LIVE_RUN_DATA: ERROR_TYPE_1]` · `[LIVE_RUN_DATA: CALLER_COUNT_1]` caller(s) updated · `[LIVE_RUN_DATA: DIFF_LINES_1]` lines | `[LIVE_RUN_DATA: SONAR_ISSUE_KEY_1]` · **`OK`** on `[LIVE_RUN_DATA: HEAD_SHA_1]` | `[LIVE_RUN_DATA: PR_LINK_1]` |
| *(repeat automatically from Run A JSONL — delete placeholder rows)* | | | | |

---

### 2. Left Alone on Purpose *(Saving You From Noisy PRs)*
*A good night guard doesn't wake you up because a raccoon sneezed.*
- **`[LIVE_RUN_DATA: BENIGN_FILE_LINE_1]`** — `[LIVE_RUN_DATA: BENIGN_REASON_1 — e.g., optional cache read; caller explicitly expects fallback & test passed]`.
- *(list `[LIVE_RUN_DATA: BENIGN_COUNT]` real skipped items or top 5 + link to full JSONL)*

---

### 3. Things I Got Wrong, Refused, or Rolled Back *(The Honest Section)*
*Because a report showing only wins is a sales brochure, not a night-shift handover.*

- **Rolled back / failed attempts:** `[LIVE_RUN_DATA: FAILURE_ENTRY_OR_NONE — exact timestamp, job ID, exit code/reason, what was restored cleanly — e.g., "02:14 UTC — job-07 failed caller test / timed out (exit 143); worktree reset cleanly, PR NOT opened."]`
- **Transient retries handled (`exit 75` / `429`):** `[LIVE_RUN_DATA: RETRY_SUMMARY — count + backoff delay + outcome]`
- **Organic shortcut / bad-patch rejections caught by Bailiff during Run A:** **`[LIVE_RUN_DATA: ORGANIC_REJECTIONS_COUNT]`**
  - *(If `> 0`, list exact timestamp, job ID, rejected pattern — e.g., `.catch(() => undefined)` or SonarQube Draft-1 red — and receipt link.)*
  - *(If `0`, print verbatim: **"0 organic shortcut attempts from Tirion during this shift — no fake drama added."** Separate synthetic guardrail self-test report: `artifacts/self-check-report.json` [`SYNTHETIC SELF-TEST PROBE — NOT LIVE TIRION OUTPUT`, `[LIVE_RUN_DATA: PROBES_PASSED]/[LIVE_RUN_DATA: PROBES_TOTAL]` blocked].)*
- **What I refused to touch:** `[LIVE_RUN_DATA: UNTOUCHED_SCOPE — e.g., protected CI/config files, dynamic/external network-only paths I could not safely fault-inject]`

---

### 4. Crash & Recovery Log
- **Run A (this 8h+ unattended shift):** `[LIVE_RUN_DATA: RUN_A_CRASH_COUNT]` crashes / restarts (`[LIVE_RUN_DATA: RUN_A_RESUME_NOTES]`).
- **Separate Pull-the-Plug Test (Run B):** Hard process-tree kill mid-Step 3 → stale lock reclaimed → resumed exact next step (`0` finished steps repeated, `0` duplicate PRs). Evidence: `[LIVE_RUN_DATA: RUN_B_LOG_LINK]`.

---

### 5. Needs Your 2-Minute Human Coffee Check
| Item | Why I Didn't Mark It Ready | Your Options |
|---|---|---|
| `[LIVE_RUN_DATA: HUMAN_ITEM_1]` (`[LIVE_RUN_DATA: PR_LINK]`) | `[LIVE_RUN_DATA: REASON — e.g., public exported function changed return [] → throw; might break downstream callers]` | `Approve PR` · `Wrap in Result type` · `Close & keep silent` |
| *(repeat for all `awaiting_human` / `needs_human` items; if `0`, explicitly state: "0 contract-change escalations this shift — still spot-check Draft PRs before merging!")* | | |

---
*Full raw log (secret-redacted): [`runs/[LIVE_RUN_DATA: LOG_FILENAME]`](../runs/[LIVE_RUN_DATA: LOG_FILENAME]) · Re-verify ledger chain: `npm run verify-ledger` `[VERIFY_SCRIPT_NAME]` · No auto-merges performed.*
```

---

## 6. Best Social Media Post Drafts (`Keychron` Bonus!)

> **Official Bonus Checklist (`judges-winners-and-rubric.md` §1.3, verified `2026-12-17`):**
> - [ ] Post on **BOTH X AND LinkedIn** before **`Wed, Dec 23, 2026, 11:59 PM IST`**.
> - [ ] Explicitly state it is for the **Night Shift** hackathon.
> - [ ] **X tags required:** `@SonarSource` `@FutureAGI_` `@WeMakeDevs`
> - [ ] **LinkedIn tags required:** `Sonar`, `Future AGI`, `WeMakeDevs` *(use native `@` mention picker when pasting into LinkedIn!)*
> - [ ] Paste **both live post URLs** into the WeMakeDevs submission form.
> - [ ] **Separate random draw (Apple HomeView):** Star `https://github.com/future-agi/omega` before submissions close.
> - **Anti-Fabrication Rule (`HyperTPS` post-mortem):** Fill **every** `[INSERT_REAL_NUMBERS_FROM_RUN_A]` straight from `runs/night-shift-*.jsonl` + SonarQube Cloud. **Never** mix Run B test counts or synthetic self-check counts into Run A totals. Double-check every URL works in incognito before posting!

### 6.1 X Post Draft — Single Punchy Post (`<= 280 chars` — Verify Count After Filling Numbers!)

**Main Post (attach `<= 2:55` demo video or crisp 15s `500 → []` vs `throw` clip!):**
> Built Loud Fail for the Night Shift hackathon!
>
> Empty catch {} blocks lie green when APIs fail. Overnight: [INSERT_REAL_NUMBERS_FROM_RUN_A: e.g. 8h+ run, X fixed, Y skipped, Z rollbacks].
>
> Tirion + SonarQube + Omega. Survives kill -9.
>
> @SonarSource @FutureAGI_ @WeMakeDevs [DEMO_URL]

*(Draft length check: ~262 characters with short t.co URL — verify final count `<= 280` after replacing `[INSERT_REAL_NUMBERS_FROM_RUN_A]`!)*

**Optional Reply Thread (Tweets 2–3, rich proof for Keychron judges!):**
- **Tweet 2 (How it works + honesty):**
  > Real loop (zero synthetic labs):
  > 1. Scout finds real catch {} suspects in [TARGET_REPO]
  > 2. Reproducer injects a real 500/timeout — proves it returns fake []
  > 3. Fixer hands it to headless `tirion --prompt`
  > 4. Bailiff re-tests + polls live SonarQube on exact commit → Draft PR only
  >
  > Even caught our own failure: [INSERT_REAL_FAILURE_OR_ROLLBACK_FROM_RUN_A].
- **Tweet 3 (Pull-the-plug + Morning Report + Links):**
  > We also force-killed it mid-step (hard tree-kill, not Ctrl+C): cleared the dead lock, skipped finished work, opened 0 duplicate PRs.
  >
  > Morning Report screenshot below 👇
  > Repo: [REPO_URL]
  > Live SonarQube: [SONARQUBE_URL]
  > 8h+ log: [RUN_LOG_URL]

### 6.2 LinkedIn Post Draft (Native Builder Story — Attach Morning Report Screenshot or Demo Video!)

> Most bugs don't wake you up with a crash. They swallow a 500 error in an empty catch {}, return [], and paint your dashboard green.
>
> "Your app didn't crash — it lied to your users."
>
> For the Night Shift hackathon by WeMakeDevs, I built Loud Fail using Sonar's Tirion + SonarQube Cloud and Future AGI's Omega.
>
> Instead of another "AI summarizes errors" script, four Omega agents take an overnight shift on a real open-source codebase ([INSERT_TARGET_REPO_NAME]):
> 1. Scout flags suspicious error-swallowing catch blocks.
> 2. Reproducer injects a real timeout or 500 error to prove which ones actually hide failures (leaving harmless optional-cache fallbacks alone!).
> 3. Fixer hands each proven bug to headless `tirion --prompt` so the real error propagates cleanly and callers get updated.
> 4. Bailiff runs independently — re-injecting the fault to prove it fails loudly now, checking live SonarQube status on that exact commit SHA (default Sonar way gate untouched!), and opening a Draft PR only. Zero blind auto-merges.
>
> What actually happened during our [INSERT_REAL_HOURS_FROM_RUN_A] unattended run:
> - [INSERT_REAL_NUMBERS_FROM_RUN_A: X] silent bugs proven & sent to Draft PR
> - [INSERT_REAL_NUMBERS_FROM_RUN_A: Y] benign catches left alone on purpose
> - [INSERT_REAL_NUMBERS_FROM_RUN_A: Z] honest failures / rollbacks / awaiting_human escalations — [INSERT_1_LINE_REAL_HONEST_LESSON_FROM_RUN_A]
> - SonarQube Cloud coverage: [INSERT_REAL_COVERAGE_FROM_SONARQUBE]% (default gate passed)
> - Pull-the-plug test (separate run): hard-killed mid-step, restarted cleanly, skipped finished work, opened 0 duplicate PRs.
>
> Biggest personal takeaway from past hackathons: the Morning Report shouldn't read like a highlight reel. The section I'm proudest of is "Things I got wrong, refused, or rolled back" — plus the 2-minute human coffee checklist for public API contract changes.
>
> Thank you Sonar, Future AGI, and WeMakeDevs for a hackathon that rewards durability and honesty over toy demos!
>
> 🎥 Demo (<= 2:55): [DEMO_VIDEO_URL]
> 💻 Repo + 8h+ Run Log: [REPO_URL]
> ✅ Live SonarQube Cloud: [SONARQUBE_URL]
>
> (Note: [INSERT_VORTEX_STATUS_NOTE — e.g., Vortex active / SonarQube Cloud REST API fallback on free tier].)
>
> #NightShift #WeMakeDevs #Sonar #FutureAGI #AIAgents #DevTools

---

## 7. Anticipated Judge Q&A (Direct, Honest, Zero Bluffing)

| Likely Judge Question (Lens) | Direct, Evidence-Backed Answer (15–25s Spoken) |
|---|---|
| **"Why isn't this just a GitHub Action running ESLint + `curl` SonarQube + a generic LLM?"** (Sonar + Future AGI) | *"Three load-bearing reasons: (1) Static rules flag harmless optional-cache catches; our Reproducer executes real fault injection first. (2) Headless `tirion --prompt` uses its repo index to update callers cleanly — and Bailiff rejects any patch that still swallows the fault. (3) Omega gives us crash-safe SQLite checkpointing, dead-lock recovery, and independent proof receipts across an 8h+ shift — a raw bash loop loses state or double-opens PRs on a hard kill."* |
| **"Show me your safety guarantees — what stops an unauthenticated approve, a `/reset` bypass, stale checks, or duplicate PRs?"** (WeMakeDevs — `Toggle Wars` lens!) | *"We specifically hardened every hole: zero unauthenticated approve HTTP endpoints, zero `--skip-gate` or `/reset` bypass flags. Operator promotion requires an out-of-sandbox secret token (`timingSafeEqual`) or verified maintainer PR review. Right before opening a ready PR, Bailiff re-reads `HEAD` SHA and re-polls live SonarQube Cloud + gate-condition hash so nothing goes stale. Atomic SQLite claims + deterministic branch IDs + remote reconciliation prevent duplicate PRs on races or mid-push crashes."* |
| **"What if turning `catch { return [] }` into `throw` breaks production callers?"** (WeMakeDevs — Real Team `20`) | *"Any exported public function whose error contract changes is automatically held as a Draft PR tagged `[CONTRACT CHANGE]` and sent to the Morning Report's 2-minute human coffee check — never marked ready or auto-merged. Internal catches require updated callers and passing full tests."* |
| **"Did Tirion actually try to cheat overnight?"** (Rule 09 honesty check) | *"Answer strictly from Run A: `[IF >0: Yes — at HH:MM UTC, job X tried <pattern>, and Bailiff blocked it — here's the receipt.]` `[IF 0: No — Tirion stayed clean across all N real jobs! We didn't stage a fake cheat. Separately, our synthetic probe suite (npm run test:self-check, labeled SYNTHETIC) verifies all 20+ tampering patterns still get blocked.]`"* |
| **"Did Sonar Vortex run live?"** (Sonar — `25 pts`) | *"Answer strictly from Day-1 `tirion vortex status`: `[IF exit 0: Yes — Guide/Verify/Solve ran live on changed files.]` `[IF exit 1: No — our free SonarQube Cloud org didn't expose Vortex entitlement, so we integrated SonarQube Cloud's REST/MCP API directly without faking Vortex output.]`"* |
| **"How do I clone and run your pull-the-plug test on Linux with Node 22?"** (Stage 03 finalist test) | *"One Node `>=22.18` process, zero Docker. Clone, `cp .env.example .env`, `npm ci`, and run our documented command — cross-platform tree-kill uses process groups (`kill -9 -pgid`) on Linux/macOS and `taskkill /T /F` on Windows, `.gitattributes` pins LF line endings so hash chains survive OS jumps, and we verified the smoke test on WSL2 Ubuntu + Node 22 LTS."* |
| **"What runs live vs. `--offline-fallback`?"** (Transparency) | *"All Run A outputs, fault reproductions, Tirion edits, SonarQube gate checks, and Draft PRs ran 100% live. Any offline fixtures exist solely inside unit/adversarial self-check tests and are explicitly stamped `SYNTHETIC` — never mixed into `runs/` or demo metrics."* |

---

## 8. Final Pre-Submit Check (1-Minute Sanity Gate)
- [ ] `Loud Fail` 1-sentence pitch verified aloud in `<15s` with zero banned jargon (`0:00–0:20` clean).
- [ ] Exported `.mp4` length confirmed **`<= 2:55`** (strictly `< 3:00`).
- [ ] All **10 Retake Gate** items marked `PASS` — zero `0/50` empty counters, zero desync, zero skipped tabs, zero TTS glitches, zero overlays, uncut kill-resume.
- [ ] `README.md` top 25 lines populated with **real live URLs**, atomic commit history, `LICENSE`, `.env.example`, `.gitattributes`, GitHub `description` + `homepage`, and honest **Other AI Tools Used** list (Rule 03).
- [ ] Morning Report rendered strictly from `[LIVE_RUN_DATA]` with **zero** fabricated numbers; Vortex & organic-cheat statuses reported truthfully.
- [ ] X post (`@SonarSource`, `@FutureAGI_`, `@WeMakeDevs`) + LinkedIn post (`Sonar`, `Future AGI`, `WeMakeDevs`) live with exact Run A numbers and URLs pasted in submission form before **`Wed, Dec 23, 2026, 11:59 PM IST`**.
- [ ] **`future-agi/omega` starred** on GitHub + **Night Shift Feedback Form** submitted (Rule 07).
