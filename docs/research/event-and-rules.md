# Event Intelligence & Rules: WeMakeDevs "Night Shift" Hackathon

> **Compiled by:** `event-intelligence-researcher`  
> **Access Date:** `2026-12-17` (snapshot taken `~14:06 IST` / `08:36 UTC`)  
> **Canonical URL:** https://www.wemakedevs.org/hackathons/nightshift  
> **Confidence Labels:** Every non-trivial claim is tagged `FACT` (directly stated on an official page/doc snapshot), `INFERENCE` (logical consequence or risk analysis from facts), or `ASSUMPTION` (working hypothesis pending confirmation).

---

## 1. Executive Snapshot

| Field | Value | Label & Source |
|---|---|---|
| **Official Event Name** | Night Shift (`Night Shift: Build AI agents that work while you sleep`) | `FACT` — [Overview](https://www.wemakedevs.org/hackathons/nightshift), accessed `2026-12-17` |
| **Edition / Format** | Dec 17–23, 2026 · Online (1-week hackathon) | `FACT` — [Overview](https://www.wemakedevs.org/hackathons/nightshift), accessed `2026-12-17` |
| **Organizer** | WeMakeDevs | `FACT` — [Overview](https://www.wemakedevs.org/hackathons/nightshift), accessed `2026-12-17` |
| **Sponsors** | **Sonar** (Tirion coding agent + SonarQube Cloud) and **Future AGI** (Omega agent framework) | `FACT` — [Overview](https://www.wemakedevs.org/hackathons/nightshift), accessed `2026-12-17` |
| **Target Audience & Eligibility** | Built for platform engineers, SREs, and developers, **open to everyone worldwide**; no job title required | `FACT` — [Overview](https://www.wemakedevs.org/hackathons/nightshift), [Rules](https://www.wemakedevs.org/hackathons/nightshift/rules), accessed `2026-12-17` |
| **Team Size** | **Solo or up to 4 members**; 1 team per person; every member must register on WeMakeDevs | `FACT` — [Rules](https://www.wemakedevs.org/hackathons/nightshift/rules), [Overview FAQ](https://www.wemakedevs.org/hackathons/nightshift), accessed `2026-12-17` |
| **Hacking Window** | `Thu, Dec 17, 2026, 12:01 AM IST` (`Dec 16, 18:31 UTC`) → `Wed, Dec 23, 2026, 11:59 PM IST` (`Dec 23, 18:29 UTC`) — **`167h 58m`** total (`~6d 9h 52m` remaining as of `2026-12-17 14:06 IST`) | `FACT` (IST) / `INFERENCE` (UTC conversion & remaining time) — [Schedule](https://www.wemakedevs.org/hackathons/nightshift/schedule), accessed `2026-12-17` |
| **Status Right Now** | **LIVE** (hacking already started `14h+` ago) | `INFERENCE` — relative to `2026-12-17T08:36Z` |
| **Challenge Structure** | **Single challenge** ("pick a boring developer chore, and build AI agents that do it overnight without you"); no separate sub-tracks | `FACT` — [Overview](https://www.wemakedevs.org/hackathons/nightshift), accessed `2026-12-17` |
| **Mandatory Stack** | **Both tools required to qualify for ANY prize:** Built with **Tirion** (Sonar) + SonarQube Cloud quality gate passing on `main`, and agents running on **Omega** (Future AGI) | `FACT` — [Overview](https://www.wemakedevs.org/hackathons/nightshift), [Rules](https://www.wemakedevs.org/hackathons/nightshift/rules), accessed `2026-12-17` |
| **Headline vs. Itemized Prizes** | Hero says **"$5,000 in prizes"** *plus* hardware bonuses; itemized cash prizes sum to **`$3,500`** (`$1,500 + $1,000 + $1,000`) + AirPods 5 + Keychron keyboard + Apple HomeView draw (**`$1,500` gap flagged in §7**) | `FACT` (verbatim amounts) / `INFERENCE` (sum discrepancy) — [Overview](https://www.wemakedevs.org/hackathons/nightshift), accessed `2026-12-17` |
| **Participation Cost** | Free to enter (Tirion free in beta; Omega Apache-2.0 OSS; SonarQube Cloud free for public repos). Participants pay own LLM usage, or use free local models (Ollama / LM Studio) or ChatGPT/GitHub Copilot sign-in in Tirion | `FACT` — [Overview FAQ](https://www.wemakedevs.org/hackathons/nightshift), accessed `2026-12-17` |
| **Key Unique Gates** | (1) Unweakened SonarQube quality gate passing on `main`, (2) **>=6 continuous unattended hours** logged with timestamps (answering prompts resets it), (3) **pull-the-plug crash-resume test** (judges re-run it on top finalists), (4) **`<=3:00` demo video**, (5) **feedback form** | `FACT` — [Rules](https://www.wemakedevs.org/hackathons/nightshift/rules), [Overview](https://www.wemakedevs.org/hackathons/nightshift), accessed `2026-12-17` |

**One-Sentence Plain-English Takeaway:** Build a small team of Omega agents (created primarily with Tirion) that runs a real recurring developer chore unattended for 6+ consecutive hours overnight, survives a live mid-job kill-and-resume, keeps SonarQube's unweakened quality gate green on `main`, and leaves an honest morning report.

---

## 2. Timeline & Key Dates

| Milestone | IST (Canonical) | UTC (Converted) | Details & Notes | Label & Source |
|---|---|---|---|---|
| **Registration** | Open now | Open now | Register solo or team of up to 4 on the event page; every member must register. Planning allowed before start, code cannot be pre-built. | `FACT` — [Schedule](https://www.wemakedevs.org/hackathons/nightshift/schedule), accessed `2026-12-17` |
| **Hacking Starts** | **Thu, Dec 17, 2026, 12:01 AM IST** | Wed, Dec 16, 2026, 18:31 UTC | Create public GitHub repo, SonarQube Cloud project, and start building agents with Tirion. | `FACT` (IST) / `INFERENCE` (UTC) — [Schedule](https://www.wemakedevs.org/hackathons/nightshift/schedule), [Rules](https://www.wemakedevs.org/hackathons/nightshift/rules), accessed `2026-12-17` |
| **Kickoff Stream & Sponsor Workshops** | **TBA (Unpublished)** | TBA | FAQ confirms WeMakeDevs will run a kickoff stream and sponsor workshops, all recorded for later viewing. Attend/watch to check for Rule 05 quality-gate or log-format clarifications (`HACKATHON_LOSS_MEMORY.md` §5 Gate 7). | `FACT` (exists & recorded) — [Overview FAQ](https://www.wemakedevs.org/hackathons/nightshift), accessed `2026-12-17` |
| **Submissions Close** | **Wed, Dec 23, 2026, 11:59 PM IST** | Wed, Dec 23, 2026, 18:29 UTC | Repo, SonarQube link, >=6h run log, <=3:00 video, and feedback form due. X + LinkedIn posts must be live and `future-agi/omega` starred before close for bonus/draw eligibility. | `FACT` (IST) / `INFERENCE` (UTC) — [Schedule](https://www.wemakedevs.org/hackathons/nightshift/schedule), accessed `2026-12-17` |
| **Winners Announced** | **Early January 2027** | Early January 2027 | Exact date unpublished. Sonar, Future AGI, and WeMakeDevs score finalists; top finalists have pull-the-plug test re-run by judges. | `FACT` — [Schedule](https://www.wemakedevs.org/hackathons/nightshift/schedule), [Overview](https://www.wemakedevs.org/hackathons/nightshift), accessed `2026-12-17` |

---

## 3. Prize Breakdown & Track/Award Matrix

There is **one unified challenge** — no separate domain tracks. To win **any** prize (cash or bonus), the project **must use both Tirion and Omega**. (`FACT` — [Overview](https://www.wemakedevs.org/hackathons/nightshift), accessed `2026-12-17`.)

| Award | Prize | Category / Eligibility | Who Selects & Basis | Stacking Rule | Label & Source |
|---|---|---|---|---|---|
| **Best use of both tools** | **`$1,500` cash** | Must qualify on both Tirion + Omega | Sonar, Future AGI & WeMakeDevs — highest total score out of 100 | Max **1 cash prize** per team | `FACT` — [Overview](https://www.wemakedevs.org/hackathons/nightshift), accessed `2026-12-17` |
| **Best use of Tirion** | **`$1,000` cash** | Must qualify on both Tirion + Omega | **Sonar** — selected from the Tirion scores | Max **1 cash prize** per team | `FACT` — [Overview](https://www.wemakedevs.org/hackathons/nightshift), accessed `2026-12-17` |
| **Best use of Omega** | **`$1,000` cash** | Must qualify on both Tirion + Omega | **Future AGI** — selected from the Omega scores | Max **1 cash prize** per team | `FACT` — [Overview](https://www.wemakedevs.org/hackathons/nightshift), accessed `2026-12-17` |
| **Bonus: Best Morning Report** | **AirPods 5 for every team member** | Any qualifying team | **WeMakeDevs** — separate bonus judging: *"clear, useful, honest about what went wrong and fun to read"* (shown in demo) | Can stack with a cash prize (*"any qualifying team can also win either bonus"*) | `FACT` — [Overview](https://www.wemakedevs.org/hackathons/nightshift), accessed `2026-12-17` |
| **Bonus: Best Social Media Post** | **Keychron mechanical keyboard** | Post on **both X and LinkedIn** before deadline, state it is for Night Shift hackathon, tag X (`@SonarSource`, `@FutureAGI_`, `@WeMakeDevs`) & LinkedIn (`Sonar`, `Future AGI`, `WeMakeDevs`), and include both post URLs in submission | **WeMakeDevs** — best post | Can stack with a cash prize | `FACT` — [Overview](https://www.wemakedevs.org/hackathons/nightshift), accessed `2026-12-17` |
| **Bonus Draw: Star Omega** | **Apple HomeView** | 1 random registered participant who stars https://github.com/future-agi/omega before submissions close | Random draw | Independent of project score | `FACT` — [Overview](https://www.wemakedevs.org/hackathons/nightshift), accessed `2026-12-17` |

- **Sharing & International Shipping:** *"Prizes are shared within the team. Each team can win one of the three cash prizes, and any qualifying team can also win either bonus. If we can't ship a prize to your country, you get the cash value instead."* (`FACT` — [Overview](https://www.wemakedevs.org/hackathons/nightshift), accessed `2026-12-17`.)
- **Cash Total Check:** `$1,500 + $1,000 + $1,000 = $3,500` cash, whereas the hero states `"$5,000 in prizes"` *plus* `"AirPods 5... Keychron... Apple HomeView draw"`. **The `$1,500` difference is not itemized as cash** (see §7 Unknowns & Conflicts). (`INFERENCE` — [Overview](https://www.wemakedevs.org/hackathons/nightshift), accessed `2026-12-17`.)

### Official Morning Report Ideas (Bonus Target)
Overview lists illustrative formats: Slack/Discord morning message, short email digest with links to every change, one-page dashboard of the night's work, short voice note read out by agents, or comic-strip recap. Explicit tip: **"Keep it short and honest. A report that admits what went wrong beats one that only shows the wins."** (`FACT` — [Overview](https://www.wemakedevs.org/hackathons/nightshift), accessed `2026-12-17`.)

### Official Starter Ideas Listed (Anti-Cliché Reference)
The Overview page explicitly seeds **9 starter examples** (meaning high participant crowding should be assumed on these exact tropes unless sharpened with a contrarian mechanism):
1. Tech debt night crew
2. Dependency night watch
3. Flaky test hunter
4. Issue triage desk
5. Overnight incident watcher
6. Docs drift fixer
7. Pull request babysitter
8. Alert triage desk
9. Config drift checker
(`FACT` list — [Overview](https://www.wemakedevs.org/hackathons/nightshift); `INFERENCE` crowding warning — `.agents/AGENTS.md` §2.)

---

## 4. Judging Pipeline & 100-Point Scorecard

### 3-Stage Process
1. **Stage 01 — Every submission (Pass/Fail Gate by WeMakeDevs):** Checks public repo, passing SonarQube quality gate, agents running on Omega, 6-hour run log, pull-the-plug test, working demo video, and feedback form. (`FACT` — [Overview](https://www.wemakedevs.org/hackathons/nightshift), accessed `2026-12-17`.)
2. **Stage 02 — Shortlist:** Compiled by WeMakeDevs. (`FACT` — [Overview](https://www.wemakedevs.org/hackathons/nightshift), accessed `2026-12-17`.)
3. **Stage 03 — Finalists (Scored /100):** Scored by Sonar, Future AGI, and WeMakeDevs. **Live verification:** *"For the top finalists, the judges run the pull-the-plug test themselves."* (`FACT` — [Overview](https://www.wemakedevs.org/hackathons/nightshift), accessed `2026-12-17`.)

### Official Rubric (100 Points + Tie-Breaker)

| Points | Criterion | Judge(s) | What Earns Points | Label & Source |
|---|---|---|---|---|
| **25** | **How well you used Tirion and SonarQube** | Sonar | Tirion is central to how the project was built; SonarQube issues are found & fixed visibly; quality gate passes on **real code**, not a nearly empty repo. | `FACT` — [Overview](https://www.wemakedevs.org/hackathons/nightshift), accessed `2026-12-17` |
| **25** | **How well you used Omega** | Future AGI | Agents have clear roles handing work to each other; progress saved properly with **no finished work repeated after a restart**; long unattended run with readable log. | `FACT` — [Overview](https://www.wemakedevs.org/hackathons/nightshift), accessed `2026-12-17` |
| **20** | **How well the two tools work together** | Sonar & Future AGI | **Good:** Built with Tirion, runs on Omega. **Better:** Omega agents also read SonarQube results (failed checks / open issues) and act on them. **Best:** Omega agents hand every code change to Tirion (`tirion --prompt`), and **nothing gets merged until SonarQube passes it**. | `FACT` — [Overview](https://www.wemakedevs.org/hackathons/nightshift), accessed `2026-12-17` |
| **20** | **Would a real team leave this running?** | WeMakeDevs | Chore is a real recurring one, and agent output can be trusted. | `FACT` — [Overview](https://www.wemakedevs.org/hackathons/nightshift), accessed `2026-12-17` |
| **10** | **Demo video** | WeMakeDevs | Clear in `<= 3:00`, showing both tools and the pull-the-plug test. | `FACT` — [Overview](https://www.wemakedevs.org/hackathons/nightshift), accessed `2026-12-17` |

- **Tie-breaker:** Higher **"How well the two tools work together"** (`20 pt`) score wins. (`FACT` — [Overview](https://www.wemakedevs.org/hackathons/nightshift), accessed `2026-12-17`.)
- **Scoring Disclaimer (`HACKATHON_LOSS_MEMORY.md` §5 Gate 1):** Do not translate internal scorecard estimates into placement predictions. Passing Stage 01 qualifies for judging; it does not predict finalist or winner placement.

---

## 5. Hard Compliance & Disqualification Checklist

### All 9 Official Rules (`https://www.wemakedevs.org/hackathons/nightshift/rules`)

- [ ] **Rule 01 — Team & Eligibility:** Solo or team of up to 4; each person on **only 1 team**; open worldwide; every member registered on WeMakeDevs; WeMakeDevs Code of Conduct followed throughout. (`FACT`)
- [ ] **Rule 02 — Hackathon Creation Window:** Code, agents, and SonarQube Cloud project **must be created between `Dec 17, 2026 12:01 AM IST` and `Dec 23, 2026 11:59 PM IST`**. Planning beforehand is permitted. (`FACT`)
- [ ] **Rule 03 — Mandatory Tools (`Tirion` + `Omega`):** Built primarily with **Tirion**; agents run on **Omega**. Other AI coding tools are allowed *only* as secondary helpers and **must be listed in `README.md`**. (`FACT` — [Rules](https://www.wemakedevs.org/hackathons/nightshift/rules), [Overview FAQ](https://www.wemakedevs.org/hackathons/nightshift))
  - **Package safety warning in official starter prompt:** Install `@future-agi/omega-core`, `@future-agi/omega-sdk`, and `@future-agi/omega-memory` on npm — **never install anything from the `@omega` scope**. Node.js `22.18+` required for Omega CLI/library (`npm i -g @future-agi/omega`). Python alternative exists (`omega-client` on PyPI; check parity before choosing). (`FACT` — [Overview](https://www.wemakedevs.org/hackathons/nightshift), [Resources](https://www.wemakedevs.org/hackathons/nightshift/resources))
- [ ] **Rule 04 — Public Repo, License, README, Zero Secrets:** Public GitHub repo, **open-source license file** (`LICENSE`), clear `README.md` (what agents do, how to run them, `.env.example`, and list of any other AI coding tools used), and **zero committed secrets** (including inside `runs/` logs, git history, screenshots, and config files!). (`FACT`)
- [ ] **Rule 05 — Event's SonarQube Quality Gate Passing on `main`:** Repo connected to **SonarQube Cloud** (free for public GitHub projects), project link submitted, **quality gate passing on `main`**, and **cannot change or weaken that gate**. (`FACT`)
- [ ] **Rule 06 — >= 6-Hour Continuous Unattended Run Log:** Agents run **unattended for at least 6 hours in a row** during the hackathon, with timestamped log committed/linked (official guide recommends `runs/` folder). **Answering an agent prompt counts as touching them** and breaks the streak. (`FACT` — [Rules](https://www.wemakedevs.org/hackathons/nightshift/rules), [Overview FAQ](https://www.wemakedevs.org/hackathons/nightshift))
- [ ] **Rule 07 — Demo Video `<= 3:00` + Pull-the-Plug + Feedback Form:** Demo video strictly **`<= 3:00`**, showing **Tirion building with SonarQube checks**, **agents running**, and the **pull-the-plug test**. **Submit the feedback form** covering Tirion & Omega (what worked, what broke, what's missing). (`FACT`)
- [ ] **Rule 08 — Zero Employer IP / Data / Secrets:** Build on own time & computer; do **not** use employer code, data, or secrets. Target repo may be a personal repo, OSS fork, or sample app (*"a real repo you're allowed to use... It doesn't need to be production code."*). (`FACT` — [Rules](https://www.wemakedevs.org/hackathons/nightshift/rules), [Overview FAQ](https://www.wemakedevs.org/hackathons/nightshift))
- [ ] **Rule 09 — Zero Fraud / Recycling (Instant DQ):** **Faked logs, staged demos, or recycled projects mean disqualification.** (`FACT`)

### Required Submission Deliverables Checklist (Before `Wed, Dec 23, 2026 11:59 PM IST`)
- [ ] Public GitHub repo URL (created `>= Dec 17 12:01 AM IST`, atomic commits, OSS `LICENSE`, `README.md` with setup + other AI tools list, `.env.example`, zero secrets, top-of-README visual packaging per `HACKATHON_LOSS_MEMORY.md` §5 Gate 6)
- [ ] SonarQube Cloud project URL (public, quality gate passing on `main`, gate unchanged/unweakened, visible issue fixes on real code)
- [ ] `runs/` 6-hour continuous unattended run log (raw immutable timestamped log, zero secrets)
- [ ] Demo video URL (`<= 3:00`, showing Tirion + SonarQube checks + Omega agents running + live pull-the-plug crash/resume + Morning Report for bonus)
- [ ] Feedback form submitted (on WeMakeDevs project submission flow)
- [ ] *(Optional — Keychron Bonus)* Public X post (`@SonarSource`, `@FutureAGI_`, `@WeMakeDevs`) + LinkedIn post (`Sonar`, `Future AGI`, `WeMakeDevs`) naming Night Shift, both URLs added to submission before close
- [ ] *(Optional — Apple HomeView Draw)* Star https://github.com/future-agi/omega before close

---

## 6. Deep Edge-Case Audit: Rules 05, 06, and 09

### Rule 05 Edge Cases — *"Your main branch must pass the event's SonarQube quality gate, and you can't change or weaken that gate"*
1. **Unpublished custom gate vs. `Sonar way` default (`FACT` + `INFERENCE`):** No custom Night Shift quality-gate JSON is published on the cached event pages; SonarQube Cloud's default read-only built-in gate is **`Sonar way`**, which enforces on **New Code**: `0` new issues, `100%` Security Hotspots reviewed, **`>= 80.0%` coverage**, and **`<= 3.0%` duplicated lines** (`FACT` — [SonarQube Cloud docs summary via search, `2026-12-17`]). *Action:* Do **not** clone/edit `Sonar way` to relax thresholds; monitor Discord/kickoff stream in case WeMakeDevs announces a custom Night Shift gate.
2. **Test coverage trap (`INFERENCE`):** Because `Sonar way` requires `>= 80%` New Code coverage, a Node.js/TypeScript or Python project that doesn't upload coverage reports (`lcov.info` / `coverage.xml`) to SonarQube Cloud can fail the gate with `0.0%` coverage on `main`. Wire coverage generation into CI on Day 1.
3. **Rule suppression / exclusion gaming (`INFERENCE`):** Overusing `NOSONAR`, `@SuppressWarnings`, or `sonar.exclusions` on core source files violates the spirit of Rule 05 and risks Sonar penalizing the `25 pt` Tirion/SonarQube score (*"passes on real code, not on a nearly empty repo"*). Keep exclusions strictly to generated files, `node_modules/`, lockfiles, fixtures, and build outputs.
4. **Overnight agent breaking `main` (`INFERENCE`):** If an autonomous Omega agent pushes unverified edits directly to `main`, a single SonarQube issue or coverage drop fails `main` right before submission. **Enforce branch/PR isolation:** agents work on branches, call SonarQube analysis, and **never merge to `main` until SonarQube passes** (also earns the `Best` tier in the `20 pt` integration criterion + tie-breaker!).
5. **Vortex availability & CI env vars (`FACT` — [Tirion Vortex Docs](https://www.tirioncode.com/docs/vortex/), accessed `2026-12-17`):**
   - Tirion docs state: *"Your SonarQube Cloud organization or SonarQube Server must offer Vortex. Where it does not, your prompts go ahead without it."* Verify `tirion vortex status` exits `0` on Day 1 — do **not** assume Vortex activated silently!
   - For headless `tirion --prompt` runs without a saved local login, supply `TIRION_VORTEX_TOKEN`, `TIRION_VORTEX_CLOUD` (`eu` or `us`), `TIRION_VORTEX_ORGANIZATION`, and `TIRION_VORTEX_PROJECT` (or `TIRION_VORTEX_SERVER_URL`). Never commit those tokens (`Rule 04`).
   - Note: Vortex's analysis sends **full changed files** (not just changed lines) to connected SonarQube — another reason never to point it at employer/secret-bearing files (`Rule 08`).
6. **Public visibility requirement (`FACT`):** SonarQube Cloud free tier applies only to public projects; switching the repo private violates Rule 04 and breaks free scanning.

### Rule 06 Edge Cases — *"don't touch them for at least 6 hours in a row — answering them counts as touching them"*
1. **Interactive prompts reset the clock (`FACT` — [Overview FAQ](https://www.wemakedevs.org/hackathons/nightshift)):** Answering *any* permission prompt, question, approval request, or chat nudge during the run counts as **touching them** and invalidates continuity.
   - **Headless permission hazard (`FACT` — [Tirion Automation Docs](https://www.tirioncode.com/docs/automation/), accessed `2026-12-17`):** In `tirion --prompt`, passing `--prompt-permission-mode fail-on-ask` refuses interactive permission requests with exit code `1` rather than hanging forever; under default behavior, requests that would ask are allowed once unless Manual access, human-only approval, or missing `--allow-network` applies. Test unattended permission rules before clocking out!
   - **Windows path note (`INFERENCE` from `tirion_automation.txt`):** Keep all paths relative to the workspace and explicitly verify headless `tirion --prompt` on Windows (macOS `/tmp` escaping is warned about in docs; Windows path casing/backslashes may trigger out-of-workspace checks similarly).
2. **Keep the 6-hour run separate from manual pull-the-plug testing (`INFERENCE`):** Do **not** manually kill the process during the 6h window — that counts as touching it and breaks the continuous 6h streak. Run:
   - **Run A (Compliance):** Unbroken **8-hour+ unattended sleep window** (buffer over the 6h minimum; zero human intervention).
   - **Run B (Demo & Pull-the-Plug):** Clearly separated post-6h timestamped run where you kill the process mid-step (`SIGKILL` / close terminal) on camera and restart it to prove crash-safe resume.
3. **Host sleep, OS updates & network drops (`INFERENCE`):** Personal Windows laptops can sleep, auto-reboot for updates, or drop Wi-Fi overnight, halting agents mid-window. Configure power settings (never sleep, disable auto-restart window) or run on an always-on host, and schedule the first 6h+ attempt **>= 48–72 hours before `Dec 23 11:59 PM IST`** so there is time to rerun if an API outage or rate limit happens.
4. **No-op `sleep` heartbeats vs. real work (`INFERENCE`):** A script that only prints `alive` every 10 minutes for 6 hours risks failing Stage 03 (`20 pts` *"Would a real team leave this running?"* and `25 pts` Omega *"long unattended run with a readable log"*) and invites Rule 09 scrutiny. Drive real scheduled work cycles with real checks, diffs, PRs/branches, SonarQube queries, token/cost telemetry, and honest skip/no-op records when a queue is empty.
5. **Dual timestamps & secret hygiene (`INFERENCE`):** Log both ISO-8601 UTC and IST timestamps on every step, redact secrets/API keys automatically before writing to `runs/`, and retain run IDs, commit SHAs, SonarQube analysis/task IDs, and subprocess exit codes so judges can verify authenticity.
6. **Honest failure logging (`FACT` + `INFERENCE`):** If an agent crashes, hits a rate limit, or skips a task overnight, leave the failure entry intact in the log and highlight it in the Morning Report (*"admits what went wrong beats one that only shows the wins"*).

### Rule 09 Edge Cases — *"Faked logs, staged demos or recycled projects mean disqualification"*
1. **Tampering with / hand-editing `runs/` logs (`INFERENCE`):** Even benign post-hoc cleanup ("making the raw log prettier") risks looking fabricated. Keep raw `runs/*.jsonl` append-only and **immutable**; derive Markdown/HTML summaries and Morning Reports deterministically from raw files via code.
2. **Hardcoded stubs / fake resume (`INFERENCE` + `HACKATHON_LOSS_MEMORY.md`):** Hardcoding `resumeFromStep = 4`, mocking `tirion --prompt` outputs, `time.sleep()` fake work, or canned JSON fails **both** Rule 09 AND Stage 03 (*"For the top finalists, the judges run the pull-the-plug test themselves"*). Persist real step state atomically (`fsync` / SQLite WAL / Omega durable state) so an abrupt kill mid-step never corrupts checkpoints or repeats completed external side effects (use idempotency keys / check-before-write).
3. **Target repo vs. submission repo recycling (`FACT` + `INFERENCE`):** Rule 02 forbids reusing pre-Dec-17 code/agents/SonarQube projects for the **submitted project**. However, the FAQ explicitly allows the **target repo your agents work on** to be an existing personal repo, OSS fork, or sample app. **Document the boundary crystal-clearly in `README.md`:** link the brand-new Night Shift agent repo (first commit `>= Dec 17, 2026 00:01 IST`) separately from the target repo + starting commit SHA!
4. **Undisclosed AI coding tools & single-commit dumps (`FACT` + `HACKATHON_LOSS_MEMORY.md` Lesson #9):** Never squash history into 1 commit; keep atomic commits proving hackathon-window development and Tirion's central role (show Tirion session evidence/screenshots + SonarQube Vortex fixes in repo/video). **List every secondary AI coding tool used** (e.g., Antigravity, Claude Code, Codex, Gemini, Cursor) explicitly in `README.md`.
5. **Misleading video cuts / metrics (`INFERENCE` + `HACKATHON_LOSS_MEMORY.md` §5 Gate 6):** Never splice fake outputs or hide errors/empty counters in the `<= 3:00` video. Record clean real terminal/SonarQube/agent output; re-record immediately if audio desyncs, proof tabs stay unclicked, or stats show `0/0`.

---

## 7. Open Unknowns & Conflicts

| # | Item | Status / Conflict | Impact | How to Resolve |
|---|---|---|---|---|
| 1 | **`$5,000` headline vs. `$3,500` cash sum** | **CONFLICT:** Hero claims `"$5,000 in prizes"` *plus* hardware bonuses, while itemized cash prizes sum to **`$3,500`** (`$1,500 + $1,000 + $1,000`). Remaining `$1,500` is unitemized (possibly hardware valuation or copy inconsistency). | Low (doesn't change build strategy), avoid repeating inaccurate cash figures in social posts | Ask in WeMakeDevs Discord / check official announcement post |
| 2 | **Exact definition of "the event's SonarQube quality gate"** | **UNKNOWN:** Rule 05 mentions *"the event's SonarQube quality gate"*; Get Started says import into SonarQube Cloud (free public). Unclear whether default **`Sonar way`** applies as-is or if a custom Night Shift gate will be posted. | **HIGH** — could change coverage/rule pass criteria on `main` | Check Discord `#tirion` channel & kickoff stream; default to strict unweakened `Sonar way` (`>=80%` coverage, `0` new issues, `100%` hotspots, `<=3%` dupes) |
| 3 | **Kickoff stream & sponsor workshop schedule** | **UNKNOWN:** FAQ confirms they will happen and be recorded, but no dates/times/links appear on cached pages. | Medium — may clarify Rule 05/06/log expectations | Check WeMakeDevs Discord, YouTube (`@WeMakeDevs`), and Google Calendar linked in page footer |
| 4 | **Required `runs/` 6-hour log schema** | **UNKNOWN:** Overview shows a stylized 7-line `runs/night-shift.log` mock and recommends `runs/` folder, without specifying whether raw JSONL, redacted LLM prompts/outputs, token spend, or SonarQube scan IDs are mandatory. | Medium | Save **both** raw redacted append-only `runs/*.jsonl` (with UTC+IST timestamps, task/step IDs, exit codes, token/cost, commit SHAs, SonarQube task IDs) **and** a generated human-readable `runs/night-shift.log` |
| 5 | **Feedback form URL & questions** | **UNKNOWN:** Required deliverable (`Rule 07`), said to live on the WeMakeDevs project submission page; exact URL/fields not visible on public unauthenticated pages. | Low until submission day | Open registered dashboard early (`Dec 18–19`) to inspect submission fields before deadline |
| 6 | **Tirion `Vortex` availability on free SonarQube Cloud orgs** | **UNKNOWN:** Tirion docs warn Vortex only runs if *"your SonarQube Cloud organization or SonarQube Server must offer Vortex."* | **HIGH** — affects live `Guide`/`Verify`/`Solve` demo & `25 pt` Sonar score | Run `tirion vortex status` on Day 1 immediately after creating SonarQube Cloud org |
| 7 | **Code of Conduct exact URL** | **UNKNOWN:** Referenced in `/rules` copy; exact `href` not captured in `ns_rules_urls.txt`. | Low | Inspect live link on `/hackathons/nightshift/rules` if needed |
| 8 | **Exact Winners Announced date & AirPods 5 solo/SKU terms** | **UNKNOWN:** Only `"Early January 2027"` published; `"AirPods 5 for every team member"` presumably grants 1 pair for solo winners (cash value if unshippable). | Low | Monitor Discord announcements |
| 9 | **`omega-client` (PyPI) vs. Node.js `@future-agi/omega-*` parity** | **UNKNOWN:** Official starter prompt uses Node.js `22.18+` packages (`@future-agi/omega-core`, `-sdk`, `-memory`), while Resources also links PyPI `omega-client`. | High for stack choice | Deferred to tech-stack researcher (check cached `omega_readme.md` & cookbooks) |
| 10 | **Google Calendar / `fandf.co/4fYVui1` destination** | `fandf.co/4fYVui1` maps to the `"Get Tirion"` hero CTA (`FACT` from RSC payload); exact redirect destination not followed. Google Calendar CID is linked in footer. | Low | Use `https://www.tirioncode.com/docs/` directly for install commands |

---

## 8. Top 5 Strategic Constraints for Idea Selection

*(Aligned with official scorecard + `HACKATHON_LOSS_MEMORY.md` §5 — zero placement promises.)*

1. **Target the "Best" Integration Tier (`20 pts` + Tie-Breaker + `25 pts` Sonar + `25 pts` Omega):** Reject any idea where Tirion is only used *once* to scaffold code. Design a load-bearing loop where **Omega agents orchestrate the overnight workflow, invoke `tirion --prompt` for every code/config change, and block merge until SonarQube passes** — on real, non-trivial code (not a nearly empty repo).
2. **Choose a Real, Unattended-Safe, 6-Hour-Plausible Developer Chore on a Real Repo:** Pick a recurring chore that executes cleanly on a real public personal/OSS/sample repo **without requiring human answers mid-run** (remember: answering breaks Rule 06!), produces **real verifiable work artifacts** (branches/PRs/issues/analysis IDs — never `sleep` heartbeats or synthetic `invoice_extraction` labs), and passes the **15-second plain-English owner test** (no opaque jargon like `$flag_exposure` or `ASTM A312`). Avoid blindly cloning the 9 official starter ideas without a sharp, contrarian mechanism.
3. **Design Crash-Safe Resume & Adversarial Safety From Hour 1:** Top finalists get the **pull-the-plug test run by judges themselves**. Every multi-step workflow must checkpoint atomically to disk/DB via Omega, guarantee **zero duplicate completed side effects** (idempotent PRs/comments/commits), handle partial failures gracefully, and enforce strict safety gates (no unauthenticated approve/reset bypasses, branch protection so agents never break `main` — `HACKATHON_LOSS_MEMORY.md` §5 Gate 3).
4. **Make the Morning Report a Flagship Artifact (AirPods 5 Bonus + `20 pts` Trust Score):** Treat the Morning Report as a first-class product output — deterministic numbers derived directly from raw immutable `runs/*.jsonl` logs, **brutally honest about overnight failures, skipped items, retries, cost, and resume events**, scannable in 15 seconds, and visually compelling on camera and in top-of-`README.md` screenshots.
5. **Lock Day-1 Compliance & Schedule the Overnight Run >= 48–72h Early:** Verify repo creation (`>= Dec 17 00:01 IST`), OSS `LICENSE`, SonarQube Cloud public link + unweakened quality gate + **coverage report upload**, `tirion vortex status`, and headless Windows/runner `tirion --prompt` behavior on Day 1. Run the first **8h+ unattended window** by `Dec 20–21` (buffer before `Dec 23 11:59 PM IST`), maintain atomic commits + `README.md` secondary-AI-tool disclosure + zero secrets, and enforce an **unforgiving `<= 3:00` video retake gate** showing Tirion + SonarQube checks, live agents, real pull-the-plug recovery, and the Morning Report.

---

## 9. Source Index (All Accessed `2026-12-17`)

- **WeMakeDevs Night Shift Overview / Prizes / Judging / FAQ:** https://www.wemakedevs.org/hackathons/nightshift *(cached `nightshift_text.txt`, `nightshift_urls.txt`, `nightshift_rsc.txt`, `nightshift.html`)*
- **WeMakeDevs Night Shift Schedule:** https://www.wemakedevs.org/hackathons/nightshift/schedule *(cached `ns_schedule.txt`, `ns_schedule_urls.txt`)*
- **WeMakeDevs Night Shift Rules:** https://www.wemakedevs.org/hackathons/nightshift/rules *(cached `ns_rules.txt`, `ns_rules_urls.txt`)*
- **WeMakeDevs Night Shift Resources:** https://www.wemakedevs.org/hackathons/nightshift/resources *(cached `ns_resources.txt`, `ns_resources_urls.txt`)*
- **Tirion SonarQube / Vortex Docs:** https://www.tirioncode.com/docs/vortex/ *(cached `tirion_vortex.txt`)*
- **Tirion Headless / Scripts & CI Docs:** https://www.tirioncode.com/docs/automation/ *(cached `tirion_automation.txt`)*
- **Omega GitHub Repo & Cookbook Refs:** https://github.com/future-agi/omega (Cookbooks 39, 41, 45, 46, 52 linked on Resources)
- **SonarQube Cloud Free Signup & Docs:** https://www.sonarsource.com/products/sonarqube/cloud/signup-free/ | https://docs.sonarsource.com/sonarqube-cloud/getting-started/github/ | https://docs.sonarsource.com/sonarqube-mcp-server/
- **Community / Support:** https://discord.gg/wemakedevs | https://github.com/tirioncode/tirion/discussions | https://community.sonarsource.com/ | https://github.com/future-agi/omega/issues
- **Social Tag Targets (Keychron Bonus):** X: https://x.com/SonarSource, https://x.com/FutureAGI_, https://x.com/WeMakeDevs | LinkedIn: https://www.linkedin.com/company/sonarsource/, https://www.linkedin.com/company/futureagi/, https://www.linkedin.com/company/wemakedevs
- **Internal Workspace Memory Enforced:** `C:\Users\sagar\Documents\hackathon-agent-orchestrator\HACKATHON_LOSS_MEMORY.md` (`2026-12-17`)
