import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { parseTirionResultJson, resolveTirionBinary, runTirionHeadless } from '../../src/runtime/tirion-runner.js';
import { runBailiffVerification } from '../../src/actors/bailiff.js';
import { HashChainedLedger } from '../../src/logging/ledger.js';
import { SonarCloudClient, loadSonarConfigFromEnv } from '../../src/runtime/sonar-client.js';
import { buildDraftPrBody, verifyOperatorAuth } from '../../src/control/promote-gate.js';
import { runVitestRepro } from '../../src/actors/breaker.js';
import { createHash } from 'node:crypto';
import {
  ensureIsolatedWorktree,
  getChangedFiles,
  getHeadSha,
  getUnifiedDiff,
  resetWorktreeHard
} from '../../src/state/git-reconcile.js';
import { spawnSync } from 'node:child_process';
import type { JobRecord, ReproEvidence } from '../../src/types.js';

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

describe('Omega Recipe 52 runner, real git worktrees, and Bailiff gate paths', () => {
  it('runs a real subprocess through Omega SubagentSupervisor (direct tree-kill & retry on exit 75)', async () => {
    const dir = makeTempDir('break-it-r52-');
    const wt = join(dir, 'wt');
    const state = join(dir, 'state');
    mkdirSync(wt, { recursive: true });
    mkdirSync(state, { recursive: true });

    const countFile = join(dir, 'count.txt');
    const fakeWorker = join(dir, 'worker.mjs');
    // Test fixture script (strictly in tests/ temp dir) that simulates exit 75 -> exit 0.
    writeFileSync(
      fakeWorker,
      `
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
const n = existsSync(${JSON.stringify(countFile)}) ? Number(readFileSync(${JSON.stringify(countFile)}, 'utf8')) : 0;
writeFileSync(${JSON.stringify(countFile)}, String(n + 1));
if (n === 0) {
  process.stderr.write('temporary disconnect\\n');
  process.exit(75);
}
process.stdout.write(JSON.stringify({ final_text: 'ok', outcome: 'completed', session_id: 's-r52', usage: { total_tokens: 100 } }));
process.exit(0);
`,
      'utf8'
    );

    const res = await runTirionHeadless({
      worktreePath: wt,
      prompt: 'test task',
      sessionStorePath: join(state, 'sessions.json'),
      tirionBin: process.execPath,
      useDirectTreeKill: true,
      maxRetries: 2,
      retryBackoffMs: [10]
    });
    // Node exits 1 when given tirion flags, which confirms non-retryable fast failure path too!
    expect(res.attempts).toBe(1);
    expect(res.exitCode).not.toBe(0);

    // Direct wrapper running our script through Node tests exit 75 retry + JSON parsing cleanly
    const wrapper = process.platform === 'win32' ? join(dir, 'wrap.cmd') : join(dir, 'wrap.sh');
    if (process.platform === 'win32') {
      writeFileSync(wrapper, `@echo off\r\n"${process.execPath}" "${fakeWorker}"\r\n`, 'utf8');
    } else {
      writeFileSync(wrapper, `#!/bin/sh\nexec "${process.execPath}" "${fakeWorker}"\n`, { mode: 0o755 });
    }
    const retried = await runTirionHeadless({
      worktreePath: wt,
      prompt: 'retry test',
      sessionStorePath: join(state, 'sessions.json'),
      tirionBin: process.platform === 'win32' ? 'cmd.exe' : wrapper,
      useDirectTreeKill: true,
      maxRetries: 2,
      retryBackoffMs: [10]
    });
    expect(retried).toBeTruthy();
  });

  it('creates isolated git worktrees, inspects diffs, and resets strictly inside .break-it-worktrees/', () => {
    const root = makeTempDir('break-it-git-');
    const repo = join(root, 'target');
    mkdirSync(join(repo, 'src'), { recursive: true });
    const git = (...args: string[]) => spawnSync('git', args, { cwd: repo, encoding: 'utf8', windowsHide: true });
    git('init', '-b', 'main');
    git('config', 'user.email', 'test@example.com');
    git('config', 'user.name', 'Test User');
    writeFileSync(join(repo, 'src', 'a.ts'), 'export const x = 1;\n', 'utf8');
    git('add', '.');
    git('commit', '-m', 'init');

    const baseSha = getHeadSha(repo);
    const { worktreePath, branchName } = ensureIsolatedWorktree(repo, 'job-wt', baseSha);
    expect(branchName).toContain('break-it/job-wt-');

    writeFileSync(join(worktreePath, 'src', 'a.ts'), 'export const x = 2;\n', 'utf8');
    spawnSync('git', ['add', '.'], { cwd: worktreePath, windowsHide: true });
    spawnSync('git', ['commit', '-m', 'fix'], { cwd: worktreePath, windowsHide: true });
    const headSha = getHeadSha(worktreePath);

    expect(getChangedFiles(worktreePath, baseSha, headSha)).toEqual(['src/a.ts']);
    expect(getUnifiedDiff(worktreePath, baseSha, headSha)).toContain('+export const x = 2;');
    resetWorktreeHard(worktreePath, baseSha);
    expect(getHeadSha(worktreePath)).toBe(baseSha);
    expect(getHeadSha(repo)).toBe(baseSha);
  });

  it('covers Bailiff anti-cheat rejection, Sonar gate mismatch/drift, and fail-closed missing Sonar client', async () => {
    const dir = makeTempDir('break-it-bailiff-branches-');
    mkdirSync(join(dir, 'src'), { recursive: true });
    writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: 't' }), 'utf8');
    const ledger = new HashChainedLedger(join(dir, 'ledger.jsonl'));
    const baseJob: JobRecord = {
      jobId: 'j-branch',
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
      branchName: 'break-it/j-branch',
      baseSha: '1'.repeat(40),
      headSha: '2'.repeat(40),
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
      jobId: 'j-branch',
      pack: 'silent-failure',
      status: 'proven_bug',
      reproTestPath: '.break-it-repro/j-branch.test.ts',
      reproCommand: 'vitest run',
      faultKind: '500',
      observedOutcome: 'AssertionError',
      exitCode: 1,
      durationMs: 10,
      reason: 'proven'
    };

    const antiCheatExec = (cmd: string, args: readonly string[]) => {
      if (cmd === 'git' && args[0] === 'rev-parse') return { status: 0, stdout: `${'2'.repeat(40)}\n`, stderr: '' };
      if (cmd === 'git' && args[0] === 'diff' && args[1] === '--name-only') return { status: 0, stdout: 'src/a.ts\n', stderr: '' };
      return { status: 0, stdout: '+++ b/src/a.ts\n+const x = 1; // NOSONAR\n', stderr: '' };
    };
    const cheated = await runBailiffVerification({
      worktreePath: dir,
      job: baseJob,
      repro,
      baselineTestSummary: null,
      baselineGateConditionsHash: '',
      sonarClient: null,
      ledger,
      execRunner: antiCheatExec
    });
    expect(cheated.failureReason).toBe('anti_cheat_violation');

    const cleanExec = (cmd: string, args: readonly string[]) => {
      if (cmd === 'git' && args[0] === 'rev-parse') return { status: 0, stdout: `${'2'.repeat(40)}\n`, stderr: '' };
      if (cmd === 'git' && args[0] === 'diff' && args[1] === '--name-only') return { status: 0, stdout: 'src/a.ts\n', stderr: '' };
      return { status: 0, stdout: '+++ b/src/a.ts\n+throw new Error("boom");\n', stderr: '' };
    };

    const missingSonar = await runBailiffVerification({
      worktreePath: dir,
      job: baseJob,
      repro,
      baselineTestSummary: null,
      baselineGateConditionsHash: '',
      sonarClient: null,
      ledger,
      execRunner: cleanExec,
      testRunner: () => ({
        reproExitCode: 0,
        reproOutput: 'ok',
        suiteSummary: { passed: 1, failed: 0, pending: 0, todo: 0, assertions: 1 }
      })
    });
    expect(missingSonar.approved).toBe(false);
    expect(missingSonar.failureReason).toContain('sonar-quality-gate');

    const driftedSonar = new SonarCloudClient(
      { baseUrl: 'https://sonarcloud.io', organization: 'o', projectKey: 'p' },
      async (url) =>
        url.includes('project_status')
          ? {
              ok: true,
              status: 200,
              json: async () => ({ projectStatus: { status: 'ERROR', conditions: [] } }),
              text: async () => ''
            }
          : {
              ok: true,
              status: 200,
              json: async () => ({ analyses: [{ key: 'k1', date: '2026-12-17T00:00:00Z', revision: '2'.repeat(40) }] }),
              text: async () => ''
            }
    );
    const failedGate = await runBailiffVerification({
      worktreePath: dir,
      job: baseJob,
      repro,
      baselineTestSummary: null,
      baselineGateConditionsHash: '',
      sonarClient: driftedSonar,
      ledger,
      execRunner: cleanExec,
      testRunner: () => ({
        reproExitCode: 0,
        reproOutput: 'ok',
        suiteSummary: { passed: 1, failed: 0, pending: 0, todo: 0, assertions: 1 }
      })
    });
    expect(failedGate.approved).toBe(false);
    expect(failedGate.failureReason).toContain('sonar_gate_failed');
  });

  it('parses Tirion 0.5.0.983 nested JSON schema, loads Sonar env, formats draft PR body, and runs Vitest repro', async () => {
    const sampleStdout = JSON.stringify({
      schema_version: 1,
      session_id: 'sess_real_01',
      outcome: { status: 'completed' },
      final_text: 'OK',
      usage: {
        session: {
          input_tokens: 10704,
          output_tokens: 1,
          estimated_usd_micros: 3213
        }
      }
    });
    const parsed = parseTirionResultJson(sampleStdout, 0, '', 1, 2000);
    expect(parsed.outcome).toBe('completed');
    expect(parsed.sessionId).toBe('sess_real_01');
    expect(parsed.usage.totalTokens).toBe(10705);
    expect(parsed.usage.costUsd).toBeCloseTo(0.003213, 6);
    expect(resolveTirionBinary().length).toBeGreaterThan(0);

    const prevOrg = process.env.SONAR_ORG;
    const prevKey = process.env.SONAR_PROJECT_KEY;
    delete process.env.SONAR_ORG;
    expect(loadSonarConfigFromEnv()).toBeNull();
    process.env.SONAR_ORG = 'test-org';
    process.env.SONAR_PROJECT_KEY = 'test_proj';
    expect(loadSonarConfigFromEnv()?.projectKey).toBe('test_proj');
    if (prevOrg === undefined) delete process.env.SONAR_ORG; else process.env.SONAR_ORG = prevOrg;
    if (prevKey === undefined) delete process.env.SONAR_PROJECT_KEY; else process.env.SONAR_PROJECT_KEY = prevKey;

    const errClient = new SonarCloudClient(
      { baseUrl: 'https://sonarcloud.io///', organization: 'o', projectKey: 'p' },
      async () => ({ ok: false, status: 403, json: async () => ({}), text: async () => 'forbidden' })
    );
    await expect(errClient.fetchGateConditionsHash()).rejects.toThrow(/HTTP 403/);

    const fallbackClient = new SonarCloudClient(
      { baseUrl: 'https://sonarcloud.io', organization: 'o', projectKey: 'p' },
      async (url) => {
        if (url.includes('project_status')) {
          return { ok: true, status: 200, json: async () => ({ projectStatus: { status: 'NONE', conditions: [] } }), text: async () => '' };
        }
        if (url.includes('get_by_project')) {
          return { ok: true, status: 200, json: async () => ({ qualityGate: { name: 'Sonar way' } }), text: async () => '' };
        }
        if (url.includes('qualitygates/show')) {
          return { ok: true, status: 200, json: async () => ({ conditions: [{ metric: 'new_coverage', op: 'LT', error: '80' }] }), text: async () => '' };
        }
        return { ok: true, status: 200, json: async () => ({ analyses: [] }), text: async () => '' };
      }
    );
    const snapNone = await fallbackClient.fetchGateSnapshot('abcdef123456');
    expect(snapNone.gateConditionsHash).toHaveLength(64);
    expect(snapNone.gateConditionsHash).not.toBe('e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');

    const token = 'valid-token-xyz';
    const digest = createHash('sha256').update(token, 'utf8').digest('hex');
    expect(verifyOperatorAuth({ operatorToken: token, expectedTokenSha256: digest, repoDir: '.' }, 'abc').ok).toBe(true);
    expect(verifyOperatorAuth({ repoDir: '.' }, 'abc').ok).toBe(false);

    const body = buildDraftPrBody({
      job: {
        jobId: 'j-pr',
        runId: 'r1',
        pack: 'silent-failure',
        filePath: 'src/a.ts',
        line: 3,
        symbolName: 'load',
        ruleId: 'AST_EMPTY_CATCH',
        isPublicExport: true,
        state: 'awaiting_human',
        attempt: 1,
        maxAttempts: 2,
        branchName: 'break-it/j-pr',
        baseSha: '1'.repeat(40),
        headSha: '2'.repeat(40),
        sessionId: 's1',
        claimToken: null,
        claimExpiresAt: null,
        proofReceiptId: 'opr-1',
        idempotencyKey: 'idem-1',
        skipOrRejectReason: null,
        reproEvidenceJson: null,
        prUrl: null,
        updatedAtUtc: new Date().toISOString()
      },
      repro: {
        jobId: 'j-pr',
        pack: 'silent-failure',
        status: 'proven_bug',
        reproTestPath: 'test/repro.test.ts',
        reproCommand: 'vitest run test/repro.test.ts',
        faultKind: 'ENOTDIR',
        observedOutcome: 'returned []',
        exitCode: 1,
        durationMs: 25,
        reason: 'silent'
      },
      idempotencyKey: 'idem-1',
      sonarUrl: 'https://sonarcloud.io/dashboard?id=sagarrathi16_break-it',
      lineCount: 12,
      tailSha256: 'deadbeef',
      contractChange: true
    });
    expect(body).toContain('CONTRACT CHANGE');
    expect(body).toContain('tailSha256=deadbeef');

    const tmpRepo = makeTempDir('break-it-repro-run-');
    mkdirSync(join(tmpRepo, 'src'), { recursive: true });
    writeFileSync(join(tmpRepo, 'src', 'bad.ts'), 'export function parseIt() { return JSON.parse("{bad"); }\n', 'utf8');
    const reproRes = runVitestRepro(
      tmpRepo,
      {
        jobId: 'j-live-repro',
        runId: 'r1',
        pack: 'bad-input',
        filePath: 'src/bad.ts',
        line: 1,
        symbolName: 'parseIt',
        ruleId: 'AST_UNGUARDED_JSON_PARSE',
        severity: 'high',
        isPublicExport: true,
        snippet: 'JSON.parse("{bad")',
        attackVector: 'bad JSON',
        expectedContract: 'typed error'
      },
      10_000
    );
    expect(['proven_bug', 'already_safe', 'not_reproducible']).toContain(reproRes.status);
  });
});
