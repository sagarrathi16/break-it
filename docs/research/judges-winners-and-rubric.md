# WeMakeDevs "Night Shift" — Judging Rubric, Past Winners & Proof Map

> **Event:** WeMakeDevs **Night Shift** (sponsored by **Sonar** and **Future AGI**)  
> **Event Window:** `Thu, Dec 17, 2026, 12:01 AM IST` → `Wed, Dec 23, 2026, 11:59 PM IST` (Winners announced Early January 2027)  
> **Primary Official Sources (accessed `2026-12-17`):**
> - Main page: `https://www.wemakedevs.org/hackathons/nightshift` (cached snapshot `nightshift_text.txt` / `nightshift_rsc.txt`)
> - Rules page: `https://www.wemakedevs.org/hackathons/nightshift/rules` (cached snapshot `ns_rules.txt`)
> - Schedule page: `https://www.wemakedevs.org/hackathons/nightshift/schedule` (cached snapshot `ns_schedule.txt`)
> - Resources page: `https://www.wemakedevs.org/hackathons/nightshift/resources` (cached snapshot `ns_resources.txt`)
> - Tirion Docs (`Scripts and CI` & `SonarQube checks / Vortex`): `https://www.tirioncode.com/docs/automation/` · `https://www.tirioncode.com/docs/vortex/` (cached snapshots `tirion_automation.txt` / `tirion_vortex.txt`)
> - Internal Loss Memory: `C:\Users\sagar\Documents\hackathon-agent-orchestrator\HACKATHON_LOSS_MEMORY.md` (updated `2026-12-17`)
>
> **Verification & Placement Disclaimer:** Every factual claim below is labeled `FACT`, `INFERENCE`, or `ASSUMPTION`. Winning is never guaranteed; nothing in this report forecasts a placement, finalist slot, or win probability.

---

## 1. Official Judging Process, Qualification Gates & 100-Point Rubric (VERBATIM)

### 1.1 Three-Stage Judging Funnel (`FACT` — `nightshift_text.txt:266-278`, accessed `2026-12-17`)

| Stage | Label | Who Runs It | Official Scope (Verbatim) |
|---|---|---|---|
| **01** | **Every submission** | WeMakeDevs | "Checked by WeMakeDevs for the basics: a public repo, a passing SonarQube quality gate, agents running on Omega, a 6-hour run log, the pull-the-plug test, a working demo video and the feedback form." |
| **02** | **Shortlist** | WeMakeDevs | "Put together by WeMakeDevs." |
| **03** | **Finalists** | Sonar, Future AGI & WeMakeDevs | "Scored out of 100 by Sonar, Future AGI and WeMakeDevs, using the criteria below. The highest total wins Best use of both tools, Sonar picks Best use of Tirion and Future AGI picks Best use of Omega. For the top finalists, the judges run the pull-the-plug test themselves." |

> **Hard Gate (`FACT` — `nightshift_text.txt:168`, `350-351`; `ns_rules.txt:81-98`):**
> - "To win any prize, your project has to use both tools. Build it with Tirion and run your agents on Omega. A project that only uses one of them can't win."
> - Code, agents, and SonarQube project must be **created during the hackathon** (`Dec 17–23, 2026`), public repo with an **open-source license**, `README`, and **no secrets committed**.
> - Must pass **the event's SonarQube quality gate** on `main` — **"and you can't change or weaken that gate."**
> - Must run unattended for **at least 6 consecutive hours** during the hackathon ("If your agents stop to ask you something, that's fine, but answering them counts as touching them." — `nightshift_text.txt:357`).
> - Demo video **≤ 3 minutes** + **feedback form** on Tirion and Omega.
> - **Disqualification trigger (Rule 09):** "Faked logs, staged demos or recycled projects mean disqualification."
> - **Employer IP ban (Rule 08):** Do not use employer code, data, or secrets; personal repos, forks of OSS projects, or sample apps are permitted (`nightshift_text.txt:363-365`).
> - **Other AI coding tools:** Permitted, *"but Tirion has to be the main tool you build with. List any other tools you used in your README."* (`nightshift_text.txt:361`).

### 1.2 Official 100-Point Scorecard — Verbatim (`FACT` — `nightshift_text.txt:279-313`; `nightshift_rsc.txt:91-98`, accessed `2026-12-17`)

| Points | Official Criterion Name (Verbatim) | Judged By | Official Scoring Description (Verbatim) |
|---:|---|---|---|
| **25** | **How well you used Tirion and SonarQube** | **Sonar** | "Tirion is central to how the project was built, SonarQube issues are found and fixed where you can see it, and the quality gate passes on real code, not on a nearly empty repo." |
| **25** | **How well you used Omega** | **Future AGI** | "Agents with clear roles that hand work to each other, progress saved properly with no finished work repeated after a restart, and a long unattended run with a readable log." |
| **20** | **How well the two tools work together** | **Sonar and Future AGI** | "Good, Better or Best, as described in Prizes. The more your agents rely on Tirion and SonarQube to check their work, the more points you get." |
| **20** | **Would a real team leave this running?** | **WeMakeDevs** | "The chore is a real one, and the work your agents do can be trusted." |
| **10** | **Demo video** | **WeMakeDevs** | "Clear in 3 minutes or less, showing both tools and the pull-the-plug test." |
| **100** | **Total** | **Sonar + Future AGI + WeMakeDevs** | **Tie-break (Verbatim):** *"If two projects have the same total, the one with the higher "work together" score wins."* |

