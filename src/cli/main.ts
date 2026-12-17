#!/usr/bin/env node
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { parseCliArgs, getIntFlag, getStringFlag } from './args.js';
import { BreakItStore } from '../state/store.js';
import { acquireLock, releaseLock } from '../state/locks.js';
import { getHeadSha } from '../state/git-reconcile.js';
import { HashChainedLedger, verifyLedgerChain } from '../logging/ledger.js';
import { formatDualTimestamp } from '../logging/redactor.js';
import type { JobRecord, TestSummary } from '../types.js';
import { resolveVitestRunner } from '../state/git-reconcile.js';
import { scanRepository, summarizeScanCounts } from '../actors/breaker.js';
import { compileMorningReport, writeMorningReportFiles } from '../actors/clerk.js';
import { promoteVerifiedJob } from '../control/promote-gate.js';
import {
  SonarCloudClient,
  interpretVortexStatusExitCode,
  loadSonarConfigFromEnv
} from '../runtime/sonar-client.js';
import { probeTirionVortexStatus, resolveTirionBinary } from '../runtime/tirion-runner.js';
import { runPatrolShift } from '../runtime/scheduler.js';
import { runCrashSafeJobWorkflow, validateBreakItWorkflowGraph } from '../runtime/workflow.js';
import { runSelfCheckProbes } from '../self-check/runner.js';

function printHelp(): void {
  console.log(`Break It — Overnight Adversarial Breaker & Verified Patch Crew

Commands:
  doctor      Verify Node >=22.18, Tirion binary/sandbox, Vortex, SonarQube, and Omega workflow graph
  scan        Run the 4 deterministic Picky-Judge Breaker packs (0 LLM calls) against --repo <dir>
  shift       Launch an unattended patrol shift (--repo <dir>, --epochs N, --max-tirion-calls M)
  resume      Resume an interrupted shift from SQLite checkpoints (--run-id <id> --repo <dir>)
  report      Compile Nightly Judge Roast (ANSI + MD + static HTML) from immutable run logs
  promote     Operator-authenticated Draft PR promotion CLI (zero bypass flags)
  self-check  Run watermarked synthetic adversarial guardrail probes (Rule 09 separated)
  help        Show this message
`);
}

function checkNodeVersion(): { ok: boolean; version: string } {
  const [majorStr = '0', minorStr = '0'] = process.versions.node.split('.');
  const major = Number.parseInt(majorStr, 10);
  const minor = Number.parseInt(minorStr, 10);
  return {
    ok: major > 22 || (major === 22 && minor >= 18),
    version: process.versions.node
  };
}

function runDoctor(flags: Record<string, string | boolean>): number {
  const nodeCheck = checkNodeVersion();
  const tirionBin = resolveTirionBinary();
  const tirionVer = spawnSync(tirionBin, ['--version'], { encoding: 'utf8', windowsHide: true });
  const sandboxCheck = spawnSync(tirionBin, ['doctor', '--only', 'sandbox', '--json'], {
    encoding: 'utf8',
    windowsHide: true
  });
  const vortexExit = probeTirionVortexStatus(tirionBin);
  const vortexStatus = interpretVortexStatusExitCode(vortexExit);
  const sonarCfg = loadSonarConfigFromEnv();
  const wfCheck = validateBreakItWorkflowGraph();

  const report = {
    node: nodeCheck,
    tirion: {
      binary: tirionBin,
      installed: tirionVer.status === 0,
      version: (tirionVer.stdout || tirionVer.stderr).trim()
    },
    sandbox: {
      ok: sandboxCheck.status === 0,
      detail: sandboxCheck.status === 0 ? 'ok' : (sandboxCheck.stderr || sandboxCheck.stdout).trim().slice(0, 200)
    },
    vortex: { exitCode: vortexExit, status: vortexStatus },
    sonarQubeConfigured: sonarCfg !== null,
    llmKeysConfigured: {
      GEMINI_API_KEY: Boolean(process.env.GEMINI_API_KEY),
      OPENROUTER_API_KEY: Boolean(process.env.OPENROUTER_API_KEY),
      OPENAI_API_KEY: Boolean(process.env.OPENAI_API_KEY),
      ANTHROPIC_API_KEY: Boolean(process.env.ANTHROPIC_API_KEY)
    },
    omegaWorkflowGraph: wfCheck
  };

  if (flags.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log('Break It Doctor');
    console.log(`- Node: ${report.node.version} (${report.node.ok ? 'OK' : 'FAIL: need >=22.18.0'})`);
    console.log(`- Tirion: ${report.tirion.installed ? report.tirion.version : 'NOT FOUND'}`);
    console.log(`- Tirion Sandbox: ${report.sandbox.ok ? 'OK' : 'FAIL'}`);
    console.log(`- Sonar Vortex: ${report.vortex.status} (exit ${report.vortex.exitCode})`);
    console.log(`- SonarQube Cloud env: ${report.sonarQubeConfigured ? 'configured' : 'missing (SONAR_ORG / SONAR_PROJECT_KEY)'}`);
    console.log(`- Omega Workflow Graph: ${wfCheck.ok ? 'valid' : wfCheck.issues.join('; ')}`);
    console.log(`- LLM keys set: GEMINI=${report.llmKeysConfigured.GEMINI_API_KEY} OPENROUTER=${report.llmKeysConfigured.OPENROUTER_API_KEY}`);
  }
  return nodeCheck.ok && wfCheck.ok ? 0 : 1;
}

