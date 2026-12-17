import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { acquireLock, reclaimStaleGitIndexLock, releaseLock } from '../../src/state/locks.js';
import { BreakItStore } from '../../src/state/store.js';
import { HashChainedLedger } from '../../src/logging/ledger.js';
import { resetWorktreeHard, type ExecRunner } from '../../src/state/git-reconcile.js';
import { runCrashSafeJobWorkflow } from '../../src/runtime/workflow.js';
import { promoteVerifiedJob } from '../../src/control/promote-gate.js';
import { SonarCloudClient } from '../../src/runtime/sonar-client.js';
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

describe('Crash recovery & pull-the-plug idempotency', () => {
  it('reclaims dead-PID coordinator lock and stale .git/index.lock while protecting live owners', () => {
    const dir = makeTempDir('break-it-locks-');
    const lockPath = join(dir, 'coordinator.lock');
    // Write a lock pointing to a non-existent PID
    writeFileSync(
      lockPath,
      JSON.stringify({ pid: 999999, hostname: 'other-or-dead', startedAtUtc: '2026-12-17T00:00:00Z' }),
      'utf8'
    );
    const acquired = acquireLock(lockPath);
    expect(acquired.acquired).toBe(true);
    expect(acquired.reclaimedDeadPid).toBe(999999);

    // Live PID (current process) cannot be stolen by another acquirer
    const contested = acquireLock(lockPath, process.pid + 1);
    expect(contested.acquired).toBe(false);
    releaseLock(lockPath);

    // Stale .git/index.lock reclaimed only when old and owner dead
    const gitDir = join(dir, '.git');
    mkdirSync(gitDir, { recursive: true });
    const indexLock = join(gitDir, 'index.lock');
    writeFileSync(indexLock, '', 'utf8');
    const oldTime = new Date(Date.now() - 60_000);
    utimesSync(indexLock, oldTime, oldTime);
    expect(reclaimStaleGitIndexLock(dir, process.pid)).toBe(false);
    expect(reclaimStaleGitIndexLock(dir, 999999)).toBe(true);
  });

  it('refuses destructive git reset outside .break-it-worktrees/', () => {
    expect(() => resetWorktreeHard('/tmp/some-main-repo', 'abc1234')).toThrow(
      /Refusing destructive reset outside isolated worktree/
    );
  });

  it('skips completed repro step on resume after mid-Fixer interruption', async () => {
    const dir = makeTempDir('break-it-resume-');
    const repoDir = join(dir, 'repo');
    const stateDir = join(dir, 'state');
    const artifactsDir = join(dir, 'artifacts');
    mkdirSync(join(repoDir, 'src'), { recursive: true });
    writeFileSync(join(repoDir, 'package.json'), JSON.stringify({ name: 'demo', exports: './src/index.ts' }), 'utf8');
    writeFileSync(join(repoDir, 'src', 'api.ts'), 'export function load() { return []; }\n', 'utf8');

    const baseSha = '1'.repeat(40);
    const headSha = '2'.repeat(40);
    const store = new BreakItStore(join(stateDir, 'break-it.sqlite'));
    const ledger = new HashChainedLedger(join(dir, 'runs.jsonl'));
    store.createRun({
      runId: 'runb-test',
      kind: 'run_b_recovery',
      baseSha,
      gateConditionsHash: 'abc',
      vortexStatus: 'unavailable_free_org'
    });

    const ticket: SuspectTicket = {
      jobId: 'brk-sil-0001',
      runId: 'runb-test',
      pack: 'silent-failure',
      filePath: 'src/api.ts',
      line: 1,
      symbolName: 'load',
      ruleId: 'AST_LITERAL_RETURN_CATCH',
      severity: 'high',
      isPublicExport: false,
      snippet: 'catch { return []; }',
      attackVector: '500 -> []',
      expectedContract: 'Throw typed error'
    };

    const job = store.upsertJob({
      jobId: ticket.jobId,
      runId: ticket.runId,
      pack: ticket.pack,
      filePath: ticket.filePath,
      line: ticket.line,
      symbolName: ticket.symbolName,
      ruleId: ticket.ruleId,
      isPublicExport: false,
      state: 'discovered',
      baseSha
    });

    let reproCalls = 0;
    let fixerCalls = 0;
    const mockRepro = (): ReproEvidence => {
      reproCalls += 1;
      return {
        jobId: ticket.jobId,
        pack: ticket.pack,
        status: 'proven_bug',
        reproTestPath: '.break-it-repro/brk-sil-0001.test.ts',
        reproCommand: 'npx vitest run .break-it-repro/brk-sil-0001.test.ts',
        faultKind: '500 -> []',
        observedOutcome: 'AssertionError: expected [] to reject',
        exitCode: 1,
        durationMs: 120,
        reason: 'Silent return proved'
      };
    };

    const mockExec: ExecRunner = (cmd, args) => {
      if (cmd === 'git' && args[0] === 'rev-parse') return { status: 0, stdout: `${headSha}\n`, stderr: '' };
      if (cmd === 'git' && args[0] === 'diff' && args[1] === '--name-only') {
        return { status: 0, stdout: 'src/api.ts\n', stderr: '' };
      }
      if (cmd === 'git' && args[0] === 'diff') {
        return {
          status: 0,
          stdout: '+++ b/src/api.ts\n-  return [];\n+  throw new Error("upstream failed");\n',
          stderr: ''
        };
      }
      return { status: 0, stdout: '', stderr: '' };
    };

    try {
      // Run 1: simulate crash right after Step 2 (repro) before Step 3 completes
      await expect(
        runCrashSafeJobWorkflow({
          store,
          ledger,
          repoDir,
          stateDir,
          artifactsDir,
          job,
          ticket,
          baselineTestSummary: null,
          baselineGateConditionsHash: '',
          sonarClient: null,
          vortexActive: false,
          offlineFallback: true,
          execRunner: mockExec,
          reproRunner: mockRepro,
          onPauseAfterStep: (step) => {
            if (step === 2) throw new Error('SIMULATED_HARD_KILL');
          }
        })
      ).rejects.toThrow('SIMULATED_HARD_KILL');
      expect(reproCalls).toBe(1);

      // Run 2: resume from checkpoint -> MUST skip repro (reproCalls stays 1!) and finish cleanly
      const resumed = await runCrashSafeJobWorkflow({
        store,
        ledger,
        repoDir,
        stateDir,
        artifactsDir,
        job: store.getJob(ticket.jobId)!,
        ticket,
        baselineTestSummary: { passed: 5, failed: 0, pending: 0, todo: 0, assertions: 10 },
        baselineGateConditionsHash: '',
        sonarClient: null,
        vortexActive: false,
        offlineFallback: true,
        execRunner: mockExec,
        reproRunner: mockRepro,
        tirionRunner: async () => {
          fixerCalls += 1;
          return {
            exitCode: 0,
            outcome: 'completed',
            finalText: 'Fixed silent catch',
            sessionId: 'sess-123',
            usage: { totalTokens: 4200 },
            attempts: 1,
            durationMs: 500,
            stderrExcerpt: ''
          };
        },
        testRunner: () => ({
          reproExitCode: 0,
          reproOutput: 'passed',
          suiteSummary: { passed: 6, failed: 0, pending: 0, todo: 0, assertions: 12 }
        })
      });

      expect(reproCalls).toBe(1);
      expect(fixerCalls).toBe(1);
      expect(resumed.skippedSteps).toContain('breaker-repro');
      expect(resumed.job.state).toBe('verified');
      expect(resumed.verdict?.approved).toBe(true);
    } finally {
      store.close();
    }
  });

  it('adopts existing pushed branch and open PR after crash (push_intent idempotency)', async () => {
    const dir = makeTempDir('break-it-pushintent-');
    const store = new BreakItStore(join(dir, 'state.sqlite'));
    const ledger = new HashChainedLedger(join(dir, 'runs.jsonl'));
    const baseSha = '3'.repeat(40);
    const headSha = '4'.repeat(40);
    const token = 'tok-idempotent';
    const tokenHash = createHash('sha256').update(token, 'utf8').digest('hex');

    const sonar = new SonarCloudClient(
      { baseUrl: 'https://sonarcloud.io', organization: 'org', projectKey: 'proj' },
      async (url) =>
        url.includes('project_status')
          ? {
              ok: true,
              status: 200,
              json: async () => ({ projectStatus: { status: 'OK', conditions: [] } }),
              text: async () => ''
            }
          : {
              ok: true,
              status: 200,
              json: async () => ({ analyses: [{ key: 't1', date: '2026-12-17T10:00:00Z', revision: headSha }] }),
              text: async () => ''
            }
    );

    const hash = (await sonar.fetchGateSnapshot(headSha)).gateConditionsHash;
    store.createRun({
      runId: 'r-idem',
      kind: 'manual',
      baseSha,
      gateConditionsHash: hash,
      vortexStatus: 'unavailable_free_org'
    });
    store.upsertJob({
      jobId: 'job-idem',
      runId: 'r-idem',
      pack: 'silent-failure',
      filePath: 'src/a.ts',
      line: 1,
      symbolName: 'fn',
      ruleId: 'AST_EMPTY_CATCH',
      isPublicExport: false,
      state: 'verified',
      baseSha
    });
    store.updateJob('job-idem', {
      headSha,
      branchName: 'break-it/job-idem-33333333',
      proofReceiptId: 'opr-idem-44444444'
    });

    let pushCalls = 0;
    let createPrCalls = 0;
    const mockExec: ExecRunner = (cmd, args) => {
      if (cmd === 'git' && args[0] === 'rev-parse') return { status: 0, stdout: `${headSha}\n`, stderr: '' };
      if (cmd === 'git' && args[0] === 'ls-remote') return { status: 0, stdout: `${headSha}\trefs/heads/break-it/job-idem-33333333\n`, stderr: '' };
      if (cmd === 'git' && args[0] === 'push') {
        pushCalls += 1;
        return { status: 0, stdout: '', stderr: '' };
      }
      if (cmd === 'gh' && args[0] === 'pr' && args[1] === 'list') {
        return {
          status: 0,
          stdout: JSON.stringify([{ number: 7, url: 'https://github.com/org/repo/pull/7', state: 'OPEN' }]),
          stderr: ''
        };
      }
      if (cmd === 'gh' && args[0] === 'pr' && args[1] === 'create') {
        createPrCalls += 1;
        return { status: 0, stdout: 'https://github.com/org/repo/pull/8\n', stderr: '' };
      }
      return { status: 0, stdout: '', stderr: '' };
    };

    try {
      const res = await promoteVerifiedJob({
        store,
        ledger,
        jobId: 'job-idem',
        repoDir: dir,
        repoSlug: 'org/repo',
        sonarClient: sonar,
        auth: { operatorToken: token, expectedTokenSha256: tokenHash },
        execRunner: mockExec
      });
      expect(res.status).toBe('already_opened');
      expect(res.prUrl).toBe('https://github.com/org/repo/pull/7');
      expect(pushCalls).toBe(0);
      expect(createPrCalls).toBe(0);
    } finally {
      store.close();
    }
  });
});
