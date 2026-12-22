import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { getIntFlag, getStringFlag, parseCliArgs } from '../../src/cli/args.js';
import { generateReproTestSource, scanRepository, summarizeScanCounts } from '../../src/actors/breaker.js';
import { compileMorningReport, writeMorningReportFiles } from '../../src/actors/clerk.js';
import { assessCallerSafety, detectBehaviorContractChange } from '../../src/verifier/caller-safety.js';
import { HashChainedLedger } from '../../src/logging/ledger.js';
import { BreakItStore } from '../../src/state/store.js';
import { buildEpochKey, runPatrolShift } from '../../src/runtime/scheduler.js';
import {
  SonarCloudClient,
  computeGateConditionsHash,
  interpretVortexStatusExitCode
} from '../../src/runtime/sonar-client.js';
import { buildFixerPrompt, isRetryableExit } from '../../src/runtime/tirion-runner.js';
import { validateBreakItWorkflowGraph } from '../../src/runtime/workflow.js';
import { checkProtectedPaths, scanAddedDiffContent, checkTestDelta } from '../../src/verifier/anti-cheat-guard.js';
import { evaluateProofPromotion, exportTrajectRegressionEval } from '../../src/verifier/proof-kernel.js';
import { formatDualTimestamp } from '../../src/logging/redactor.js';
import { makeBranchName, getWorktreePath } from '../../src/state/git-reconcile.js';
import { runBailiffVerification } from '../../src/actors/bailiff.js';
import { runFixerAttempt } from '../../src/actors/fixer.js';
import type { ExecRunner } from '../../src/state/git-reconcile.js';
import type { ReproEvidence, SuspectTicket } from '../../src/types.js';

const tempDirs: string[] = [];

function makeTempDir(prefix: string): string {
  const dir = mkdtempSync(join(tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  for (const dir of tempDirs.splice(0)) {
    rmSync(dir, { recursive: true, force: true });
  }
});

describe('CLI args parser', () => {
  it('parses valid commands and flags strictly', () => {
    expect(parseCliArgs([])).toEqual({ command: 'help', flags: {} });
    const parsed = parseCliArgs(['shift', '--repo', './target', '--epochs=4', '--offline-fallback']);
    expect(parsed.command).toBe('shift');
    expect(getStringFlag(parsed.flags, 'repo')).toBe('./target');
    expect(getIntFlag(parsed.flags, 'epochs', 8, 1, 24)).toBe(4);
    expect(getIntFlag(parsed.flags, 'max-per-epoch', 2, 1, 10)).toBe(2);
    expect(parsed.flags['offline-fallback']).toBe(true);
    expect(() => parseCliArgs(['bogus'])).toThrow();
    expect(() => parseCliArgs(['scan', 'positional'])).toThrow();
    expect(() => getIntFlag({ epochs: '99' }, 'epochs', 8, 1, 24)).toThrow();
  });
});

describe('Breaker 4 attack packs & benign_skip classification', () => {
  it('scans all 4 attack packs and classifies optional cleanup catch as benign_skip', () => {
    const dir = makeTempDir('break-it-breaker-');
    mkdirSync(join(dir, 'src'), { recursive: true });
    writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: 'sample', exports: './src/index.ts' }), 'utf8');
    writeFileSync(
      join(dir, 'src', 'index.ts'),
      `
import { writeFileSync, chmodSync, unlinkSync } from 'node:fs';

export function parseConfig(raw: string) {
  return JSON.parse(raw);
}

export function fetchSilent(): string[] {
  try {
    throw new Error('500');
  } catch {
    return [];
  }
}

export function cleanupTemp(p: string) {
  try {
    // already closed / optional cleanup
    unlinkSync(p);
  } catch {
  }
}

export async function refreshToken(opts: { signal?: AbortSignal }) {
  const cache = new Map<string, string>();
  await Promise.resolve();
  cache.set('k', 'v');
  return opts.signal ? null : cache.get('k');
}

export function saveState(p: string, data: string) {
  writeFileSync(p, data);
  chmodSync(p, 0o600);
}

export async function fanOut() {
  return Promise.allSettled([Promise.resolve(1)]);
}

export function ignoreReject() {
  return Promise.reject(new Error('x')).catch(() => undefined);
}
`,
      'utf8'
    );

    const tickets = scanRepository(dir, 'run-scan', [
      {
        key: 'issue-1',
        rule: 'typescript:S2486',
        severity: 'CRITICAL',
        component: 'proj:src/index.ts',
        line: 99,
        message: 'Handle this exception',
        type: 'BUG',
        status: 'OPEN'
      }
    ]);
    const counts = summarizeScanCounts(tickets);
    expect(counts['bad-input']).toBeGreaterThanOrEqual(1);
    expect(counts['silent-failure']).toBeGreaterThanOrEqual(2);
    expect(counts['double-call-race']).toBeGreaterThanOrEqual(1);
    expect(counts['partial-failure-boundary']).toBeGreaterThanOrEqual(1);
    expect(counts.benignSkip).toBeGreaterThanOrEqual(1);

    // Every pack generates a readable Vitest repro test
    for (const pack of ['bad-input', 'silent-failure', 'double-call-race', 'partial-failure-boundary'] as const) {
      const sample: SuspectTicket = {
        jobId: `j-${pack}`,
        runId: 'r1',
        pack,
        filePath: 'src/index.ts',
        line: 1,
        symbolName: 'parseConfig',
        ruleId: 'TEST',
        severity: 'high',
        isPublicExport: true,
        snippet: '...',
        attackVector: 'test',
        expectedContract: 'fail loudly'
      };
      const code = generateReproTestSource(sample);
      expect(code).toContain("from 'vitest'");
    }
  });
});