> **Note on Prize-Allocation Mechanics (`FACT` — `nightshift_text.txt:123-132`, `178`, `211`, `367`):**
> - **Best use of both tools (`$1,500` cash):** Highest total score out of 100.
> - **Best use of Tirion (`$1,000` cash):** Picked by Sonar from the Tirion scores (25 pts).
> - **Best use of Omega (`$1,000` cash):** Picked by Future AGI from the Omega scores (25 pts).
> - Cash prize rule: *"Each team can win one of the three cash prizes, and any qualifying team can also win either bonus."* (`$3,500` in cash prizes; hero text cites `"$5,000 in prizes"` reflecting hardware bonuses/draw.)
> - `INFERENCE`: Because **each team can win only one cash prize** and **Best use of both tools** uses the `20`-point **Work Together** criterion as the tie-breaker, targeting the **"Best"** tier of Tirion+Omega synergy simultaneously unlocks the `$1,500` top prize AND insulates a team if Sonar or Future AGI gives a near-perfect 25/25 to a specialist contender.

### 1.3 Separate Bonus Criteria & Draw (`FACT` — `nightshift_text.txt:133-166`, `312-313`, accessed `2026-12-17`)

| Bonus | Prize | Judged / Run By | Official Criteria & Submission Requirement (Verbatim) |
|---|---|---|---|
| **Best Morning Report** | AirPods 5 for every team member | **WeMakeDevs** (separately) | *"We look for a report that's clear, useful, honest about what went wrong and fun to read."* Also in Prizes: *"Every night shift ends with a handover. Have your agents leave you a morning report of what they did, what they fixed and what needs your attention, and show it in your demo. The funniest, smartest or most useful one wins."* Tip: *"Keep it short and honest. A report that admits what went wrong beats one that only shows the wins."* Suggested formats: Slack/Discord message, short email digest with links to every change, one-page dashboard, short voice note, or comic-strip recap. |
| **Best Social Media Post** | Keychron mechanical keyboard | **WeMakeDevs** (separately) | Share what you built on **both X and LinkedIn**, say it's for the Night Shift hackathon, tag **X:** `@SonarSource`, `@FutureAGI_`, `@WeMakeDevs` and **LinkedIn:** `Sonar`, `Future AGI`, `WeMakeDevs`. Add both post links on the submission form before `Wed, Dec 23, 2026, 11:59 PM IST`. |
| **Omega Star Draw** | Apple HomeView (random draw) | WeMakeDevs | Star `https://github.com/future-agi/omega` on GitHub before submissions close (registered participants only). |

---

## 2. Announced Judges & Organizational Domain Lenses

### 2.1 Named Individual Judges — Status Flag
- **Individual named judges:** **`[Not publicly indexed]`** (`FACT` — checked `nightshift_text.txt`, `nightshift_rsc.txt`, `ns_rules.txt`, `ns_schedule.txt`, `ns_resources.txt`, and live web search on `2026-12-17`). No individual judge names, bios, or handles have been published by WeMakeDevs, Sonar, or Future AGI for Night Shift. **Do not invent or assume judge identities.**

### 2.2 Public Organizational Judging Lenses (`FACT` sources + `INFERENCE` lens)

| Organization | Official Points Controlled | Public Role / Domain Focus (`FACT`) | What They Are Actually Optimizing For (`INFERENCE`) |
|---|---|---|---|
| **Sonar** (`sonarsource.com` / `tirioncode.com`) | `25` pts (Tirion+SonarQube) + share of `20` pts (Work Together) + picks `$1,000` Best use of Tirion | Code quality & security tooling company; sponsors **Tirion** (beta coding agent with 31 providers + local Ollama/LM Studio, Vortex 3-phase `Guide`/`Verify`/`Solve` checks, `tirion --prompt` headless CLI, hosted SonarQube MCP Server) and **SonarQube Cloud**. | Real evidence that **Tirion actually wrote and fixed the project** (not just mentioned in README), **SonarQube caught real bugs/vulns/code smells and Tirion resolved them visibly** (git history, Vortex logs, PR comments, issue resolution timeline), and the project runs on a **substantive repo**, not a toy stub engineered to pass a gate easily. |
| **Future AGI** (`github.com/future-agi/omega`) | `25` pts (Omega) + share of `20` pts (Work Together) + picks `$1,000` Best use of Omega | Open-source Apache-2.0 framework (`@future-agi/omega-core`, `@future-agi/omega-sdk`, `@future-agi/omega-memory`; TS & Python) built for long-running multi-agent teams with crash recovery, scheduling, and CLI subagent supervision (Cookbook recipes `39`, `41`, `45`, `46`, `52`). | Genuine **multi-agent role separation & handoffs** (not one monolithic loop labeled "agents"), **durable disk checkpointing** where completed steps are *proven* skipped after crash/restart, **supervision of headless CLI agents (`tirion --prompt`)** per Recipe 52, and a **real, readable 6h+ unattended run log** proving Omega kept going overnight. |
| **WeMakeDevs** (`wemakedevs.org`) | `20` pts (Real team?) + `10` pts (Demo video) + **Shortlist gatekeeper** + **Pull-the-plug live verifier** + Both Bonuses | Developer education & hackathon community organizer (`Toggle Wars`, `Flip the Switch`). Explicitly owns Stage 01 filtering, Stage 02 shortlist, live finalist pull-the-plug verification, and Morning Report / Social prizes. | Past WeMakeDevs judging (verified verbatim from `Toggle Wars` `16/20` feedback) proves WeMakeDevs reviewers **actually inspect backend routes, auth, bypasses, edge cases, and git/README hygiene**, reward **real end-to-end artifacts & non-obvious hooks**, and penalize **synthetic simulators, broken demo cuts, and unverified safety guarantees**. |

