> **PRIMARY CONCEPT LOCKED (`2026-12-17 14:38 IST`):** **`Break It`** (`32–36h` solo build; repo `break-it/`; Day-1 Hours `1.0–3.5` gate = **`>= 5` real reproducible bugs across the 4 Picky-Judge attack packs** on Commit 0, else pivot to `Cold Start` / `No Skip`). **`Loud Fail`** is Attack Pack #2 inside `Break It`. All dates, Run A (`Mon, Dec 21 22:00 IST`), WSL2 Node 22 test, Run B video retake gate, and `Dec 23 17:00 IST` submit buffer remain **unchanged**.

# Execution Plan — `Break It` (Baseline Derived from `Loud Fail` Schedule)

> **Current Time:** `Thu, Dec 17, 2026 ~14:30 IST`  
> **Hard Submission Deadline:** `Wed, Dec 23, 2026 11:59 PM IST` (`153.5h` wall clock remaining)  
> **Run A (`8h+` Unattended) Target:** **`Mon, Dec 21, 22:00 IST → Tue, Dec 22, 06:30 IST`** (`~41.5h` buffer remaining for Run B, WSL2 test, video retakes, posts, feedback!)  
> **Solo Build Estimate:** **`30–33` focused hours** (`+6 to +9h` slack vs. `38–42h` realistic solo capacity before Run A)  
> **Owner:** `execution-planner` (completed inline following subagent 429)

---

## 1. Hour-by-Hour Solo Schedule (`Dec 17` → `Dec 23`)

### Day 1 — `Thu, Dec 17` (`~6h` focused: Tool Spike, Fork Pivot Gate & Skeleton)
- **Hours `0.0–1.0` (`14:30–15:30 IST`):** Install Tirion (non-admin PowerShell), write `user-settings.toml` (`telemetry=false`, `traces=false`), install `@future-agi/omega`, run `npm view @future-agi/omega-*`, run `tirion doctor --only sandbox --json`, `tirion vortex status` (`RT-13`), verify live Gemini Flash AI Studio RPD (`>=150 RPD`, else prepare `$10` OpenRouter `1,000 RPD` backup — `RT-07`). Check Discord `#tirion`/`#omega` & kickoff stream timing for Rule 05 custom gate info.
- **Hours `1.0–3.5` (`15:30–18:00 IST`) — HARD PIVOT GATE (`RT-02`/`RT-12`):**
  - Fork `2–3` compact public MIT Node/TS API/CLI/HTTP-client repos (`1.5–6k LOC`, Vitest `<10s`).
  - Run AST + SonarQube Cloud scan for `catch` / `.catch()` / `Promise.allSettled` / unchecked `res.ok`.
  - **STAY on `Loud Fail`** iff **`>= 4` genuine non-benign silent-failure functions** reproduce in `<5s` Vitest fault injection **AND** live quota `>= 150 RPD`.
  - **Else (`18:00–19:30 IST`):** Time `stryker --mutate <1 file>` on best fork; pivot to **`No Skip (H1)`** iff `<60s` + `>=5` weak modules + `>=400 RPD` (with strict Rule 09 probe segregation).
  - **Double-fail fallback:** **`Open Tap`** (`process.getActiveResourcesInfo()`).
  - **Concept Freeze: `Dec 17, 22:00 IST` (hard stop!).**
- **Hours `3.5–6.0` (`19:30–22:00 IST`):** Create brand-new public `loud-fail` GitHub repo (set `description` + topics!), MIT `LICENSE`, `.gitattributes` (`* text=auto eol=lf`), `.gitignore`, `.env.example`, `sonar-project.properties`, `.github/workflows/ci.yml` (`lcov.info`), and **first green unmodified SonarQube Cloud gate on `main`**. Use Tirion for scaffolding; make atomic commits 1–3.

### Day 2 — `Fri, Dec 18` (`~7h` focused: Vertical Slice End-to-End First!)
- **Hours `0.0–2.0`:** `src/state/store.ts` (`node:sqlite` WAL `synchronous=FULL`, `jobs`, `checkpoints`, `push_intent`, `patrol_epochs`), `locks.ts`, `redactor.ts`, `ledger.ts` (hash chain + external anchor).
- **Hours `2.0–4.0`:** `src/actors/scout.ts` (TS AST + SonarQube Cloud REST/MCP `S2486`/`S108` + `benign_skip` classifier) + `src/actors/reproducer.ts` (isolated `<5s` Vitest fault injector proving `500 → 200 OK []`).
- **Hours `4.0–7.0`:** `src/runtime/tirion-runner.ts` (Omega `Recipe 52`, `inheritEnv: false`, `!cmd` sanitizer, `<untrusted_data>`, `fail-on-ask`, `--timeout 300`, cross-platform tree-kill, exit `75` retry) + `src/actors/fixer.ts` + `src/runtime/workflow.ts` (`Recipe 39`).
- **End-of-Day-2 Gate:** **1 real silent-catch bug** on our forked target repo found → reproduced → fixed via headless `tirion --prompt` on an isolated `loud-fail/*` worktree branch → scanned by SonarQube Cloud! Atomic commits 4–7.

