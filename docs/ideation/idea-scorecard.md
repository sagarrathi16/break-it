# Idea Scorecard — WeMakeDevs "Night Shift" Hackathon

> **Evaluator:** `idea-scorecard-evaluator` (Independent Pre-Build Calibration — Anthropic Principal Rigor)  
> **Event:** WeMakeDevs **Night Shift** (`Thu, Dec 17, 2026, 12:01 AM IST` → `Wed, Dec 23, 2026, 11:59 PM IST`)  
> **Sponsors:** **Sonar** (`Tirion`, `Sonar Vortex`, `SonarQube Cloud` / MCP) & **Future AGI** (`Omega` — `@future-agi/*`, **never** `@omega/*`)  
> **Solo Clock Reality (`FACT`):** `~4 days` effective build time to launch unbroken **8h+ Run A** by `Dec 21` night (`≥48h` buffer before `Dec 23, 11:59 PM IST`), reserving `Dec 22–23` for **Run B** (live pull-the-plug test), Morning Report polish, `<=3:00` video retakes, X/LinkedIn posts, and feedback form.  
> **Placement Disclaimer (`HACKATHON_LOSS_MEMORY.md` §5 Gate 1):** Nothing in this scorecard predicts a finalist slot, award, or winning placement. All numbers are pre-build engineering calibrations (`ZERO 5/5 scores` assigned because no live target fork, `tirion vortex status`, or `SIGKILL` resume artifact has been executed yet).

---

## 1. Rubric Source, Official Weighting & Calibration Rules

### 1.1 Official 100-Point Scorecard (`FACT` — `research/judges-winners-and-rubric.md` §1.2)

| Code | Official Criterion (Verbatim) | Weight | Judged By | Observable Product & Demo Proof Required |
|---|---|---:|---|---|
| **TSQ** | **How well you used Tirion and SonarQube** | **25** | **Sonar** | Atomic commits proving Tirion built the repo; real SonarQube issues/hotspots found → fixed → re-analyzed; **unweakened** event Quality Gate passing on real code (not a toy stub); `lcov.info` uploaded (`>=80%` New Code coverage); Vortex status reported honestly (`tirion vortex status`). |
| **OM** | **How well you used Omega** | **25** | **Future AGI** | Official `@future-agi/omega-*` packages (never `@omega`); distinct specialized agent roles with typed handoffs (`Scout → Tirion Worker → Independent Verifier → Scribe`); crash-safe disk/SQLite checkpoints (`Recipe 39`/`44`) skipping finished work after `SIGKILL`/`taskkill /T /F`; readable unbroken `>=6h` (target `8h+`) timestamped log. |
| **WT** | **How well the two tools work together** *(TIE-BREAKER)* | **20** | **Sonar & Future AGI** | **"Best" tier:** Every code edit delegated to headless `tirion --prompt` (`--format result-json`, `--resume`, `fail-on-ask`, `--timeout 300`) supervised by Omega (`Recipe 52`); **nothing merges/opens ready until fresh SHA-matched SonarQube Gate passes**; at least one blocked-then-fixed trace + honest quarantine. |
| **RT** | **Would a real team leave this running?** | **20** | **WeMakeDevs** | Plain-English recurring chore on a **real MIT/Apache-2.0 fork** (not synthetic presets); PR-only mode (never pushes `main`); protected-file denylist; auth-gated approvals, zero `/reset` or `--skip-gate` bypasses, **TOCTOU** SHA revalidation, idempotency locks, partial-failure tests, honest escalation. |
| **DV** | **Demo video** | **10** | **WeMakeDevs** | `<=3:00` zero-defect cut: hook in `<20s`, live Tirion + SonarQube Cloud proof tab, Omega handoff + blocked-then-fixed trace, uncut mid-step `SIGKILL` pull-the-plug + resume, `runs/` 6h+ log excerpt, honest Morning Report. Zero `0/0` counters, desync, or overlays. |
| — | **Total** | **100** | Sonar + Future AGI + WeMakeDevs | **Tie-breaker:** Higher **`WT`** (`How well the two tools work together`) score wins. *(Separate prize notes: Sonar picks `$1,000` Best Tirion; Future AGI picks `$1,000` Best Omega; max 1 cash prize/team.)* |

