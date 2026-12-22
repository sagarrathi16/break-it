# Break It — Hackathon Submission Pack & `<= 3:00` Video Script

**Event:** WeMakeDevs Night Shift (`Dec 17–23, 2026`, cutoff **`Wed, Dec 23, 2026 11:59 PM IST`**)  
**Team:** Solo (`sagarrathi16`)

---

## 1. Ready-to-Paste Submission Links

| Field | Exact Value |
|---|---|
| **GitHub Repo (Public, MIT, created `2026-12-17T09:21:00Z`)** | `https://github.com/sagarrathi16/break-it` |
| **SonarQube Cloud (`break-it`, `main` `OK`)** | `https://sonarcloud.io/dashboard?id=sagarrathi16_break-it` |
| **Target Fork (`relay-hub`, MIT, `eeb73247`)** | `https://github.com/sagarrathi16/relay-hub` |
| **Target Fork SonarCloud (`relay-hub`)** | `https://sonarcloud.io/dashboard?id=sagarrathi16_relay-hub` |
| **Verified Draft PR #3 (`bad-input`, Sonar `OK`, `100.0%` cov)** | `https://github.com/sagarrathi16/relay-hub/pull/3` |
| **Verified Draft PR #4 (`silent-failure`, Sonar `OK`, `100.0%` cov)** | `https://github.com/sagarrathi16/relay-hub/pull/4` |
| **Live SonarCloud Block PR #2 (`ERROR`, `62.5% < 80%`)** | `https://github.com/sagarrathi16/relay-hub/pull/2` |
| **8.12h Unattended Run A Log (`73` lines, SHA-256 valid)** | `https://github.com/sagarrathi16/break-it/blob/main/runs/night-shift-run-a-dec21.jsonl` |
| **Morning Report (MD / HTML)** | `reports/morning-report.md` & `reports/morning-report.html` |
| **Synthetic Guardrail Self-Check (Rule 09 separated)** | `artifacts/self-check-report.json` (`31/31` blocked) |
| **Omega Star Bonus (`HTTP 204` verified)** | `https://github.com/future-agi/omega` *(starred by `sagarrathi16`)* |
| **X Post URL** | `[Paste public X URL after posting]` |
| **LinkedIn Post URL** | `[Paste public LinkedIn URL after posting]` |
| **Demo Video URL (`<= 3:00`, public/unlisted)** | `[Paste YouTube/Loom URL after uploading]` |

---

## 2. Crystal-Clear `<= 2:50` Demo Video Script *(Zero Rambling, One Idea Per Screen)*

**Goal:** A judge watching **once** with zero prior context immediately understands:
1. What problem Break It solves (10s)
2. How **Tirion + SonarQube Cloud + Omega** work together (25s)
3. Real **8.12h unattended Run A** proof (`PR #3` & `PR #4` verified `OK`, `PR #2` blocked at `62.5%`) (55s)
4. **Live uncut Pull-the-Plug** kill + resume (45s)
5. **Nightly Judge Roast** Morning Report + honest caveats (25s)

**Before hitting Record (Prep Checklist):**
- [ ] Close browser notifications, emails, `.env`, and Slack/Discord popups.
- [ ] Set browser zoom to `125%` so numbers/badges are effortless to read.
- [ ] Pre-open 5 tabs in exact order:
  1. `https://github.com/sagarrathi16/break-it` (README top diagram + table)
  2. `https://sonarcloud.io/dashboard?id=sagarrathi16_break-it` (`main` green `OK`)
  3. `https://github.com/sagarrathi16/relay-hub/pull/3` and `/pull/4` (verified `OK`) + `/pull/2` (blocked `62.5%`)
  4. `C:\Users\sagar\Projects\break-it\reports\morning-report.html` (file opened locally in browser)
  5. Clean PowerShell terminal in `C:\Users\sagar\Projects\break-it` (zoomed to `16pt`, clear scrollback)
- [ ] Pre-open `runs/night-shift-run-a-dec21.jsonl` in VS Code (showing lines 1–6 and 68–73 with UTC+IST timestamps).
- [ ] **Never** show `0/0` counters, `.env`, tokens, or personal emails on screen.
- [ ] Check final exported video length is **`<= 2:55`** (`<= 175s`, safe margin under `3:00`).

### Second-by-Second Shot List (`2:45` total)

