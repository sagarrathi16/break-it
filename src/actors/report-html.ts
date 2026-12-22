import type { JobRecord, LedgerAnchor, LedgerEntry, PatrolEpochRecord, RunRecord } from '../types.js';

export interface JobLedgerMeta {
  branchName?: string;
  attempts: number;
  lastFailedGates: string[];
  reproStatus?: string;
}

export interface EpochTimelineItem {
  epochIndex: number;
  epochKey: string;
  outcome: string;
  tirionCalls: number;
  activeMs: number;
  idleMs: number;
  startedAtIst: string;
  startedAtUtc: string;
  events: Array<{
    seq: number;
    timeIst: string;
    timeUtc: string;
    kind: string;
    summary: string;
    tone: 'ok' | 'blocked' | 'skip' | 'info';
    entryHashShort: string;
  }>;
  tone: 'ok' | 'blocked' | 'quiet';
}

export interface ReportHtmlData {
  run: RunRecord;
  roastHeadline: string;
  cheatLine: string;
  vortexLabel: string;
  vortexIsFallback: boolean;
  targetRepoUrl?: string;
  targetRepoLabel: string;
  ledgerFilename: string;
  anchor: LedgerAnchor;
  wallHours: number;
  activeMinutes: number;
  idleMinutes: number;
  fixedOrReady: JobRecord[];
  benignSkipped: JobRecord[];
  awaitingHuman: JobRecord[];
  failedOrRolledBack: JobRecord[];
  jobMeta: Map<string, JobLedgerMeta>;
  timeline: EpochTimelineItem[];
  packSkipCounts: Array<{ pack: string; count: number }>;
}

export function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function safeJsonForScript(value: unknown): string {
  return JSON.stringify(value)
    .replaceAll('<', '\\u003c')
    .replaceAll('>', '\\u003e')
    .replaceAll('&', '\\u0026')
    .replaceAll('\u2028', '\\u2028')
    .replaceAll('\u2029', '\\u2029');
}

function formatIstShort(isoUtc: string | undefined): string {
  if (!isoUtc) return 'in progress';
  const ms = Date.parse(isoUtc);
  if (!Number.isFinite(ms)) return isoUtc;
  const istMs = ms + 5.5 * 3_600_000;
  const d = new Date(istMs);
  const hh = String(d.getUTCHours()).padStart(2, '0');
  const mm = String(d.getUTCMinutes()).padStart(2, '0');
  const mon = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getUTCMonth()] ?? '';
  const day = d.getUTCDate();
  return `${day} ${mon}, ${hh}:${mm} IST`;
}

function formatIstClock(isoUtc: string | undefined): string {
  if (!isoUtc) return '--:--';
  const ms = Date.parse(isoUtc);
  if (!Number.isFinite(ms)) return '--:--';
  const d = new Date(ms + 5.5 * 3_600_000);
  return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`;
}

function formatUtcClock(isoUtc: string | undefined): string {
  if (!isoUtc) return '--:--';
  const ms = Date.parse(isoUtc);
  if (!Number.isFinite(ms)) return '--:--';
  const d = new Date(ms);
  return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')} UTC`;
}

function formatPackLabel(pack: string): string {
  switch (pack) {
    case 'bad-input':
      return 'Bad input';
    case 'silent-failure':
      return 'Silent failure';
    case 'double-call-race':
      return 'Double-call & race';
    case 'partial-failure-boundary':
      return 'Partial write';
    default:
      return pack;
  }
}

function classifyFailure(reason: string): { label: string; summary: string } {
  if (/sonar_gate_failed|sonar-quality-gate/i.test(reason)) {
    const covMatch = /new_coverage=([\d.]+%)/i.exec(reason);
    const covNote = covMatch ? `New-code coverage landed at ${covMatch[1]}, below the unmodified Sonar way 80% floor.` : 'Live SonarQube Cloud quality gate rejected this patch.';
    return { label: 'SonarCloud gate blocked', summary: covNote };
  }
  if (/baseline-test-delta/i.test(reason)) {
    return { label: 'Test regression blocked', summary: 'The patch broke existing baseline tests, so Bailiff refused to open a PR.' };
  }
  if (/anti_cheat|protected_file/i.test(reason)) {
    return { label: 'Guardrail blocked', summary: 'A protected path or test-integrity rule tripped and rolled the edit back.' };
  }
  if (/contract/i.test(reason)) {
    return { label: 'Contract check blocked', summary: 'The change altered a public export signature and stopped for human review.' };
  }
  return { label: 'Verification refused', summary: reason || 'Bailiff rejected this patch before opening a pull request.' };
}

function describePrReason(job: JobRecord): string {
  if (job.pack === 'bad-input') {
    return 'Added a runtime guard verified by a failing repro test and live SonarCloud gate. Check whether this boundary input can reach the function from outside callers before merging.';
  }
  if (job.pack === 'silent-failure') {
    return 'Surfaced errors that were previously swallowed silently, verified with a failing repro test and live SonarCloud gate. Review the caught error types against intended fallback behavior.';
  }
  if (job.pack === 'double-call-race') {
    return 'Guarded against concurrent duplicate calls or abort leaks with a passing repro test and unmodified SonarCloud gate.';
  }
  return 'Hardened a partial-failure boundary write inside an isolated scratch directory and passed every Bailiff check.';
}