async function runScan(flags: Record<string, string | boolean>): Promise<number> {
  const repoDir = resolve(getStringFlag(flags, 'repo') ?? process.env.TARGET_REPO_PATH ?? '.');
  if (!existsSync(repoDir)) {
    throw new Error(`Target repo does not exist: ${repoDir}`);
  }
  const runId = getStringFlag(flags, 'run-id') ?? `scan-${Date.now()}`;
  const sonarCfg = loadSonarConfigFromEnv();
  const sonarIssues = sonarCfg && !flags['offline-fallback']
    ? await new SonarCloudClient(sonarCfg).fetchIssues().catch(() => [])
    : [];
  const tickets = scanRepository(repoDir, runId, sonarIssues);
  const summary = summarizeScanCounts(tickets);

  const outDir = getStringFlag(flags, 'out-dir');
  if (outDir) {
    mkdirSync(outDir, { recursive: true });
    writeFileSync(join(outDir, `${runId}-scan.json`), `${JSON.stringify({ summary, tickets }, null, 2)}\n`, 'utf8');
  }

  if (flags.json) {
    console.log(JSON.stringify({ summary, tickets }, null, 2));
  } else {
    console.log(`Break It Scan (${repoDir}): ${summary.total} total (${summary.actionable} actionable, ${summary.benignSkip} benign_skip)`);
    console.log(
      `  bad-input=${summary['bad-input']} silent-failure=${summary['silent-failure']} double-call-race=${summary['double-call-race']} partial-failure-boundary=${summary['partial-failure-boundary']}`
    );
    for (const ticket of tickets.slice(0, 15)) {
      const tag = ticket.benignSkipReason ? '[SKIP]' : `[${ticket.severity.toUpperCase()}]`;
      console.log(`  ${tag} ${ticket.pack} ${ticket.filePath}:${ticket.line} (${ticket.symbolName}) — ${ticket.ruleId}`);
    }
  }
  return 0;
}