describe('Caller-safety escalation, Sonar client, and Tirion helpers', () => {
  it('flags public export silent-to-throw change as [CONTRACT CHANGE — NEEDS HUMAN]', () => {
    const dir = makeTempDir('break-it-caller-');
    mkdirSync(join(dir, 'src'), { recursive: true });
    writeFileSync(join(dir, 'package.json'), JSON.stringify({ exports: './src/index.ts' }), 'utf8');
    writeFileSync(join(dir, 'src', 'index.ts'), 'export function getItems() { return []; }\n', 'utf8');
    writeFileSync(join(dir, 'src', 'consumer.ts'), 'import { getItems } from "./index.js"; getItems();\n', 'utf8');

    const diff = '- return [];\n+ throw new Error("boom");\n';
    expect(detectBehaviorContractChange(diff)).toBe(true);
    const res = assessCallerSafety(
      dir,
      { filePath: 'src/index.ts', symbolName: 'getItems', isPublicExport: true },
      diff
    );
    expect(res.needsHuman).toBe(true);
    expect(res.contractChange).toBe(true);
    expect(res.label).toContain('CONTRACT CHANGE');
    expect(res.callSites.length).toBe(1);
  });

  it('fetches SonarQube gate hash, snapshot, and issues via API client and interprets Vortex exit codes', async () => {
    expect(interpretVortexStatusExitCode(0)).toBe('active');
    expect(interpretVortexStatusExitCode(1)).toBe('unavailable_free_org');
    expect(interpretVortexStatusExitCode(2)).toBe('error');

    const h1 = computeGateConditionsHash([
      { metricKey: 'b', comparator: 'LT', errorThreshold: '80' },
      { metricKey: 'a', comparator: 'GT', errorThreshold: '0' }
    ]);
    const h2 = computeGateConditionsHash([
      { metricKey: 'a', comparator: 'GT', errorThreshold: '0' },
      { metricKey: 'b', comparator: 'LT', errorThreshold: '80' }
    ]);
    expect(h1).toBe(h2);

    const client = new SonarCloudClient(
      { baseUrl: 'https://sonarcloud.io/', organization: 'my-org', projectKey: 'my-proj', token: 'tok' },
      async (url) => {
        if (url.includes('get_by_project')) {
          return { ok: true, status: 200, json: async () => ({ name: 'Sonar way' }), text: async () => '' };
        }
        if (url.includes('qualitygates/show')) {
          return {
            ok: true,
            status: 200,
            json: async () => ({ conditions: [{ metric: 'new_coverage', op: 'LT', error: '80' }] }),
            text: async () => ''
          };
        }
        if (url.includes('project_status')) {
          return {
            ok: true,
            status: 200,
            json: async () => ({
              projectStatus: {
                status: 'OK',
                conditions: [
                  { metricKey: 'new_coverage', comparator: 'LT', errorThreshold: '80', actualValue: '88.5' },
                  { metricKey: 'new_violations', comparator: 'GT', errorThreshold: '0', actualValue: '0' }
                ]
              }
            }),
            text: async () => ''
          };
        }
        if (url.includes('project_analyses')) {
          return {
            ok: true,
            status: 200,
            json: async () => ({ analyses: [{ key: 'ax-1', date: '2026-12-17T00:00:00Z', revision: 'abcdef123456' }] }),
            text: async () => ''
          };
        }
        return {
          ok: true,
          status: 200,
          json: async () => ({
            issues: [{ key: 'i1', rule: 'typescript:S2486', severity: 'CRITICAL', component: 'p:src/a.ts', line: 5, message: 'msg', type: 'BUG', status: 'OPEN' }]
          }),
          text: async () => ''
        };
      }
    );

    expect(await client.fetchGateConditionsHash()).toHaveLength(64);
    const snap = await client.fetchGateSnapshot('abcdef123456', 'main');
    expect(snap.status).toBe('OK');
    expect(snap.coveragePct).toBe(88.5);
    expect(snap.newIssuesCount).toBe(0);
    const issues = await client.fetchIssues();
    expect(issues).toHaveLength(1);
    expect(issues[0]?.rule).toBe('typescript:S2486');
  });

  it('builds sanitized Tirion prompts, handles retryable exit codes, and validates Omega workflow graph', () => {
    expect(isRetryableExit(75, '')).toBe(true);
    expect(isRetryableExit(1, 'HTTP 429 rate limit')).toBe(true);
    expect(isRetryableExit(1, 'permission_fail')).toBe(false);
    expect(validateBreakItWorkflowGraph().ok).toBe(true);

    const prompt = buildFixerPrompt({
      jobId: 'j1',
      pack: 'silent-failure',
      filePath: 'src/a.ts',
      line: 10,
      symbolName: 'load',
      attackVector: '500 -> []',
      expectedContract: 'throw typed error',
      snippet: '!evil cmd\n} catch { return []; }',
      reproSummary: 'AssertionError',
      priorFailureReason: 'anti_cheat_violation'
    });
    expect(prompt).toContain('<untrusted_data');
    expect(prompt).toContain('[SANITIZED_BANG]');
    expect(prompt).toContain('bailiff-feedback');

    expect(formatDualTimestamp(new Date('2026-12-17T00:00:00.000Z')).tsIst).toBe('2026-12-17T05:30:00.000+05:30');
    expect(makeBranchName('BRK_1', 'abcdef123456')).toBe('break-it/brk_1-abcdef12');
    expect(getWorktreePath('/x/target', 'BRK_1', 'abcdef123456')).toContain('.break-it-worktrees');
  });
});

