import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { JobRecord, LedgerAnchor, LedgerEntry, PatrolEpochRecord, RunRecord } from '../types.js';
import { createRedactor } from '../logging/redactor.js';
import { buildEpochTimeline, buildJobLedgerMeta, renderMorningReportHtml } from './report-html.js';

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

function inferTargetRepoUrl(input: MorningReportInput): string | undefined {
  if (input.targetRepoUrl) return input.targetRepoUrl;
  for (const job of input.jobs) {
    if (!job.prUrl) continue;
    const match = /^(https:\/\/github\.com\/[^/]+\/[^/]+)\/pull\/\d+/.exec(job.prUrl);
    if (match?.[1]) return match[1];
  }
  return undefined;
}

function formatRepoLabel(url: string | undefined): string {
  if (!url) return 'local target';
  const match = /^https:\/\/github\.com\/([^/]+\/[^/]+)/.exec(url);
  return match?.[1] ?? url;
}

function countSkipsByPack(skipped: readonly JobRecord[]): Array<{ pack: string; count: number }> {
  const counts = new Map<string, number>();
  for (const job of skipped) {
    counts.set(job.pack, (counts.get(job.pack) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([pack, count]) => ({ pack, count }))
    .sort((a, b) => b.count - a.count);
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

  const targetRepoUrl = inferTargetRepoUrl(input);
  const targetRepoLabel = formatRepoLabel(targetRepoUrl);

  const vortexIsFallback = input.run.vortexStatus !== 'active';
  const vortexLabel = vortexIsFallback
    ? 'Sonar Vortex unavailable on this org, so Break It used the SonarQube Cloud REST API directly.'
    : 'Sonar Vortex active (Guide -> Verify -> Solve)';

  const anchorLabel = `${input.ledgerFilename} (${input.anchor.lineCount} lines, tail=${(input.anchor.tailSha256 ?? 'none').slice(0, 16)})`;

  const roastHeadline =
    fixedOrReady.length > 0
      ? `Your CI stayed green. Break It still proved ${fixedOrReady.length} bug(s) and opened verified draft PRs.`
      : `Shift complete: scanned ${input.jobs.length} target(s), left 0 unverified PRs on your desk.`;

  const cheatLine =
    organicCheatRejections.length > 0
      ? `${organicCheatRejections.length} organic shortcut attempts caught by Bailiff during this shift.`
      : '0 organic shortcut attempts from Tirion during this shift (no fake drama added).';

  const jobMeta = buildJobLedgerMeta(input.ledgerEntries);
  const timeline = buildEpochTimeline(input.epochs, input.ledgerEntries);
  const packSkipCounts = countSkipsByPack(benignSkipped);

  const mdLines = [
    '# Break It Morning Briefing',
    '',
    `> "${roastHeadline}"`,
    '',
    '| Shift Field | Value |',
    '|---|---|',
    `| **Run ID** | \`${input.run.runId}\` (\`${input.run.kind}\`) |`,
    `| **Shift Window (UTC)** | \`${input.run.startedAtUtc}\` to \`${input.run.finishedAtUtc ?? 'in_progress'}\` (**${wallHours.toFixed(2)}h**) |`,
    `| **Honest Time Split** | Active: **${activeMinutes.toFixed(1)}m** / Scheduled patrol waits: **${idleMinutes.toFixed(1)}m** |`,
    `| **Target Repo @ Base SHA** | ${targetRepoUrl ? `[${targetRepoLabel}](${targetRepoUrl})` : targetRepoLabel} @ \`${input.run.baseSha.slice(0, 8)}\` |`,
    `| **Tirion Calls / Est. API Reqs** | **${input.run.tirionCallsUsed}** Tirion run(s) / ~**${input.run.apiCallsEstimated}** API request(s) |`,
    `| **Vortex Mode** | ${vortexLabel} |`,
    `| **Gate Baseline Hash** | \`${input.run.gateConditionsHash.slice(0, 12)}\` |`,
    `| **Audit Ledger Anchor** | \`${anchorLabel}\` |`,
    '',
    '## 15-Second Summary',
    `- **${fixedOrReady.length}** proven bug(s) fixed and verified (Draft PRs only, **0 auto-merged**).`,
    `- **${benignSkipped.length}** benign or unisolated check(s) left alone on purpose.`,
    `- **${awaitingHuman.length}** item(s) waiting for your 30-second contract check.`,
    `- **${failedOrRolledBack.length}** job(s) refused, quarantined, or rolled back cleanly.`,
    '',
    '## 1. Ready for Your Review *(Draft PRs Only)*',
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
    '## 2. Blocked and Quarantined',
    `- **Organic Bailiff shortcut rejections:** ${cheatLine}`,
    ...(failedOrRolledBack.length === 0
      ? ['- **Quarantined / rolled-back jobs:** 0 in this shift.']
      : failedOrRolledBack.map(
          (j) => `- **\`${j.jobId}\`** (\`${j.filePath}:${j.line}\`, \`${j.state}\`): ${j.skipOrRejectReason ?? 'Rejected by Bailiff'}`
        )),
    '',
    '## 3. Left Alone on Purpose *(0 Edits Made)*',
    benignSkipped.length === 0
      ? '_No candidates classified as benign_skip._'
      : [
          `Breakdown: ${packSkipCounts.map((p) => `\`${p.pack}\`=${p.count}`).join(', ')}`,
          '',
          ...benignSkipped
            .slice(0, 15)
            .map((j) => `- **\`${j.filePath}:${j.line}\`** (\`${j.pack}\`): ${j.skipOrRejectReason ?? 'Safe/benign'}`),
          ...(benignSkipped.length > 15 ? [`- _Plus ${benignSkipped.length - 15} more recorded in \`morning-report.html\` and the SQLite store._`] : [])
        ].join('\n'),
    '',
    '## 4. Waiting on You',
    awaitingHuman.length === 0
      ? '_Nothing blocked on human contract review._'
      : awaitingHuman
          .map(
            (j) =>
              `- **\`${j.jobId}\`** (\`${j.filePath}:${j.line}\`): ${j.skipOrRejectReason ?? 'Public export contract changed'}`
          )
          .join('\n')
  ];

  const markdown = redactor.redactString(mdLines.join('\n') + '\n');

  const ansi = redactor.redactString(
    [
      `\x1b[1;33mBreak It Morning Briefing (${input.run.runId})\x1b[0m`,
      `   ${roastHeadline}`,
      `   Window: ${wallHours.toFixed(2)}h | Active: ${activeMinutes.toFixed(1)}m | Idle: ${idleMinutes.toFixed(1)}m`,
      `   Fixed/Verified: \x1b[32m${fixedOrReady.length}\x1b[0m | Skipped: ${benignSkipped.length} | Needs Human: \x1b[33m${awaitingHuman.length}\x1b[0m | Rejected/Quarantined: \x1b[31m${failedOrRolledBack.length}\x1b[0m`,
      `   Organic Cheats: ${cheatLine}`,
      `   Anchor: ${anchorLabel}`
    ].join('\n')
  );

  const html = redactor.redactString(
    renderMorningReportHtml({
      run: input.run,
      roastHeadline,
      cheatLine,
      vortexLabel,
      vortexIsFallback,
      targetRepoUrl,
      targetRepoLabel,
      ledgerFilename: input.ledgerFilename,
      anchor: input.anchor,
      wallHours,
      activeMinutes,
      idleMinutes,
      fixedOrReady,
      benignSkipped,
      awaitingHuman,
      failedOrRolledBack,
      jobMeta,
      timeline,
      packSkipCounts
    })
  );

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
