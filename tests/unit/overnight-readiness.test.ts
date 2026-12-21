import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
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
import {
  SonarCloudClient,
  loadTargetSonarConfigFromEnv,
  readSonarProjectKeyFromRepo
} from '../../src/runtime/sonar-client.js';
import { parseCliArgs } from '../../src/cli/args.js';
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

  it('separates TARGET_SONAR_PROJECT_KEY from coordinator SONAR_PROJECT_KEY, parses sonar flags, and passes --repo on fork PR calls', async () => {
    const parsed = parseCliArgs([
      'shift',
      '--repo',
      'c:/tmp/sift',
      '--repo-slug',
      'sagarrathi16/sift',
      '--sonar-project',
      'sagarrathi16_sift',
      '--sonar-org',
      'sagarrathi16'
    ]);
    expect(parsed.flags['sonar-project']).toBe('sagarrathi16_sift');
    expect(parsed.flags['sonar-org']).toBe('sagarrathi16');

    const prevOrg = process.env.SONAR_ORG;
    const prevKey = process.env.SONAR_PROJECT_KEY;
    const prevTargetKey = process.env.TARGET_SONAR_PROJECT_KEY;
    const prevTargetOrg = process.env.TARGET_SONAR_ORG;

    try {
      process.env.SONAR_ORG = 'sagarrathi16';
      process.env.SONAR_PROJECT_KEY = 'sagarrathi16_break-it';
      delete process.env.TARGET_SONAR_PROJECT_KEY;
      delete process.env.TARGET_SONAR_ORG;

      // Refuses to silently poll break-it when targeting sagarrathi16/sift!
      expect(() => loadTargetSonarConfigFromEnv({ repoSlug: 'sagarrathi16/sift' })).toThrow(
        /does not match SonarQube projectKey/
      );

      // Uses target repo's own sonar-project.properties when present
      const propsDir = makeTempDir('break-it-sonar-props-');
      writeFileSync(propsDir + '/sonar-project.properties', 'sonar.projectKey=custom_target\nsonar.organization=custom_org\n', 'utf8');
      expect(readSonarProjectKeyFromRepo(propsDir)).toEqual({ projectKey: 'custom_target', organization: 'custom_org' });
      expect(loadTargetSonarConfigFromEnv({ repoDir: propsDir, repoSlug: 'sagarrathi16/custom' })).toMatchObject({
        organization: 'custom_org',
        projectKey: 'custom_target'
      });

      // Uses TARGET_SONAR_PROJECT_KEY when set
      process.env.TARGET_SONAR_PROJECT_KEY = 'sagarrathi16_sift';
      process.env.TARGET_SONAR_ORG = 'sagarrathi16';
      expect(loadTargetSonarConfigFromEnv({ repoSlug: 'sagarrathi16/sift' })?.projectKey).toBe('sagarrathi16_sift');

      // Explicit override beats env
      expect(
        loadTargetSonarConfigFromEnv({
          projectKeyOverride: 'override_proj',
          organizationOverride: 'override_org',
          repoSlug: 'other/repo'
        })
      ).toMatchObject({ projectKey: 'override_proj', organization: 'override_org' });
    } finally {
      if (prevOrg === undefined) delete process.env.SONAR_ORG;
      else process.env.SONAR_ORG = prevOrg;
      if (prevKey === undefined) delete process.env.SONAR_PROJECT_KEY;
      else process.env.SONAR_PROJECT_KEY = prevKey;
      if (prevTargetKey === undefined) delete process.env.TARGET_SONAR_PROJECT_KEY;
      else process.env.TARGET_SONAR_PROJECT_KEY = prevTargetKey;
      if (prevTargetOrg === undefined) delete process.env.TARGET_SONAR_ORG;
      else process.env.TARGET_SONAR_ORG = prevTargetOrg;
    }

    // Verify fork-safe --repo sagarrathi16/sift forwarding to gh pr list / create
    const { findExistingPullRequest, createDraftPullRequest } = await import('../../src/state/git-reconcile.js');
    const seenArgs: string[][] = [];
    const exec: ExecRunner = (_cmd, args) => {
      seenArgs.push([...args]);
      if (args[1] === 'list') {
        return { status: 0, stdout: '[]', stderr: '' };
      }
      return { status: 0, stdout: 'https://github.com/sagarrathi16/sift/pull/99\n', stderr: '' };
    };
    expect(findExistingPullRequest('.', 'break-it/test', exec, 'sagarrathi16/sift')).toBeNull();
    const createdUrl = createDraftPullRequest(
      '.',
      { branchName: 'break-it/test', title: 'fix', body: 'body', repoSlug: 'sagarrathi16/sift' },
      exec
    );
    expect(createdUrl).toBe('https://github.com/sagarrathi16/sift/pull/99');
    expect(seenArgs[0]).toContain('--repo');
    expect(seenArgs[0]).toContain('sagarrathi16/sift');
    expect(seenArgs[1]).toContain('--repo');
    expect(seenArgs[1]).toContain('sagarrathi16/sift');
  });

  it('canonicalizes repo paths, strips secrets from target test env, prioritizes public exports, and marks missing exports not_reproducible', async () => {
    const {
      canonicalizePath,
      buildTargetTestEnv,
      resolveVitestRunner: resolveRunner
    } = await import('../../src/state/git-reconcile.js');
    const { pickDiversePendingJobs: pickPending } = await import('../../src/cli/shift-helpers.js');
    const { runVitestRepro } = await import('../../src/actors/breaker.js');

    const repo = makeTempDir('break-it-canon-');
    mkdirSync(join(repo, 'node_modules', 'vitest'), { recursive: true });
    writeFileSync(join(repo, 'node_modules', 'vitest', 'vitest.mjs'), '', 'utf8');
    const canon = canonicalizePath(repo);
    expect(existsSync(canon)).toBe(true);
    // When repoDir === targetRoot, omit redundant --root flag (avoids Windows drive-case Vitest hangs).
    expect(resolveRunner(repo, repo).argsPrefix).toEqual(['run']);

    const scrubbed = buildTargetTestEnv({
      PATH: 'C:\\Windows\\System32',
      GEMINI_API_KEY: 'secret-gemini',
      SONAR_TOKEN: 'secret-sonar',
      GH_TOKEN: 'secret-gh',
      CUSTOM_SAFE_FLAG: 'keep-me'
    });
    expect(scrubbed.GEMINI_API_KEY).toBeUndefined();
    expect(scrubbed.SONAR_TOKEN).toBeUndefined();
    expect(scrubbed.GH_TOKEN).toBeUndefined();
    expect(scrubbed.CUSTOM_SAFE_FLAG).toBe('keep-me');

    const baseJob = {
      runId: 'r1',
      pack: 'silent-failure' as const,
      filePath: 'src/a.ts',
      line: 1,
      ruleId: 'AST_LITERAL_RETURN_CATCH',
      state: 'discovered' as const,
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
      updatedAtUtc: '2026-12-17T00:00:00Z'
    };
    const picked = pickPending(
      [
        { ...baseJob, jobId: 'brk-sil-0000aaaa', symbolName: 'internalHelper', isPublicExport: false },
        { ...baseJob, jobId: 'brk-sil-ffffzzzz', symbolName: 'publicApi', isPublicExport: true }
      ],
      1
    );
    expect(picked[0]?.jobId).toBe('brk-sil-ffffzzzz');

    // Missing export / undefined target function must classify as not_reproducible rather than false proven_bug.
    const probeRepo = makeTempDir('break-it-unexported-');
    mkdirSync(join(probeRepo, 'src'), { recursive: true });
    writeFileSync(join(probeRepo, 'src', 'priv.ts'), 'export const x = 1;\n', 'utf8');
    const repro = runVitestRepro(
      probeRepo,
      {
        jobId: 'brk-sil-priv1',
        runId: 'r1',
        pack: 'silent-failure',
        filePath: 'src/priv.ts',
        line: 1,
        symbolName: 'privateOnly',
        ruleId: 'AST_LITERAL_RETURN_CATCH',
        severity: 'medium',
        isPublicExport: false,
        snippet: 'catch { return []; }',
        attackVector: 'throw',
        expectedContract: 'loud'
      },
      25_000,
      "import { it, expect } from 'vitest';\nit('checks export', async () => {\n  const mod = await import('../src/priv.ts');\n  expect(typeof (mod as Record<string, unknown>)['privateOnly']).toBe('function');\n});\n",
      process.cwd()
    );
    expect(repro.status).toBe('not_reproducible');
  });

  it('skips try* fallback helpers, narrows bad-input noise, uses --mode ask for repro synthesis, enriches fixer prompts, and blocks remote PR creation on local gate failure', async () => {
    const { scanRepository } = await import('../../src/actors/breaker.js');
    const { buildFixerPrompt } = await import('../../src/runtime/tirion-runner.js');

    const repo = makeTempDir('break-it-signal-');
    mkdirSync(join(repo, 'src'), { recursive: true });
    writeFileSync(join(repo, 'package.json'), JSON.stringify({ name: 'sig', exports: './src/index.ts' }), 'utf8');
    writeFileSync(
      join(repo, 'src', 'index.ts'),
      `
export function tryReadCache(): string | null {
  try {
    return JSON.parse('{}') as string;
  } catch {
    return null;
  }
}

export function normalizeLabel(raw: string): string {
  return raw.trim();
}

export function parsePayload(raw: string): unknown {
  return JSON.parse(raw);
}
`,
      'utf8'
    );
    const tickets = scanRepository(repo, 'r-sig');
    const tryTicket = tickets.find((t) => t.symbolName === 'tryReadCache' && t.pack === 'silent-failure');
    expect(tryTicket?.benignSkipReason).toContain('try*');
    expect(tickets.some((t) => t.symbolName === 'normalizeLabel')).toBe(false);
    expect(tickets.some((t) => t.symbolName === 'parsePayload' && t.pack === 'bad-input')).toBe(true);

    // buildFixerPrompt includes exact repro test path & code slice
    const prompt = buildFixerPrompt({
      jobId: 'j-ctx',
      pack: 'silent-failure',
      filePath: 'src/a.ts',
      line: 10,
      symbolName: 'readEvents',
      attackVector: 'ENOTDIR',
      expectedContract: 'throw loudly',
      snippet: 'catch { return []; }',
      reproSummary: 'AssertionError',
      reproTestPath: 'test/break-it-repro/j-ctx.test.ts',
      codeSlice: '9: try { ... } catch { return []; }'
    });
    expect(prompt).toContain('test/break-it-repro/j-ctx.test.ts');
    expect(prompt).toContain('9: try { ... } catch { return []; }');

    // synthesizeTargetedReproWithTirion passes read-only mode: 'ask'
    let seenMode: string | undefined;
    await synthesizeTargetedReproWithTirion({
      worktreePath: repo,
      stateDir: repo,
      ticket: {
        jobId: 'j-mode',
        runId: 'r-sig',
        pack: 'silent-failure',
        filePath: 'src/index.ts',
        line: 2,
        symbolName: 'parsePayload',
        ruleId: 'TEST',
        severity: 'high',
        isPublicExport: true,
        snippet: '...',
        attackVector: 'malformed',
        expectedContract: 'throw'
      },
      vortexActive: false,
      tirionRunner: async (opts) => {
        seenMode = opts.mode;
        return { exitCode: 0, outcome: 'completed', finalText: '', sessionId: 's', usage: {}, attempts: 1, durationMs: 5, stderrExcerpt: '' };
      }
    });
    expect(seenMode).toBe('ask');

    // When local Bailiff gates fail, workflow must NOT push branches or open Draft PRs on GitHub!
    const wfDir = makeTempDir('break-it-no-orphan-pr-');
    mkdirSync(join(wfDir, 'src'), { recursive: true });
    writeFileSync(join(wfDir, 'src', 'a.ts'), 'export function f() { return 1; }\n', 'utf8');
    const store = new BreakItStore(join(wfDir, 's.sqlite'));
    const ledger = new HashChainedLedger(join(wfDir, 'l.jsonl'));
    const baseSha = 'a'.repeat(40);
    const headSha = 'c'.repeat(40);
    store.createRun({ runId: 'r-fail', kind: 'manual', baseSha, gateConditionsHash: '', vortexStatus: 'unavailable_free_org' });
    store.upsertJob({
      jobId: 'j-fail',
      runId: 'r-fail',
      pack: 'silent-failure',
      filePath: 'src/a.ts',
      line: 1,
      symbolName: 'f',
      ruleId: 'AST_EMPTY_CATCH',
      isPublicExport: true,
      state: 'discovered',
      baseSha
    });
    let pushedRemote = false;
    let createdPr = false;
    const mockExec: ExecRunner = (cmd, args) => {
      if (cmd === 'git' && args[0] === 'rev-parse') return { status: 0, stdout: `${headSha}\n`, stderr: '' };
      if (cmd === 'git' && args[0] === 'diff' && args[1] === '--name-only') return { status: 0, stdout: 'src/a.ts\n', stderr: '' };
      if (cmd === 'git' && args[0] === 'diff') return { status: 0, stdout: '+++ b/src/a.ts\n+throw new Error("x");\n', stderr: '' };
      if (cmd === 'git' && args[0] === 'push') {
        pushedRemote = true;
        return { status: 0, stdout: '', stderr: '' };
      }
      if (cmd === 'gh' && args[0] === 'pr' && args[1] === 'create') {
        createdPr = true;
        return { status: 0, stdout: 'https://github.com/o/r/pull/1\n', stderr: '' };
      }
      return { status: 0, stdout: '', stderr: '' };
    };
    const mockSonar = new SonarCloudClient({ baseUrl: 'https://sonarcloud.io', organization: 'o', projectKey: 'p' }, async () => ({
      ok: true,
      status: 200,
      json: async () => ({}),
      text: async () => ''
    }));
    try {
      const out = await runCrashSafeJobWorkflow({
        store,
        ledger,
        repoDir: wfDir,
        stateDir: wfDir,
        job: store.getJob('j-fail')!,
        ticket: {
          jobId: 'j-fail',
          runId: 'r-fail',
          pack: 'silent-failure',
          filePath: 'src/a.ts',
          line: 1,
          symbolName: 'f',
          ruleId: 'AST_EMPTY_CATCH',
          severity: 'high',
          isPublicExport: true,
          snippet: 'catch {}',
          attackVector: 'throw',
          expectedContract: 'throw'
        },
        baselineTestSummary: { passed: 10, failed: 0, pending: 0, todo: 0, assertions: 10 },
        baselineGateConditionsHash: '',
        sonarClient: mockSonar,
        vortexActive: false,
        autoDraftPrForSonar: true,
        execRunner: mockExec,
        reproRunner: () => ({
          jobId: 'j-fail',
          pack: 'silent-failure',
          status: 'proven_bug',
          reproTestPath: 'test/r.test.ts',
          reproCommand: 'vitest',
          faultKind: 'throw',
          observedOutcome: 'fail',
          exitCode: 1,
          durationMs: 5,
          reason: 'proven'
        }),
        tirionRunner: async () => ({
          exitCode: 0,
          outcome: 'completed',
          finalText: 'ok',
          sessionId: 's-fail',
          usage: {},
          attempts: 1,
          durationMs: 5,
          stderrExcerpt: ''
        }),
        testRunner: () => ({
          reproExitCode: 1,
          reproOutput: 'still failing',
          suiteSummary: { passed: 9, failed: 1, pending: 0, todo: 0, assertions: 9 }
        })
      });
      expect(out.job.state).toBe('quarantined');
      expect(pushedRemote).toBe(false);
      expect(createdPr).toBe(false);
    } finally {
      store.close();
    }
  });

  it('handles SonarCloud PR indexing delays without burning Attempt 2, fixes catch-header AST false positives, filters cleanup/CLI noise, and rotates packs per epoch', async () => {
    const { scanUnifiedDiff } = await import('../../src/verifier/anti-cheat-guard.js');
    const { scanRepository } = await import('../../src/actors/breaker.js');
    const { buildFixerPrompt } = await import('../../src/runtime/tirion-runner.js');

    // 1. fetchPullRequestGateSnapshot returns NONE without calling project_status when PR is not indexed yet.
    let statusEndpointCalled = false;
    const unindexedSonar = new SonarCloudClient(
      { baseUrl: 'https://sonarcloud.io', organization: 'o', projectKey: 'p' },
      async (url) => {
        if (url.includes('project_pull_requests/list')) {
          return { ok: true, status: 200, json: async () => ({ pullRequests: [] }), text: async () => '' };
        }
        if (url.includes('project_status')) {
          statusEndpointCalled = true;
          return { ok: false, status: 404, json: async () => ({}), text: async () => 'not found' };
        }
        if (url.includes('get_by_project')) {
          return { ok: true, status: 200, json: async () => ({ qualityGate: { name: 'Sonar way' } }), text: async () => '' };
        }
        return { ok: true, status: 200, json: async () => ({ conditions: [{ metric: 'new_coverage', op: 'LT', error: '80' }] }), text: async () => '' };
      }
    );
    const missingSnap = await unindexedSonar.fetchPullRequestGateSnapshot(7);
    expect(missingSnap.status).toBe('NONE');
    expect(missingSnap.taskId).toBeNull();
    expect(statusEndpointCalled).toBe(false);

    // 2. Bailiff retries transient HTTP 404 inside the poll loop and approves once SonarCloud returns OK.
    const headSha = 'd'.repeat(40);
    let prListCalls = 0;
    const flaky404Sonar = new SonarCloudClient(
      { baseUrl: 'https://sonarcloud.io', organization: 'o', projectKey: 'p' },
      async (url) => {
        if (url.includes('project_pull_requests/list')) {
          prListCalls += 1;
          return {
            ok: true,
            status: 200,
            json: async () => ({
              pullRequests: [{ key: '7', analysisDate: '2026-12-19T00:00:00Z', commit: { sha: headSha }, status: { qualityGateStatus: 'OK' } }]
            }),
            text: async () => ''
          };
        }
        if (url.includes('project_status')) {
          if (prListCalls === 1) {
            return { ok: false, status: 404, json: async () => ({}), text: async () => 'not indexed yet' };
          }
          return { ok: true, status: 200, json: async () => ({ projectStatus: { status: 'OK', conditions: [] } }), text: async () => '' };
        }
        if (url.includes('get_by_project')) {
          return { ok: true, status: 200, json: async () => ({ qualityGate: { name: 'Sonar way' } }), text: async () => '' };
        }
        return { ok: true, status: 200, json: async () => ({ conditions: [{ metric: 'new_coverage', op: 'LT', error: '80' }] }), text: async () => '' };
      }
    );
    const dir = makeTempDir('break-it-dec19-');
    mkdirSync(join(dir, 'src'), { recursive: true });
    writeFileSync(join(dir, 'src', 'show.ts'), 'export function show() {\n  try {\n    work();\n  } catch (error: unknown) {\n    console.error(error);\n    throw error;\n  }\n}\n', 'utf8');
    const ledger = new HashChainedLedger(join(dir, 'l.jsonl'));
    const gateHash = await flaky404Sonar.fetchGateConditionsHash();
    const baseJob: JobRecord = {
      jobId: 'j-404',
      runId: 'r-404',
      pack: 'silent-failure',
      filePath: 'src/show.ts',
      line: 4,
      symbolName: 'show',
      ruleId: 'AST_EMPTY_CATCH',
      isPublicExport: true,
      state: 'patched',
      attempt: 1,
      maxAttempts: 2,
      branchName: 'break-it/j-404',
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
      jobId: 'j-404',
      pack: 'silent-failure',
      status: 'proven_bug',
      reproTestPath: 'test/r.test.ts',
      reproCommand: 'vitest',
      faultKind: 'throw',
      observedOutcome: 'fail',
      exitCode: 1,
      durationMs: 5,
      reason: 'proven'
    };
    const headerOnlyDiff = [
      'diff --git a/src/show.ts b/src/show.ts',
      '+++ b/src/show.ts',
      '@@ -4,1 +4,1 @@',
      '-  } catch (error) {',
      '+  } catch (error: unknown) {'
    ].join('\n');
    const retryVerdict = await runBailiffVerification({
      worktreePath: dir,
      repoDir: dir,
      job: baseJob,
      repro,
      baselineTestSummary: { passed: 5, failed: 0, pending: 0, todo: 0, assertions: 5 },
      baselineGateConditionsHash: gateHash,
      sonarClient: flaky404Sonar,
      prNumber: 7,
      sonarPollAttempts: 3,
      sonarPollDelayMs: 5,
      ledger,
      execRunner: (cmd, args) => {
        if (cmd === 'git' && args[0] === 'rev-parse') return { status: 0, stdout: `${headSha}\n`, stderr: '' };
        if (cmd === 'git' && args[0] === 'diff' && args[1] === '--name-only') return { status: 0, stdout: 'src/show.ts\n', stderr: '' };
        return { status: 0, stdout: headerOnlyDiff, stderr: '' };
      },
      testRunner: () => ({
        reproExitCode: 0,
        reproOutput: 'ok',
        suiteSummary: { passed: 6, failed: 0, pending: 0, todo: 0, assertions: 6 }
      })
    });
    expect(prListCalls).toBe(2);
    expect(retryVerdict.approved).toBe(true);

    // 3. scanUnifiedDiff with worktreePath allows catch-header edit over non-empty body, still blocks real empty catch {}.
    expect(scanUnifiedDiff(headerOnlyDiff, { worktreePath: dir })).toEqual([]);
    writeFileSync(join(dir, 'src', 'bad.ts'), 'export function bad() {\n  try {\n    work();\n  } catch {}\n}\n', 'utf8');
    const realEmptyDiff = [
      'diff --git a/src/bad.ts b/src/bad.ts',
      '+++ b/src/bad.ts',
      '@@ -4,1 +4,1 @@',
      '+  } catch {}'
    ].join('\n');
    expect(scanUnifiedDiff(realEmptyDiff, { worktreePath: dir }).map((f) => f.code)).toContain('EMPTY_CATCH');

    // 4. Workflow stops after Attempt 1 (no wasted Attempt 2) when only Gate 6 hit Sonar NONE / 404.
    const store = new BreakItStore(join(dir, 'wf404.sqlite'));
    store.createRun({ runId: 'r-wf404', kind: 'manual', baseSha: 'a'.repeat(40), gateConditionsHash: gateHash, vortexStatus: 'unavailable_free_org' });
    store.upsertJob({
      jobId: 'j-wf404',
      runId: 'r-wf404',
      pack: 'silent-failure',
      filePath: 'src/show.ts',
      line: 4,
      symbolName: 'show',
      ruleId: 'AST_EMPTY_CATCH',
      isPublicExport: true,
      state: 'discovered',
      baseSha: 'a'.repeat(40)
    });
    let fixerRuns = 0;
    try {
      const out = await runCrashSafeJobWorkflow({
        store,
        ledger,
        repoDir: dir,
        stateDir: dir,
        job: store.getJob('j-wf404')!,
        ticket: {
          jobId: 'j-wf404',
          runId: 'r-wf404',
          pack: 'silent-failure',
          filePath: 'src/show.ts',
          line: 4,
          symbolName: 'show',
          ruleId: 'AST_EMPTY_CATCH',
          severity: 'high',
          isPublicExport: true,
          snippet: 'catch {}',
          attackVector: 'throw',
          expectedContract: 'throw'
        },
        baselineTestSummary: { passed: 5, failed: 0, pending: 0, todo: 0, assertions: 5 },
        baselineGateConditionsHash: gateHash,
        sonarClient: unindexedSonar,
        vortexActive: false,
        autoDraftPrForSonar: true,
        sonarPollDelayMs: 5,
        execRunner: (cmd, args) => {
          if (cmd === 'git' && args[0] === 'rev-parse') return { status: 0, stdout: `${headSha}\n`, stderr: '' };
          if (cmd === 'git' && args[0] === 'diff' && args[1] === '--name-only') return { status: 0, stdout: 'src/show.ts\n', stderr: '' };
          if (cmd === 'git' && args[0] === 'diff') return { status: 0, stdout: '+++ b/src/show.ts\n+throw new Error("fixed");\n', stderr: '' };
          if (cmd === 'gh' && args[0] === 'pr' && args[1] === 'list') return { status: 0, stdout: JSON.stringify([{ number: 7, url: 'https://github.com/o/r/pull/7', state: 'OPEN' }]), stderr: '' };
          return { status: 0, stdout: '', stderr: '' };
        },
        reproRunner: () => repro,
        tirionRunner: async () => {
          fixerRuns += 1;
          return { exitCode: 0, outcome: 'completed', finalText: 'ok', sessionId: 's', usage: {}, attempts: 1, durationMs: 5, stderrExcerpt: '' };
        },
        testRunner: () => ({
          reproExitCode: 0,
          reproOutput: 'ok',
          suiteSummary: { passed: 6, failed: 0, pending: 0, todo: 0, assertions: 6 }
        })
      });
      expect(fixerRuns).toBe(1);
      expect(out.job.state).toBe('quarantined');
    } finally {
      store.close();
    }

    // 5. Breaker filters rm().catch(() => {}), rmM().catch(() => {}), isSymlink, skip-if-scoring-fails, and register*Command race noise.
    const noiseRepo = makeTempDir('break-it-noise-');
    mkdirSync(join(noiseRepo, 'src', 'core'), { recursive: true });
    writeFileSync(join(noiseRepo, 'package.json'), JSON.stringify({ name: 'noise' }), 'utf8');
    writeFileSync(
      join(noiseRepo, 'src', 'core', 'helpers.ts'),
      `
export async function isSymlink(p: string): Promise<boolean> {
  try { return Boolean(p); } catch { return false; }
}
export async function cleanupTemp(tmpDir: string, rm: (d: string, o: unknown) => Promise<void>, rmM: (d: string) => Promise<void>) {
  await rm(tmpDir, { recursive: true, force: true }).catch(() => {});
  await rmM(tmpDir).catch(() => {});
}
export function showBadge(fn: () => void) {
  try { fn(); } catch { /* skip if scoring fails */ }
}
export function registerShowCommand(program: { action: (fn: () => Promise<void>) => void }) {
  program.action(async () => { const tokenMap = new Map<string, string>(); tokenMap.set('a', 'b'); });
}
`,
      'utf8'
    );
    const noiseTickets = scanRepository(noiseRepo, 'r-noise');
    expect(noiseTickets.find((t) => t.symbolName === 'isSymlink')?.benignSkipReason).toContain('predicate');
    const cleanupTickets = noiseTickets.filter((t) => t.symbolName === 'cleanupTemp' && t.ruleId === 'AST_PROMISE_CATCH_NOOP');
    expect(cleanupTickets.length).toBe(2);
    expect(cleanupTickets.every((t) => Boolean(t.benignSkipReason))).toBe(true);
    expect(noiseTickets.find((t) => t.symbolName === 'showBadge')?.benignSkipReason).toBeTruthy();
    expect(noiseTickets.some((t) => t.symbolName === 'registerShowCommand' && t.pack === 'double-call-race')).toBe(false);

    // 6. pickDiversePendingJobs rotates starting pack per epochIndex and prefers src/core/ over src/cli/commands/.
    const mkJob = (id: string, pack: JobRecord['pack'], filePath: string): JobRecord => ({
      ...baseJob,
      jobId: id,
      pack,
      filePath,
      state: 'discovered',
      attempt: 0
    });
    const allJobs = [
      mkJob('cli-sil', 'silent-failure', 'src/cli/commands/a.ts'),
      mkJob('core-sil', 'silent-failure', 'src/core/a.ts'),
      mkJob('core-part', 'partial-failure-boundary', 'src/core/b.ts'),
      mkJob('core-race', 'double-call-race', 'src/core/c.ts'),
      mkJob('core-bad', 'bad-input', 'src/core/d.ts')
    ];
    expect(pickDiversePendingJobs(allJobs, 2, 0).map((j) => j.jobId)).toEqual(['core-sil', 'core-part']);
    expect(pickDiversePendingJobs(allJobs, 2, 2).map((j) => j.jobId)).toEqual(['core-race', 'core-bad']);

    // 7. buildFixerPrompt includes atomic-write cleanup, balanced try/catch, and optional UI badge guidance.
    const prompt = buildFixerPrompt({
      jobId: 'j-p',
      pack: 'partial-failure-boundary',
      filePath: 'src/core/save.ts',
      line: 10,
      symbolName: 'save',
      attackVector: 'step-2 fail',
      expectedContract: 'atomic write',
      snippet: 'writeFile()',
      reproSummary: 'partial write'
    });
    expect(prompt).toContain('cleanupErr');
    expect(prompt).toContain('matching `try {`');
    expect(prompt).toContain('optional display/UI badge');
  });

  it('rejects TS/ESLint suppressions in synthesized repros and resolves/runs worktree build scripts before Bailiff Vitest', async () => {
    const { resolveBuildScriptForWorktree, ensureWorktreeBuildForTests } = await import('../../src/actors/bailiff.js');
    const dir = makeTempDir('break-it-build-guard-');
    mkdirSync(join(dir, 'src'), { recursive: true });
    writeFileSync(join(dir, 'src', 'a.ts'), 'export function parse(x: string) { return x; }\n', 'utf8');

    for (const badComment of ['@ts-expect-error bad input', '@ts-ignore', '@ts-nocheck', 'eslint-disable-next-line']) {
      const rejected = await synthesizeTargetedReproWithTirion({
        worktreePath: dir,
        stateDir: dir,
        ticket: {
          jobId: 'j-supp',
          runId: 'r1',
          pack: 'bad-input',
          filePath: 'src/a.ts',
          line: 1,
          symbolName: 'parse',
          ruleId: 'AST_PUBLIC_PARSER_EDGE',
          severity: 'medium',
          isPublicExport: true,
          snippet: 'parse',
          attackVector: 'null',
          expectedContract: 'throw'
        },
        vortexActive: false,
        tirionRunner: async () => ({
          exitCode: 0,
          outcome: 'completed',
          finalText: `\`\`\`ts\nimport { it, expect } from 'vitest';\n// ${badComment}\nit('x', () => { expect(1).toBe(2); });\n\`\`\``,
          sessionId: 's',
          usage: {},
          attempts: 1,
          durationMs: 5,
          stderrExcerpt: ''
        })
      });
      expect(rejected.source).toBeNull();
    }

    // No dist/ in mainRepoDir -> skip build cleanly.
    expect(resolveBuildScriptForWorktree(dir, dir)).toBeNull();
    expect(ensureWorktreeBuildForTests(dir, dir)).toEqual({ ok: true, script: null, output: '' });

    // dist/ exists in mainRepoDir and worktree has build:server -> prefer build:server over build.
    mkdirSync(join(dir, 'dist'), { recursive: true });
    writeFileSync(
      join(dir, 'package.json'),
      JSON.stringify({ name: 'mini', scripts: { 'build:server': 'node -e "process.exit(0)"', build: 'node -e "process.exit(1)"' } }),
      'utf8'
    );
    expect(resolveBuildScriptForWorktree(dir, dir)).toBe('build:server');
    const okRes = ensureWorktreeBuildForTests(dir, dir);
    expect(okRes.ok).toBe(true);
    expect(okRes.script).toBe('build:server');

    // Only build script present and failing -> reports ok: false cleanly.
    writeFileSync(
      join(dir, 'package.json'),
      JSON.stringify({ name: 'mini', scripts: { build: 'node -e "process.exit(1)"' } }),
      'utf8'
    );
    expect(resolveBuildScriptForWorktree(dir, dir)).toBe('build');
    const failRes = ensureWorktreeBuildForTests(dir, dir);
    expect(failRes.ok).toBe(false);
    expect(failRes.script).toBe('build');
  });
});