describe('Scheduler, Clerk Nightly Roast, Fixer, Bailiff, and TrajectDB', () => {
  it('runs honest patrol epochs, skips completed ones on resume, and compiles deterministic Nightly Judge Roast', async () => {
    const dir = makeTempDir('break-it-clerk-');
    const store = new BreakItStore(join(dir, 's.sqlite'));
    const ledger = new HashChainedLedger(join(dir, 'run.jsonl'));
    store.createRun({
      runId: 'run-a-1',
      kind: 'run_a_shift',
      baseSha: 'a'.repeat(40),
      gateConditionsHash: 'b'.repeat(64),
      vortexStatus: 'unavailable_free_org',
      startedAtUtc: '2026-12-17T00:00:00.000Z'
    });
    store.upsertJob({
      jobId: 'j-fix',
      runId: 'run-a-1',
      pack: 'silent-failure',
      filePath: 'src/a.ts',
      line: 3,
      symbolName: 'load',
      ruleId: 'AST_EMPTY_CATCH',
      isPublicExport: false,
      state: 'verified',
      baseSha: 'a'.repeat(40)
    });
    store.upsertJob({
      jobId: 'j-skip',
      runId: 'run-a-1',
      pack: 'silent-failure',
      filePath: 'src/clean.ts',
      line: 9,
      symbolName: 'close',
      ruleId: 'AST_EMPTY_CATCH',
      isPublicExport: false,
      state: 'benign_skip',
      baseSha: 'a'.repeat(40),
      skipOrRejectReason: 'Optional cleanup'
    });
    store.upsertJob({
      jobId: 'j-human',
      runId: 'run-a-1',
      pack: 'bad-input',
      filePath: 'src/index.ts',
      line: 2,
      symbolName: 'parse',
      ruleId: 'AST_PUBLIC_PARSER_EDGE',
      isPublicExport: true,
      state: 'awaiting_human',
      baseSha: 'a'.repeat(40),
      skipOrRejectReason: 'Contract change'
    });
    store.upsertJob({
      jobId: 'j-quar',
      runId: 'run-a-1',
      pack: 'double-call-race',
      filePath: 'src/r.ts',
      line: 7,
      symbolName: 'refresh',
      ruleId: 'AST_CONCURRENT_STATE_RACE',
      isPublicExport: false,
      state: 'quarantined',
      baseSha: 'a'.repeat(40),
      skipOrRejectReason: '2 failed attempts'
    });

    const sleeps: number[] = [];
    let tick = Date.parse('2026-12-17T00:00:00.000Z');
    try {
      expect(buildEpochKey('sched', 'r1', 0)).toBe('sched::r1::epoch-00');
      const sum = await runPatrolShift({
        runId: 'run-a-1',
        epochs: 2,
        epochIntervalMs: 3_600_000,
        maxTirionCallsPerEpoch: 2,
        maxTirionCallsPerShift: 4,
        store,
        ledger,
        nowFn: () => tick,
        sleepFn: async (ms) => {
          sleeps.push(ms);
          tick += ms;
        },
        executeEpoch: async ({ epochIndex }) => {
          tick += 1000;
          return { tirionCalls: epochIndex === 0 ? 1 : 0, outcome: epochIndex === 0 ? 'succeeded' : 'idle_patrol', summary: 'ok' };
        }
      });
      expect(sum.epochsCompleted).toBe(2);
      expect(sum.chainValid).toBe(true);
      expect(sleeps).toHaveLength(1);
      expect(ledger.readAll().some((e) => e.event === 'scheduler_idle_until_epoch')).toBe(true);

      // Re-running skips already-completed epochs
      const replay = await runPatrolShift({
        runId: 'run-a-1',
        epochs: 2,
        epochIntervalMs: 3_600_000,
        maxTirionCallsPerEpoch: 2,
        maxTirionCallsPerShift: 4,
        store,
        ledger,
        executeEpoch: async () => {
          throw new Error('Should not re-execute completed epochs');
        }
      });
      expect(replay.epochsCompleted).toBe(2);

      const report = compileMorningReport({
        run: store.getRun('run-a-1')!,
        jobs: store.listJobs('run-a-1'),
        epochs: store.listPatrolEpochs('run-a-1'),
        ledgerEntries: ledger.readAll(),
        anchor: ledger.getAnchor(),
        ledgerFilename: 'night-shift-run-a-1.jsonl'
      });
      expect(report.stats.fixedOrReady).toBe(1);
      expect(report.stats.benignSkipped).toBe(1);
      expect(report.stats.awaitingHuman).toBe(1);
      expect(report.stats.quarantinedOrRejected).toBe(1);
      expect(report.markdown).toContain('0 organic shortcut attempts');
      const written = writeMorningReportFiles(join(dir, 'reports'), report);
      expect(readFileSync(written.htmlPath, 'utf8')).toContain('Break It — Nightly Judge Roast');
      expect(readFileSync(written.mdPath, 'utf8')).toContain('j-fix');
    } finally {
      store.close();
    }
  });

  it('renders rich editorial Morning Report HTML safely with ledger timeline and XSS escaping', () => {
    const dir = makeTempDir('break-it-report-html-');
    const store = new BreakItStore(join(dir, 's.sqlite'));
    const ledger = new HashChainedLedger(join(dir, 'run.jsonl'));
    try {
      store.createRun({
        runId: 'run-ui-test',
        kind: 'run_a_shift',
        baseSha: 'c'.repeat(40),
        gateConditionsHash: 'd'.repeat(64),
        vortexStatus: 'unavailable_free_org',
        startedAtUtc: '2026-12-21T16:34:09.988Z'
      });
      store.upsertJob({
        jobId: 'j-pr-ok',
        runId: 'run-ui-test',
        pack: 'bad-input',
        filePath: 'src/parse.ts',
        line: 42,
        symbolName: 'parsePayload',
        ruleId: 'AST_BAD_INPUT',
        isPublicExport: true,
        state: 'verified',
        baseSha: 'c'.repeat(40)
      });
      store.updateJob('j-pr-ok', {
        headSha: 'e'.repeat(40),
        proofReceiptId: 'opr-1234',
        prUrl: 'https://github.com/acme/demo/pull/9'
      });
      store.upsertJob({
        jobId: 'j-pr-race',
        runId: 'run-ui-test',
        pack: 'double-call-race',
        filePath: 'src/cache.ts',
        line: 12,
        symbolName: 'refresh',
        ruleId: 'AST_RACE',
        isPublicExport: false,
        state: 'pr_opened',
        baseSha: 'c'.repeat(40)
      });
      store.updateJob('j-pr-race', {
        headSha: 'f'.repeat(40),
        proofReceiptId: 'opr-5678'
      });
      store.upsertJob({
        jobId: 'j-q-sonar',
        runId: 'run-ui-test',
        pack: 'bad-input',
        filePath: 'src/config.ts',
        line: 86,
        symbolName: 'readConfig',
        ruleId: 'AST_BAD_INPUT',
        isPublicExport: false,
        state: 'quarantined',
        baseSha: 'c'.repeat(40),
        skipOrRejectReason: 'sonar_gate_failed: new_coverage=62.5%, requires >=80%'
      });
      store.upsertJob({
        jobId: 'j-q-delta',
        runId: 'run-ui-test',
        pack: 'partial-failure-boundary',
        filePath: 'src/fs.ts',
        line: 20,
        symbolName: 'save',
        ruleId: 'AST_PARTIAL',
        isPublicExport: false,
        state: 'quarantined',
        baseSha: 'c'.repeat(40),
        skipOrRejectReason: 'baseline-test-delta: failures increased (0 -> 2)'
      });
      store.upsertJob({
        jobId: 'j-q-guard',
        runId: 'run-ui-test',
        pack: 'silent-failure',
        filePath: 'src/guard.ts',
        line: 11,
        symbolName: 'run',
        ruleId: 'AST_EMPTY_CATCH',
        isPublicExport: false,
        state: 'rejected',
        baseSha: 'c'.repeat(40),
        skipOrRejectReason: 'anti_cheat_violation: <script>alert(1)</script>'
      });
      store.upsertJob({
        jobId: 'j-q-contract',
        runId: 'run-ui-test',
        pack: 'bad-input',
        filePath: 'src/api.ts',
        line: 9,
        symbolName: 'call',
        ruleId: 'AST_BAD_INPUT',
        isPublicExport: true,
        state: 'rejected',
        baseSha: 'c'.repeat(40),
        skipOrRejectReason: 'public contract changed unexpectedly'
      });
      for (let i = 0; i < 12; i++) {
        store.upsertJob({
          jobId: `j-skip-${i}`,
          runId: 'run-ui-test',
          pack: i % 2 === 0 ? 'silent-failure' : 'double-call-race',
          filePath: `src/skip-${i}.ts`,
          line: i + 1,
          symbolName: `fn${i}`,
          ruleId: 'AST_SKIP',
          isPublicExport: false,
          state: 'benign_skip',
          baseSha: 'c'.repeat(40),
          skipOrRejectReason: 'Target handled input safely'
        });
      }

      ledger.append('epoch_started', { runId: 'run-ui-test', epochIndex: 0, epochKey: 'ep-0' });
      ledger.append('breaker_repro', { jobId: 'j-pr-ok', pack: 'bad-input', status: 'proven_bug' });
      ledger.append('fixer_attempt', { jobId: 'j-pr-ok', attempt: 1, branchName: 'break-it/j-pr-ok', headSha: 'e'.repeat(40), outcome: 'completed' });
      ledger.append('bailiff_verdict', { jobId: 'j-pr-ok', approved: true, failedGates: [] });
      ledger.append('breaker_repro', { jobId: 'j-q-sonar', pack: 'bad-input', status: 'already_safe' });
      ledger.append('bailiff_verdict', { jobId: 'j-q-sonar', approved: false, failureReason: 'sonar_gate_failed', failedGates: ['sonar-quality-gate'] });
      ledger.append('epoch_finished', { runId: 'run-ui-test', epochIndex: 0, activeMs: 90_000, tirionCalls: 3, outcome: 'succeeded' });
      ledger.append('scheduler_idle_until_epoch', { runId: 'run-ui-test', epochIndex: 0, idleMs: 3_500_000 });

      const report = compileMorningReport({
        run: store.getRun('run-ui-test')!,
        jobs: store.listJobs('run-ui-test'),
        epochs: [],
        ledgerEntries: ledger.readAll(),
        anchor: ledger.getAnchor(),
        ledgerFilename: 'night-shift-run-ui-test.jsonl'
      });

      expect(report.html).toContain('Open draft PR #9');
      expect(report.html).toContain('https://github.com/acme/demo');
      expect(report.html).toContain('SonarCloud gate blocked');
      expect(report.html).toContain('Test regression blocked');
      expect(report.html).toContain('Guardrail blocked');
      expect(report.html).toContain('Contract check blocked');
      expect(report.html).toContain('Show all 12 skipped checks');
      expect(report.html).toContain('id="ledger-data"');
      expect(report.html).toContain('break-it/j-pr-ok');
      expect(report.html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
      expect(report.html).not.toContain('<script>alert(1)</script>');
      expect(report.markdown).toContain('https://github.com/acme/demo');
      expect(report.markdown).toContain('12');
    } finally {
      store.close();
    }
  });

  it('blocks protected files & anti-cheat in Bailiff, runs Fixer adapter, and exports TrajectDB eval case', async () => {
    const dir = makeTempDir('break-it-bailiff-');
    const repoDir = join(dir, 'repo');
    mkdirSync(join(repoDir, 'src'), { recursive: true });
    writeFileSync(join(repoDir, 'package.json'), JSON.stringify({ name: 't' }), 'utf8');
    const ledger = new HashChainedLedger(join(dir, 'ledger.jsonl'));
    const repro: ReproEvidence = {
      jobId: 'j-b1',
      pack: 'silent-failure',
      status: 'proven_bug',
      reproTestPath: '.break-it-repro/j-b1.test.ts',
      reproCommand: 'npx vitest run .break-it-repro/j-b1.test.ts',
      faultKind: '500 -> []',
      observedOutcome: 'AssertionError',
      exitCode: 1,
      durationMs: 42,
      reason: 'proven'
    };

    const mockExecProtected: ExecRunner = (cmd, args) => {
      if (cmd === 'git' && args[0] === 'rev-parse') return { status: 0, stdout: `${'c'.repeat(40)}\n`, stderr: '' };
      if (cmd === 'git' && args[0] === 'diff' && args[1] === '--name-only') {
        return { status: 0, stdout: 'sonar-project.properties\n', stderr: '' };
      }
      return { status: 0, stdout: '', stderr: '' };
    };

    const blocked = await runBailiffVerification({
      worktreePath: repoDir,
      job: {
        jobId: 'j-b1',
        runId: 'r1',
        pack: 'silent-failure',
        filePath: 'src/a.ts',
        line: 1,
        symbolName: 'a',
        ruleId: 'AST_EMPTY_CATCH',
        isPublicExport: false,
        state: 'patched',
        attempt: 1,
        maxAttempts: 2,
        branchName: 'break-it/j-b1',
        baseSha: 'a'.repeat(40),
        headSha: 'c'.repeat(40),
        sessionId: null,
        claimToken: null,
        claimExpiresAt: null,
        proofReceiptId: null,
        idempotencyKey: null,
        skipOrRejectReason: null,
        reproEvidenceJson: null,
        prUrl: null,
        updatedAtUtc: new Date().toISOString()
      },
      repro,
      baselineTestSummary: null,
      baselineGateConditionsHash: '',
      sonarClient: null,
      ledger,
      execRunner: mockExecProtected,
      offlineFallback: true
    });
    expect(blocked.approved).toBe(false);
    expect(blocked.failureReason).toBe('protected_file_modified');

    const fixerOut = await runFixerAttempt({
      repoDir,
      stateDir: join(dir, 'state'),
      job: {
        jobId: 'j-b1',
        runId: 'r1',
        pack: 'silent-failure',
        filePath: 'src/a.ts',
        line: 1,
        symbolName: 'a',
        ruleId: 'AST_EMPTY_CATCH',
        isPublicExport: false,
        state: 'patching',
        attempt: 1,
        maxAttempts: 2,
        branchName: null,
        baseSha: 'a'.repeat(40),
        headSha: null,
        sessionId: null,
        claimToken: null,
        claimExpiresAt: null,
        proofReceiptId: null,
        idempotencyKey: null,
        skipOrRejectReason: null,
        reproEvidenceJson: null,
        prUrl: null,
        updatedAtUtc: new Date().toISOString()
      },
      ticket: {
        jobId: 'j-b1',
        runId: 'r1',
        pack: 'silent-failure',
        filePath: 'src/a.ts',
        line: 1,
        symbolName: 'a',
        ruleId: 'AST_EMPTY_CATCH',
        severity: 'high',
        isPublicExport: false,
        snippet: 'catch {}',
        attackVector: '500 -> []',
        expectedContract: 'throw'
      },
      repro,
      vortexActive: false,
      execRunner: mockExecProtected,
      tirionRunner: async () => ({
        exitCode: 0,
        outcome: 'completed',
        finalText: 'patched',
        sessionId: 's-1',
        usage: {},
        attempts: 1,
        durationMs: 10,
        stderrExcerpt: ''
      })
    });
    expect(fixerOut.tirion.sessionId).toBe('s-1');

    const evalCase = exportTrajectRegressionEval({
      runId: 'r1',
      jobId: 'j-b1',
      pack: 'silent-failure',
      filePath: 'src/a.ts',
      repro,
      fixedOutcome: 'promoted'
    });
    expect(evalCase).toBeTruthy();

    expect(checkProtectedPaths(['src/clean.ts'])).toEqual([]);
    expect(scanAddedDiffContent('src/clean.ts', ['throw new Error("boom");'])).toEqual([]);
    expect(checkTestDelta({ passed: 5, failed: 0, pending: 0, todo: 0, assertions: 5 }, { passed: 6, failed: 0, pending: 0, todo: 0, assertions: 6 })).toEqual([]);
    const proofReject = evaluateProofPromotion({
      jobId: 'j-b1',
      headSha: 'c'.repeat(40),
      producerId: 'fixer.tirion',
      verifierId: 'fixer.tirion',
      verifierIndependent: false,
      gates: [{ gate: 'tests', passed: true, reason: 'ok' }],
      contractChangeNeedsHuman: false
    });
    expect(proofReject.decision).toBe('reject');
  });
});
