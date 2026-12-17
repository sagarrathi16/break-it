import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  extractTargetCodeSlice,
  resolveReproTestDir,
  synthesizeTargetedReproWithTirion
} from '../../src/actors/breaker.js';
import { runBailiffVerification } from '../../src/actors/bailiff.js';
import {
  commitWorktreeChangesIfDirty,
  ensureSharedNodeModules,
  ensureWorktreeGitExcludes,
  pushBranch,
  resolveVitestRunner,
  type ExecRunner
} from '../../src/state/git-reconcile.js';
import { SonarCloudClient } from '../../src/runtime/sonar-client.js';
import { HashChainedLedger } from '../../src/logging/ledger.js';
import { BreakItStore } from '../../src/state/store.js';
import { runCrashSafeJobWorkflow } from '../../src/runtime/workflow.js';
import { checkTestDelta } from '../../src/verifier/anti-cheat-guard.js';
import { pickDiversePendingJobs, readVitestSummaryJson } from '../../src/cli/shift-helpers.js';
import type { JobRecord, ReproEvidence, SuspectTicket } from '../../src/types.js';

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

describe('Overnight Run A readiness upgrades', () => {
  it('detects repro test dir, extracts slices, guards synthesized repro against .skip, and enforces feature-branch push guard', async () => {
    const dir = makeTempDir('break-it-ready-');
    mkdirSync(join(dir, 'test'), { recursive: true });
    mkdirSync(join(dir, 'src'), { recursive: true });
    writeFileSync(join(dir, 'src', 'a.ts'), 'line1\nline2\nline3\n', 'utf8');
    expect(resolveReproTestDir(dir)).toBe('test/break-it-repro');
    expect(extractTargetCodeSlice(dir, 'src/a.ts', 2, 1)).toContain('2: line2');
    expect(extractTargetCodeSlice(dir, 'src/missing.ts', 1, 1)).toBe('');

    const dirTests = makeTempDir('break-it-ready-tests-');
    mkdirSync(join(dirTests, 'tests'), { recursive: true });
    expect(resolveReproTestDir(dirTests)).toBe('tests/break-it-repro');
    const dirFallback = makeTempDir('break-it-ready-fb-');
    expect(resolveReproTestDir(dirFallback)).toBe('.break-it-repro');

    const ticket: SuspectTicket = {
      jobId: 'j-synth',
      runId: 'r1',
      pack: 'silent-failure',
      filePath: 'src/a.ts',
      line: 2,
      symbolName: 'fn',
      ruleId: 'AST_EMPTY_CATCH',
      severity: 'high',
      isPublicExport: true,
      snippet: 'catch {}',
      attackVector: 'ENOTDIR',
      expectedContract: 'throw loudly'
    };

    const good = await synthesizeTargetedReproWithTirion({
      worktreePath: dir,
      stateDir: dir,
      ticket,
      vortexActive: false,
      tirionRunner: async () => ({
        exitCode: 0,
        outcome: 'completed',
        finalText: "```ts\nimport { it, expect } from 'vitest';\nit('fails', () => { expect(1).toBe(2); });\n```",
        sessionId: 's1',
        usage: {},
        attempts: 1,
        durationMs: 10,
        stderrExcerpt: ''
      })
    });
    expect(good.source).toContain('expect(1).toBe(2)');

    const badSkip = await synthesizeTargetedReproWithTirion({
      worktreePath: dir,
      stateDir: dir,
      ticket,
      vortexActive: false,
      tirionRunner: async () => ({
        exitCode: 0,
        outcome: 'completed',
        finalText: "```ts\nimport { it, expect } from 'vitest';\nit.skip('nope', () => { expect(1).toBe(1); });\n```",
        sessionId: 's2',
        usage: {},
        attempts: 1,
        durationMs: 10,
        stderrExcerpt: ''
      })
    });
    expect(badSkip.source).toBeNull();

    // Refuse pushing main / master / non-break-it branches!
    expect(() => pushBranch(dir, 'main')).toThrow(/Refusing to push/);
    expect(() => pushBranch(dir, 'master')).toThrow(/Refusing to push/);
    expect(() => pushBranch(dir, 'random-branch')).toThrow(/Refusing to push/);
    expect(() => commitWorktreeChangesIfDirty('/tmp/outside-main', 'nope')).toThrow(/Refusing auto-commit/);

    // Share node_modules junction + resolve vitest runner with --root + git info/exclude
    const repo = makeTempDir('break-it-nm-repo-');
    const wtRoot = join(repo, '..', '.break-it-worktrees', 'wt-test');
    mkdirSync(join(repo, '.git'), { recursive: true });
    mkdirSync(join(repo, 'node_modules', 'vitest'), { recursive: true });
    mkdirSync(wtRoot, { recursive: true });
    writeFileSync(join(repo, 'node_modules', 'vitest', 'vitest.mjs'), '', 'utf8');
    ensureWorktreeGitExcludes(repo, (_c, _a) => ({ status: 0, stdout: join(repo, '.git'), stderr: '' }));
    ensureSharedNodeModules(repo, wtRoot);
    const resolved = resolveVitestRunner(repo, wtRoot);
    expect(resolved.argsPrefix).toEqual(['run', '--root', wtRoot]);
    expect(
      commitWorktreeChangesIfDirty(wtRoot, 'fix: test', (_c, args) =>
        args[0] === 'status'
          ? { status: 0, stdout: ' M src/a.ts\n', stderr: '' }
          : { status: 0, stdout: '', stderr: '' }
      )
    ).toBe(true);
    // Clean junction safely via rmdir/rm without recursing target
    rmSync(join(wtRoot, 'node_modules'), { recursive: true, force: false });
    rmSync(join(repo, '..', '.break-it-worktrees'), { recursive: true, force: true });
  });

  it('polls SonarCloud PR quality gate snapshot until headSha matches and preserves baseline failure count', async () => {
    const preExisting = checkTestDelta(
      { passed: 10, failed: 1, pending: 0, todo: 0, assertions: 20 },
      { passed: 11, failed: 1, pending: 0, todo: 0, assertions: 22 }
    );
    expect(preExisting).toEqual([]);
    const regression = checkTestDelta(
      { passed: 10, failed: 1, pending: 0, todo: 0, assertions: 20 },
      { passed: 10, failed: 2, pending: 0, todo: 0, assertions: 20 }
    );
    expect(regression.map((r) => r.code)).toContain('TEST_FAILURE_INTRODUCED');

    const headSha = 'c'.repeat(40);
    let pollCount = 0;
    const prSonar = new SonarCloudClient(
      { baseUrl: 'https://sonarcloud.io', organization: 'o', projectKey: 'sagarrathi16_sift' },
      async (url) => {
        if (url.includes('project_pull_requests/list')) {
          pollCount += 1;
          return {
            ok: true,
            status: 200,
            json: async () => ({
              pullRequests:
                pollCount >= 2
                  ? [{ key: '5', analysisDate: '2026-12-17T12:30:00Z', commit: { sha: headSha }, status: { qualityGateStatus: 'OK' } }]
                  : []
            }),
            text: async () => ''
          };
        }
        if (url.includes('project_status')) {
          return {
            ok: true,
            status: 200,
            json: async () => ({
              projectStatus: {
                status: pollCount >= 2 ? 'OK' : 'NONE',
                conditions: [{ metricKey: 'new_coverage', comparator: 'LT', errorThreshold: '80', actualValue: '91.0' }]
              }
            }),
            text: async () => ''
          };
        }
        if (url.includes('get_by_project')) {
          return { ok: true, status: 200, json: async () => ({ qualityGate: { name: 'Sonar way' } }), text: async () => '' };
        }
        return {
          ok: true,
          status: 200,
          json: async () => ({ conditions: [{ metric: 'new_coverage', op: 'LT', error: '80' }] }),
          text: async () => ''
        };
      }
    );

    const dir = makeTempDir('break-it-poll-');
    mkdirSync(join(dir, 'src'), { recursive: true });
    writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: 't' }), 'utf8');
    const ledger = new HashChainedLedger(join(dir, 'l.jsonl'));
    const job: JobRecord = {
      jobId: 'j-pr-poll',
      runId: 'r1',
      pack: 'silent-failure',
      filePath: 'src/a.ts',
      line: 1,
      symbolName: 'fn',
      ruleId: 'AST_EMPTY_CATCH',
      isPublicExport: false,
      state: 'patched',
      attempt: 1,
      maxAttempts: 2,
      branchName: 'break-it/j-pr-poll',
      baseSha: 'a'.repeat(40),
      headSha,
      sessionId: null,
      claimToken: null,
      claimExpiresAt: null,
      proofReceiptId: null,
      idempotencyKey: null,
      skipOrRejectReason: null,
      reproEvidenceJson: null,
      prUrl: null,
      updatedAtUtc: new Date().toISOString()
    };
    const repro: ReproEvidence = {
      jobId: 'j-pr-poll',
      pack: 'silent-failure',
      status: 'proven_bug',
      reproTestPath: 'test/repro.test.ts',
      reproCommand: 'vitest run test/repro.test.ts',
      faultKind: 'ENOTDIR',
      observedOutcome: 'returned []',
      exitCode: 1,
      durationMs: 10,
      reason: 'proven'
    };
    const gateHash = await prSonar.fetchGateConditionsHash();
    const verdict = await runBailiffVerification({
      worktreePath: dir,
      repoDir: dir,
      job,
      repro,
      baselineTestSummary: { passed: 5, failed: 0, pending: 0, todo: 0, assertions: 5 },
      baselineGateConditionsHash: gateHash,
      sonarClient: prSonar,
      prNumber: 5,
      sonarPollAttempts: 3,
      sonarPollDelayMs: 5,
      ledger,
      execRunner: (cmd, args) => {
        if (cmd === 'git' && args[0] === 'rev-parse') return { status: 0, stdout: `${headSha}\n`, stderr: '' };
        if (cmd === 'git' && args[0] === 'diff' && args[1] === '--name-only') return { status: 0, stdout: 'src/a.ts\n', stderr: '' };
        return { status: 0, stdout: '+++ b/src/a.ts\n+throw new Error("loud");\n', stderr: '' };
      },
      testRunner: () => ({
        reproExitCode: 0,
        reproOutput: 'passed',
        suiteSummary: { passed: 6, failed: 0, pending: 0, todo: 0, assertions: 6 }
      })
    });
    expect(pollCount).toBe(2);
    expect(verdict.approved).toBe(true);
    expect(verdict.sonarSnapshot?.taskId).toBe('pr-5');

    // Workflow test with autoDraftPrForSonar enabled
    const store = new BreakItStore(join(dir, 'wf.sqlite'));
    const baseSha = 'a'.repeat(40);
    store.createRun({ runId: 'r-wf', kind: 'manual', baseSha, gateConditionsHash: gateHash, vortexStatus: 'unavailable_free_org' });
    store.upsertJob({
      jobId: 'j-wf',
      runId: 'r-wf',
      pack: 'silent-failure',
      filePath: 'src/a.ts',
      line: 1,
      symbolName: 'fn',
      ruleId: 'AST_EMPTY_CATCH',
      isPublicExport: false,
      state: 'discovered',
      baseSha
    });
    let createdPr = false;
    const mockExec: ExecRunner = (cmd, args) => {
      if (cmd === 'git' && args[0] === 'rev-parse') return { status: 0, stdout: `${headSha}\n`, stderr: '' };
      if (cmd === 'git' && args[0] === 'diff' && args[1] === '--name-only') return { status: 0, stdout: 'src/a.ts\n', stderr: '' };
      if (cmd === 'git' && args[0] === 'diff') return { status: 0, stdout: '+++ b/src/a.ts\n+throw new Error("boom");\n', stderr: '' };
      if (cmd === 'git' && args[0] === 'ls-remote') return { status: 0, stdout: '', stderr: '' };
      if (cmd === 'git' && args[0] === 'push') return { status: 0, stdout: 'pushed', stderr: '' };
      if (cmd === 'gh' && args[0] === 'pr' && args[1] === 'list') {
        return {
          status: 0,
          stdout: createdPr ? JSON.stringify([{ number: 5, url: 'https://github.com/o/r/pull/5', state: 'OPEN' }]) : '[]',
          stderr: ''
        };
      }
      if (cmd === 'gh' && args[0] === 'pr' && args[1] === 'create') {
        createdPr = true;
        return { status: 0, stdout: 'https://github.com/o/r/pull/5\n', stderr: '' };
      }
      return { status: 0, stdout: '', stderr: '' };
    };
    try {
      const out = await runCrashSafeJobWorkflow({
        store,
        ledger,
        repoDir: dir,
        stateDir: dir,
        job: store.getJob('j-wf')!,
        ticket: {
          jobId: 'j-wf',
          runId: 'r-wf',
          pack: 'silent-failure',
          filePath: 'src/a.ts',
          line: 1,
          symbolName: 'fn',
          ruleId: 'AST_EMPTY_CATCH',
          severity: 'high',
          isPublicExport: false,
          snippet: 'catch {}',
          attackVector: 'ENOTDIR',
          expectedContract: 'throw'
        },
        baselineTestSummary: { passed: 5, failed: 0, pending: 0, todo: 0, assertions: 5 },
        baselineGateConditionsHash: gateHash,
        sonarClient: prSonar,
        vortexActive: false,
        autoDraftPrForSonar: true,
        sonarPollDelayMs: 5,
        execRunner: mockExec,
        reproRunner: () => repro,
        tirionRunner: async () => ({
          exitCode: 0,
          outcome: 'completed',
          finalText: 'ok',
          sessionId: 's-wf',
          usage: {},
          attempts: 1,
          durationMs: 10,
          stderrExcerpt: ''
        }),
        testRunner: () => ({
          reproExitCode: 0,
          reproOutput: 'ok',
          suiteSummary: { passed: 6, failed: 0, pending: 0, todo: 0, assertions: 6 }
        })
      });
      expect(createdPr).toBe(true);
      expect(out.job.state).toBe('verified');
      expect(out.job.prUrl).toBe('https://github.com/o/r/pull/5');
    } finally {
      store.close();
    }
  });

  it('picks diverse jobs across all 4 attack packs and parses Vitest baseline JSON', () => {
    const mk = (id: string, pack: JobRecord['pack'], state: JobRecord['state'] = 'discovered'): JobRecord => ({
      jobId: id,
      runId: 'r',
      pack,
      filePath: 'src/a.ts',
      line: 1,
      symbolName: 'fn',
      ruleId: 'R',
      isPublicExport: false,
      state,
      attempt: 0,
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
    });
    const picked = pickDiversePendingJobs(
      [
        mk('b1', 'bad-input'),
        mk('b2', 'bad-input'),
        mk('s1', 'silent-failure'),
        mk('p1', 'partial-failure-boundary'),
        mk('r1', 'double-call-race'),
        mk('skip', 'silent-failure', 'benign_skip')
      ],
      4
    );
    expect(picked.map((j) => j.pack)).toEqual([
      'silent-failure',
      'partial-failure-boundary',
      'double-call-race',
      'bad-input'
    ]);

    const dir = makeTempDir('break-it-summary-');
    expect(readVitestSummaryJson(join(dir, 'missing.json'))).toBeNull();
    const summaryFile = join(dir, 'sum.json');
    writeFileSync(
      summaryFile,
      JSON.stringify({
        numPassedTests: 16,
        numFailedTests: 1,
        numPendingTests: 0,
        numTodoTests: 0,
        testResults: [{ assertionResults: [{ status: 'passed' }, { status: 'failed' }] }]
      }),
      'utf8'
    );
    expect(readVitestSummaryJson(summaryFile)).toEqual({
      passed: 16,
      failed: 1,
      pending: 0,
      todo: 0,
      assertions: 2
    });
  });

  it('exercises useTargetedRepro workflow path inside an isolated worktree', async () => {
    const dir = makeTempDir('break-it-targeted-wf-');
    const repoDir = join(dir, 'repo');
    mkdirSync(join(repoDir, 'src'), { recursive: true });
    mkdirSync(join(repoDir, 'test'), { recursive: true });
    mkdirSync(join(repoDir, 'node_modules', 'vitest'), { recursive: true });
    writeFileSync(join(repoDir, 'package.json'), JSON.stringify({ name: 'mini' }), 'utf8');
    writeFileSync(join(repoDir, 'src', 'a.ts'), 'export function fn() { return 1; }\n', 'utf8');
    const { spawnSync } = await import('node:child_process');
    const git = (...args: string[]) => spawnSync('git', args, { cwd: repoDir, encoding: 'utf8', windowsHide: true });
    git('init', '-b', 'main');
    git('config', 'user.email', 'test@example.com');
    git('config', 'user.name', 'Test User');
    git('add', 'package.json', 'src/a.ts');
    git('commit', '-m', 'init');
    const baseSha = git('rev-parse', 'HEAD').stdout.trim();

    const store = new BreakItStore(join(dir, 't.sqlite'));
    const ledger = new HashChainedLedger(join(dir, 't.jsonl'));
    store.createRun({ runId: 'r-targ', kind: 'manual', baseSha, gateConditionsHash: '', vortexStatus: 'unavailable_free_org' });
    const job = store.upsertJob({
      jobId: 'j-targ',
      runId: 'r-targ',
      pack: 'silent-failure',
      filePath: 'src/a.ts',
      line: 1,
      symbolName: 'fn',
      ruleId: 'AST_EMPTY_CATCH',
      isPublicExport: false,
      state: 'discovered',
      baseSha
    });
    try {
      const out = await runCrashSafeJobWorkflow({
        store,
        ledger,
        repoDir,
        stateDir: dir,
        job,
        ticket: {
          jobId: 'j-targ',
          runId: 'r-targ',
          pack: 'silent-failure',
          filePath: 'src/a.ts',
          line: 1,
          symbolName: 'fn',
          ruleId: 'AST_EMPTY_CATCH',
          severity: 'high',
          isPublicExport: false,
          snippet: 'catch {}',
          attackVector: 'ENOTDIR',
          expectedContract: 'throw'
        },
        baselineTestSummary: null,
        baselineGateConditionsHash: '',
        sonarClient: null,
        vortexActive: false,
        offlineFallback: true,
        useTargetedRepro: true,
        tirionRunner: async () => ({
          exitCode: 0,
          outcome: 'completed',
          finalText: "```ts\nimport { it, expect } from 'vitest';\nit('repro', () => { expect(1).toBe(1); });\n```",
          sessionId: 's-synth',
          usage: {},
          attempts: 1,
          durationMs: 10,
          stderrExcerpt: ''
        })
      });
      expect(out.executedSteps).toContain('breaker-repro');
      expect(out.tirionCalls).toBe(1);
    } finally {
      store.close();
      rmSync(join(dir, '.break-it-worktrees'), { recursive: true, force: true });
    }
  });
});
