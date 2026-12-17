import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { JobRecord, LedgerAnchor, LedgerEntry, PatrolEpochRecord, RunRecord } from '../types.js';
import { createRedactor } from '../logging/redactor.js';

export interface MorningReportInput {
  run: RunRecord;
  jobs: readonly JobRecord[];
  epochs: readonly PatrolEpochRecord[];
  ledgerEntries: readonly LedgerEntry[];
  anchor: LedgerAnchor;
  ledgerFilename: string;
  targetRepoUrl?: string;
}

export interface RenderedMorningReport {
  ansi: string;
  markdown: string;
  html: string;
  stats: {
    totalJobs: number;
    fixedOrReady: number;
    benignSkipped: number;
    quarantinedOrRejected: number;
    awaitingHuman: number;
    organicCheatRejections: number;
    activeMinutes: number;
    idleMinutes: number;
    wallHours: number;
  };
}

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function compileMorningReport(input: MorningReportInput): RenderedMorningReport {
  const redactor = createRedactor();
  const fixedOrReady = input.jobs.filter((j) => j.state === 'pr_opened' || j.state === 'verified');
  const benignSkipped = input.jobs.filter((j) => j.state === 'benign_skip');
  const awaitingHuman = input.jobs.filter((j) => j.state === 'awaiting_human');
  const failedOrRolledBack = input.jobs.filter(
    (j) => j.state === 'quarantined' || j.state === 'rejected' || j.state === 'stale_receipt_rejected'
  );

  const organicCheatRejections = input.ledgerEntries.filter(
    (e) =>
      e.event === 'bailiff_verdict' &&
      e.payload.synthetic !== true &&
      (e.payload.failureReason === 'anti_cheat_violation' ||
        e.payload.failureReason === 'protected_file_modified')
  );

  const startMs = Date.parse(input.run.startedAtUtc);
  const endMs = input.run.finishedAtUtc ? Date.parse(input.run.finishedAtUtc) : startMs;
  const wallHours = Math.max(0, (endMs - startMs) / 3_600_000);
  const totalActiveMs = input.epochs.reduce((sum, e) => sum + e.activeMs, 0);
  const totalIdleMs = input.epochs.reduce((sum, e) => sum + e.idleMs, 0);
  const activeMinutes = totalActiveMs / 60_000;
  const idleMinutes = totalIdleMs / 60_000;

  const vortexLabel =
    input.run.vortexStatus === 'active'
      ? 'Sonar Vortex active (Guide -> Verify -> Solve)'
      : 'Sonar Vortex unavailable on this org — honest fallback to SonarQube Cloud REST API';

  const anchorLabel = `${input.ledgerFilename} · ${input.anchor.lineCount} lines · tail=${(input.anchor.tailSha256 ?? 'none').slice(0, 16)}`;

  const roastHeadline =
    fixedOrReady.length > 0
      ? `Your CI stayed green. I broke your app ${fixedOrReady.length} time(s) anyway — and left verified draft PRs.`
      : `Shift complete: scanned ${input.jobs.length} target(s), left 0 unverified PRs on your desk.`;

  const cheatLine =
    organicCheatRejections.length > 0
      ? `${organicCheatRejections.length} organic shortcut attempt(s) caught by Bailiff during this shift.`
      : '0 organic shortcut attempts from Tirion during this shift — no fake drama added.';

  const mdLines = [
    '# ☕ Break It — Nightly Judge Roast',
    '',
    `> *"${roastHeadline}"*`,
    '',
    '| Shift Field | Value |',
    '|---|---|',
    `| **Run ID** | \`${input.run.runId}\` (\`${input.run.kind}\`) |`,
    `| **Shift Window (UTC)** | \`${input.run.startedAtUtc}\` → \`${input.run.finishedAtUtc ?? 'in_progress'}\` (**${wallHours.toFixed(2)}h**) |`,
    `| **Honest Time Split** | Active: **${activeMinutes.toFixed(1)}m** · Scheduled patrol waits: **${idleMinutes.toFixed(1)}m** |`,
    `| **Target Repo @ Base SHA** | ${input.targetRepoUrl ?? 'local target'} @ \`${input.run.baseSha.slice(0, 8)}\` |`,
    `| **Tirion Calls / Est. API Reqs** | **${input.run.tirionCallsUsed}** Tirion run(s) · ~**${input.run.apiCallsEstimated}** API request(s) |`,
    `| **Vortex Mode** | ${vortexLabel} |`,
    `| **Gate Baseline Hash** | \`${input.run.gateConditionsHash.slice(0, 12)}\` |`,
    `| **Audit Ledger Anchor** | \`${anchorLabel}\` |`,
    '',
    '## 15-Second Coffee Summary',
    `- **${fixedOrReady.length}** proven bug(s) fixed & verified (Draft PRs only — **0 auto-merged**).`,
    `- **${benignSkipped.length}** benign/safe candidate(s) left alone on purpose.`,
    `- **${awaitingHuman.length}** item(s) waiting for your 30-second human check (\`[CONTRACT CHANGE]\`).`,
    `- **${failedOrRolledBack.length}** job(s) refused, quarantined, or rolled back cleanly.`,
    '',
    '## 1. Broke It & Fixed It *(Draft PRs Waiting)*',
    fixedOrReady.length === 0
      ? '_No verified draft PRs opened during this shift._'
      : [
          '| Job | Pack | Target | State | Head SHA | Proof Receipt | PR |',
          '|---|---|---|---|---|---|---|',
          ...fixedOrReady.map(
            (j) =>
              `| \`${j.jobId}\` | \`${j.pack}\` | \`${j.filePath}:${j.line}\` | \`${j.state}\` | \`${(j.headSha ?? '').slice(0, 8)}\` | \`${j.proofReceiptId ?? 'n/a'}\` | ${j.prUrl ?? 'ready-to-promote'} |`
          )
        ].join('\n'),
    '',
    '## 2. Left Alone on Purpose *(0 LLM Calls)*',
    benignSkipped.length === 0
      ? '_No candidates classified as benign_skip._'
      : benignSkipped
          .slice(0, 15)
          .map((j) => `- **\`${j.filePath}:${j.line}\`** (\`${j.pack}\`) — ${j.skipOrRejectReason ?? 'Safe/benign'}`)
          .join('\n'),
    '',
    '## 3. Things I Got Wrong, Refused, or Rolled Back',
    `- **Organic Bailiff shortcut rejections:** ${cheatLine}`,
    ...(failedOrRolledBack.length === 0
      ? ['- **Quarantined / rolled-back jobs:** 0 in this shift.']
      : failedOrRolledBack.map(
          (j) => `- **\`${j.jobId}\`** (\`${j.state}\`) — ${j.skipOrRejectReason ?? 'Rejected by Bailiff'}`
        )),
    '',
    '## 4. Needs You (30 Seconds Over Coffee)',
    awaitingHuman.length === 0
      ? '_Nothing blocked on human contract review._'
      : awaitingHuman
          .map(
            (j) =>
              `- **\`${j.jobId}\`** (\`${j.filePath}:${j.line}\`) — ${j.skipOrRejectReason ?? 'Public export contract changed'}`
          )
          .join('\n')
  ];

  const markdown = redactor.redactString(mdLines.join('\n') + '\n');

  const ansi = redactor.redactString(
    [
      `\x1b[1;33m☕ Break It — Nightly Judge Roast (${input.run.runId})\x1b[0m`,
      `   ${roastHeadline}`,
      `   Window: ${wallHours.toFixed(2)}h | Active: ${activeMinutes.toFixed(1)}m | Idle: ${idleMinutes.toFixed(1)}m`,
      `   Fixed/Verified: \x1b[32m${fixedOrReady.length}\x1b[0m | Skipped: ${benignSkipped.length} | Needs Human: \x1b[33m${awaitingHuman.length}\x1b[0m | Rejected/Quarantined: \x1b[31m${failedOrRolledBack.length}\x1b[0m`,
      `   Organic Cheats: ${cheatLine}`,
      `   Anchor: ${anchorLabel}`
    ].join('\n')
  );

  const html = redactor.redactString(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Break It — Nightly Judge Roast (${escapeHtml(input.run.runId)})</title>
  <style>
    :root { color-scheme: dark; }
    body { margin: 0; font-family: ui-sans-serif, system-ui, -apple-system, sans-serif; background: #0f1117; color: #e6e8ee; line-height: 1.5; }
    .wrap { max-width: 960px; margin: 0 auto; padding: 32px 20px; }
    h1 { font-size: 1.8rem; margin: 0 0 8px; }
    .quote { color: #fbbf24; font-style: italic; margin: 0 0 24px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 12px; margin-bottom: 24px; }
    .card { background: #181c26; border: 1px solid #282e3d; border-radius: 10px; padding: 14px 16px; }
    .kpi { font-size: 1.7rem; font-weight: 700; }
    .green { color: #4ade80; } .amber { color: #fbbf24; } .red { color: #f87171; } .muted { color: #94a3b8; font-size: 0.85rem; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; background: #141821; border-radius: 8px; overflow: hidden; }
    th, td { text-align: left; padding: 10px 12px; border-bottom: 1px solid #232938; font-size: 0.9rem; }
    code { background: #202636; padding: 2px 5px; border-radius: 4px; font-size: 0.85em; }
    section { margin-top: 26px; }
    .footer { margin-top: 32px; padding-top: 14px; border-top: 1px solid #282e3d; font-size: 0.82rem; color: #94a3b8; }
  </style>
</head>
<body>
  <div class="wrap">
    <h1>☕ Break It — Nightly Judge Roast</h1>
    <p class="quote">"${escapeHtml(roastHeadline)}"</p>
    <div class="grid">
      <div class="card"><div class="muted">Fixed &amp; Verified</div><div class="kpi green">${fixedOrReady.length}</div></div>
      <div class="card"><div class="muted">Skipped Benign</div><div class="kpi">${benignSkipped.length}</div></div>
      <div class="card"><div class="muted">Needs Human (30s)</div><div class="kpi amber">${awaitingHuman.length}</div></div>
      <div class="card"><div class="muted">Rejected / Quarantined</div><div class="kpi red">${failedOrRolledBack.length}</div></div>
    </div>
    <section>
      <h2>Shift Telemetry</h2>
      <table>
        <tbody>
          <tr><th>Run ID</th><td><code>${escapeHtml(input.run.runId)}</code> (${escapeHtml(input.run.kind)})</td></tr>
          <tr><th>Window (UTC)</th><td><code>${escapeHtml(input.run.startedAtUtc)}</code> → <code>${escapeHtml(input.run.finishedAtUtc ?? 'in_progress')}</code> (${wallHours.toFixed(2)}h)</td></tr>
          <tr><th>Active vs. Idle</th><td>Active ${activeMinutes.toFixed(1)}m · Scheduled patrol waits ${idleMinutes.toFixed(1)}m</td></tr>
          <tr><th>Tirion / API Reqs</th><td>${input.run.tirionCallsUsed} Tirion run(s) · ~${input.run.apiCallsEstimated} API request(s)</td></tr>
          <tr><th>Vortex Mode</th><td>${escapeHtml(vortexLabel)}</td></tr>
          <tr><th>Ledger Anchor</th><td><code>${escapeHtml(anchorLabel)}</code></td></tr>
        </tbody>
      </table>
    </section>
    <section>
      <h2>1. Caught &amp; Verified (Draft PRs Only)</h2>
      ${
        fixedOrReady.length === 0
          ? '<p class="muted">No verified draft PRs opened during this shift.</p>'
          : `<table><thead><tr><th>Job</th><th>Pack</th><th>Target</th><th>State</th><th>Receipt</th></tr></thead><tbody>${fixedOrReady
              .map(
                (j) =>
                  `<tr><td><code>${escapeHtml(j.jobId)}</code></td><td><code>${escapeHtml(j.pack)}</code></td><td><code>${escapeHtml(j.filePath)}:${j.line}</code></td><td><code>${escapeHtml(j.state)}</code></td><td><code>${escapeHtml(j.proofReceiptId ?? 'n/a')}</code></td></tr>`
              )
              .join('')}</tbody></table>`
      }
    </section>
    <section>
      <h2>2. Things I Got Wrong, Refused, or Rolled Back</h2>
      <p>${escapeHtml(cheatLine)}</p>
      ${
        failedOrRolledBack.length === 0
          ? '<p class="muted">0 quarantined or rolled-back jobs in this shift.</p>'
          : `<ul>${failedOrRolledBack
              .map(
                (j) =>
                  `<li><code>${escapeHtml(j.jobId)}</code> (<code>${escapeHtml(j.state)}</code>): ${escapeHtml(j.skipOrRejectReason ?? 'Rejected by Bailiff')}</li>`
              )
              .join('')}</ul>`
      }
    </section>
    <div class="footer">Generated deterministically from immutable redacted logs · Break It (Tirion + SonarQube Cloud + Future AGI Omega)</div>
  </div>
</body>
</html>
`);

  return {
    ansi,
    markdown,
    html,
    stats: {
      totalJobs: input.jobs.length,
      fixedOrReady: fixedOrReady.length,
      benignSkipped: benignSkipped.length,
      quarantinedOrRejected: failedOrRolledBack.length,
      awaitingHuman: awaitingHuman.length,
      organicCheatRejections: organicCheatRejections.length,
      activeMinutes,
      idleMinutes,
      wallHours
    }
  };
}

export function writeMorningReportFiles(outDir: string, report: RenderedMorningReport): { mdPath: string; htmlPath: string } {
  mkdirSync(outDir, { recursive: true });
  const mdPath = join(outDir, 'morning-report.md');
  const htmlPath = join(outDir, 'morning-report.html');
  writeFileSync(mdPath, report.markdown, 'utf8');
  writeFileSync(htmlPath, report.html, 'utf8');
  return { mdPath, htmlPath };
}