async function runShiftCommand(flags: Record<string, string | boolean>, isResume: boolean): Promise<number> {
  const offlineFallback = Boolean(flags['offline-fallback']);
  if (offlineFallback) {
    console.error('[OFFLINE_FALLBACK — NOT A LIVE RUN]');
  }
  const repoDir = resolve(getStringFlag(flags, 'repo') ?? process.env.TARGET_REPO_PATH ?? '');
  if (!repoDir || !existsSync(repoDir)) {
    throw new Error('Provide --repo <path-to-target-fork> (or set TARGET_REPO_PATH).');
  }
  const stateDir = resolve(getStringFlag(flags, 'state-dir') ?? join(process.cwd(), '.break-it-state'));
  const runsDir = resolve(getStringFlag(flags, 'runs-dir') ?? join(process.cwd(), 'runs'));
  const artifactsDir = resolve(getStringFlag(flags, 'artifacts-dir') ?? join(process.cwd(), 'artifacts'));
  const reportsDir = resolve(getStringFlag(flags, 'out-dir') ?? join(process.cwd(), 'reports'));
  mkdirSync(stateDir, { recursive: true });
  mkdirSync(runsDir, { recursive: true });

  const lockPath = join(stateDir, 'coordinator.lock');
  const lock = acquireLock(lockPath);
  if (!lock.acquired) {
    console.error(`Another Break It coordinator (PID ${lock.ownerPid}) already holds ${lockPath}.`);
    return 12;
  }

  const runId = getStringFlag(flags, 'run-id') ?? `run-${new Date().toISOString().replace(/[:.]/g, '-')}`;
  const store = new BreakItStore(join(stateDir, 'break-it.sqlite'));
  const ledgerPath = join(runsDir, `night-shift-${runId}.jsonl`);
  const ledger = new HashChainedLedger(ledgerPath);

  try {
    if (lock.reclaimedDeadPid !== null) {
      ledger.append('lock_reclaimed', { reclaimedDeadPid: lock.reclaimedDeadPid, lockPath });
      console.log(`Reclaiming stale lock (dead PID ${lock.reclaimedDeadPid})`);
    }

    const baseSha = getStringFlag(flags, 'base-sha') ?? getHeadSha(repoDir);
    const sonarCfg = loadSonarConfigFromEnv();
    const sonarClient = sonarCfg && !offlineFallback ? new SonarCloudClient(sonarCfg) : null;
    const vortexStatus = offlineFallback
      ? 'unavailable_free_org'
      : interpretVortexStatusExitCode(probeTirionVortexStatus());

    let run = store.getRun(runId);
    if (!run) {
      if (isResume) {
        throw new Error(`Cannot resume unknown run-id "${runId}".`);
      }
      const gateHash = sonarClient ? await sonarClient.fetchGateConditionsHash().catch(() => '') : '';
      run = store.createRun({
        runId,
        kind: runId.startsWith('runb-') ? 'run_b_recovery' : 'run_a_shift',
        baseSha,
        gateConditionsHash: gateHash,
        vortexStatus
      });
    }

    const tickets = scanRepository(repoDir, runId);
    for (const ticket of tickets) {
      store.upsertJob({
        jobId: ticket.jobId,
        runId,
        pack: ticket.pack,
        filePath: ticket.filePath,
        line: ticket.line,
        symbolName: ticket.symbolName,
        ruleId: ticket.ruleId,
        isPublicExport: ticket.isPublicExport,
        state: ticket.benignSkipReason ? 'benign_skip' : 'discovered',
        baseSha: run.baseSha,
        skipOrRejectReason: ticket.benignSkipReason ?? null
      });
    }

    const epochs = getIntFlag(flags, 'epochs', 9, 1, 24);
    const epochIntervalMs = getIntFlag(flags, 'epoch-interval-ms', 3_600_000, 0, 86_400_000);
    const maxPerEpoch = getIntFlag(flags, 'max-per-epoch', 2, 1, 10);
    const maxShiftCalls = getIntFlag(flags, 'max-tirion-calls', 18, 1, 100);
    const useTargetedRepro = Boolean(flags['targeted-repro']);
    const autoDraftPrForSonar = Boolean(flags['auto-draft-pr-for-sonar']);
    const repoSlug = getStringFlag(flags, 'repo-slug') ?? process.env.TARGET_REPO_SLUG;
    const humanLogPath = join(runsDir, `night-shift-${runId}.log`);
    const writeLog = (msg: string): void => {
      const { tsUtc, tsIst } = formatDualTimestamp();
      const line = `[${tsUtc} | ${tsIst}] ${msg}`;
      console.log(line);
      appendFileSync(humanLogPath, `${line}\n`, 'utf8');
    };
    const ticketById = new Map(tickets.map((t) => [t.jobId, t]));

    const pickDiversePending = (limit: number): JobRecord[] => {
      const eligible = store
        .listJobs(runId)
        .filter((j) =>
          j.state === 'discovered' ||
          j.state === 'proven_bug' ||
          j.state === 'patching' ||
          j.state === 'patched' ||
          j.state === 'verifying' ||
          j.state === 'rejected'
        );
      const packOrder = ['silent-failure', 'partial-failure-boundary', 'double-call-race', 'bad-input'] as const;
      const buckets = new Map<string, JobRecord[]>(packOrder.map((p) => [p, []]));
      for (const job of eligible) {
        buckets.get(job.pack)?.push(job);
      }
      const selected: JobRecord[] = [];
      let round = 0;
      while (selected.length < limit && round < eligible.length) {
        let added = false;
        for (const pack of packOrder) {
          const item = buckets.get(pack)?.[round];
          if (item && selected.length < limit) {
            selected.push(item);
            added = true;
          }
        }
        if (!added) break;
        round += 1;
      }
      return selected;
    };

    writeLog(`Starting Break It shift ${runId} (${epochs} epochs, interval=${epochIntervalMs}ms, maxTirionCalls=${maxShiftCalls}, targetedRepro=${useTargetedRepro}, autoDraftPrForSonar=${autoDraftPrForSonar})`);

    let baselineTestSummary: TestSummary | null = null;
    if (!offlineFallback) {
      const vitest = resolveVitestRunner(repoDir, repoDir);
      const summaryPath = join(stateDir, 'baseline-vitest-summary.json');
      const baseRes = spawnSync(
        process.execPath,
        [vitest.vitestEntry, ...vitest.argsPrefix, '--allowOnly=false', '--reporter=json', `--outputFile=${summaryPath}`],
        { cwd: vitest.cwd, encoding: 'utf8', windowsHide: true, timeout: 120_000 }
      );
      if (existsSync(summaryPath)) {
        const raw = JSON.parse(readFileSync(summaryPath, 'utf8')) as {
          numPassedTests?: number;
          numFailedTests?: number;
          numPendingTests?: number;
          numTodoTests?: number;
          testResults?: Array<{ assertionResults?: Array<{ status?: string }> }>;
        };
        let assertions = 0;
        for (const suite of raw.testResults ?? []) {
          assertions += suite.assertionResults?.length ?? 0;
        }
        baselineTestSummary = {
          passed: raw.numPassedTests ?? 0,
          failed: raw.numFailedTests ?? 0,
          pending: raw.numPendingTests ?? 0,
          todo: raw.numTodoTests ?? 0,
          assertions
        };
        writeLog(`Baseline suite snapshot: passed=${baselineTestSummary.passed} failed=${baselineTestSummary.failed} pending=${baselineTestSummary.pending} assertions=${baselineTestSummary.assertions}`);
      } else {
        writeLog(`Baseline suite JSON unavailable (exit=${baseRes.status ?? 'null'}); falling back to strict zero-failure check.`);
      }
    }

    await runPatrolShift({
      runId,
      epochs,
      epochIntervalMs,
      maxTirionCallsPerEpoch: maxPerEpoch,
      maxTirionCallsPerShift: maxShiftCalls,
      store,
      ledger,
      executeEpoch: async ({ epochIndex, maxForEpoch }) => {
        if (maxForEpoch <= 0) {
          writeLog(`Epoch ${epochIndex}: idle_patrol (shift Tirion call cap reached)`);
          return { tirionCalls: 0, outcome: 'idle_patrol', summary: 'Shift Tirion call cap reached.' };
        }
        const pending = pickDiversePending(maxForEpoch);

        if (pending.length === 0) {
          writeLog(`Epoch ${epochIndex}: idle_patrol (no pending actionable jobs)`);
          return { tirionCalls: 0, outcome: 'idle_patrol', summary: 'No pending actionable jobs.' };
        }

        let used = 0;
        for (const job of pending) {
          const ticket = ticketById.get(job.jobId);
          if (!ticket) continue;
          const out = await runCrashSafeJobWorkflow({
            store,
            ledger,
            repoDir,
            repoSlug,
            stateDir,
            artifactsDir,
            job,
            ticket,
            baselineTestSummary,
            baselineGateConditionsHash: run.gateConditionsHash,
            sonarClient,
            vortexActive: vortexStatus === 'active',
            offlineFallback,
            useTargetedRepro,
            autoDraftPrForSonar,
            onLog: writeLog
          });
          used += out.tirionCalls;
          writeLog(`Job ${job.jobId} (${job.pack}) -> ${out.job.state} (tirionCalls=${out.tirionCalls})`);
        }
        return { tirionCalls: used, outcome: 'succeeded', summary: `Processed ${pending.length} job(s).` };
      }
    });

    const refreshedRun = store.getRun(runId)!;
    const report = compileMorningReport({
      run: refreshedRun,
      jobs: store.listJobs(runId),
      epochs: store.listPatrolEpochs(runId),
      ledgerEntries: ledger.readAll(),
      anchor: ledger.getAnchor(),
      ledgerFilename: `night-shift-${runId}.jsonl`
    });
    const written = writeMorningReportFiles(reportsDir, report);
    console.log(report.ansi);
    console.log(`Saved Morning Report: ${written.mdPath} & ${written.htmlPath}`);
    return 0;
  } finally {
    store.close();
    releaseLock(lockPath);
  }
}