### 1.2 Calibrated Anchors & Mandatory Penalties (`docs/quality-model.md` §4)
- **Formula:** $\text{Weighted Total} = \sum \left(\frac{\text{score}}{5} \times \text{weight}\right) + \text{Penalties}$.
- **Anchor Scale:** `1` Deficient · `2` Below Bar · `3` Competent · `4` Strong · `5` Principal/Benchmark (*rare — **0** unverified 5s permitted pre-build!*).
- **Mandatory Penalties Applied:**
  - **Buzzword Penalty (`-1` clarity/insight anchor):** None triggered on plain-English 1-liners (all 10 avoid vague adjectives like *"Autonomous Self-Healing Engine"*). Mild technical-term glosses (`mutation testing`, `security hotspots`, `call-graph`) are flagged under **AL2** rather than double-penalized.
  - **Simulated-Core Cap (`Max 2` on `TSQ`/`WT` if triggered):** No idea is designed as a stub, **but** Rule 09 staging temptations are explicitly flagged on **`No Skip`** (don't fake a Tirion cheat!), **`Lock Pick`** (don't plant fake vulns!), and **`Sneak Check`** (don't fabricate an evil npm package!).
  - **Infra-Bloat Penalty (`-3.0 pts`, exact `-1/5 × 15` Simplicity equivalent from `docs/quality-model.md` §3–4):** Applied to **`Node Leap`** (`#6`) for cross-OS Windows↔WSL2 + multi-portable-Node matrix orchestration inside a 4-day solo window.

### 1.3 Separate Bonus Overlay (NOT Added to the 100-Point Score)
- **Best Morning Report (`AirPods 5`, separate WeMakeDevs judging):** *"clear, useful, honest about what went wrong and fun to read."* Scored `1–5` as concept-stage potential (`BONUS`, zero effect on `/100`).
- **Solo 4-Day Buildability (Windows `x86_64`, Node `v26.13.1`, before `8h+` Run A):** Qualitative rating (`Very High` / `High` / `Medium-High` / `Medium` / `Low`) capturing Day-1 setup risk, external tool friction, and RPD budget pressure.

---

## 2. Top-3 Obvious Event Clichés Banned (`G3`)

Sourced from the 9 starter cards on `wemakedevs.org/hackathons/nightshift` (`FACT`, `ideation/idea-longlist.md` §1):
1. **Generic Tech Debt / SonarQube Issue Fixer (*"Tech debt night crew"*):** Thin `while` loop piping SonarQube JSON issues into `tirion --prompt` with zero independent behavioral verification (`GuardrailPilot` `4/5` expected-pattern trap).
2. **Generic Dependency Updater (*"Dependency night watch"*):** `npm outdated` → bump `package.json` → noisy PRs that Dependabot/Renovate already ship free and quieter (`E10`).
3. **Generic GitHub Issue Triage Desk / Flaky Test Suppressor:** Label-only LLM wrapper (`SentinelOps` ChatOps trap) or rerunning/adding `.skip()` until CI turns green (actively destroys trust!).

*(Remaining 6 starter cards also rejected unless structurally inverted: Docs Drift Fixer, Overnight Incident Watcher, Alert Triage Desk, PR Babysitter, Config Drift Checker.)*

---

## 3. Gate Audits — All 10 Candidates

### 3.1 The 7 Principal Hard Gates (`docs/quality-model.md` §2)

Legend: `PASS` = clean design fit · `COND` (`CONDITIONAL`) = passes *only* if named pre-build condition holds in Day-1 spike · `FAIL` = automatic **DISQUALIFIED** regardless of weighted score.

| # | Candidate | G1 Rules & Rule 09 | G2 Sponsor Load-Bearing | G3 Anti-Cliché & 1-Liner | G4 Real-Brain (No Stubs) | G5 Stack `<=2` Units & Boot | G6 Multi-Actor / HITL | G7 20s Hook & Safety | Hard Gate Verdict |
|---|---|---|---|---|---|---|---|---|---|
| 1 | **`No Skip`** | `COND` *(never stage fake Tirion cheat!)* | `PASS` | `PASS` *(gloss "mutation testing")* | `COND` *(needs real surviving mutants)* | `PASS` *(1 proc + Stryker)* | `PASS` *(Bailiff ≠ Fixer)* | `COND` *(Stryker `<60s` pace)* | **CONDITIONAL PASS** |
| 2 | **`Dead Alert`** | `PASS` | `PASS` *(weaker if no Vortex dep)* | `COND` *(escape Starter #2 in 10s!)* | `PASS` | `PASS` *(1 proc)* | `PASS` *(`UNKNOWN→human`)* | `PASS` | **CONDITIONAL PASS** |
| 3 | **`Loud Fail`** | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` *(1 proc, `<5s` loop)* | `PASS` *(Oracle ≠ Fixer)* | `PASS` | **PASS** *(cleanest!)* |
| 4 | **`Wire Check`** | `PASS` | `PASS` | `PASS` | `PASS` | `COND` *(2 procs; zero-DB req)* | `PASS` *(Shrinker ≠ Fixer)* | `PASS` | **CONDITIONAL PASS** |
| 5 | **`Dead Weight`** | `PASS` | `PASS` *(vs `knip`)* | `COND` *(`Flag Guardian` cousin!)* | `PASS` | `PASS` *(1 proc)* | `PASS` | `PASS` | **CONDITIONAL PASS** |
| 6 | **`Node Leap`** | `PASS` | `PASS` | `PASS` | `PASS` | **`FAIL`** *(Win↔WSL2 + multi-Node matrix breaks clean-room 1-cmd boot)* | `PASS` | `PASS` | **DISQUALIFIED (`G5`)** |
| 7 | **`Lock Pick`** | `COND` *(never plant fake vulns!)* | `PASS` | `PASS` | `COND` *(needs organic hotspots)* | `PASS` *(1 proc)* | `PASS` *(auth/crypto→human)* | `COND` *(PoC sandbox safety!)* | **CONDITIONAL PASS** |
| 8 | **`Open Tap`** | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` *(1 proc)* | `PASS` | `PASS` | **PASS** |
| 9 | **`Sneak Check`** | `COND` *(rare jumps → fake pkg risk)* | **`FAIL`** *(Sonar doesn't scan `node_modules/` natively!)* | `PASS` | `COND` *(needs real jump)* | `PASS` *(1 proc)* | `PASS` | `PASS` | **DISQUALIFIED (`G2`)** |
| 10 | **`Cold Clone`** | `PASS` | `PASS` *(Tirion strong; SQ thin)* | `PASS` *(contrarian!)* | `PASS` | `PASS` *(1 proc + temp clone)* | `PASS` *(S1 ≠ Fixer ≠ S2)* | `COND` *(`3×` tokens slow live)* | **CONDITIONAL PASS** |

### 3.2 The 7 Anti-Loss Gates (`HACKATHON_LOSS_MEMORY.md` §5)

> Note: **`AL1`** (No optimistic placement claims), **`AL6`** (Top-of-README visual packaging + unforgiving `<=3:00` video retake gate), and **`AL7`** (Kickoff/workshops + concept lock `>=72h` + post-event memory update) are **process gates verified at lock/submission** — marked `COND (process)` where pending build/recording, except noting any **idea-specific** hazard! **`AL3`** inherits all §0 shared adversarial safety requirements (operator auth, zero `/reset` or `--skip-gate` bypasses, **TOCTOU** SHA revalidation, atomic claim/idempotency, partial-failure crash tests) and additionally flags candidate-specific stub/hardcode/safety risks.

| # | Candidate | AL1 No Hype | AL2 15s Owner Plain-English Test | AL3 Real Artifacts, Safety & Zero Stubs | AL4 Audience & Judge Physics | AL5 Bidirectional Loop & Clean-Room Boot | AL6 Packaging & Retake Risk | AL7 Lock / Workshops | Anti-Loss Verdict |
|---|---|---|---|---|---|---|---|---|---|
| 1 | **`No Skip`** | `PASS` | `COND` *(explain "mutation testing" in 4 plain words)* | `COND` *(zero staged cheats; real mutant delta)* | `PASS` | `PASS` | `COND` *(label probes clearly; no `0/0`)* | `COND (process)` | **CONDITIONAL PASS** |
| 2 | **`Dead Alert`** | `PASS` | `COND` *(avoid `semver-major` / `call-graph` scan blur)* | `COND` *(needs mixed real CVEs + `UNKNOWN` safe-fail)* | `COND` *(close to Starter #2)* | `PASS` *(note Vortex check)* | `COND (process)` | `COND (process)` | **CONDITIONAL PASS** |
| 3 | **`Loud Fail`** | `PASS` | **`PASS`** *(cleanest: empty `catch {}` → `[]`)* | `PASS` *(verify `>=4` real hits in 4h; handle caller safety)* | `PASS` *(guard vs reading as Starter #1!)* | `PASS` | `COND` *(lowest cut risk, `<5s`)* | `COND (process)` | **PASS** *(lowest risk!)* |
| 4 | **`Wire Check`** | `PASS` | `PASS` | `COND` *(zero-DB real API, no mock routes)* | `PASS` | `COND` *(port/env clean-room friction)* | `COND (process)` | `COND (process)` | **CONDITIONAL PASS** |
| 5 | **`Dead Weight`** | `PASS` | `PASS` | `PASS` *(protect `package.json` `exports`)* | `COND` *(`Flag Guardian` 3 wks ago!)* | `PASS` | `COND (process)` | `COND (process)` | **CONDITIONAL PASS** |
| 6 | **`Node Leap`** | `PASS` | `COND` *(`POSIX`, `node-gyp`, matrix cells)* | `PASS` | `PASS` | `COND` *(multi-OS breaks `<5m` boot)* | `COND (busy cuts)* | `COND (process)` | **FAIL (`AL5` + `G5`)** |
| 7 | **`Lock Pick`** | `PASS` | `COND` *(gloss "security hotspots")* | `COND` *(organic hotspots + Win token escape risk!)* | `PASS` *(high Sonar resonance)* | `COND` *(safe PoC sandbox setup)* | `COND` *(strict loopback only)* | `COND (process)` | **CONDITIONAL PASS** |
| 8 | **`Open Tap`** | `PASS` | `PASS` *(subtitle explains `"Open Tap"`)* | `PASS` *(verify async I/O fork; Node `v26` handle noise)* | `PASS` | `PASS` | `COND (process)` | `COND (process)` | **PASS** |
| 9 | **`Sneak Check`** | `PASS` | `PASS` | `COND` *(0-jump risk → fake pkg trap)* | `COND` *(third-party, not repo code)* | `COND` *(weak SQ bidirectional loop)* | `COND (process)` | `COND (process)` | **FAIL (`AL4/5` + `G2`)** |
| 10 | **`Cold Clone`** | `PASS` | **`PASS`** *(unforgettable blank-folder test)* | `COND` *(token cap + stochastic variance)* | `PASS` *(`Mr. Smith` energy)* | `PASS` *(warn judge on `3×` token cost)* | `COND` *(no slow live wait)* | `COND (process)` | **CONDITIONAL PASS** |

---

## 4. Calibrated Weighted Scoring — Official 100-Point Rubric (Zero Unverified `5`s)

*(Sorted by Weighted Total; **`DQ`** candidates retained at bottom for audit transparency.)*

| Rank | Candidate | TSQ (`25`) | OM (`25`) | WT (`20`)\* | RT (`20`) | DV (`10`) | Pen. | **Total (`/100`)** | Hard/AL Status | Bonus: Morning Report (`1–5`)† | Bonus: Solo 4-Day Build† | Confidence |
|---:|---|---:|---:|---:|---:|---:|---:|---:|---|---:|---|---|
| **1** | **`No Skip`** | 4 (`20.0`) | 4 (`20.0`) | 4 (`16.0`) | 4 (`16.0`) | 3 (`6.0`) | `0.0` | **`78.0`** | `COND. PASS` | `4` *(high if honest!)* | `Medium-High` *(Stryker speed)* | Medium |
| **2** | **`Loud Fail`** | 4 (`20.0`) | 4 (`20.0`) | 4 (`16.0`) | 3 (`12.0`) | 4 (`8.0`) | `0.0` | **`76.0`** | **`PASS`** | `4` *(fun + crystal clear)* | **`Very High`** *(`<5s` loop!)* | **Medium-High** |
| **2 (tie)** | **`Lock Pick`** | 4 (`20.0`) | 4 (`20.0`) | 4 (`16.0`) | 3 (`12.0`) | 4 (`8.0`) | `0.0` | **`76.0`** | `COND. PASS` | `4` *(electric story)* | `Medium` *(hotspot scan + sandbox)* | Low-Medium |
| **4 (tie)** | **`Open Tap`** | 3 (`15.0`) | 4 (`20.0`) | 3 (`12.0`) | 3 (`12.0`) | 4 (`8.0`) | `0.0` | **`67.0`** | **`PASS`** | `4` *(`47× in 10s`)* | `High` *(built-in Node API)* | Medium |
| **4 (tie)** | **`Cold Clone`** | 3 (`15.0`) | 4 (`20.0`) | 3 (`12.0`) | 3 (`12.0`) | 4 (`8.0`) | `0.0` | **`67.0`** | `COND. PASS` | `4` *(`rage-quit 01:14 AM`)* | `Medium` *(`3×` RPD burn)* | Low-Medium |
| **6** | **`Wire Check`** | 3 (`15.0`) | 3 (`15.0`) | 3 (`12.0`) | 4 (`16.0`) | 4 (`8.0`) | `0.0` | **`66.0`** | `COND. PASS` | `4` *(`142 → 11 lines`)* | `Medium` *(DB/port setup)* | Medium |
| **7** | **`Dead Alert`** | 3 (`15.0`) | 4 (`20.0`) | 3 (`12.0`) | 3 (`12.0`) | 3 (`6.0`) | `0.0` | **`65.0`** | `COND. PASS` | `3` *(solid, drier)* | `Medium-High` *(lockfiles)* | Medium |
| **8** | **`Dead Weight`** | 3 (`15.0`) | 4 (`20.0`) | 3 (`12.0`) | 2 (`8.0`) | 3 (`6.0`) | `0.0` | **`61.0`** | `COND. PASS` | `3` *(tidy, lower stakes)* | `High` *(`knip` + V8 trace)* | Medium |
| **DQ** | **`Node Leap`** | 3 (`15.0`) | 3 (`15.0`) | 3 (`12.0`) | 3 (`12.0`) | 3 (`6.0`) | **`-3.0`** | **`57.0`** | **`FAIL (G5)`** | `3` | `Low` *(Win↔WSL2 bloat)* | High *(on DQ)* |
| **DQ** | **`Sneak Check`** | 2 (`10.0`) | 3 (`15.0`) | 2 (`8.0`) | 3 (`12.0`) | 3 (`6.0`) | `0.0` | **`51.0`** | **`FAIL (G2)`** | `4` *(if real jump!)* | `Medium` *(rare jumps)* | High *(on DQ)* |

*\*`WT` is the official tie-breaker. †Separate bonus overlay — **NOT** summed into `/100`. Every total re-verified programmatically (`0.0` rounding error).*

### Why Scores Differ From `idea-longlist.md`'s Preliminary Self-Check
The longlist used the generic **Provisional Model** (`25/20/20/15/10/10`) rather than the **Official Night Shift Rubric** (`25 TSQ / 25 OM / 20 WT / 20 RT / 10 DV`). Re-anchoring to what Sonar (`25` + share of `20` tie-break = **`~35–45%`!**) actually grades caused three major, honest shifts:
1. **`Dead Alert` fell from prelim `73` (#6-ish/shortlist #3) → `65.0` (#7):** Without confirmed free-org `vortex.guide.dependencies` entitlement, `npm audit` + AST call-graph does discovery while SonarQube only gates PRs; plus Starter Card #2 (*Dependency night watch*) crowding hurts fast Stage-02 screening.
2. **`Lock Pick` rose into tied `#2` (`76.0`):** Purest native SonarQube story (`TO_REVIEW` Security Hotspots API + `100%` reviewed rule) — **though flagged `Low-Medium` confidence** because organic hotspot scarcity and Windows Restricted Token sandboxing can sink it fast!
3. **`No Skip` Demo dropped `4 → 3` (`78.0` vs prelim `80`):** Honestly penalizes two pre-build uncertainties: Stryker runtime (`30–60s` per file) and the risk of *not* observing a natural `.skip()` cheat during Run A (forcing careful probe-vs-live labeling).

---

## 5. Candidate-by-Candidate Rationale (Concise & Evidence-Grounded)

1. **`No Skip` (`78.0` — `COND. PASS`):** Strongest macro narrative backed by Sonar `2026` (`96%` distrust AI code), METR, and Anthropic (`Nov 2025`) (`E3–E5`). Maps 1:1 to Omega `Recipe 59` (`self_authored_grader` rejection) + SonarQube Rule 05 unweakened gate (`// NOSONAR` ban). **Two real flaws to attack:** (a) Tirion may *not* naturally try to add `.skip()` during Run A — **never stage a fake cheat as overnight output**; clearly separate Run A real mutant/issue repairs from an explicit adversarial gate probe test; (b) Stryker single-file runtime on Windows must stay `<60s`.
2. **`Loud Fail` (`76.0` — `PASS`):** Cleanest engineering execution of all 10 (`<5s` Vitest fault-injection loop, zero Stryker/Docker/lockfile/sandbox bloat). SonarQube natively flags empty catches/swallowed promises; Omega `52`/`59`/`80` (`TrajectDB`) compiles proven silent bugs into deterministic regression evals. **One real flaw to cap `RT` at `3/5`:** Changing `catch { return [] }` into `throw Error` alters runtime error contracts and can break upstream callers if Tirion misses one — mandatory `needs_human` escalation for breaking throws + tight framing so judges don't reduce it to Starter Card #1 (*"SonarQube rule fixer"*).
3. **`Lock Pick` (`76.0` — `COND. PASS`):** Highest pure-Sonar synergy (`Security Hotspots` `TO_REVIEW` + `100%` reviewed rule + `Recipe 45` crypto/auth human escalation). **Two severe pre-build risks:** (a) most compact `2–5k LOC` MIT forks yield only `0–2` real exploitable hotspots (Rule 09 forbids planting fake vulns!); (b) unattended PoC execution on Windows Restricted Token (which `sponsor-technology.md` §2.5 warns may leave general reads/network open) invites legitimate team safety doubts (`RT 3/5`).
4. **`Open Tap` (`67.0` — `PASS`):** Very clean 1-process loop using built-in Node `process.getActiveResourcesInfo()`, vivid demo (`retries: 47 → 3`, `handles: 20 → 0`). **Why `#4` not `#1`:** Catching unbounded retries/open sockets is mostly our custom AST + stress server, not SonarQube (`TSQ 3`, `WT 3`); repo-dependent (pure utility libs have no async leaks), and `getActiveResourcesInfo()` can carry Node `v26.13.1` runtime handle noise.
5. **`Cold Clone` (`67.0` — `COND. PASS`):** Sharpest contrarian reframe (`Mr. Smith` / `Dibs` spirit) and flagship showcase of **Tirion `usage` + Omega `TrajectDB` (`Recipe 80`)**. **Why `#4` instead of `#1`:** Split sponsor fit — **Tirion is `5`-caliber, SonarQube is thin** (fixing `.env.example` checks & npm scripts creates minimal SAST surface: `TSQ 3`, `WT 3`). Plus **`3×` Tirion calls per task** limits an overnight shift to `4–6` tasks on free-tier RPD, and token counts (`62k → 21k`) fluctuate stochastically across runs (only `exit 1 → 0` and deterministic step failures are solid proof!).
6. **`Wire Check` (`66.0` — `COND. PASS`):** Love the **diff shrinker (`142 lines → 11 lines`)** (`RT 4`, attacks `38%` AI review fatigue `E3`)! Held back because runtime HTTP schema probes find the bug rather than SonarQube (`TSQ 3`, `WT 3`), and booting a real target server across `kill -9` adds Windows port/DB-seeding friction (`OM 3`).
7. **`Dead Alert` (`65.0` — `COND. PASS`):** Universal pain (`E10` Dependabot fatigue) and smart fail-safe `UNKNOWN → needs_human`. Held back by **unverified free-org `vortex.guide.dependencies` entitlement**, `npm audit` owning discovery (`TSQ 3`, `WT 3`), JS dynamic-import blind spots, Renovate comparison, and high crowding resemblance to **Starter Card #2**.
8. **`Dead Weight` (`61.0` — `COND. PASS`):** Lean and tidy (`knip` + V8 trace), **but** penalized on `RT` (`2/5`) for two compounding reasons: (a) lower urgency & downstream-consumer fear when deleting exports; (b) **conceptual overlap with WeMakeDevs' own `Toggle Wars` Track 02 winner `Flag Guardian` just 3 weeks ago (`2026-11-29`, `HACKATHON_LOSS_MEMORY.md:147`)**.
9. **`Node Leap` (`57.0` — `DISQUALIFIED: G5 FAIL`):** Painful and real (Omega itself has partial Windows CI!), **but** cross-OS Windows↔WSL2 IPC + multi-Node binaries blows clean-room 1-command judge boot and repeats `SentinelOps`'s late-infra trap inside a 4-day solo sprint (`-3.0` Infra-Bloat Penalty).
10. **`Sneak Check` (`51.0` — `DISQUALIFIED: G2 FAIL`):** Cool concept, **wrong hackathon stack**. SonarQube Cloud doesn't scan third-party `node_modules/` natively (copying unpacked tarballs to a fake branch is shoehorning); Socket.dev already owns this space; real capability jumps on 1 fork are rare, tempting fake fixtures (`Rule 09`).

---

## 6. Focused Hybrid Option Evaluation (Ruthless Verdict)

Question: **Should we combine `No Skip` + `Loud Fail`'s empty-catch check?**

| Hybrid Variant | Exact Scope | Effect on Pitch, Rigor & 4-Day Solo Build | Verdict |
|---|---|---|---|
| **Option H1 — Tight Guard-Only Hybrid** *(Recommended!)* | Keep **`No Skip`** as the single mission (Scout → Tirion Fixer → Bailiff Verifier → Draft PR). Add **one AST rule family** from `Loud Fail` inside **Bailiff**: block empty `catch {}`, `catch { return []/null/undefined }`, and `.catch(() => {})` as *anti-cheat shortcuts* alongside `.skip()`, deleted `expect`/`assert`, weakened matchers, and `// NOSONAR`. *(Optional: run a `<5s` smoke fault assertion **only** on functions where a patch edits a `catch` block.)* | **STRENGTHENS (`+` Rigor, `0` Pitch Bloat, `0` Extra Runtime).** Still 1 sentence (*"No Skip catches AI agents cheating green CI — whether they delete tests, add `.skip()`, slap `// NOSONAR`, or hide crashes in empty `catch {}` blocks."*). Already hinted in `idea-longlist.md:84`! Zero extra Scout, zero extra queue schema, zero competing Morning Report section, still 1 process & 4-day solo buildable. | **ADOPT** *(if `No Skip` stays primary)* |
| **Option H2 — Full Dual-Mission Hybrid** | Combine `No Skip`'s full Stryker mutant-hunting Scout/Oracle **AND** `Loud Fail`'s full repo-wide fault-injection Scout/Reproducer + `TrajectDB` compiler in one repo. | **BLOATS (`-1` Clarity, `-1` Solo Buildability).** Two separate Scouts, two competing Oracles, two queue schemas, split Morning Report identity (*"Wait — mutation testing or error handling?"*), and doubles failure modes inside 4 solo days before an 8h Run A. Exact scope-bloat risk that drains polish time! | **REJECT** *(keep full `Loud Fail` as clean #2 Pivot Backup!)* |
| **Option H3 — Bolt `Lock Pick` or `Cold Clone` onto `No Skip`** | Add exploit PoCs or `3×`-token blank-clone stranger benchmarks alongside Stryker. | **SEVERELY BLOATS.** 3 incompatible oracles, sandbox blast-radius creep, RPD exhaustion, multi-sentence pitch drift. | **REJECT** |

---

## 7. Weight Sensitivity Analysis (`±25%` Single, Pairwise & Anchor Perturbations)

Tested across the Top 4 (**`No Skip`, `Loud Fail`, `Lock Pick`, `Cold Clone`**) plus `Open Tap`, `Wire Check`, and `Dead Alert` for full visibility. Non-varied weights are renormalized proportionally to sum to `100.00`. All values verified via Python.

### 7.1 Single-Weight `±25%` Shifts

| Perturbation (New Weight) | 1st | 2nd / Tie | 4th / Next | Lead Over #2 | Rank 1 Flip? |
|---|---|---|---|---:|---|
| **Baseline** (`TSQ 25 / OM 25 / WT 20 / RT 20 / DV 10`) | `No Skip` `78.00` | `Loud Fail` / `Lock Pick` `76.00` | `Cold Clone` / `Open Tap` `67.00` | `+2.00` | — |
| **`WT -25%`** (`15.00`) | `No Skip` `77.88` | `Loud Fail` / `Lock Pick` `75.75` | `Cold Clone` / `Open Tap` `67.44` | `+2.13` | No |
| **`WT +25%`** (`25.00`) | `No Skip` `78.12` | `Loud Fail` / `Lock Pick` `76.25` | `Cold Clone` / `Open Tap` `66.56` | `+1.87` | No |
| **`RT -25%`** (`15.00`) | `No Skip` `77.88` | `Loud Fail` / `Lock Pick` `77.00` | `Cold Clone` / `Open Tap` `67.44` | **`+0.88`** | No *(razor-thin!)* |
| **`RT +25%`** (`25.00`) | `No Skip` `78.12` | `Loud Fail` / `Lock Pick` `75.00` | `Wire Check` `66.88` *(passes `Cold Clone` `66.56`!)* | `+3.12` | No *(4th flips!)* |
| **`TSQ -25%`** (`18.75`) | `No Skip` `77.83` | `Loud Fail` / `Lock Pick` `75.67` | `Cold Clone` / `Open Tap` `67.58` | `+2.16` | No |
| **`TSQ +25%`** (`31.25`) | `No Skip` `78.17` | `Loud Fail` / `Lock Pick` `76.33` | `Cold Clone` / `Open Tap` `66.42` | `+1.84` | No |
| **`OM -25%`** (`18.75`) | `No Skip` `77.83` | `Loud Fail` / `Lock Pick` `75.67` | `Wire Check` `66.50` *(passes `Cold Clone` `65.92`!)* | `+2.16` | No *(4th flips!)* |
| **`OM +25%`** (`31.25`) | `No Skip` `78.17` | `Loud Fail` / `Lock Pick` `76.33` | `Cold Clone` / `Open Tap` `68.08` | `+1.84` | No |

### 7.2 Pairwise `±25%` Shifts (Renormalized to `100.00`)

| Pairwise Shift | `No Skip` | `Loud Fail` / `Lock Pick` | `Cold Clone` / `Open Tap` | `Wire Check` | Rank 1 Flip? |
|---|---:|---:|---:|---:|---|
| **`+25% WT / -25% RT`** | **`78.00`** | `77.00` | `67.00` | — | No (`+1.00`) |
| **`+25% RT / -25% WT`** | **`78.00`** | `75.00` | `67.00` | — | No (`+3.00`) |
| **`+25% TSQ / -25% OM`** | **`78.00`** | `76.00` | `65.75` | `66.00` *(4th)* | No (`+2.00`) |
| **`+25% OM / -25% TSQ`** | **`78.00`** | `76.00` | `68.25` | — | No (`+2.00`) |
| **`+25% TSQ / -25% RT`** | **`78.02`** | `77.04` | `66.91` | — | No (`+0.98`) |
| **`+25% RT / -25% TSQ`** | **`77.97`** | `74.94` | `67.09` | — | No (`+3.03`) |

### 7.3 Single-Anchor Uncertainty Perturbations (Pre-Build Reality Check!)

| Realistic Evidence Shift (`±1` on 1 Pre-Build Anchor) | Resulting Top 4 | Verdict |
|---|---|---|
| `No Skip` `DV 3 → 4` *(Stryker `<30s` + real natural cheat caught)* | **`No Skip 80.0`** > `Loud Fail 76.0` = `Lock Pick 76.0` > `Cold Clone 67.0` | Widens lead to `+4.0` |
| `No Skip` `DV 3 → 2` *(Stryker `>90s` or clunky cheat framing)* | **`No Skip 76.0` = `Loud Fail 76.0` = `Lock Pick 76.0`** > `Cold Clone 67.0` | **3-WAY TIE!** |
| `No Skip` `RT 4 → 3` *(judges find mutation sweeps too niche / probe feels staged)* | **`Loud Fail 76.0` = `Lock Pick 76.0`** > `No Skip 74.0` > `Cold Clone 67.0` | **`NO SKIP` LOSES #1 (`-2.0`)!** |
| `Loud Fail` `RT 3 → 4` *(caller-safe + `needs_human` escalation proven)* | **`Loud Fail 80.0`** > `No Skip 78.0` > `Lock Pick 76.0` > `Cold Clone 67.0` | **`LOUD FAIL` TAKES #1 (`+2.0`)!** |
| `Lock Pick` `TSQ 4 → 3` *(`<3` genuine hotspots found on fork)* | `No Skip 78.0` > `Loud Fail 76.0` > `Lock Pick 71.0` > `Cold Clone 67.0` | **`LOCK PICK` DROPS `-5.0`!** |
| `Dead Alert` `TSQ+WT 3 → 4` *(Vortex dep entitled + crisp UX)* | `No Skip 78.0` > `Loud Fail 76.0` = `Lock Pick 76.0` > `Dead Alert 74.0` | Climbs to #4, still trails Top 3 |
| `Cold Clone` `TSQ 3 → 4` *(SonarQube catches deep bugs in scripts)* | `No Skip 78.0` > `Loud Fail 76.0` = `Lock Pick 76.0` > `Cold Clone 72.0` | Climbs to #4, still trails Top 3 |

**Sensitivity Verdict:**
- **Against rubric weight shifts (`±25%`):** **`STABLE`** (`No Skip` leads `14/14` weight scenarios; `Cold Clone` vs `Wire Check` swaps #4 on `RT`/`OM`/`TSQ` shifts).
- **Against single-anchor pre-build uncertainty:** **`FRAGILE`** (`+2.0` pt margin only; narrows to `+0.88` on `-25% RT`, and **flips immediately** to **`Loud Fail`** if `No Skip`'s `RT` slips `4 → 3` OR `Loud Fail`'s caller safety earns `RT 4`!). Therefore, **DO NOT lock scope solely on spreadsheet math** — decide via the Day-1 4-hour falsifiers below!

---

## 8. Concrete 4-Hour Falsifiers (Top-3 Finalists)

Run these **before writing product code beyond the Day-1 spike** (`~Hour 0–4` of `Dec 17`):

| Finalist | Exact 4-Hour Kill Signal (*"If true, STOP and pivot!"*) | Required Proof to Stay Alive | Pivot Target If Falsified |
|---|---|---|---|
| **#1 `No Skip`** *(+ H1 Tight empty-catch rule)* | On the chosen real MIT Node/TS fork (Windows `v26.13.1`), **any** of: (a) scoped `stryker --mutate <1 file>` takes **`>60s` per file** or breaks under Vitest/ESM config; (b) `0` real surviving mutants **or** `0` real SonarQube issues exist on the untouched fork; (c) Omega `Recipe 52` + `taskkill /T /F` leaks stray `tirion*` grandchildren on timeout; (d) running 1 honest Tirion trial reveals zero practical way to demonstrate cheat-blocking **without pretending a seeded fixture was live Tirion behavior**. | Single-file Stryker `<60s` + `>=5` real weak-test/Sonar-flagged modules + 1 end-to-end `Recipe 52/59` run blocking an **explicitly labeled** adversarial `.skip()` / `catch {}` probe + clean tree-kill. | **`Loud Fail`** *(fastest clean pivot, zero Stryker!)* |
| **#2 `Loud Fail`** *(Cleanest Backup)* | Scanning `2–3` real MIT Node/TS forks via SonarQube Cloud + AST returns **`<4` genuine reproducible silent-failure catches** (where injecting a timeout/500/bad JSON into the unmodified real function silently returns `[]`/`null`/`200 OK` instead of throwing) — leaving only trivial lint nits or intentional optional-cache ignores. | `>=4` genuine non-benign silent-failure functions reproducible in `<5s` Vitest fault-injection + Tirion fix flipping them loud without breaking existing caller tests + clean SonarQube Cloud rule link. | **`Open Tap`** *(if async I/O fork)* or **`No Skip`** |
| **#3 `Lock Pick`** *(Conditional High-Ceiling)* | Scanning `3` clean MIT Node/TS forks on SonarQube Cloud finds **`<5` genuine `TO_REVIEW` Security Hotspots** (with `<2` harmlessly reproducible locally inside `TIRION_OFFLINE=1` loopback sandbox), **OR** `tirion doctor --only sandbox` on Windows shows Restricted Token cannot safely isolate local PoCs from host reads/network. | `>=5` organic `TO_REVIEW` hotspots (`>=2` harmlessly reproducible locally in `<2s` timeout, zero planted vulns!) + verified isolated Windows sandbox / WSL2 containment + `taskkill /T /F` killing a runaway ReDoS test cleanly. | **`No Skip`** or **`Loud Fail`** |

*(Watchlist Reference — `Cold Clone` 4h Falsifier: run 1 cold-clone Tirion task; if it burns `>30` API requests / `>3 min` OR Stranger 1 passes untouched with `exit 0`, drop immediately.)*

---

## 9. Sober Recommendation for `red-team-challenger`

- **Recommended Primary Candidate (Pre-Red-Team):** **`No Skip` (Option H1 — Tight Guard-Only Hybrid adding AST empty-catch/swallowed-promise blocking inside Bailiff)** — `78.0/100` (`COND. PASS`), strongest 2026 trust thesis, exact 1:1 match to Omega `Recipe 59` + SonarQube Rule 05, stable across `±25%` rubric weight shifts.
- **Recommended Backup (Actually Highest Solo 4-Day Build Confidence!):** **`Loud Fail`** — `76.0/100` (`PASS` all structural gates, `<5s` loop, zero Stryker/staging risk).
- **High-Ceiling Conditional Wildcard:** **`Lock Pick`** — `76.0/100` (`COND. PASS`), strictly contingent on Day-1 fork hotspot density + Windows sandbox containment.
- **Not Recommended:** `Dead Alert` (`65.0`, unverified Vortex dep + Starter #2 risk), `Dead Weight` (`61.0`, `Flag Guardian` overlap), `Node Leap` (**DQ `G5`**), `Sneak Check` (**DQ `G2`**).

### Specific Attack Prompts for `red-team-challenger` (Do Not Go Easy!)
1. **Staged-Cheat Honesty Attack (`No Skip`):** If Tirion on `Gemini Flash` never *naturally* emits `.skip()` or `// NOSONAR` during the 8-hour Run A, does `No Skip` still have a punchy `<=3:00` video and Morning Report without risking **Rule 09 ("staged demo")** disqualification?
2. **Solo 4-Day Build-Clock Attack (`No Skip` vs `Loud Fail`):** Given `~4 days` before **8h+ Run A** on Windows `v26.13.1`, will Stryker mutation setup + ESM/Vitest quirks + `Recipe 52/53/59` wiring steal time from video polish/retakes — making **`Loud Fail`** the smarter *actual* ship choice?
3. **Caller-Breakage & Starter-#1 Cliché Attack (`Loud Fail`):** When `Loud Fail` turns `catch { return [] }` into `throw UpstreamError`, how reliably do tests catch broken upstream callers — and will a fatigued Stage-02 screener dismiss it as *"just a Starter #1 SonarQube empty-catch fixer"*?
4. **Adversarial Safety-Gate Attack (All Top 3, verbatim `Toggle Wars` judge lens):** Can an agent prompt-injection edit `sonar-project.properties`, `stryker.config.*`, or Bailiff's own AST rules? Are merge/approve endpoints operator-authenticated with zero `--skip-gate`/`/reset` bypasses, fresh **TOCTOU** SHA-matched SonarQube revalidation, atomic idempotency locks, and crash-injection tests at `git push` vs checkpoint write?
5. **Free-Tier Quota & Vortex Entitlement Attack:** With `tirion vortex status` still unverified and Tirion's `10k+` base prompt blocking Groq free tier, does `No Skip` + Bailiff retries fit comfortably inside Gemini Flash (`250–500 RPD`) or `$10` OpenRouter (`1,000 RPD`) across an **8h+ unbroken Run A**?