| Time | On Screen | Narration (Read Naturally — ~370 words total) |
|---|---|---|
| **0:00–0:15** *(Hook)* | Tab 1: `break-it` README hero quote + Mermaid diagram. | "Your CI tests are green, yet swallowed errors and bad inputs still break production. I built **Break It** for WeMakeDevs Night Shift — an overnight crew that finds hidden bugs, proves each one with a failing test, has **Tirion** fix the real code, and gates every Draft PR on **SonarQube Cloud**." |
| **0:15–0:40** *(Architecture & Both Tools)* | Highlight Mermaid diagram in Tab 1 → briefly switch to Tab 2 (`sonarcloud.io` `break-it` `OK`, `86%+` coverage). | "It runs **Omega** to orchestrate the full loop: **Breaker** scans with four deterministic attack packs — bad input, silent failure, double-call races, and partial-failure boundaries — then **Fixer** calls headless **Tirion** inside an isolated git worktree using Omega Recipe 52. **Bailiff** verifies everything outside the worktree against seven gates, including Omega Recipe 59 and the unmodified **Sonar way** quality gate on SonarQube Cloud — which you see passing right here on `break-it` itself." |
| **0:40–1:15** *(8.12h Run A Proof + Verified PRs)* | Show `night-shift-run-a-dec21.jsonl` lines 1 & 73 (`2026-12-21T16:34Z → 2026-12-22T00:41Z`, UTC + IST) → switch to Tab 3: **PR #3** (`decodeHtmlEntities`, `Checks: verify ✓`) and **PR #4** (`computeMediaDHashes`, `Checks: verify ✓`). | "Here is the real **8.12-hour unattended Run A** on `sagarrathi16/relay-hub` — nine hourly epochs, dual UTC and IST timestamps, 37 Tirion runs, zero human touches, and a valid 73-line SHA-256 hash-chained ledger. Break It pre-filtered 23 cleanup catches at zero LLM cost, sampled 27 suspects across all four packs, skipped 21 more safely, and opened two verified Draft PRs — never auto-merged: **PR #3** adds a runtime guard on `decodeHtmlEntities`, and **PR #4** stops swallowing `AbortError` and `TypeError` in `computeMediaDHashes`. Both passed CI and live SonarQube Cloud with **100% new-code coverage and zero issues**." |
| **1:15–1:35** *(Gate Not Weakened)* | Click **PR #2** (`readRuntimeFile`) → show SonarCloud `ERROR` (`new_coverage=62.5% < 80%`) or `morning-report.html` quarantine line. | "More importantly, it refuses to cheat. **PR #2** passed all local tests and CI, yet **SonarQube Cloud** flagged **62.5% new-code coverage** against the 80% gate — so Bailiff quarantined it cleanly. Three more patches that broke existing tests never even left the local worktree." |
| **1:35–2:20** *(LIVE Uncut Pull-the-Plug Test)* | Tab 5: PowerShell terminal (uncut!). Run the exact 2 commands below showing `lock_reclaimed` + `epoch_skipped_completed` + `WSL2` test pass. | "Now the pull-the-plug recovery test. Every step is checkpointed in `node:sqlite` WAL storage. I run a shift, simulate a dead owner PID crash, and run `resume`. Watch: Break It reclaims the stale lock, skips the already-completed epoch without repeating work, verifies the hash chain, and writes the report. This exact recovery suite also passes on Linux Node 22 in WSL2." |
| **2:20–2:45** *(Nightly Judge Roast + Honest Wrap)* | Tab 4: `reports/morning-report.html` — scroll cleanly across KPI cards, Telemetry, Verified PRs, Refused/Quarantined, and Ledger Anchor. | "Every morning ends with the **Nightly Judge Roast** — generated straight from the immutable log. It tells you what broke, how long it actually worked versus waited, links every receipt and PR, and is honest about what went wrong — including noting when Vortex was unavailable on this org so it fell back to the SonarQube Cloud REST API, and flagging PR #4's catch tradeoff for human review. Zero auto-merges, zero bypass flags, ready for your morning coffee." |

### Exact Commands to Paste During the 1:35–2:20 Live Clip (Verified `exit 0`, ~11s, Preserves `reports/morning-report.*`)
```powershell
$t = Join-Path $env:TEMP ("bi-demo-" + [guid]::NewGuid().ToString("N").Substring(0,6))
mkdir "$t\repo\src","$t\state","$t\runs","$t\reports" | Out-Null
'{"name":"demo","type":"module"}' | Set-Content "$t\repo\package.json"
'export function load() { try { return JSON.parse("{}"); } catch { return []; } }' | Set-Content "$t\repo\src\api.ts"
git -C "$t\repo" init -b main | Out-Null; git -C "$t\repo" config user.email demo@example.com; git -C "$t\repo" config user.name Demo
git -C "$t\repo" add -A; git -C "$t\repo" commit -m init | Out-Null
node dist/cli/main.js shift --repo "$t\repo" --state-dir "$t\state" --runs-dir "$t\runs" --out-dir "$t\reports" --run-id runb-demo --epochs 1 --epoch-interval-ms 0 --offline-fallback
'{"pid":999999,"hostname":"dead","startedAtUtc":"2026-12-22T00:00:00Z"}' | Set-Content "$t\state\coordinator.lock"
node dist/cli/main.js resume --repo "$t\repo" --state-dir "$t\state" --runs-dir "$t\runs" --out-dir "$t\reports" --run-id runb-demo --epochs 1 --epoch-interval-ms 0 --offline-fallback
Get-Content "$t\runs\night-shift-runb-demo.jsonl" | Select-Object -Last 2
Remove-Item -Recurse -Force $t
```
*(Wait: remember when showing `--offline-fallback` on camera, briefly state "offline local demo repo for recovery only — Run A used live Tirion and SonarQube Cloud" so judges instantly see Rule 09 separation!)*