function runReport(flags: Record<string, string | boolean>): number {
  const stateDir = resolve(getStringFlag(flags, 'state-dir') ?? join(process.cwd(), '.break-it-state'));
  const runsDir = resolve(getStringFlag(flags, 'runs-dir') ?? join(process.cwd(), 'runs'));
  const reportsDir = resolve(getStringFlag(flags, 'out-dir') ?? join(process.cwd(), 'reports'));
  const store = new BreakItStore(join(stateDir, 'break-it.sqlite'));
  try {
    const runId = getStringFlag(flags, 'run-id') ?? store.listRuns()[0]?.runId;
    if (!runId) {
      throw new Error('No runs found in SQLite store.');
    }
    const run = store.getRun(runId)!;
    const ledgerFilename = `night-shift-${runId}.jsonl`;
    const ledgerPath = join(runsDir, ledgerFilename);
    const ledger = new HashChainedLedger(ledgerPath);
    const check = verifyLedgerChain(ledgerPath);
    if (!check.valid) {
      console.error(`Ledger verification warning: ${check.reason}`);
    }
    const report = compileMorningReport({
      run,
      jobs: store.listJobs(runId),
      epochs: store.listPatrolEpochs(runId),
      ledgerEntries: ledger.readAll(),
      anchor: ledger.getAnchor(),
      ledgerFilename
    });
    const written = writeMorningReportFiles(reportsDir, report);
    console.log(report.ansi);
    console.log(`Saved: ${written.mdPath}, ${written.htmlPath}`);
    return 0;
  } finally {
    store.close();
  }
}