---

## 3. Official "Good vs. Better vs. Best" Synergy Ladder → Observable Proof Artifacts

Exact verbatim ladder from `nightshift_text.txt:181-190` (`FACT`, accessed `2026-12-17`):

| Tier | Official Wording (Verbatim) | Expected Score Band (`INFERENCE` on 20-pt Tie-Break) | Observable Code, Log & Video Proof Artifacts Required |
|---|---|---|---|
| **Good** | *"You built it with Tirion and it runs on Omega."* | `6–10 / 20` (Qualifies; loses tie-breaks) | • Repo commit history / README note showing Tirion used at build time.<br>• Omega orchestrates agents overnight.<br>• SonarQube passes on `main`.<br>• **Gap:** Runtime agents never query SonarQube or call Tirion during the night shift. |
| **Better** | *"Your Omega agents also read SonarQube results, like failed checks or open issues, and act on them."* | `11–15 / 20` (Competitive shortlist; vulnerable to top finalists) | • Omega Scout/Triage agent polls SonarQube Cloud API or **SonarQube MCP Server** (`issues`, `quality gates` — `tirion_vortex.txt:215-220`) during unattended run.<br>• Run log shows real SonarQube issue keys, severities, and actions taken (e.g., filing tickets, grouping debt, or skipping unsafe rules).<br>• **Gap:** Fixes are generated by a raw LLM call or unverified script instead of handing code edits to Tirion + re-gating with SonarQube. |
| **Best** | *"Your Omega agents hand every code change to Tirion, and nothing gets merged until SonarQube passes it. Tirion makes sure the code is right, and Omega makes sure the work keeps going."* *(Tip: `tirion --prompt`, Omega Cookbook Recipe 52)* | **`18–20 / 20` (Wins tie-breaker & unlocks Best use of both tools)** | **All 7 observable artifacts must be live & verifiable:**<br>1. **Headless Tirion invocation inside Omega Worker (`Recipe 52` pattern):** Omega explicitly spawns `tirion --prompt` (or `-p`) with `--prompt-permission-mode fail-on-ask`, `--timeout <sec>`, `--format result-json` (or `jsonl`), capturing `final_text`, `outcome`, `session_id`, and `usage` (`tirion_automation.txt:78-177`).<br>2. **Exit-code & `--resume` crash recovery:** Transient disconnect exit code `75` and cancel/timeout `130`/`143` handled cleanly, storing `session_id` in Omega's durable checkpoint so post-crash restart resumes rather than redoing completed edits (`tirion_automation.txt:149-157, 175-177`).<br>3. **Vortex 3-phase execution visible in runtime:** `Guide` (coding guidelines, intended architecture, dependency vuln/malware/license check) → `Verify` (agentic analysis) → `Solve` (fixes introduced issues, re-analyzes) (`tirion_vortex.txt:120-137`).<br>4. **Hard merge/PR gate backed by SonarQube:** Programmatic check (Branch Protection + SonarQube Quality Gate status polled from SonarQube Cloud API / MCP Server **at merge/PR time — no TOCTOU stale read**) that **blocks** merge/auto-PR-ready promotion whenever Quality Gate != `OK` or `new_issues > 0`, routing failures back to Tirion (up to bounded retry N, then quarantining in Morning Report!).<br>5. **Real rejected-then-fixed proof artifact:** At least one overnight run trace where SonarQube **caught a real issue** in a first draft, **blocked the merge**, handed the issue back to Tirion, and **only passed/opened PR after green re-analysis** — plus at least one **unfixed/quarantined** item honestly flagged "Needs you" in the Morning Report.<br>6. **Unweakened gate verifiable in CI/SonarQube:** Default `Sonar way` (or event's exact gate) untouched, zero `// NOSONAR` / `@SuppressWarnings` / exclusion hacks to force green.<br>7. **Distinct Omega agent roles supervising Tirion:** e.g., Planner/Scout → Tirion Worker (`Recipe 52`) → Independent Verifier (tests + live SonarQube Gate poll) → Morning-Report Scribe (`Recipe 46` / `45` / `39` / `41`). |

> **Pitfall Alert (`FACT` — `nightshift_text.txt:119`):** Do **NOT** install anything from the `@omega` npm scope. Official packages are `@future-agi/omega-core`, `@future-agi/omega-sdk`, and `@future-agi/omega-memory` (Node.js `22.18+`, or `omega-client` on PyPI).

---

