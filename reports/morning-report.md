# Break It Morning Briefing

> "Your CI stayed green. Break It still proved 2 bug(s) and opened verified draft PRs."

| Shift Field | Value |
|---|---|
| **Run ID** | `run-a-dec21` (`run_a_shift`) |
| **Shift Window (UTC)** | `2026-12-21T16:34:09.988Z` to `2026-12-22T00:41:20.073Z` (**8.12h**) |
| **Honest Time Split** | Active: **30.0m** / Scheduled patrol waits: **456.8m** |
| **Target Repo @ Base SHA** | [sagarrathi16/relay-hub](https://github.com/sagarrathi16/relay-hub) @ `eeb73247` |
| **Tirion Calls / Est. API Reqs** | **37** Tirion run(s) / ~**141** API request(s) |
| **Vortex Mode** | Sonar Vortex unavailable on this org, so Break It used the SonarQube Cloud REST API directly. |
| **Gate Baseline Hash** | `284810120696` |
| **Audit Ledger Anchor** | `night-shift-run-a-dec21.jsonl (73 lines, tail=77cd3ea472de2ee5)` |

## 15-Second Summary
- **2** proven bug(s) fixed and verified (Draft PRs only, **0 auto-merged**).
- **44** benign or unisolated check(s) left alone on purpose.
- **0** item(s) waiting for your 30-second contract check.
- **4** job(s) refused, quarantined, or rolled back cleanly.

## 1. Ready for Your Review *(Draft PRs Only)*
| Job | Pack | Target | State | Head SHA | Proof Receipt | PR |
|---|---|---|---|---|---|---|
| `brk-bad-0df2d355` | `bad-input` | `src/shared/html-entities.ts:40` | `verified` | `935f64e1` | `opr-brkbad0d-935f64e1` | https://github.com/sagarrathi16/relay-hub/pull/3 |
| `brk-sil-18b2fd61` | `silent-failure` | `src/server/engine/dedup.ts:358` | `verified` | `fdf33123` | `opr-brksil18-fdf33123` | https://github.com/sagarrathi16/relay-hub/pull/4 |

## 2. Blocked and Quarantined
- **Organic Bailiff shortcut rejections:** 0 organic shortcut attempts from Tirion during this shift (no fake drama added).
- **`brk-bad-052f80a4`** (`src/cli/config.ts:86`, `quarantined`): sonar-quality-gate: sonar_gate_failed: live status is ERROR (new_coverage=62.5%, Sonar way requires >=80%).
- **`brk-bad-285d02a2`** (`src/cli/config.ts:48`, `quarantined`): baseline-test-delta: Test suite failures increased (0 -> 6); Passing test count dropped (193 -> 189)
- **`brk-race-0fbc9735`** (`src/server/adapters/sources/bluesky.ts:77`, `quarantined`): baseline-test-delta: Test suite failures increased (0 -> 1)
- **`brk-race-130103ce`** (`src/server/adapters/destinations/whatsapp-waha.ts:58`, `quarantined`): baseline-test-delta: Test suite failures increased (0 -> 1)

## 3. Left Alone on Purpose *(0 Edits Made)*
Breakdown: `silent-failure`=30, `double-call-race`=6, `bad-input`=5, `partial-failure-boundary`=3

- **`src/server/engine/wa-bot/index.ts:275`** (`bad-input`): Target handled the injected attack safely.
- **`src/server/engine/wa-bot/utilities.ts:565`** (`bad-input`): Probe did not cleanly isolate the target function call signature.
- **`src/cli/tui/core/editor.ts:15`** (`bad-input`): Target handled the injected attack safely.
- **`src/server/adapters/destinations/whatsapp-baileys.ts:755`** (`bad-input`): Probe did not cleanly isolate the target function call signature.
- **`src/cli/tui/views/routes.ts:45`** (`bad-input`): Target handled the injected attack safely.
- **`src/cli/config.ts:104`** (`partial-failure-boundary`): Target handled the injected attack safely.
- **`src/server/api/routes.ts:753`** (`partial-failure-boundary`): Probe did not cleanly isolate the target function call signature.
- **`src/cli/config.ts:62`** (`partial-failure-boundary`): Target handled the injected attack safely.
- **`src/server/adapters/destinations/telegram.ts:16`** (`double-call-race`): Target handled the injected attack safely.
- **`src/server/engine/worker.ts:42`** (`double-call-race`): Probe did not cleanly isolate the target function call signature.
- **`src/server/api/routes.ts:336`** (`double-call-race`): Probe did not cleanly isolate the target function call signature.
- **`src/server/engine/wa-bot/utilities.ts:593`** (`double-call-race`): Target handled the injected attack safely.
- **`src/server/engine/x-chat.ts:682`** (`double-call-race`): Probe did not cleanly isolate the target function call signature.
- **`src/server/engine/x-cleaner.ts:473`** (`double-call-race`): Probe did not cleanly isolate the target function call signature.
- **`src/server/engine/wa-bot/index.ts:908`** (`silent-failure`): Probe did not cleanly isolate the target function call signature.
- _Plus 29 more recorded in `morning-report.html` and the SQLite store._

## 4. Waiting on You
_Nothing blocked on human contract review._