function renderSafeLink(url: string | undefined, label: string, className: string): string {
  if (!url || !/^https?:\/\//i.test(url)) return '';
  return `<a class="${className}" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)}</a>`;
}

function renderPrDossier(job: JobRecord, meta: JobLedgerMeta | undefined): string {
  const prNumMatch = /\/pull\/(\d+)/.exec(job.prUrl ?? '');
  const prLabel = prNumMatch ? `Open draft PR #${prNumMatch[1]}` : 'Ready to promote';
  const headShort = (job.headSha ?? '').slice(0, 8) || 'n/a';
  const attemptText = meta && meta.attempts > 0 ? `${meta.attempts} Tirion ${meta.attempts === 1 ? 'attempt' : 'attempts'}` : 'Verified pass';
  const branchHtml = meta?.branchName
    ? `<div class="pr-meta-wide"><dt>Branch</dt><dd class="mono">${escapeHtml(meta.branchName)}</dd></div>`
    : '';
  const prAction = job.prUrl
    ? renderSafeLink(job.prUrl, prLabel, 'pr-action')
    : `<span class="pr-state-chip">${escapeHtml(job.state)}</span>`;

  return `<article class="pr-sheet">
  <div class="pr-top">
    <div class="pr-title-group">
      <span class="pill pill-ok">Verified draft PR</span>
      <span class="pill pill-neutral">${escapeHtml(formatPackLabel(job.pack))}</span>
      <h3 class="pr-file mono">${escapeHtml(job.filePath)}<span class="pr-line">:${job.line}</span></h3>
    </div>
    ${prAction}
  </div>
  <p class="pr-note">${escapeHtml(describePrReason(job))}</p>
  <dl class="pr-meta">
    <div><dt>Job ID</dt><dd class="mono">${escapeHtml(job.jobId)}</dd></div>
    <div><dt>Commit</dt><dd class="mono">${escapeHtml(headShort)}</dd></div>
    <div><dt>Proof receipt</dt><dd class="mono">${escapeHtml(job.proofReceiptId ?? 'n/a')}</dd></div>
    <div><dt>Fix loop</dt><dd>${escapeHtml(attemptText)}</dd></div>
    ${branchHtml}
  </dl>
</article>`;
}

function renderQuarantineRow(job: JobRecord, meta: JobLedgerMeta | undefined): string {
  const rawReason = job.skipOrRejectReason ?? 'Rejected by Bailiff';
  const { label, summary } = classifyFailure(rawReason);
  const gates = (meta?.lastFailedGates ?? []).filter(Boolean);
  const gateHtml =
    gates.length > 0
      ? `<div class="gate-list">${gates.map((g) => `<span class="gate-chip">${escapeHtml(g)}</span>`).join('')}</div>`
      : '';
  const prLink = job.prUrl ? renderSafeLink(job.prUrl, 'View blocked PR', 'inline-link') : '';

  return `<article class="blocked-item">
  <div class="blocked-head">
    <span class="pill pill-blocked">${escapeHtml(label)}</span>
    <span class="blocked-target mono">${escapeHtml(job.filePath)}:${job.line}</span>
    <span class="blocked-job mono">${escapeHtml(job.jobId)}</span>
    ${prLink}
  </div>
  <p class="blocked-summary">${escapeHtml(summary)}</p>
  <div class="blocked-raw">
    <span class="mono">${escapeHtml(rawReason)}</span>
    ${gateHtml}
  </div>
</article>`;
}

function renderEpochStrip(timeline: EpochTimelineItem[]): string {
  if (timeline.length === 0) {
    return '<p class="empty-note">No scheduled patrol epochs were recorded for this run.</p>';
  }
  const initialIdx = (() => {
    const okIdx = timeline.findIndex((ep) => ep.tone === 'ok');
    return okIdx >= 0 ? okIdx : 0;
  })();
  const bars = timeline
    .map((ep, idx) => {
      const secs = Math.max(1, Math.round(ep.activeMs / 1000));
      const minText = secs >= 60 ? `${(secs / 60).toFixed(1)}m` : `${secs}s`;
      const toneClass = ep.tone === 'ok' ? 'ep-ok' : ep.tone === 'blocked' ? 'ep-blocked' : 'ep-quiet';
      const toneWord = ep.tone === 'ok' ? 'PR verified' : ep.tone === 'blocked' ? 'Blocked' : 'All skipped';
      return `<button type="button" class="epoch-btn ${toneClass}${idx === initialIdx ? ' is-selected' : ''}" data-epoch-idx="${idx}" aria-pressed="${idx === initialIdx ? 'true' : 'false'}">
  <span class="epoch-hour">${escapeHtml(formatIstClock(ep.startedAtUtc))}</span>
  <span class="epoch-bar" aria-hidden="true"></span>
  <span class="epoch-id">E${ep.epochIndex}</span>
  <span class="epoch-sub">${escapeHtml(minText)}</span>
  <span class="sr-only">Epoch ${ep.epochIndex}, ${escapeHtml(toneWord)}, ${ep.tirionCalls} Tirion calls</span>
</button>`;
    })
    .join('\n');

  return `<div class="epoch-strip" role="group" aria-label="Overnight patrol epochs">${bars}</div>
<div class="epoch-drawer" id="epoch-drawer" aria-live="polite"></div>`;
}

function renderHumanSection(awaitingHuman: JobRecord[]): string {
  if (awaitingHuman.length === 0) {
    return '<p class="empty-note">Nothing is paused on a public contract change. Every open draft PR passed automated checks cleanly.</p>';
  }
  const items = awaitingHuman
    .map(
      (j) => `<article class="human-item">
  <div class="blocked-head">
    <span class="pill pill-caution">Needs review</span>
    <span class="blocked-target mono">${escapeHtml(j.filePath)}:${j.line}</span>
    <span class="blocked-job mono">${escapeHtml(j.jobId)}</span>
  </div>
  <p class="blocked-summary">${escapeHtml(j.skipOrRejectReason ?? 'Public export contract changed; confirm before opening a PR.')}</p>
</article>`
    )
    .join('\n');
  return `<div class="stack-sm">${items}</div>`;
}

function renderSkipSection(benignSkipped: JobRecord[], packSkipCounts: Array<{ pack: string; count: number }>): string {
  if (benignSkipped.length === 0) {
    return '<p class="empty-note">No candidates were classified as benign skips in this shift.</p>';
  }
  const filterButtons = [
    `<button type="button" class="filter-chip is-active" data-pack="all">All (${benignSkipped.length})</button>`,
    ...packSkipCounts.map(
      (p) =>
        `<button type="button" class="filter-chip" data-pack="${escapeHtml(p.pack)}">${escapeHtml(formatPackLabel(p.pack))} (${p.count})</button>`
    )
  ].join('');

  const rows = benignSkipped
    .map(
      (j, idx) => `<tr class="skip-row${idx >= 10 ? ' is-extra' : ''}" data-pack="${escapeHtml(j.pack)}" data-search="${escapeHtml(`${j.filePath}:${j.line} ${j.pack} ${j.skipOrRejectReason ?? ''}`.toLowerCase())}">
  <td class="mono">${escapeHtml(j.filePath)}:${j.line}</td>
  <td>${escapeHtml(formatPackLabel(j.pack))}</td>
  <td>${escapeHtml(j.skipOrRejectReason ?? 'Safe cleanup or could not isolate target cleanly.')}</td>
</tr>`
    )
    .join('\n');

  const toggleBtn =
    benignSkipped.length > 10
      ? `<button type="button" class="text-btn" id="toggle-skips" data-total="${benignSkipped.length}">Show all ${benignSkipped.length} skipped checks</button>`
      : '';

  return `<p class="section-lead">Break It drops safe cleanup helpers and unisolated probes before editing anything. None of these touched your branches.</p>
<div class="skip-controls">
  <div class="filter-group" role="group" aria-label="Filter skipped checks by category">${filterButtons}</div>
  <input type="search" id="skip-search" class="skip-input" placeholder="Filter by file or reason" aria-label="Filter skipped checks by file or reason" />
</div>
<div class="table-wrap">
  <table class="data-table">
    <thead><tr><th>Location</th><th>Category</th><th>Why it stayed untouched</th></tr></thead>
    <tbody id="skip-tbody">${rows}</tbody>
  </table>
</div>
${toggleBtn}`;
}

function getReportStyles(): string {
  return `
    :root {
      --sheet: #f7f6f2;
      --surface: #ffffff;
      --well: #eceae2;
      --rule: #d8d4c8;
      --rule-strong: #b9b3a4;
      --ink: #181a1f;
      --slate: #525864;
      --signal: #1e5631;
      --signal-bg: #e3efe6;
      --blocked: #9f2d2d;
      --blocked-bg: #f9e6e6;
      --caution: #8c5a08;
      --caution-bg: #f9efda;
      --cobalt: #1e3a8a;
      --stamp: #d5f74a;
      --font-serif: "Newsreader", Georgia, "Times New Roman", serif;
      --font-sans: "IBM Plex Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      --font-mono: "IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    }

    * { box-sizing: border-box; }
    html { scroll-behavior: smooth; overflow-x: clip; }
    body {
      margin: 0;
      background: var(--sheet);
      color: var(--ink);
      font-family: var(--font-sans);
      font-size: 15px;
      line-height: 1.6;
      -webkit-font-smoothing: antialiased;
      overflow-x: clip;
    }

    a { color: var(--cobalt); text-decoration-thickness: 1px; text-underline-offset: 3px; }
    a:hover { color: var(--ink); }
    button:focus-visible, a:focus-visible, input:focus-visible {
      outline: 2px solid var(--cobalt);
      outline-offset: 2px;
    }
    .mono { font-family: var(--font-mono); font-size: 0.88em; }
    .sr-only {
      position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
      overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0;
    }

    .topbar {
      position: sticky; top: 0; z-index: 20;
      background: rgba(247, 246, 242, 0.94);
      backdrop-filter: blur(8px);
      border-bottom: 1px solid var(--rule);
    }
    .topbar-inner {
      max-width: 1120px; margin: 0 auto; padding: 12px 24px;
      display: flex; align-items: center; justify-content: space-between; gap: 16px;
    }
    .brand { display: flex; align-items: center; gap: 10px; font-weight: 600; letter-spacing: -0.02em; }
    .brand-mark {
      display: inline-grid; place-items: center;
      width: 28px; height: 28px; border-radius: 6px;
      background: var(--ink); color: var(--stamp);
      font-weight: 700; font-size: 15px;
    }
    .topbar-meta { display: flex; align-items: center; gap: 14px; font-size: 13px; color: var(--slate); }
    .top-btn {
      font-family: var(--font-sans); font-size: 13px; font-weight: 500;
      color: var(--ink); background: var(--surface);
      border: 1px solid var(--rule-strong); border-radius: 5px;
      padding: 5px 12px; cursor: pointer;
    }
    .top-btn:hover { background: var(--well); }

    .container { max-width: 1120px; margin: 0 auto; padding: 0 24px 64px; }

    .hero { padding: 48px 0 36px; border-bottom: 1px solid var(--rule-strong); }
    .hero-context { margin: 0 0 12px; font-size: 14px; color: var(--slate); }
    .hero h1 {
      font-family: var(--font-serif); font-weight: 500;
      font-size: clamp(2rem, 4.2vw, 3.25rem);
      line-height: 1.08; letter-spacing: -0.025em;
      max-width: 24ch; margin: 0 0 28px;
    }
    .verdict-strip {
      display: grid;
      grid-template-columns: minmax(0, 1.35fr) repeat(3, minmax(0, 1fr));
      gap: 0;
      border-top: 1px solid var(--rule);
      border-bottom: 1px solid var(--rule);
    }
    .stat-primary {
      background: var(--stamp);
      color: var(--ink);
      padding: 20px 22px;
      display: flex; flex-direction: column; justify-content: space-between;
    }
    .stat-cell {
      padding: 20px 22px;
      border-left: 1px solid var(--rule);
      display: flex; flex-direction: column; justify-content: space-between;
    }
    .stat-num {
      font-size: clamp(2rem, 3.5vw, 2.75rem);
      font-weight: 600; line-height: 1; letter-spacing: -0.03em;
      font-variant-numeric: tabular-nums;
    }
    .stat-label { font-size: 13px; margin-top: 8px; color: var(--slate); }
    .stat-primary .stat-label { color: var(--ink); font-weight: 500; }
    .stat-blocked .stat-num { color: var(--blocked); }
    .stat-caution .stat-num { color: var(--caution); }

    .time-split { margin-top: 22px; }
    .time-split-head {
      display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px;
      font-size: 13px; color: var(--slate); margin-bottom: 8px;
    }
    .time-split-head strong { color: var(--ink); font-weight: 600; }
    .split-bar {
      height: 10px; background: var(--well); border-radius: 3px;
      overflow: hidden; display: flex; border: 1px solid var(--rule);
    }
    .split-active { background: var(--cobalt); height: 100%; min-width: 6px; }
    .split-idle { background: transparent; height: 100%; flex: 1; }

    .band {
      display: grid; grid-template-columns: 220px minmax(0, 1fr); gap: 36px;
      padding: 40px 0; border-bottom: 1px solid var(--rule);
    }
    .band > div { min-width: 0; }
    .band:last-of-type { border-bottom: none; }
    .rail h2 {
      font-family: var(--font-serif); font-size: 1.35rem; font-weight: 500;
      letter-spacing: -0.015em; margin: 0 0 6px; line-height: 1.25;
      position: sticky; top: 76px;
    }
    .rail p {
      margin: 0; font-size: 13px; color: var(--slate); line-height: 1.45;
      position: sticky; top: 112px;
    }
    .section-lead { margin: 0 0 18px; max-width: 66ch; color: var(--slate); }
    .empty-note { margin: 0; color: var(--slate); max-width: 64ch; }
    .stack-md { display: flex; flex-direction: column; gap: 16px; }
    .stack-sm { display: flex; flex-direction: column; gap: 12px; }

    .pr-sheet {
      background: var(--surface);
      border: 1px solid var(--rule-strong);
      border-left: 4px solid var(--signal);
      border-radius: 6px;
      padding: 22px 24px;
    }
    .pr-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
    .pr-title-group { display: flex; flex-direction: column; gap: 8px; }
    .pr-file { margin: 2px 0 0; font-size: 1.05rem; font-weight: 600; color: var(--ink); word-break: break-word; }
    .pr-line { color: var(--slate); font-weight: 400; }
    .pr-note { margin: 12px 0 16px; max-width: 68ch; color: var(--ink); font-size: 14.5px; }
    .pr-action {
      display: inline-flex; align-items: center; padding: 8px 14px;
      background: var(--ink); color: var(--surface); text-decoration: none;
      border-radius: 5px; font-size: 13px; font-weight: 500; white-space: nowrap;
    }
    .pr-action:hover { background: var(--signal); color: var(--surface); }
    .pr-state-chip {
      padding: 6px 12px; border-radius: 5px; background: var(--well);
      font-size: 13px; color: var(--slate);
    }
    .pr-meta {
      margin: 0; padding-top: 14px; border-top: 1px solid var(--rule);
      display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px 18px;
    }
    .pr-meta > div { min-width: 0; }
    .pr-meta-wide { grid-column: 1 / -1; padding-top: 2px; }
    .pr-meta dt { font-size: 12px; color: var(--slate); margin-bottom: 2px; }
    .pr-meta dd { margin: 0; font-size: 13px; color: var(--ink); overflow-wrap: anywhere; }

    .pill {
      display: inline-flex; align-items: center; width: fit-content;
      padding: 2px 8px; border-radius: 3px; font-size: 12px; font-weight: 500;
    }
    .pill-ok { background: var(--signal-bg); color: var(--signal); }
    .pill-blocked { background: var(--blocked-bg); color: var(--blocked); }
    .pill-caution { background: var(--caution-bg); color: var(--caution); }
    .pill-neutral { background: var(--well); color: var(--slate); }
    .pr-title-group { display: block; }
    .pr-title-group .pill + .pill { margin-left: 6px; }
    .pr-title-group h3 { margin-top: 10px; }

    .cheat-banner {
      margin: 0 0 18px; padding: 12px 16px;
      background: var(--well); border-radius: 5px; font-size: 14px; color: var(--ink);
    }
    .blocked-item, .human-item {
      padding: 16px 0; border-top: 1px solid var(--rule);
    }
    .blocked-item:first-child, .human-item:first-child { border-top: none; padding-top: 0; }
    .blocked-head { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
    .blocked-target { font-weight: 600; color: var(--ink); overflow-wrap: anywhere; }
    .blocked-job { color: var(--slate); }
    .inline-link { font-size: 13px; font-weight: 500; margin-left: auto; }
    .blocked-summary { margin: 8px 0 6px; max-width: 68ch; color: var(--ink); }
    .blocked-raw {
      font-size: 12.5px; color: var(--slate);
      display: flex; flex-direction: column; align-items: flex-start; gap: 7px;
      overflow-wrap: anywhere;
    }
    .gate-list { display: inline-flex; flex-wrap: wrap; gap: 6px; }
    .gate-chip {
      font-family: var(--font-mono); font-size: 11.5px;
      padding: 2px 6px; background: var(--well); color: var(--ink); border-radius: 3px;
    }

    .epoch-strip {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(74px, 1fr));
      gap: 8px; margin-bottom: 16px;
    }
    .epoch-btn {
      font-family: var(--font-sans); cursor: pointer;
      background: var(--surface); border: 1px solid var(--rule); border-radius: 5px;
      padding: 10px 8px; display: flex; flex-direction: column; align-items: flex-start; gap: 6px;
      color: var(--ink); text-align: left;
    }
    .epoch-btn:hover { border-color: var(--ink); }
    .epoch-btn.is-selected { border-color: var(--ink); box-shadow: inset 0 -2px 0 var(--ink); background: var(--surface); }
    .epoch-hour { font-family: var(--font-mono); font-size: 11.5px; color: var(--slate); font-variant-numeric: tabular-nums; }
    .epoch-bar { display: block; width: 100%; height: 8px; border-radius: 2px; background: var(--rule-strong); }
    .ep-ok .epoch-bar { background: var(--signal); }
    .ep-blocked .epoch-bar { background: var(--blocked); }
    .ep-quiet .epoch-bar { background: #c5bfb1; }
    .epoch-id { font-weight: 600; font-size: 13px; }
    .epoch-sub { font-size: 11.5px; color: var(--slate); font-variant-numeric: tabular-nums; }

    .epoch-drawer {
      background: var(--surface); border: 1px solid var(--rule); border-radius: 6px; padding: 18px 20px;
    }
    .drawer-head {
      display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 10px;
      padding-bottom: 12px; border-bottom: 1px solid var(--rule); margin-bottom: 12px;
    }
    .drawer-title { font-weight: 600; font-size: 15px; }
    .drawer-meta { font-size: 12.5px; color: var(--slate); font-variant-numeric: tabular-nums; }
    .drawer-list { list-style: none; margin: 0; padding: 0; }
    .drawer-row {
      display: grid; grid-template-columns: 76px 124px 1fr 76px; gap: 12px;
      padding: 8px 0; border-bottom: 1px solid var(--rule); font-size: 13px; align-items: baseline;
    }
    .drawer-row:last-child { border-bottom: none; }
    .drawer-kind { font-family: var(--font-mono); font-size: 12px; font-weight: 500; }
    .tone-ok { color: var(--signal); }
    .tone-blocked { color: var(--blocked); }
    .tone-skip { color: var(--slate); }
    .tone-info { color: var(--cobalt); }
    .drawer-row > span { min-width: 0; overflow-wrap: anywhere; }
    .drawer-hash { font-family: var(--font-mono); font-size: 11.5px; color: var(--slate); text-align: right; }

    .skip-controls {
      display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px;
      margin-bottom: 14px;
    }
    .filter-group { display: flex; flex-wrap: wrap; gap: 6px; }
    .filter-chip {
      font-family: var(--font-sans); font-size: 12.5px;
      background: var(--well); color: var(--ink); border: 1px solid transparent;
      border-radius: 4px; padding: 5px 10px; cursor: pointer;
    }
    .filter-chip.is-active { background: var(--ink); color: var(--surface); }
    .skip-input {
      font-family: var(--font-sans); font-size: 13px;
      padding: 6px 10px; border: 1px solid var(--rule-strong); border-radius: 4px;
      background: var(--surface); color: var(--ink); min-width: 220px;
    }
    .table-wrap { overflow-x: auto; }
    .data-table { width: 100%; border-collapse: collapse; font-size: 13.5px; }
    .data-table th {
      text-align: left; font-weight: 600; font-size: 12.5px; color: var(--slate);
      padding: 8px 10px 8px 0; border-bottom: 1px solid var(--rule-strong);
    }
    .data-table td {
      padding: 9px 12px 9px 0; border-bottom: 1px solid var(--rule); vertical-align: top;
    }
    .skip-row.is-extra { display: none; }
    .skip-row.is-hidden { display: none; }
    .text-btn {
      margin-top: 12px; padding: 6px 0; background: none; border: none;
      color: var(--cobalt); font-family: var(--font-sans); font-size: 13px; font-weight: 500;
      cursor: pointer; text-decoration: underline; text-underline-offset: 3px;
    }

    .audit-table { width: 100%; border-collapse: collapse; font-size: 13.5px; }
    .audit-table th {
      width: 200px; text-align: left; font-weight: 500; color: var(--slate);
      padding: 10px 14px 10px 0; border-bottom: 1px solid var(--rule); vertical-align: top;
    }
    .audit-table td {
      padding: 10px 0; border-bottom: 1px solid var(--rule); color: var(--ink); word-break: break-word;
    }
    .verify-box {
      margin-top: 18px; padding: 14px 16px; background: var(--well); border-radius: 5px;
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px;
    }
    .verify-cmd { font-family: var(--font-mono); font-size: 12.5px; overflow-wrap: anywhere; word-break: break-word; min-width: 0; }

    footer {
      border-top: 1px solid var(--rule); padding: 20px 24px 36px;
      max-width: 1120px; margin: 0 auto; font-size: 12.5px; color: var(--slate);
      display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px;
    }

    @media (max-width: 860px) {
      .verdict-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .stat-cell:nth-child(3) { border-left: none; border-top: 1px solid var(--rule); }
      .stat-cell:nth-child(4) { border-top: 1px solid var(--rule); }
      .pr-meta { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .band { grid-template-columns: minmax(0, 1fr); gap: 16px; padding: 28px 0; }
      .rail h2, .rail p { position: static; }
      .drawer-row { grid-template-columns: 64px minmax(0, 1fr); gap: 4px 12px; }
      .drawer-hash { text-align: left; grid-column: 2; }
      .audit-table th { width: 130px; }
    }
    @media (max-width: 520px) {
      .topbar-inner { padding: 10px 16px; }
      .container { padding: 0 16px 48px; }
      .topbar-meta .hide-sm { display: none; }
      .skip-input { width: 100%; min-width: 0; }
      .epoch-strip { grid-template-columns: repeat(3, minmax(0, 1fr)); }
      .audit-table th, .audit-table td { display: block; width: auto; padding: 4px 0; border-bottom: none; }
      .audit-table td { padding-bottom: 12px; border-bottom: 1px solid var(--rule); overflow-wrap: anywhere; }
      .pr-meta { grid-template-columns: minmax(0, 1fr); }
    }
    @media print {
      .topbar, .skip-controls, .text-btn, #copy-verify { display: none !important; }
      .skip-row.is-extra { display: table-row !important; }
      body { background: #fff; }
      .pr-sheet, .epoch-drawer { break-inside: avoid; }
    }
    @media (prefers-reduced-motion: reduce) {
      html { scroll-behavior: auto; }
    }
  `;
}

function getReportClientScript(): string {
  return `
    (function () {
      var dataEl = document.getElementById('ledger-data');
      var drawer = document.getElementById('epoch-drawer');
      var timeline = [];
      try { timeline = dataEl ? JSON.parse(dataEl.textContent || '[]') : []; } catch (e) { timeline = []; }

      function el(tag, className, text) {
        var node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined && text !== null) node.textContent = String(text);
        return node;
      }

      function renderEpoch(idx) {
        if (!drawer || !timeline[idx]) return;
        var ep = timeline[idx];
        drawer.textContent = '';
        var head = el('div', 'drawer-head');
        var mins = ep.activeMs >= 60000 ? (ep.activeMs / 60000).toFixed(1) + ' min active' : Math.max(1, Math.round(ep.activeMs / 1000)) + ' sec active';
        var waitText = ep.idleMs > 0 ? ', ' + (ep.idleMs / 60000).toFixed(1) + ' min scheduled wait' : '';
        head.appendChild(el('span', 'drawer-title', 'Epoch ' + ep.epochIndex + ' (' + ep.startedAtIst + ')'));
        head.appendChild(el('span', 'drawer-meta', ep.tirionCalls + ' Tirion call(s), ' + mins + waitText));
        drawer.appendChild(head);

        if (!ep.events || ep.events.length === 0) {
          drawer.appendChild(el('p', 'empty-note', 'No per-job events recorded for this epoch.'));
          return;
        }
        var list = el('ul', 'drawer-list');
        for (var i = 0; i < ep.events.length; i++) {
          var ev = ep.events[i];
          var li = el('li', 'drawer-row');
          li.appendChild(el('span', 'mono', ev.timeIst));
          li.appendChild(el('span', 'drawer-kind tone-' + ev.tone, ev.kind));
          li.appendChild(el('span', '', ev.summary));
          li.appendChild(el('span', 'drawer-hash', '#' + ev.entryHashShort));
          list.appendChild(li);
        }
        drawer.appendChild(list);
      }

      var epochBtns = document.querySelectorAll('.epoch-btn');
      for (var i = 0; i < epochBtns.length; i++) {
        epochBtns[i].addEventListener('click', function () {
          var idx = Number(this.getAttribute('data-epoch-idx'));
          for (var j = 0; j < epochBtns.length; j++) {
            var active = j === idx;
            epochBtns[j].classList.toggle('is-selected', active);
            epochBtns[j].setAttribute('aria-pressed', active ? 'true' : 'false');
          }
          renderEpoch(idx);
        });
      }
      var defaultIdx = 0;
      for (var d = 0; d < timeline.length; d++) {
        if (timeline[d].tone === 'ok') { defaultIdx = d; break; }
      }
      if (timeline.length > 0) renderEpoch(defaultIdx);

      var activePack = 'all';
      var showAll = false;
      var skipRows = document.querySelectorAll('.skip-row');
      var filterBtns = document.querySelectorAll('.filter-chip');
      var searchEl = document.getElementById('skip-search');
      var toggleBtn = document.getElementById('toggle-skips');

      function applySkipFilter() {
        var q = searchEl ? String(searchEl.value || '').trim().toLowerCase() : '';
        var visible = 0;
        for (var i = 0; i < skipRows.length; i++) {
          var row = skipRows[i];
          var packOk = activePack === 'all' || row.getAttribute('data-pack') === activePack;
          var textOk = !q || (row.getAttribute('data-search') || '').indexOf(q) !== -1;
          var matched = packOk && textOk;
          if (!matched) {
            row.classList.add('is-hidden');
          } else {
            row.classList.remove('is-hidden');
            var withinCap = showAll || q !== '' || activePack !== 'all' || visible < 10;
            row.classList.toggle('is-extra', !withinCap);
            visible++;
          }
        }
        if (toggleBtn) {
          var filtering = q !== '' || activePack !== 'all';
          toggleBtn.style.display = filtering || visible <= 10 ? 'none' : 'inline-block';
          toggleBtn.textContent = showAll ? 'Show fewer skipped checks' : 'Show all ' + visible + ' skipped checks';
        }
      }

      for (var f = 0; f < filterBtns.length; f++) {
        filterBtns[f].addEventListener('click', function () {
          activePack = this.getAttribute('data-pack') || 'all';
          for (var k = 0; k < filterBtns.length; k++) {
            filterBtns[k].classList.toggle('is-active', filterBtns[k] === this);
          }
          applySkipFilter();
        });
      }
      if (searchEl) searchEl.addEventListener('input', applySkipFilter);
      if (toggleBtn) {
        toggleBtn.addEventListener('click', function () {
          showAll = !showAll;
          applySkipFilter();
        });
      }

      var printBtn = document.getElementById('print-btn');
      if (printBtn) printBtn.addEventListener('click', function () { window.print(); });

      var copyBtn = document.getElementById('copy-verify');
      var cmdEl = document.getElementById('verify-cmd');
      if (copyBtn && cmdEl && navigator.clipboard) {
        copyBtn.addEventListener('click', function () {
          navigator.clipboard.writeText(cmdEl.textContent || '').then(function () {
            copyBtn.textContent = 'Copied';
            setTimeout(function () { copyBtn.textContent = 'Copy command'; }, 1800);
          });
        });
      }
    })();
  `;
}

export function buildJobLedgerMeta(entries: readonly LedgerEntry[]): Map<string, JobLedgerMeta> {
  const map = new Map<string, JobLedgerMeta>();
  const ensure = (jobId: string): JobLedgerMeta => {
    const existing = map.get(jobId);
    if (existing) return existing;
    const created: JobLedgerMeta = { attempts: 0, lastFailedGates: [] };
    map.set(jobId, created);
    return created;
  };
  for (const entry of entries) {
    const jobId = typeof entry.payload.jobId === 'string' ? entry.payload.jobId : '';
    if (!jobId) continue;
    const meta = ensure(jobId);
    if (entry.event === 'breaker_repro' && typeof entry.payload.status === 'string') {
      meta.reproStatus = entry.payload.status;
    } else if (entry.event === 'fixer_attempt') {
      meta.attempts += 1;
      if (typeof entry.payload.branchName === 'string') {
        meta.branchName = entry.payload.branchName;
      }
    } else if (entry.event === 'bailiff_verdict' && Array.isArray(entry.payload.failedGates)) {
      meta.lastFailedGates = entry.payload.failedGates.filter((g): g is string => typeof g === 'string');
    }
  }
  return map;
}

function summarizeLedgerEvent(entry: LedgerEntry): { kind: string; summary: string; tone: 'ok' | 'blocked' | 'skip' | 'info' } | null {
  const jobId = typeof entry.payload.jobId === 'string' ? entry.payload.jobId : '';
  if (entry.event === 'breaker_repro') {
    const status = String(entry.payload.status ?? '');
    const pack = typeof entry.payload.pack === 'string' ? formatPackLabel(entry.payload.pack) : 'check';
    if (status === 'proven_bug') {
      return { kind: 'Repro proven', summary: `${jobId} (${pack}) reproduced with a failing test.`, tone: 'info' };
    }
    const detail = status === 'already_safe' ? 'handled safely' : 'did not reproduce';
    return { kind: 'Repro skipped', summary: `${jobId} (${pack}) ${detail}.`, tone: 'skip' };
  }
  if (entry.event === 'fixer_attempt') {
    const attempt = String(entry.payload.attempt ?? '?');
    const sha = typeof entry.payload.headSha === 'string' ? entry.payload.headSha.slice(0, 8) : '';
    const outcome = String(entry.payload.outcome ?? 'finished');
    return {
      kind: `Tirion try #${attempt}`,
      summary: `${jobId} committed ${sha} (${outcome}).`,
      tone: outcome === 'completed' ? 'info' : 'skip'
    };
  }
  if (entry.event === 'bailiff_verdict') {
    const approved = entry.payload.approved === true;
    const reason = typeof entry.payload.failureReason === 'string' ? entry.payload.failureReason : 'Passed all 7 checks and SonarCloud gate.';
    return {
      kind: approved ? 'Bailiff approved' : 'Bailiff blocked',
      summary: `${jobId}: ${reason}`,
      tone: approved ? 'ok' : 'blocked'
    };
  }
  return null;
}

export function buildEpochTimeline(epochs: readonly PatrolEpochRecord[], entries: readonly LedgerEntry[]): EpochTimelineItem[] {
  const byIndex = new Map<number, EpochTimelineItem>();
  for (const ep of epochs) {
    byIndex.set(ep.epochIndex, {
      epochIndex: ep.epochIndex,
      epochKey: ep.epochKey,
      outcome: ep.outcome,
      tirionCalls: 0,
      activeMs: ep.activeMs,
      idleMs: ep.idleMs,
      startedAtIst: formatIstShort(ep.startedAtUtc),
      startedAtUtc: ep.startedAtUtc,
      events: [],
      tone: 'quiet'
    });
  }

  let currentIdx = -1;
  for (const entry of entries) {
    if (entry.event === 'epoch_started' && typeof entry.payload.epochIndex === 'number') {
      currentIdx = entry.payload.epochIndex;
      if (!byIndex.has(currentIdx)) {
        byIndex.set(currentIdx, {
          epochIndex: currentIdx,
          epochKey: String(entry.payload.epochKey ?? `epoch-${currentIdx}`),
          outcome: 'succeeded',
          tirionCalls: 0,
          activeMs: 0,
          idleMs: 0,
          startedAtIst: formatIstShort(entry.tsUtc),
          startedAtUtc: entry.tsUtc,
          events: [],
          tone: 'quiet'
        });
      }
      continue;
    }
    const item = byIndex.get(currentIdx);
    if (!item) continue;
    if (entry.event === 'epoch_finished') {
      if (typeof entry.payload.activeMs === 'number') item.activeMs = entry.payload.activeMs;
      if (typeof entry.payload.tirionCalls === 'number') item.tirionCalls = entry.payload.tirionCalls;
      if (typeof entry.payload.outcome === 'string') item.outcome = entry.payload.outcome;
      continue;
    }
    if (entry.event === 'scheduler_idle_until_epoch' && typeof entry.payload.idleMs === 'number') {
      item.idleMs = entry.payload.idleMs;
      continue;
    }
    const summarized = summarizeLedgerEvent(entry);
    if (summarized) {
      if (summarized.tone === 'ok') item.tone = 'ok';
      else if (summarized.tone === 'blocked' && item.tone !== 'ok') item.tone = 'blocked';
      item.events.push({
        seq: entry.seq,
        timeIst: formatIstClock(entry.tsUtc),
        timeUtc: formatUtcClock(entry.tsUtc),
        kind: summarized.kind,
        summary: summarized.summary,
        tone: summarized.tone,
        entryHashShort: entry.entryHash.slice(0, 8)
      });
    }
  }

  return [...byIndex.values()].sort((a, b) => a.epochIndex - b.epochIndex);
}

export function renderMorningReportHtml(data: ReportHtmlData): string {
  const totalMin = Math.max(0.01, data.activeMinutes + data.idleMinutes);
  const activePct = Math.min(100, Math.max(data.activeMinutes > 0 ? 2 : 0, (data.activeMinutes / totalMin) * 100));
  const verifyCommand = `node --input-type=module -e "import { verifyLedgerChain } from './dist/logging/ledger.js'; console.log(verifyLedgerChain('runs/${data.ledgerFilename}'))"`;
  const targetDisplay = data.targetRepoUrl
    ? renderSafeLink(data.targetRepoUrl, data.targetRepoLabel, '')
    : escapeHtml(data.targetRepoLabel);
  const windowLine = `${formatIstShort(data.run.startedAtUtc)} to ${formatIstShort(data.run.finishedAtUtc ?? undefined)} (${data.wallHours.toFixed(2)}h)`;
  const headline =
    data.fixedOrReady.length > 0
      ? `${data.fixedOrReady.length} verified draft ${data.fixedOrReady.length === 1 ? 'PR is' : 'PRs are'} waiting for your review. Nothing merged itself.`
      : `Scanned ${data.fixedOrReady.length + data.benignSkipped.length + data.awaitingHuman.length + data.failedOrRolledBack.length} checks overnight. Zero unverified PRs opened.`;
  const prCards =
    data.fixedOrReady.length === 0
      ? '<p class="empty-note">No verified draft pull requests were opened during this shift.</p>'
      : `<div class="stack-md">${data.fixedOrReady.map((j) => renderPrDossier(j, data.jobMeta.get(j.jobId))).join('\n')}</div>`;
  const blockedItems =
    data.failedOrRolledBack.length === 0
      ? '<p class="empty-note">Zero jobs were quarantined or rolled back in this shift.</p>'
      : `<div>${data.failedOrRolledBack.map((j) => renderQuarantineRow(j, data.jobMeta.get(j.jobId))).join('\n')}</div>`;

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Break It — Nightly Judge Roast (${escapeHtml(data.run.runId)})</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600&family=Newsreader:opsz,wght@6..72,400;6..72,500&display=swap" rel="stylesheet" />
  <style>${getReportStyles()}</style>
</head>
<body>
  <header class="topbar">
    <div class="topbar-inner">
      <div class="brand">
        <span class="brand-mark" aria-hidden="true">B</span>
        <span>Break It</span>
      </div>
      <div class="topbar-meta">
        <span class="hide-sm">Shift <span class="mono">${escapeHtml(data.run.runId)}</span></span>
        <a href="#ledger" class="hide-sm">Ledger</a>
        <button type="button" class="top-btn" id="print-btn">Print report</button>
      </div>
    </div>
  </header>

  <main class="container">
    <section class="hero">
      <p class="hero-context">Overnight briefing for ${targetDisplay}, ${escapeHtml(windowLine)}</p>
      <h1>${escapeHtml(headline)}</h1>

      <div class="verdict-strip">
        <div class="stat-primary">
          <span class="stat-num">${data.fixedOrReady.length}</span>
          <span class="stat-label">Verified draft PRs (0 auto-merged)</span>
        </div>
        <div class="stat-cell stat-blocked">
          <span class="stat-num">${data.failedOrRolledBack.length}</span>
          <span class="stat-label">Blocked or quarantined</span>
        </div>
        <div class="stat-cell">
          <span class="stat-num">${data.benignSkipped.length}</span>
          <span class="stat-label">Left alone safely</span>
        </div>
        <div class="stat-cell stat-caution">
          <span class="stat-num">${data.awaitingHuman.length}</span>
          <span class="stat-label">Waiting on human review</span>
        </div>
      </div>

      <div class="time-split">
        <div class="time-split-head">
          <span><strong>${data.activeMinutes.toFixed(1)} min</strong> active patching and checks</span>
          <span><strong>${data.idleMinutes.toFixed(1)} min</strong> scheduled hourly waits (${data.timeline.length} epochs)</span>
        </div>
        <div class="split-bar" role="img" aria-label="Active compute ${data.activeMinutes.toFixed(1)} minutes versus scheduled waits ${data.idleMinutes.toFixed(1)} minutes">
          <div class="split-active" style="width:${activePct.toFixed(2)}%"></div>
          <div class="split-idle"></div>
        </div>
      </div>
    </section>

    <section class="band" id="review">
      <div class="rail">
        <h2>Ready for your review</h2>
        <p>Every item reproduced with a failing test first, patched by Tirion in an isolated worktree, and cleared SonarCloud before opening as a draft.</p>
      </div>
      <div>${prCards}</div>
    </section>

    <section class="band" id="blocked">
      <div class="rail">
        <h2>Blocked and quarantined</h2>
        <p>Failed attempts stay closed so you never wake up to broken or under-tested PRs.</p>
      </div>
      <div>
        <p class="cheat-banner">${escapeHtml(data.cheatLine)}</p>
        ${blockedItems}
      </div>
    </section>

    <section class="band" id="timeline">
      <div class="rail">
        <h2>Overnight timeline</h2>
        <p>Select any hourly epoch to inspect every repro probe, Tirion commit, and Bailiff verdict recorded in the ledger.</p>
      </div>
      <div>${renderEpochStrip(data.timeline)}</div>
    </section>

    <section class="band" id="human">
      <div class="rail">
        <h2>Waiting on you</h2>
        <p>Changes that alter public behavior stop here for a human call.</p>
      </div>
      <div>${renderHumanSection(data.awaitingHuman)}</div>
    </section>

    <section class="band" id="skipped">
      <div class="rail">
        <h2>Left alone on purpose</h2>
        <p>Safe cleanup code and unisolated probes dropped without editing your branch.</p>
      </div>
      <div>${renderSkipSection(data.benignSkipped, data.packSkipCounts)}</div>
    </section>

    <section class="band" id="ledger">
      <div class="rail">
        <h2>Ledger and integrity</h2>
        <p>Every stat on this page comes straight from the append-only SHA-256 run ledger and SQLite state store.</p>
      </div>
      <div>
        <table class="audit-table">
          <tbody>
            <tr><th>Run ID</th><td class="mono">${escapeHtml(data.run.runId)}</td></tr>
            <tr><th>Target @ base SHA</th><td>${targetDisplay} <span class="mono">@ ${escapeHtml(data.run.baseSha.slice(0, 12))}</span></td></tr>
            <tr><th>Shift window (UTC)</th><td class="mono">${escapeHtml(data.run.startedAtUtc)} to ${escapeHtml(data.run.finishedAtUtc ?? 'in_progress')}</td></tr>
            <tr><th>Tirion calls</th><td>${data.run.tirionCallsUsed} headless run(s), ~${data.run.apiCallsEstimated} API request(s)</td></tr>
            <tr><th>Sonar Vortex</th><td>${escapeHtml(data.vortexLabel)}</td></tr>
            <tr><th>Quality gate hash</th><td class="mono">${escapeHtml(data.run.gateConditionsHash.slice(0, 16))}</td></tr>
            <tr><th>Ledger anchor</th><td class="mono">${escapeHtml(data.ledgerFilename)} (${data.anchor.lineCount} lines)</td></tr>
            <tr><th>Tail SHA-256</th><td class="mono">${escapeHtml(data.anchor.tailSha256 ?? 'none')}</td></tr>
          </tbody>
        </table>
        <div class="verify-box">
          <span class="verify-cmd" id="verify-cmd">${escapeHtml(verifyCommand)}</span>
          <button type="button" class="top-btn" id="copy-verify">Copy command</button>
        </div>
      </div>
    </section>
  </main>

  <footer>
    <span>Compiled deterministically from redacted run logs with zero client-side tracking or external scripts.</span>
    <span>Break It: Tirion, SonarQube Cloud, and Future AGI Omega</span>
  </footer>

  <script type="application/json" id="ledger-data">${safeJsonForScript(data.timeline)}</script>
  <script>${getReportClientScript()}</script>
</body>
</html>
`;
}