## 4. Cross-Reference: Past WeMakeDevs Losses vs. Confirmed Winners

*Verification transparency per `judging-panel-analyst.md`: All entries below are from `metadata/transcript/write-up/official screenshot/repo inspection` documented in `HACKATHON_LOSS_MEMORY.md` (`2026-12-17`) — **not** direct video re-watches (`watched` = false).*

### 4.1 Deconstruction Table — Toggle Wars (`Nov 26–29, 2026`) & Flip the Switch (`Nov 4–7, 2026`)

| Event & Outcome | Project (Builder) | One-Sentence Insight / Hook | Real Stack & Execution Depth | Why It Won — or What Cost Us the Win |
|---|---|---|---|---|
| **Toggle Wars — Track 01 Winner (`$2,000`)** (`FACT` — `@WeMakeDevs` screenshot + GH) | **`Mr. Smith`** (Fahad Khan, `@dezloperr`) — `github.com/Fahad-Dezloper/Mr-Smith` | A/B test your website *specifically for visiting AI agents* (`ai_agents` segment) and ship the winning UX only to agents while humans keep the classic site. | Flagsmith `ai_agents` segment + real live sites (Booking, Airbnb, Agoda) + `120` real Claude agents cutting tokens `32%` (`>99%` chance to win). | **Unconventional reframe of the sponsor primitive.** Real live external targets + measurable real-agent outcome instead of a toy preset. |
| **Toggle Wars — Track 02 Winner (`$1,000`, our track)** (`FACT` — `@WeMakeDevs` screenshot + GH) | **`Flag Guardian`** (Faizan, `@Faizan711`) — `github.com/Faizan711/flagsmith-hackathon-flag-guardian` | One workflow managing a flag's entire life: pre-flight staging parity → progressive rollout (`5→25→50→100%`) → human-approved PR deleting dead flags. | **Flagsmith CLI + Python SDK + Claude Code + `gh` CLI** opening real GitHub cleanup PRs and archiving flags. | **Closed the full real developer lifecycle** using real external CLI tools (exact parallel to Night Shift's `Omega → Tirion --prompt → SonarQube Gate → PR`!). |
| **Toggle Wars — Bonus Winner** (`FACT` — `wemakedevs.org/hackathons/flagsmith/projects` + GH) | **`FlagGuard`** (Mr Strange, `@mr_strange`) — `github.com/mrstrange1708/flagguard` · `flagguard.vercel.app` | Stop broken remote-config JSON before prod with schema validation and instant webhook rollback — solving open Flagsmith GitHub Issue `#3457` (PR `#4043`). | Live interactive Vercel break/fix sandbox tied directly to a real upstream sponsor issue (`#3457`). | **Anchored directly to a real upstream pain + live try-it link.** Judges could feel the problem break and heal in seconds. |
| **Toggle Wars — Track 03 & Track 04 Winners** (`FACT`) | **`Flagsmith for WebStorm`** (`jasonetorres`) · **`flagsmith-prove-it`** (`vasusadariya`) | Native IDE plugin (Kotlin) · Reusable Agent Skill proving A/B changes + guarded rollouts + cleanup PRs. | Real Kotlin IDE plugin · Reusable Agent Skill + PR automation. | Real developer-ecosystem artifacts judges could install/run immediately. |
| **Toggle Wars — Our Loss (`16/20`: `4/4/4/4`)** (`FACT` — dashboard + verbatim judge comment) | **`GuardrailPilot (T2-02)`** (`sagarrathi16/guardrail-pilot`) | Roll back noisy A/B experiments (`pause + rollout=0%`, `CI_low <= 0` lock) with Gemini Decision Briefs inside a local `invoice_extraction` simulator. | FastAPI + React + SQLite WAL + local OSS Flagsmith. **Synthetic traffic (`Run Baseline 210` / `Inject Messy Wave`).** Single commit `868ca63`, blank GH `description`/`homepage`, 0 README screenshots/video. | **Exact 4-point loss anatomy:** (1) Unauthenticated `/approve` (`router.py:172`), `/reset` bypass (`router.py:271`), missing TOCTOU revalidation + race/partial-rollback holes (`executor.py:44-119`); (2) Synthetic lab vs. real lifecycle; (3) Theme/name overlap with `Flag Guardian`/`FlagGuard` without an unconventional hook; (4) `Toggle.mp4` showed `0/50` empty stats bars, desynced at `2:17–2:47`, and skipped `Audit & Flagsmith status (6)`. |
| **Flip the Switch — Track 01 Winner (`$2,000`)** (`FACT` — `@WeMakeDevs` screenshot) | **`Dibs`** (Yarra Vivek) | Save selected easy tickets for junior developers and use AI agents to **coach** them instead of writing the code for them. | **Claude Code + Codex + Go/SQLite + `dibs-guard`** (distinct real agents + human juniors). | **Counter-intuitive angle inside a dev-workflow track.** Plain-English 1-sentence hook; real multi-agent coordination. |
| **Flip the Switch — Track 02 Winner (`$2,000`)** (`FACT` — `@WeMakeDevs` screenshot + `abhi-0404/carecircle`) | **`CareCircle`** (Abhishek Kumar) | Shared family Discord room where agents track meds/appointments and **another sibling must tap `[Approve]`** before sensitive actions lock in. | Real Discord (`#sharma-circle` + `#sharma-ma`), distinct actors (`@meds`/`@coordinator`/`@scribe` + deterministic `@pillbox`/`@ledger`), **`answeredBy` `403` enforcement tests**. | **Real multi-actor separation + tested approval enforcement** (direct opposite of `GuardrailPilot`'s missing operator auth!). |
| **Flip the Switch — Our Loss** (`FACT` — `HACKATHON_LOSS_MEMORY.md` §2.3) | **`SentinelOps`** (`sagarrathi16/SentinelOps`) | Automated SRE war-room bot in Mattermost diagnosing and remediating incidents. | Docker + Mattermost + Postgres; **hardcoded `git_bisect_analyzer.py`, `time.sleep(0.5)` in `remediator.py`, static SARIF `results: []`**; 1 sequential Python bot. | **Top track cliché + stubbed core + fake multi-agent.** Late Docker/Postgres debugging killed polish time. |

### 4.2 Verbatim Judge Warning from Toggle Wars (`16/20`) — Direct Transfer to Night Shift

From our **own** WeMakeDevs judge comment (`media_1796791815592_ddb54d16.jpg`, `HACKATHON_LOSS_MEMORY.md:137-143`, `FACT`):
> *"One important area I would encourage you to revisit is approval enforcement. **The approval endpoint lacks operator authentication, and the experiment reset endpoint can bypass the decision approval workflow. Revalidating statistical results before executing an approved change and testing partial rollback failures and concurrent approval requests would make your safety guarantees more dependable.**"*

**What this proves for Night Shift (`INFERENCE` — high confidence, same organizer):**
1. WeMakeDevs reviewers **DO open your source code** (they caught `router.py:172`, `router.py:271`, and `executor.py:44-119` by reading actual code!).
2. For an **unattended overnight agent** whose core promise is *"wake up to code that's checked and holds up"* (`nightshift_text.txt:35`), the **exact same 5 adversarial checks** apply with 2× higher stakes:
   - **Auth / Scoping:** Can an unauthenticated call, agent prompt injection, or mis-scoped token trigger merge/push/approve?
   - **Bypass Paths:** Is there a helper flag (`--skip-gate`, `/reset`, `--force`, fallback branch, catch-all `except: return True`) that skips the SonarQube quality gate or human approval?
   - **TOCTOU Revalidation:** Between Tirion's edit, test run, and final merge/PR-ready mark, could `main` move or a fresh SonarQube scan turn red? **Re-fetch SonarQube gate status for the exact commit SHA immediately before merge/promotion.**
   - **Concurrency / Idempotency:** What happens if the process restarts while two workers or a retry race on the same issue/PR/branch? Enforce atomic lock/claim + idempotency keys (e.g., deterministic branch name + git commit hash check + persisted step ledger) so you never open duplicate PRs or double-apply patches.
   - **Partial-Failure Recovery:** What happens if step 3a (`git push` / PR opened) succeeds and step 3b (checkpoint write / SonarQube poll / comment post) crashes at `SIGKILL`? Test crash injection at **every** boundary!

### 4.3 Winning vs. Losing Anti-Patterns Specific to Night Shift

| Winning Pattern (Grounded in Evidence) | Losing Anti-Pattern (From Our Post-Mortems) |
|---|---|
| **Real developer repo + real external lifecycle** (`Flag Guardian` CLI → PR; `FlagGuard` issue `#3457` → fix) | Synthetic toy loop (`GuardrailPilot` `invoice_extraction` preset) or stubbed `time.sleep` / static SARIF (`SentinelOps`) |
| **Plain-English 1-sentence hook with a sharp wedge** (`Dibs`: "coach juniors, don't write their code"; `Mr. Smith`: "A/B test UX for AI agents") | Generic cliché title/framing ("Autonomous Overnight DevOps Self-Healer") or niche jargon even the owner struggles to explain |
| **Distinct multi-actor handoffs with real boundaries** (`CareCircle` sibling `403` locks; Omega `Recipe 46` Planner/Worker/Verifier) | Single sequential script with `print("[Agent 1]")` / `print("[Agent 2]")` labels |
| **Atomic git history + rich top-of-README visual packaging** (hero GIF/diagram, SonarQube badge + project URL, 6h run log link, `<=3:00` video, `.env.example`, license) | 1 squashed commit (`868ca63 first commit`), blank GH `description`/`homepage`, 0 screenshots, hidden proof |
| **Honest logs & Morning Report admitting failures** (shows blocked PRs, flaky retries, crashes recovered, what needs human judgment) | Sanitized all-green highlight reel, faked timestamps (Rule 09 DQ!), or hiding errors |
| **Clean-room reproducible demo & unforgiving video retake gate** | Empty counters (`0/50`), audio-video desync, skipped live SonarQube/Tirion proof screen, unverified claims |

---

## 5. What Judges Actually Check in the **Live "Pull-the-Plug" Test**

Official promise (`FACT` — `nightshift_text.txt:278`, `359`, accessed `2026-12-17`):
> *"For the top finalists, the judges run the pull-the-plug test themselves."*  
> *"Stop your program in the middle of a job, as if it crashed, then start it again. Your agents should carry on from their last saved step without redoing work they already finished."*

Because the exact judge test script is **`[Not publicly indexed]`**, the attack checklist below combines the official Omega/Night Shift contract (`FACT`) with the exact code-level rigor observed in Toggle Wars (`INFERENCE` anchored on §4.2):

### Judge Pull-the-Plug Attack Matrix

1. **Clean-Room Boot Test (`README` + `.env.example`):**
   - Judge clones your public repo fresh on a clean machine (no hidden local DBs, no hardcoded paths like `C:\Users\...`).
   - Can they boot with `README` instructions in `< 5 min` using their own model key (or Ollama) and a safe test/sample repo (without needing private credentials to your personal GitHub org)?
2. **Hard Kill (`SIGKILL` / `kill -9` / Closing Terminal Mid-Step):**
   - **Not** just graceful `Ctrl+C` (`SIGINT`)! Judges may kill the terminal window or send `SIGKILL` (`137`) **mid-step** — including **while a subprocess (`tirion --prompt`, test runner, or SonarQube poll) is actively running** or immediately after step `N` completes before step `N+1` starts.
   - *Pass bar:* Crash never corrupts checkpoint state (must use **atomic temp-file write + rename** or **SQLite WAL / Omega durable state**).
3. **Zero Repeated Finished Work:**
   - Restarting the exact launch command prints/logs an unmistakable resume marker (e.g., `Resuming job <id> from step 4/6 — skipping completed steps [1, 2, 3]`).
   - Check timestamps, git commits, LLM/Tirion invocation counts, and side effects: **steps 1–3 MUST NOT re-invoke Tirion or re-run expensive completed phases.**
4. **Partial-Step / Mid-Subprocess Recovery & Orphan Cleanup:**
   - If killed *during* step 3 (e.g., Tirion edited files on branch `nightshift/task-42` or exited `130`/`143`), restart detects the dirty worktree/saved `session_id` and either resumes via `tirion --resume <session_id>` or cleanly resets **only the uncommitted scratch state of step 3** and re-executes step 3 idempotently — never crashing on `"branch already exists"` or `"lockfile held"`!
   - Handle **stale PID/lock files** so a dead process's lock never deadlocks restart!
5. **External Idempotency (No Duplicate Side Effects):**
   - Restarting must **not** open a duplicate PR, post duplicate issue comments, push duplicate commits, or corrupt `runs/night-shift.log` (append-only JSONL/structured log, preserved across restarts with a clear `PROCESS_RESTART` / `RESUMED_FROM_STEP` event!).
6. **Safety Gate Survival Across Crash:**
   - A crash or restart must **never** accidentally mark an unverified step as `passed`, skip the SonarQube Quality Gate check, weaken the gate, or merge a branch before fresh SHA-matched SonarQube verification completes.
7. **Automated Verification You Should Ship in the Repo:**
   - Include a deterministic `npm run test:crash` / `scripts/pull-the-plug-test.sh` (or `.ps1` + `.sh`!) that **actually spawns the real process, kills it mid-step with `SIGKILL`/forced termination, restarts it, and asserts**: (a) exit `0`, (b) completed step count untouched (`call_count[step_1..3] == 1`), (c) no duplicate artifacts, (d) checkpoint JSON/DB integrity intact, (e) stale lock reclaimed, (f) SonarQube gate check still executed before completion. *(Note: never pass a fake/mock test as your demo — use it to complement the real live kill in your video!)*

---

## 6. How to Turn a `4/5` into a `5/5` on Every Single Criterion (+ Morning Report Bonus)

| Criterion (Weight / Judge) | What Gets a **`4/5` (Good Finalist — Like `GuardrailPilot` `16/20`)** | What Gets a **`5/5` (Prize-Contending Proof Bar)** |
|---|---|---|
| **Tirion & SonarQube (`25` pts · Sonar)** | Built with Tirion (mentioned in README), SonarQube badge is green on `main`, a couple of fixes mentioned verbally. | **Public proof trail:** Atomic commit history showing Tirion building iteratively (not 1-commit dump); `.tirion`/Vortex logs or screenshots showing **real SonarQube issues found → fixed → re-analyzed green**; non-trivial, clean codebase (real logic + tests, not a tiny wrapper); **default/event Quality Gate strictly unweakened** (zero `NOSONAR`/exclusion cheats); explicit README log of Tirion vs. any other tool used. |
| **Omega (`25` pts · Future AGI)** | 2–3 agent classes wired in Omega, checkpoints written to disk, 6-hour log exists with periodic polling. | **Textbook + battle-hardened Omega:** Uses official `@future-agi/omega-*` packages (never `@omega`); **distinct specialized agents** with typed handoffs (`Recipe 45`/`46` style — e.g., Scout, Coder-Supervisor [`Recipe 52`], Independent Verifier, Report Scribe); **proven crash-safe step checkpoints** (`Recipe 39`) skipping all completed work + surviving `SIGKILL` mid-subprocess + reclaiming stale locks; **real 6h+ unattended timestamped log** (`runs/`) covering actual work cycles, waits/backoff, at least one real error/retry/recovery, and **zero manual human intervention** during the 6h window. |
| **Work Together (`20` pts · Sonar + Future AGI · TIE-BREAKER!)** | "Better" tier: Omega reads SonarQube API issues and prints suggestions or calls a generic LLM to patch them. | **"Best" tier locked in code:** Every single code change is **executed by headless `tirion --prompt` (with `--format result-json` / `--resume` / `fail-on-ask`) supervised by an Omega worker (`Recipe 52`)**; Vortex runs `Guide/Verify/Solve`; **SonarQube Quality Gate polls the exact pushed commit SHA right before PR-ready/merge** and **hard-blocks** failing changes, looping back to Tirion up to bounded retries and quarantining unresolved items honestly; **at least one live trace where SonarQube rejects Attempt 1 and Tirion fixes Attempt 2 to pass**. |
| **Would a Real Team Leave This Running? (`20` pts · WeMakeDevs)** | Solves a recognizable dev chore on a clean sample repo, basic safety note in README. | **Sharp, non-cliché wedge + adversarial production trust:** (1) Plain-English 1-sentence value anyone understands in 5 seconds; (2) Works on a **real codebase** (own real project / OSS fork, not synthetic fake arrays); (3) **Hard guardrails against unattended disasters**: scoped PR-only mode (never force-push `main`), max diff/file/cost/token/retry budgets, protected-file denylist (no CI/gate/auth tampering!), operator auth on any approval endpoint, **no `/reset` or `--skip-gate` bypasses**, **TOCTOU SHA revalidation**, **idempotency/concurrency locks**, **tested partial-failure rollback**, and **honest escalation** when uncertain ("I didn't touch this — here's why"). |
| **Demo Video (`10` pts · WeMakeDevs)** | Clear `<= 3:00` walkthrough showing slides/UI, mentioning Tirion and Omega, graceful `Ctrl+C` restart. | **Zero-defect live proof cut (`2:30–2:55`):** Opens on the hook + concrete overnight outcome in `< 20s` (never empty bars or jargon); shows **real Tirion + Vortex SonarQube fix**; shows **real Omega multi-agent handoff + 6h run log excerpt**; shows **real hard `SIGKILL`/terminal-close pull-the-plug test mid-step AND restart proving zero repeated work + green resume**; shows **blocked-then-fixed SonarQube gate + Morning Report**; crystal-clear audio, zero desync, zero overlays, exact metric parity with repo logs. |
| **Bonus: Best Morning Report (AirPods 5 / member · WeMakeDevs)** | Generic Markdown bullet list of "5 PRs opened, Quality Gate passed." | **Memorable, concise, brutally honest handover** that makes a sleepy engineer grin AND trust it in 15 seconds: headline TL;DR + cost/time + **wins with clickable SHAs/diffs** + **honest "What went wrong & what I didn't touch" section** (failed retry, quarantined issue, crash at `03:12 AM` recovered at `03:13 AM` — *no sugar-coating!*) + **one clear `"Needs you (30s)"` decision list** + **distinctive fun format** (e.g., crisp shift-handover card / Discord digest / voice brief / comic recap). |

---

## 7. Rubric-to-Proof Map & Recommended `<= 3:00` Demo Timeline

### 7.1 Mandatory `<= 180s` Video Beat Sheet (`INFERENCE` optimized for all 5 rubric items + Morning Report bonus)

| Timestamp | Duration | Rubric Criterion Served | Required On-Screen Live Proof (No Slides!) |
|---|---|---|---|
| `0:00 – 0:18` | `18s` | **Real Team (`20`) + Demo (`10`)** | Hook in 1 plain English sentence + **finished Morning Report on screen** showing overnight result on a real repo (including 1 honest failure + 1 SonarQube-blocked draft + "Needs you" item). |
| `0:18 – 0:48` | `30s` | **Tirion + SonarQube (`25`)** | Show **Tirion** writing/fixing project code with **Vortex** live (`Guide` / `Verify` / `Solve`) + **real SonarQube Cloud project page** (real LOC, real resolved issue history, **unweakened Quality Gate: PASSED**). |
| `0:48 – 1:25` | `37s` | **Omega (`25`) + Work Together (`20` tie-break)** | Live architecture execution: show Omega specialized agents handing off a real task to headless `tirion --prompt` (`--format result-json` / Recipe 52), **SonarQube rejecting Draft 1** (gate fail / new issue), looping back to Tirion, **Draft 2 passing gate** and opening a draft PR. |
| `1:25 – 2:10` | `45s` | **Pull-the-Plug Test (Stage 03 Gate + `25` Omega + `20` Real Team)** | **Uncut live kill:** In the middle of step `k` of `N` (visible running PID + progress), **kill process / close terminal**. Wait 2s. Restart exact command. Show checkpoint resume (`skipping completed steps 1..k-1`), no duplicate commits/PRs, clean completion + SonarQube gate still enforced. |
| `2:10 – 2:35` | `25s` | **6-Hour Run Log (`25` Omega + Rule 06)** | Open `runs/night-shift.log` (actual `>= 6h` continuous timestamps, no manual intervention, readable agent roles, token/cost summary, retries, recovery events). |
| `2:35 – 2:55` | `20s` | **Morning Report Bonus + Close** | Highlight the **honest failure / "Needs you"** item in the Morning Report (fun, short, useful, trustworthy) + public GitHub repo & SonarQube Cloud URLs + clean fade out (`<= 2:55`, safely under `3:00`). |

### 7.2 Unforgiving Pre-Submission Anti-Loss Audit (Enforced by `HACKATHON_LOSS_MEMORY.md` §5)
- [ ] **No optimistic claims** anywhere in README/pitch (`"guaranteed winner"`, `"#1"`, etc.).
- [ ] **15-Second Plain-English Test:** Owner can explain what the agent crew does, why Tirion+SonarQube are essential, and why Omega is essential in 1 breath each without jargon.
- [ ] **Atomic git commits** preserved from Day 1 (`Dec 17+`) — zero single-commit dumps.
- [ ] **GitHub metadata complete:** `description`, `homepage` (if hosted dashboard/report), topics, OSS license (`MIT`/`Apache-2.0`), `.env.example`, zero committed secrets.
- [ ] **Top 20 lines of `README.md`:** Hero visual/Morning Report screenshot + 3-step plain diagram + **SonarQube Cloud link & badge** + **6h run log link** + **`<=3:00` Demo Video link** + **Tools Used transparency note** (listing Tirion as primary + any secondary tools per FAQ).
- [ ] **Video Retake Gate:** Re-record immediately if ANY counter shows `0/0`, ANY audio desyncs, ANY proof tab (SonarQube Cloud / live `SIGKILL` / `runs/` log) is skipped, TTS mangles the product name, or browser overlays appear.
- [ ] **Bonus submissions ready before `Wed, Dec 23, 2026, 11:59 PM IST`:** Feedback form submitted, X + LinkedIn posts live tagging all 3 handles each (`@SonarSource`, `@FutureAGI_`, `@WeMakeDevs` / `Sonar`, `Future AGI`, `WeMakeDevs`), `future-agi/omega` starred on GitHub.

---

## 8. Explicit Open Unknowns (`[Not publicly indexed]`)

| Item | Status | Notes |
|---|---|---|
| Individual named judges from Sonar, Future AGI, WeMakeDevs | `[Not publicly indexed]` | Only judging *organizations* are listed on official pages (`2026-12-17`). Monitor kickoff stream / Discord for any later announcements. |
| Exact sub-weight breakdown inside each `25` / `20` / `10` bucket | `[Not publicly indexed]` | Treat each stated phrase in the verbatim description as roughly equal weight until clarified. |
| Exact `"event's SonarQube quality gate"` profile name (e.g. default `Sonar way` vs custom) | `[Not publicly indexed]` | Official Rule 05 says *"the event's SonarQube quality gate, and you can't change or weaken that gate."* Verify in WeMakeDevs Discord / kickoff recording before locking CI. |
| Shortlist size / finalist count / number of teams judges run pull-the-plug on | `[Not publicly indexed]` | Optimize for clean-room judge reproducibility assuming *every* finalist gets tested. |
| Exact registration/participant headcount for Night Shift | `[Not publicly indexed]` | Do not extrapolate from `Flip the Switch` (`702` projects). |
| Kickoff stream & sponsor workshop dates/recordings | `[Not publicly indexed]` | FAQ (`nightshift_text.txt:349`) promises kickoff + workshops (recorded). Attend live / watch recordings immediately per Anti-Loss Gate #7! |
| Exact feedback form fields | `[Not publicly indexed]` | Official page says *"what worked, what broke and what's missing"* (`nightshift_text.txt:116`) — keep a live friction log while building with Tirion & Omega! |

---

## 9. Source Index (Accessed `2026-12-17`)

- `FACT` — WeMakeDevs Night Shift main page: `https://www.wemakedevs.org/hackathons/nightshift` (`nightshift_text.txt`, `nightshift_rsc.txt`)
- `FACT` — WeMakeDevs Night Shift rules: `https://www.wemakedevs.org/hackathons/nightshift/rules` (`ns_rules.txt`)
- `FACT` — WeMakeDevs Night Shift schedule: `https://www.wemakedevs.org/hackathons/nightshift/schedule` (`ns_schedule.txt`)
- `FACT` — WeMakeDevs Night Shift resources: `https://www.wemakedevs.org/hackathons/nightshift/resources` (`ns_resources.txt`)
- `FACT` — Tirion headless CLI & CI docs: `https://www.tirioncode.com/docs/automation/` (`tirion_automation.txt`)
- `FACT` — Tirion SonarQube checks (Vortex) docs: `https://www.tirioncode.com/docs/vortex/` (`tirion_vortex.txt`)
- `FACT` — Omega GitHub & Cookbook: `https://github.com/future-agi/omega` (linked from `ns_resources_urls.txt`)
- `FACT` — Prior WeMakeDevs events & verbatim Toggle Wars `16/20` judge comment: `HACKATHON_LOSS_MEMORY.md` (`https://www.wemakedevs.org/hackathons/flagsmith/projects`, `github.com/Fahad-Dezloper/Mr-Smith`, `github.com/Faizan711/flagsmith-hackathon-flag-guardian`, `github.com/mrstrange1708/flagguard`, `github.com/abhi-0404/carecircle`, `github.com/sagarrathi16/guardrail-pilot`, `github.com/sagarrathi16/SentinelOps`)