### Day 3 — `Sat, Dec 19` (`~7h` focused: `Bailiff`, Toggle Wars Hardening & Self-Check Probes)
- **Hours `0.0–2.5`:** `config/protected-paths.json`, `src/verifier/anti-cheat-guard.ts` (outside worktree!), `caller-safety.ts` (`RT-10`), `proof-kernel.ts` (`Recipe 59`, rejects `self_authored_grader`).
- **Hours `2.5–4.5`:** `src/control/promote-gate.ts` (zero HTTP server, zero bypass flags, `timingSafeEqual` token OR `gh` review check, live TOCTOU SHA + `gateConditionsHash` recheck, `BEGIN IMMEDIATE` CAS, `push_intent` + `ls-remote`/`gh pr list` reconciliation).
- **Hours `4.5–7.0`:** Write & pass all 3 automated suites:
  1. `tests/adversarial-probes/` (`npm run test:self-check` → `artifacts/self-check-report.json` watermarked `synthetic: true`, `20+` fixtures, `100%` block rate)
  2. `tests/security/approval-enforcement.test.ts` (unauth, banned flags, TOCTOU, race, canary secret, truncation anchor)
  3. `tests/recovery/crash-injection.test.ts` (4 kill points + dead-PID lock reclaim)
  - Verify `loud-fail` SonarQube Cloud `lcov.info >= 80%` New Code coverage and `0` new issues! Atomic commits 8–12.

### Day 4 — `Sun, Dec 20` (`~6h` focused: Patrol Scheduler, Best Morning Report & Dry Run)
- **Hours `0.0–2.0`:** `src/runtime/scheduler.ts` (`Recipe 41` hourly patrol epochs `Epoch 00..07`, `maxTirionCallsPerEpoch: 2`, `maxTirionCallsPerShift: 14`, honest `scheduler_idle_until_epoch`).
- **Hours `2.0–4.0`:** `src/actors/clerk.ts` (deterministic ANSI + `reports/morning-report.md` + self-contained static `reports/morning-report.html` — witty, concise, radically honest on rollbacks/skips/`0` organic cheats/Vortex status/anchor).
- **Hours `4.0–5.0`:** *Stretch only if ahead of schedule:* add 1 `Recipe 80` `TrajectDB` `compileEvalCase` export (otherwise skip!).
- **Hours `5.0–6.0`:** Dry-run `15-min` end-to-end shift + real pull-the-plug test on Windows (check `0` orphaned PIDs, `0` duplicate PRs, clean Morning Report). **Freeze Run A config & code!** Atomic commits 13–15.

### Day 5 — `Mon, Dec 21` (`~4h` focused + Launch **8.5h Unattended Run A**)
- **Hours `0.0–2.0` (`16:00–18:00 IST`):** Clean-room **WSL2 Ubuntu + Node 22 LTS** test (`git clone`, `npm ci`, `nightshift doctor`, `test:self-check`, pull-the-plug kill/resume, LF `verifyChain()` cross-check!). Fix any POSIX path/Node-22 issue immediately.
- **Hours `2.0–3.5` (`18:00–19:30 IST`):** Pre-flight checklist: `powercfg` sleep/hibernate OFF, pause Windows Update restarts, plug in charger, verify network + live RPD headroom, verify clean `target-repo` worktree + `runs/` empty of probes, snapshot baseline `gateConditionsHash`.
- **Launch Run A at `22:00 IST` (`Mon, Dec 21` → `Tue, Dec 22, 06:30 IST` = `8h 30m` unbroken!):**
  ```bash
  node src/cli/main.ts shift --run-id run-a-dec21 --epochs 8 --max-tirion-calls 14
  ```
  **DO NOT touch terminal, laptop, or answer any prompt for >=6h (target 8.5h)!**

