# Executive Decision — **`Break It`** (WeMakeDevs "Night Shift" Hackathon)

> **Event:** [WeMakeDevs Night Shift](https://www.wemakedevs.org/hackathons/nightshift) (`Thu, Dec 17, 2026 12:01 AM IST` → `Wed, Dec 23, 2026 11:59 PM IST`)  
> **Sponsors:** **Sonar** (`Tirion` + `SonarQube Cloud` / `Vortex`) & **Future AGI** (`Omega`)  
> **Status:** **LOCKED BY USER (`2026-12-17 14:38 IST`) — Entering Day-1 Tool Spike & Fork Scan**  
> **Placement Disclaimer (`HACKATHON_LOSS_MEMORY.md` §5 Gate 1):** Internal scores never predict placement. Zero `"Top 15"` / `"#1"` / `"Winner"` claims.

---

## 1. Final Locked Selection

| Role | Name | 1-Breath Plain-English Pitch (0 Jargon) | Build Estimate |
|---|---|---|---|
| **PRIMARY (LOCKED)** | **`Break It`** | *"Your CI tests are green, yet real users and weird edge cases still break your app — **Break It** attacks your repo overnight like a picky judge, proves every real bug with a short failing test first, makes Tirion fix the real code, blocks cheating shortcuts, and hands you verified draft PRs plus a brutal morning roast."* | **`32–36h`** solo (`+2–8h` slack before `Dec 21 22:00 IST` Run A!) |
| **BACKUP (Hour 0–2.5 Pivot)** | **`Cold Start`** | Stranger-agent cold-clone audit (`Mr. Smith` framing) — activate *only* if 3 MIT forks fail the `>=5` real bugs gate AND live quota `>=300 RPD` (`$10` OpenRouter). | `35–39h` |
| **FALLBACK** | **`Loud Fail`** | Absorbed into `Break It`'s **Attack Pack #2** (Silent-Failure Pack)! Only split out standalone if Attacks #1/#3/#4 slip past Day 2. | `30–33h` |
| **KILLED** | **`Lock Pick`** | Security hotspot exploit PoCs — hotspot scarcity + unsafe Windows Restricted Token PoCs. | Dropped |

### Why User Overrode `Loud Fail` → `Break It`
- **`Loud Fail` alone felt narrow/basic** (classic `16/20` *"solid `4/5`"* trap from `GuardrailPilot`).
- **`Break It`** keeps **every single** safety, RPD, Rule 09, Windows/WSL2, and SonarQube strength of `Loud Fail`, **subsumes `Loud Fail` as Attack Pack #2**, adds **3 more picky-judge attack packs** (Bad-Input, Double-Call & Race, Partial-Failure & Boundary) directly inspired by the `Toggle Wars` judge critique, and turns the Morning Report into a **Nightly Judge Roast** (*"Your CI stayed green. I broke your app 4 times anyway."*).

---

## 2. The 4 Concrete "Picky Judge" Attack Packs (Deterministic, `0` LLM Calls to Screen!)

1. **Bad-Input Pack:** `null`, `""`, empty arrays, negative/huge numbers, malformed JSON, duplicate keys, missing required fields, weird Unicode on exported functions / CLI parsers → catches raw `TypeError` crashes & silent `NaN`/`undefined`.
2. **Silent-Failure Pack *(ex-`Loud Fail`)*:** Downstream `500` / timeout / `ENOENT` / corrupt JSON → catches `catch {}` / `.catch(() => {})` / unchecked `res.ok` / ignored `Promise.allSettled` returning sneaky `[]`/`null`/`200 OK`.
3. **Double-Call & Race Pack *(`Toggle Wars` scar!)*:** Concurrent duplicate calls (`Promise.all([fn(x), fn(x)])`) & mid-call `AbortSignal` → catches double writes, lost updates, stale state, unhandled rejections.
4. **Partial-Failure & Boundary Pack:** Throws on step 2 of a multi-step local file/state write, passes missing/corrupt config, checks path edge cases **strictly inside an isolated `os.tmpdir()` scratch dir** (zero RCE/network exploit payloads!).

---

## 3. Non-Negotiable Architecture & Safety Contracts (Carried Over `RT-01`..`RT-14`)

- **2 Separate Repos:**
  - `C:\Users\sagar\Projects\break-it` (brand-new `>= Dec 17 00:01 IST`, public, MIT, unweakened `Sonar way` gate + `lcov.info >= 80%`, atomic commits, GH `description` + `homepage`, top-20-line visual `README.md`).
  - Separate fresh fork of 1 compact MIT Node/TS repo (`1.5–6k LOC`, Vitest `<10s`, `baseSha` pinned; all edits on isolated `break-it/<jobId>-<baseSha8>` worktrees; draft PRs only — never auto-merges `main`!).
- **Single Runtime Process:** `Node.js >= 22.18.0` + embedded `node:sqlite` (`WAL`, `synchronous=FULL`, `busy_timeout=5000`) + external sponsor tools (`tirion --prompt`, SonarQube Cloud REST/MCP + Vortex if entitled, `gh` CLI). **Zero React SPA, zero HTTP port, zero Docker Compose.**
- **4 Rival Omega Actors + `Clerk`:** `Breaker` (4 attack packs, `0` LLM) → `Fixer` (`Recipe 52`, `inheritEnv: false`, `!cmd` guard, `fail-on-ask`, `--timeout 300`, exit `75` retry) → `Bailiff` (external `protected-paths.json`, anti-cheat AST/pragma guard, re-attack proof, `caller-safety.ts` `[CONTRACT CHANGE]` escalation, live SHA-matched SonarQube gate, `Recipe 59` rejecting `self_authored_grader`) → `promote-gate.ts` (SHA-256 + `timingSafeEqual` `NIGHTSHIFT_OPERATOR_TOKEN` OR `gh` maintainer review, zero bypass flags, TOCTOU live check, `BEGIN IMMEDIATE` CAS, `push_intent` idempotency) → `Clerk` (**Nightly Judge Roast**: ANSI + `morning-report.md` + static HTML + `Recipe 80` `TrajectDB` regression eval export!).
- **Strict Rule 09 Separation:** Organic Run A (`8h 30m` unbroken `Recipe 41` hourly patrol epochs, `maxTirionCallsPerShift: 16`, `~65–140` real RPD, zero fake `sleep`) in `runs/night-shift-*.jsonl`; synthetic Bailiff tampering probes strictly in `tests/adversarial-probes/` → `artifacts/self-check-report.json` watermarked `SYNTHETIC SELF-TEST PROBE`.
- **Cross-Platform Recovery:** `win32` `taskkill /PID <pid> /T /F` + POSIX `detached: true` / `process.kill(-pid, 'SIGKILL')`, dead-PID lock reclaim, `.gitattributes` `* text=auto eol=lf`, verified on **both Windows AND WSL2/Linux Node 22 LTS** before `Dec 22`.
