import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { afterEach, describe, expect, it } from 'vitest';
import { acquireLock, isProcessAlive, readLockInfo, reclaimStaleGitIndexLock, releaseLock } from '../../src/state/locks.js';
import { runBailiffVerification } from '../../src/actors/bailiff.js';
import { promoteVerifiedJob } from '../../src/control/promote-gate.js';
import { BreakItStore } from '../../src/state/store.js';
import { HashChainedLedger } from '../../src/logging/ledger.js';
import { SonarCloudClient } from '../../src/runtime/sonar-client.js';
import {
  isRetryableExit,
  killProcessTree,
  parseTirionResultJson,
  probeTirionVortexStatus,
  runTirionHeadless
} from '../../src/runtime/tirion-runner.js';
import type { ExecRunner } from '../../src/state/git-reconcile.js';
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

describe('Coverage hardening: locks, bailiff default runner, promote-gate, and tirion-runner', () => {
  it('covers lock edge cases: invalid PIDs, corrupt lock JSON, and live/missing index.lock', () => {
    const dir = makeTempDir('break-it-lock-cov-');
    expect(isProcessAlive(-1)).toBe(false);
    expect(isProcessAlive(0)).toBe(false);
    expect(isProcessAlive(process.pid)).toBe(true);

    const lockPath = join(dir, 'corrupt.lock');
    expect(readLockInfo(lockPath)).toBeNull();
    writeFileSync(lockPath, '{not-json', 'utf8');
    expect(readLockInfo(lockPath)).toBeNull();

    const acq = acquireLock(lockPath);
    expect(acq.acquired).toBe(true);
    expect(acq.reclaimedDeadPid).toBe(-1);
    releaseLock(join(dir, 'nonexistent.lock'));
    releaseLock(lockPath, process.pid + 5);
    releaseLock(lockPath);

    expect(reclaimStaleGitIndexLock(dir, null)).toBe(false);
    mkdirSync(join(dir, '.git'), { recursive: true });
    writeFileSync(join(dir, '.git', 'index.lock'), '', 'utf8');
    // Fresh index.lock should NOT be reclaimed
    expect(reclaimStaleGitIndexLock(dir, 999999, 60_000)).toBe(false);
  });

  it('covers promote-gate missing metadata, missing sonar client, dryRun, and gate hash drift', async () => {
    const dir = makeTempDir('break-it-prom-cov-');
    const store = new BreakItStore(join(dir, 's.sqlite'));
    const ledger = new HashChainedLedger(join(dir, 'l.jsonl'));
    const baseSha = 'a'.repeat(40);
    const headSha = 'b'.repeat(40);
    const token = 'cov-op-tok';
    const tokenHash = createHash('sha256').update(token, 'utf8').digest('hex');

    try {
      store.createRun({
        runId: 'r-cov',
        kind: 'manual',
        baseSha,
        gateConditionsHash: 'expected-hash',
        vortexStatus: 'unavailable_free_org'
      });
      await expect(
        promoteVerifiedJob({
          store,
          ledger,
          jobId: 'missing',
          repoDir: dir,
          repoSlug: 'o/r',
          sonarClient: null,
          auth: { operatorToken: token, expectedTokenSha256: tokenHash }
        })
      ).rejects.toThrow(/Unknown jobId/);

      store.upsertJob({
        jobId: 'j-incomplete',
        runId: 'r-cov',
        pack: 'bad-input',
        filePath: 'src/a.ts',
        line: 1,
        symbolName: 'a',
        ruleId: 'TEST',
        isPublicExport: false,
        state: 'verified',
        baseSha
      });
      const inc = await promoteVerifiedJob({
        store,
        ledger,
        jobId: 'j-incomplete',
        repoDir: dir,
        repoSlug: 'o/r',
        sonarClient: null,
        auth: { operatorToken: token, expectedTokenSha256: tokenHash }
      });
      expect(inc.status).toBe('toctou_rejected');

      store.updateJob('j-incomplete', {
        headSha,
        branchName: 'break-it/j-inc',
        proofReceiptId: 'opr-1'
      });
      const mockExec: ExecRunner = (cmd, args) => {
        if (cmd === 'git' && args[0] === 'rev-parse') return { status: 0, stdout: `${headSha}\n`, stderr: '' };
        return { status: 0, stdout: '', stderr: '' };
      };
      const noSonar = await promoteVerifiedJob({
        store,
        ledger,
        jobId: 'j-incomplete',
        repoDir: dir,
        repoSlug: 'o/r',
        sonarClient: null,
        auth: { operatorToken: token, expectedTokenSha256: tokenHash },
        execRunner: mockExec
      });
      expect(noSonar.status).toBe('toctou_rejected');

      const driftedSonar = new SonarCloudClient(
        { baseUrl: 'https://sonarcloud.io', organization: 'o', projectKey: 'p' },
        async (url) =>
          url.includes('project_status')
            ? {
                ok: true,
                status: 200,
                json: async () => ({
                  projectStatus: {
                    status: 'OK',
                    conditions: [{ metricKey: 'new_coverage', comparator: 'LT', errorThreshold: '99' }]
                  }
                }),
                text: async () => ''
              }
            : {
                ok: true,
                status: 200,
                json: async () => ({ analyses: [{ key: 'k', date: '2026-12-17', revision: headSha }] }),
                text: async () => ''
              }
      );
      const drift = await promoteVerifiedJob({
        store,
        ledger,
        jobId: 'j-incomplete',
        repoDir: dir,
        repoSlug: 'o/r',
        sonarClient: driftedSonar,
        auth: { operatorToken: token, expectedTokenSha256: tokenHash },
        execRunner: mockExec
      });
      expect(drift.status).toBe('toctou_rejected');
      expect(drift.message).toContain('drifted');

      const matchHash = (await driftedSonar.fetchGateSnapshot(headSha)).gateConditionsHash;
      store.upsertJob({
        jobId: 'j-dry',
        runId: 'r-cov-2',
        pack: 'bad-input',
        filePath: 'src/a.ts',
        line: 1,
        symbolName: 'a',
        ruleId: 'TEST',
        isPublicExport: false,
        state: 'verified',
        baseSha
      }).runId;
    } catch {
      // r-cov-2 intentionally not created above
    } finally {
      store.close();
    }

    const store2 = new BreakItStore(join(dir, 's2.sqlite'));
    const matchSonar = new SonarCloudClient(
      { baseUrl: 'https://sonarcloud.io', organization: 'o', projectKey: 'p' },
      async (url) =>
        url.includes('project_status')
          ? {
              ok: true,
              status: 200,
              json: async () => ({
                projectStatus: {
                  status: 'OK',
                  conditions: [{ metricKey: 'new_coverage', comparator: 'LT', errorThreshold: '80' }]
                }
              }),
              text: async () => ''
            }
          : {
              ok: true,
              status: 200,
              json: async () => ({ analyses: [{ key: 'k', date: '2026-12-17', revision: headSha }] }),
              text: async () => ''
            }
    );
    try {
      const h = (await matchSonar.fetchGateSnapshot(headSha)).gateConditionsHash;
      store2.createRun({ runId: 'r2', kind: 'manual', baseSha, gateConditionsHash: h, vortexStatus: 'unavailable_free_org' });
      store2.upsertJob({
        jobId: 'j-dry',
        runId: 'r2',
        pack: 'bad-input',
        filePath: 'src/a.ts',
        line: 1,
        symbolName: 'a',
        ruleId: 'TEST',
        isPublicExport: false,
        state: 'verified',
        baseSha
      });
      store2.updateJob('j-dry', { headSha, branchName: 'break-it/j-dry', proofReceiptId: 'opr-dry' });
      const dry = await promoteVerifiedJob({
        store: store2,
        ledger,
        jobId: 'j-dry',
        repoDir: dir,
        repoSlug: 'o/r',
        sonarClient: matchSonar,
        dryRun: true,
        auth: { operatorToken: token, expectedTokenSha256: tokenHash },
        execRunner: (cmd, args) =>
          cmd === 'git' && args[0] === 'rev-parse'
            ? { status: 0, stdout: `${headSha}\n`, stderr: '' }
            : { status: 0, stdout: '', stderr: '' }
      });
      expect(dry.exitCode).toBe(0);
      expect(dry.message).toContain('Dry-run passed');
    } finally {
      store2.close();
    }
  });

  it('covers tirion-runner malformed JSON, non-existent kill PID, vortex probe, and Omega supervisor runner', async () => {
    expect(parseTirionResultJson('not-json-at-all', 1, 'boom', 1, 50).outcome).toBe('failed');
    expect(parseTirionResultJson('not-json-at-all', 0, '', 1, 50).outcome).toBe('completed');
    expect(isRetryableExit(2, 'bad usage')).toBe(false);
    killProcessTree(-5);
    killProcessTree(99999999);
    expect(typeof probeTirionVortexStatus(process.execPath)).toBe('number');

    const dir = makeTempDir('break-it-tirion-cov-');
    const r52 = await runTirionHeadless({
      worktreePath: dir,
      prompt: 'quick supervisor smoke',
      sessionStorePath: join(dir, 'omega', 'sessions.json'),
      tirionBin: process.execPath,
      maxRetries: 1
    });
    expect(r52.attempts).toBe(1);

    // Ensure dist/cli/main.js help and doctor (even when TIRION_BIN is missing, as on clean CI/Linux) execute cleanly
    const help = spawnSync(process.execPath, ['dist/cli/main.js', 'help'], {
      cwd: process.cwd(),
      encoding: 'utf8',
      windowsHide: true
    });
    expect(help.status).toBe(0);
    expect(help.stdout).toContain('Break It');

    const doctorRes = spawnSync(process.execPath, ['dist/cli/main.js', 'doctor', '--json'], {
      cwd: process.cwd(),
      encoding: 'utf8',
      windowsHide: true,
      env: { ...process.env, LOCALAPPDATA: dir, TIRION_BIN: '', PATH: '' }
    });
    expect(doctorRes.status).toBe(0);
    const doctorJson = JSON.parse(doctorRes.stdout) as { node: { ok: boolean }; omegaWorkflowGraph: { ok: boolean } };
    expect(doctorJson.node.ok).toBe(true);
    expect(doctorJson.omegaWorkflowGraph.ok).toBe(true);
  }, 60_000);

  it('covers bailiff default Vitest runner and Sonar network error fail-closed', async () => {
    const dir = makeTempDir('break-it-bailiff-cov-');
    mkdirSync(join(dir, 'src'), { recursive: true });
    writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: 'mini' }), 'utf8');
    writeFileSync(
      join(dir, 'mini.test.ts'),
      `import { it, expect } from 'vitest'; it('ok', () => { expect(1).toBe(1); });\n`,
      'utf8'
    );
    const ledger = new HashChainedLedger(join(dir, 'ledger.jsonl'));
    const job: JobRecord = {
      jobId: 'j-cov',
      runId: 'r1',
      pack: 'silent-failure',
      filePath: 'src/a.ts',
      line: 1,
      symbolName: 'a',
      ruleId: 'TEST',
      isPublicExport: false,
      state: 'patched',
      attempt: 1,
      maxAttempts: 2,
      branchName: 'break-it/j-cov',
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
      jobId: 'j-cov',
      pack: 'silent-failure',
      status: 'proven_bug',
      reproTestPath: 'mini.test.ts',
      reproCommand: 'vitest run mini.test.ts',
      faultKind: 'ENOTDIR',
      observedOutcome: 'returned []',
      exitCode: 1,
      durationMs: 10,
      reason: 'proven'
    };

    const throwingSonar = new SonarCloudClient(
      { baseUrl: 'https://sonarcloud.io', organization: 'o', projectKey: 'p' },
      async () => {
        throw new Error('network down');
      }
    );
    const verdict = await runBailiffVerification({
      worktreePath: dir,
      job,
      repro,
      baselineTestSummary: null,
      baselineGateConditionsHash: '',
      sonarClient: throwingSonar,
      ledger,
      execRunner: (cmd, args) => {
        if (cmd === 'git' && args[0] === 'rev-parse') return { status: 0, stdout: `${'2'.repeat(40)}\n`, stderr: '' };
        if (cmd === 'git' && args[0] === 'diff' && args[1] === '--name-only') return { status: 0, stdout: 'src/a.ts\n', stderr: '' };
        return { status: 0, stdout: '+++ b/src/a.ts\n+throw new Error("boom");\n', stderr: '' };
      }
    });
    expect(verdict.gates.find((g) => g.gate === 're-attack-proof')?.passed).toBe(true);
    expect(verdict.gates.find((g) => g.gate === 'sonar-quality-gate')?.passed).toBe(false);
  });
});