### Day 6 — `Tue, Dec 22` (`~5h` focused: Inspect Run A, Record Run B & `<=2:55` Video)
- **Hours `0.0–1.5`:** Inspect immutable `runs/night-shift-run-a-dec21.jsonl` (zero manual edits!), regenerate `reports/morning-report.{html,md}` via `Clerk`, confirm zero leaked secrets (`redactor` + canary check), capture real SonarQube Cloud & draft PR screenshots. *(If Run A crashed/broke Rule 06, immediately launch backup **Run C** `>=6.5h` same afternoon/evening!)*
- **Hours `1.5–3.5`:** Record **separate Run B** Pull-the-Plug demo + full **`<= 2:55`** video following `go-to-market/pitch-and-demo.md`. Run the **10-item unforgiving Retake Gate** — **re-record on ANY defect** (empty counter, audio desync, skipped SonarQube tab, overlay, jargon in first 20s, TTS mangle).
- **Hours `3.5–5.0`:** Draft & review README top 20 lines (hero GIF/screenshot, Mermaid diagram, links, honest Vortex + secondary AI-tool disclosure), check `target-repo` draft PR links, capture Morning Report screenshot.

### Day 7 — `Wed, Dec 23` (`~4h` buffer — Submit `>= 6h` Before `11:59 PM IST`!)
- Final `submission/compliance-checklist.md` pass (`0` blockers, `0` unverified claims, `0` placeholders).
- Commit immutable Run A logs + Morning Report + README media; verify GitHub `description`, `homepage`, OSS `LICENSE`, passing unmodified SonarQube Cloud gate on `main`.
- **Star `https://github.com/future-agi/omega`** (`Apple HomeView` draw).
- Publish **X** (`@SonarSource`, `@FutureAGI_`, `@WeMakeDevs`) + **LinkedIn** (`Sonar`, `Future AGI`, `WeMakeDevs`) posts using **real Run A numbers only** (`Keychron` bonus).
- Upload video, complete **Tirion + Omega feedback form**, submit on WeMakeDevs portal **by `17:00–18:00 IST`** (`~6h` safety margin before `23:59 IST`).

---

## 2. Scope-Cut Ladder (Never Miss Qualification!)

| Tier | Scope | Policy |
|---|---|---|
| **Tier 0 (Non-Negotiable Qualification + Safety)** | `Scout` + `Reproducer` (`>=4` real silent bugs) + `Fixer` (`tirion --prompt` + SonarCloud API/MCP + Vortex if entitled) + `Bailiff` (protected paths, anti-cheat, red→green fault proof, caller-safety, live Sonar gate, `Recipe 59`) + `promote-gate.ts` (auth, zero bypass, TOCTOU, CAS, `push_intent`) + cross-platform tree-kill + `Recipe 41` `8h+` Run A + `Clerk` MD/ANSI + `<=2:55` video + feedback form | **Never cut.** Slip any feature below before slipping Tier 0 or Run A! |
| **Tier 1 (High-Value Polish)** | Static `reports/morning-report.html` styling + README hero GIF + WSL2 full shift replay + X/LinkedIn proof thread | Keep if Day 4 ends on time; simplify HTML CSS first if behind. |
| **Tier 2 (Cut Immediately If Behind)** | `Recipe 80` (`TrajectDB` `compileEvalCase` export), `@future-agi/omega-code-worker-adapter`, multi-fork sweep (>1 fork), voice-note recap | Drop cleanly on Day 1/4 with zero hesitation. |

---

## 3. Atomic Commit Plan (`HACKATHON_LOSS_MEMORY.md` §5 Gate 6 — No Single-Commit Dump!)

1. `chore: initialize loud-fail repo, MIT license, LF gitattributes, and Sonar config`
2. `feat(state): add WAL node:sqlite store, CAS claims, and push_intent schema`
3. `feat(logging): add secret redactor and hash-chained decisions ledger with tail anchor`
4. `feat(scout): add TS AST and SonarQube S2486/S108 silent-catch scanner`
5. `feat(reproducer): add isolated Vitest fault-injection harness`
6. `feat(runtime): add cross-platform Omega Recipe 52 Tirion runner with !cmd guard`
7. `feat(workflow): wire Recipe 39 crash-safe workflow and live vertical slice`
8. `feat(bailiff): add external protected-paths denylist and anti-cheat AST guard`
9. `feat(verifier): add caller-safety escalation and Recipe 59 proof promotion kernel`
10. `feat(control): add auth-gated promote-gate CLI with live TOCTOU and PR reconciliation`
11. `test(security): add 20+ watermarked adversarial probes, auth tests, and crash-injection suite`
12. `feat(scheduler): add honest Recipe 41 hourly patrol epochs`
13. `feat(clerk): add ANSI, Markdown, and static HTML Morning Report generator`
14. `docs(runs): record immutable 8h+ Run A log, Morning Report, and visual README`
15. `fix(cross-platform): WSL2 Node 22 compatibility and final SonarQube gate verification`