---

## 3. Social Media Drafts (Bonus 2 — Post BOTH Publicly Before `Dec 23 11:59 PM IST`)

### X (Twitter) Draft
> Built **Break It** for the WeMakeDevs "Night Shift" hackathon using @SonarSource Tirion + SonarQube Cloud and @FutureAGI_ Omega (@WeMakeDevs).
>
> Green CI still hides swallowed errors and bad inputs. Break It ran **8.12h unattended** overnight on `relay-hub` (9/9 epochs, 0 auto-merges):
> - 2 verified Draft PRs passing live SonarCloud (`100%` new-code cov, `0` issues)
> - 1 PR blocked live by SonarCloud (`62.5% < 80%`)
> - 3 broken patches quarantined locally
> - Windows + WSL2 Node 22 pull-the-plug recovery verified
>
> Repo + raw logs + Morning Report: https://github.com/sagarrathi16/break-it

### LinkedIn Draft
> For the **WeMakeDevs "Night Shift"** hackathon, I built **Break It** — an overnight repo hardener powered by **Sonar** (Tirion + SonarQube Cloud) and **Future AGI** (Omega).
>
> The problem: green CI builds still ship swallowed errors, unguarded inputs, and half-written files. Break It scans deterministically with 4 attack packs, proves bugs with a failing Vitest test first, hands patches to headless **Tirion** inside isolated git worktrees (Omega Recipe 52), and enforces a 7-gate **Bailiff** verifier (including Omega Recipe 59 and the unmodified Sonar way gate on SonarQube Cloud) before opening Draft PRs — never auto-merging.
>
> Real results from my **8.12-hour unattended Run A** on `sagarrathi16/relay-hub` (Dec 21–22, 2026):
> - 9/9 hourly epochs completed with an intact 73-line SHA-256 hash-chained log (`valid: true` on both Windows and WSL2 Node 22)
> - 2 verified Draft PRs passing CI + SonarCloud `OK` (`100%` new-code coverage, `0` issues)
> - 1 Draft PR blocked live by SonarCloud (`62.5% < 80%` new-code coverage)
> - 3 patches quarantined locally before push
> - 23 cleanup catches pre-filtered at 0 LLM cost; 21/27 sampled suspects skipped safely
>
> Repo, raw logs, Nightly Judge Roast, and live demo: https://github.com/sagarrathi16/break-it
>
> Thanks to Sonar, Future AGI, and WeMakeDevs for hosting Night Shift!

*(Remember to tag the official company pages **Sonar**, **Future AGI**, and **WeMakeDevs** using LinkedIn's `@` picker before publishing!)*

---

## 4. Tirion + Omega Feedback Form Notes (Rule 07)

**What worked well:**
- **Tirion (`0.5.0.983`)** headless `--prompt` + Windows MXC sandbox worked reliably across 3 × 8h+ unattended shifts (106 total invocations across `dec18`, `dec20`, `dec21`) with zero hangs once `user-settings.toml` disabled interactive telemetry prompts.
- Read-only `--mode ask` repro synthesis was fast (`~10–30s`) and clean.
- **Omega (`@future-agi/omega-core 1.4.2`)** `validateAgentWorkflow`, `CommandSubagentRunner`, `SubagentSupervisor`, and independent `decidePromotion` (`Recipe 59`) integrated cleanly into a single Node.js `>=22.18` process on both Windows and WSL2.

**What broke / tripped us up:**
- **SonarCloud Automatic Analysis skipped Draft PRs** on `agent-skills-cli` (`HTTP 404` / `pullRequests: []`), even after marking them ready — switching to GitHub Actions CI fixed PR decoration immediately.
- **Vortex availability** returned `unavailable_free_org` (`exit 1`) on our public free org (`sagarrathi16`), requiring an explicit REST API fallback.
- Tirion occasionally emitted `npx` / `cmd` (blocked under fail-on-ask) until the prompt explicitly mandated `node node_modules/vitest/vitest.mjs run`, and occasionally inserted `@ts-expect-error` inside generated test files or edited catch headers asymmetrically.

**What's missing / would help next:**
- A built-in machine-readable `--json` flag / schema docs for Tirion's `usage` and `session_id` fields across versions.
- Clearer Vortex eligibility messaging in the CLI when importing a public GitHub repo on a free SonarCloud org.
- First-class helper in Omega for git-worktree build preparation before running child verifier tests (to avoid missing gitignored `dist/` artifacts).