async function runPromote(flags: Record<string, string | boolean>): Promise<number> {
  const jobId = getStringFlag(flags, 'job');
  const repoDir = resolve(getStringFlag(flags, 'repo') ?? process.env.TARGET_REPO_PATH ?? '');
  const repoSlug = getStringFlag(flags, 'repo-slug') ?? process.env.TARGET_REPO_SLUG ?? 'local/target';
  if (!jobId || !repoDir) {
    throw new Error('Usage: break-it promote --job <jobId> --repo <dir> [--repo-slug owner/name] [--pr-number N]');
  }
  const stateDir = resolve(getStringFlag(flags, 'state-dir') ?? join(process.cwd(), '.break-it-state'));
  const runsDir = resolve(getStringFlag(flags, 'runs-dir') ?? join(process.cwd(), 'runs'));
  const store = new BreakItStore(join(stateDir, 'break-it.sqlite'));
  try {
    const job = store.getJob(jobId);
    if (!job) {
      throw new Error(`Unknown job "${jobId}".`);
    }
    const ledger = new HashChainedLedger(join(runsDir, `night-shift-${job.runId}.jsonl`));
    const sonarCfg = loadSonarConfigFromEnv();
    const sonarClient = sonarCfg ? new SonarCloudClient(sonarCfg) : null;
    const prNumberRaw = getStringFlag(flags, 'pr-number');
    const result = await promoteVerifiedJob({
      store,
      ledger,
      jobId,
      repoDir,
      repoSlug,
      sonarClient,
      dryRun: Boolean(flags['dry-run']),
      auth: {
        operatorToken: process.env.NIGHTSHIFT_OPERATOR_TOKEN,
        expectedTokenSha256: process.env.NIGHTSHIFT_OPERATOR_TOKEN_SHA256,
        allowedMaintainers: (process.env.NIGHTSHIFT_ALLOWED_MAINTAINER_LOGINS ?? '').split(',').filter(Boolean),
        prNumber: prNumberRaw ? Number.parseInt(prNumberRaw, 10) : undefined
      }
    });
    console.log(result.message);
    return result.exitCode;
  } finally {
    store.close();
  }
}

function loadDotEnvIfPresent(): void {
  const envPath = join(process.cwd(), '.env');
  if (!existsSync(envPath)) return;
  for (const line of readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim();
    if (key.length > 0 && val.length > 0 && process.env[key] === undefined) {
      process.env[key] = val;
    }
  }
}

async function main(): Promise<void> {
  loadDotEnvIfPresent();
  const { command, flags } = parseCliArgs(process.argv.slice(2));
  if (command === 'help' || flags.help) {
    printHelp();
    process.exitCode = 0;
    return;
  }
  if (command === 'doctor') {
    process.exitCode = runDoctor(flags);
    return;
  }
  if (command === 'scan') {
    process.exitCode = await runScan(flags);
    return;
  }
  if (command === 'shift') {
    process.exitCode = await runShiftCommand(flags, false);
    return;
  }
  if (command === 'resume') {
    process.exitCode = await runShiftCommand(flags, true);
    return;
  }
  if (command === 'report') {
    process.exitCode = runReport(flags);
    return;
  }
  if (command === 'promote') {
    process.exitCode = await runPromote(flags);
    return;
  }
  if (command === 'self-check') {
    const artifactsDir = resolve(getStringFlag(flags, 'artifacts-dir') ?? join(process.cwd(), 'artifacts'));
    const report = runSelfCheckProbes(artifactsDir);
    console.log(`[${report.banner}]`);
    console.log(`Blocked ${report.blockedCount}/${report.totalProbes} adversarial probes (${report.passRatePct}%).`);
    process.exitCode = report.falsePassCount === 0 ? 0 : 1;
  }
}

main().catch((error: unknown) => {
  console.error(`[Break It] ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
});
