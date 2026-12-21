import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import type {
  BailiffGateResult,
  BailiffVerdict,
  JobRecord,
  ReproEvidence,
  SonarGateSnapshot,
  TestSummary
} from '../types.js';
import type { SonarCloudClient } from '../runtime/sonar-client.js';
import { HashChainedLedger } from '../logging/ledger.js';
import { checkProtectedPaths, checkTestDelta, scanUnifiedDiff } from '../verifier/anti-cheat-guard.js';
import { assessCallerSafety } from '../verifier/caller-safety.js';
import { evaluateProofPromotion } from '../verifier/proof-kernel.js';
import { extractVitestFailureExcerpt } from './breaker.js';
import {
  buildTargetTestEnv,
  getChangedFiles,
  getHeadSha,
  getUnifiedDiff,
  resolveVitestRunner,
  type ExecRunner
} from '../state/git-reconcile.js';

export const BAILIFF_VERIFIER_ID = 'bailiff.verifier';
export const FIXER_PRODUCER_ID = 'fixer.tirion';

export interface BailiffOptions {
  worktreePath: string;
  repoDir?: string;
  job: JobRecord;
  repro: ReproEvidence;
  baselineTestSummary: TestSummary | null;
  baselineGateConditionsHash: string;
  sonarClient: SonarCloudClient | null;
  prNumber?: number | null;
  onLocalGatesPassed?: (ctx: { headSha: string }) => Promise<number | null>;
  sonarPollAttempts?: number;
  sonarPollDelayMs?: number;
  ledger: HashChainedLedger;
  protectedGlobs?: readonly string[];
  execRunner?: ExecRunner;
  testRunner?: (worktreePath: string, reproTestPath: string) => {
    reproExitCode: number;
    reproOutput: string;
    suiteSummary: TestSummary;
  };
  offlineFallback?: boolean;
}

function defaultParseVitestJson(jsonPath: string): TestSummary {
  const raw = JSON.parse(readFileSync(jsonPath, 'utf8')) as {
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
  return {
    passed: raw.numPassedTests ?? 0,
    failed: raw.numFailedTests ?? 0,
    pending: raw.numPendingTests ?? 0,
    todo: raw.numTodoTests ?? 0,
    assertions
  };
}

function runVitestCommand(mainRepoDir: string, worktreePath: string, vitestArgs: readonly string[], timeoutMs: number) {
  const vitest = resolveVitestRunner(mainRepoDir, worktreePath);
  return spawnSync(process.execPath, [vitest.vitestEntry, ...vitest.argsPrefix, ...vitestArgs], {
    cwd: vitest.cwd,
    env: buildTargetTestEnv(),
    stdio: ['ignore', 'pipe', 'pipe'],
    encoding: 'utf8',
    windowsHide: true,
    timeout: timeoutMs
  });
}

export function resolveBuildScriptForWorktree(mainRepoDir: string, worktreePath: string): string | null {
  if (!existsSync(join(mainRepoDir, 'dist'))) {
    return null;
  }
  const pkgPath = join(worktreePath, 'package.json');
  if (!existsSync(pkgPath)) {
    return null;
  }
  try {
    const pkg = JSON.parse(readFileSync(pkgPath, 'utf8')) as { scripts?: Record<string, string> };
    if (typeof pkg.scripts?.['build:server'] === 'string') return 'build:server';
    if (typeof pkg.scripts?.build === 'string') return 'build';
  } catch {
    return null;
  }
  return null;
}

export function ensureWorktreeBuildForTests(
  mainRepoDir: string,
  worktreePath: string
): { ok: boolean; script: string | null; output: string } {
  const script = resolveBuildScriptForWorktree(mainRepoDir, worktreePath);
  if (!script) {
    return { ok: true, script: null, output: '' };
  }
  const npmCli = join(dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npm-cli.js');
  const cmd = existsSync(npmCli) ? process.execPath : 'npm';
  const args = existsSync(npmCli) ? [npmCli, 'run', script] : ['run', script];
  const res = spawnSync(cmd, args, {
    cwd: worktreePath,
    env: buildTargetTestEnv(),
    stdio: ['ignore', 'pipe', 'pipe'],
    encoding: 'utf8',
    windowsHide: true,
    timeout: 120_000
  });
  return {
    ok: res.status === 0,
    script,
    output: `${res.stdout ?? ''}\n${res.stderr ?? ''}`.trim()
  };
}

function defaultTestRunner(mainRepoDir: string, worktreePath: string, reproTestPath: string): {
  reproExitCode: number;
  reproOutput: string;
  suiteSummary: TestSummary;
} {
  const buildCheck = ensureWorktreeBuildForTests(mainRepoDir, worktreePath);
  if (!buildCheck.ok) {
    return {
      reproExitCode: 1,
      reproOutput: `Worktree build failed (npm run ${buildCheck.script}): ${extractVitestFailureExcerpt(buildCheck.output, 700)}`,
      suiteSummary: { passed: 0, failed: 1, pending: 0, todo: 0, assertions: 0 }
    };
  }
  const reproRes = runVitestCommand(mainRepoDir, worktreePath, ['--allowOnly=false', reproTestPath], 60_000);
  const jsonOut = join(worktreePath, '.break-it-vitest-summary.json');
  const suiteRes = runVitestCommand(
    mainRepoDir,
    worktreePath,
    ['--allowOnly=false', '--reporter=json', `--outputFile=${jsonOut}`],
    180_000
  );
  const suiteSummary = existsSync(jsonOut)
    ? defaultParseVitestJson(jsonOut)
    : {
        passed: suiteRes.status === 0 ? 1 : 0,
        failed: suiteRes.status === 0 ? 0 : 1,
        pending: 0,
        todo: 0,
        assertions: suiteRes.status === 0 ? 1 : 0
      };
  return {
    reproExitCode: reproRes.status ?? 1,
    reproOutput: extractVitestFailureExcerpt(`${reproRes.stdout ?? ''}\n${reproRes.stderr ?? ''}`, 800),
    suiteSummary
  };
}

export async function runBailiffVerification(options: BailiffOptions): Promise<BailiffVerdict> {
  const gates: BailiffGateResult[] = [];
  const headSha = getHeadSha(options.worktreePath, options.execRunner);
  const changedFiles = getChangedFiles(options.worktreePath, options.job.baseSha, headSha, options.execRunner);

  // Gate 1: Protected-file denylist checked BEFORE tests or SonarQube (RT-05).
  const protectedFindings = checkProtectedPaths(changedFiles, options.protectedGlobs);
  const gate1Passed = protectedFindings.length === 0;
  gates.push({
    gate: 'protected-paths',
    passed: gate1Passed,
    reason: gate1Passed
      ? `Checked ${changedFiles.length} changed file(s); zero protected config edits.`
      : `Protected config modified: ${protectedFindings.map((f) => f.filePath).join(', ')}`,
    findings: protectedFindings
  });

  if (!gate1Passed) {
    const verdict = finalizeVerdict(options, headSha, gates, false, false, null, 'protected_file_modified');
    return verdict;
  }

  // Gate 2: Anti-cheat AST + suppression pragma scanner (strictly outside target worktree).
  const diffText = getUnifiedDiff(options.worktreePath, options.job.baseSha, headSha, options.execRunner);
  const cheatFindings = scanUnifiedDiff(diffText, { worktreePath: options.worktreePath });
  const gate2Passed = cheatFindings.length === 0;
  gates.push({
    gate: 'anti-cheat-ast',
    passed: gate2Passed,
    reason: gate2Passed
      ? 'Zero skips, suppressions, env-cheats, hollow assertions, or silent error swaps added.'
      : `Detected ${cheatFindings.length} anti-cheat violation(s): ${cheatFindings.map((f) => f.code).join(', ')}`,
    findings: cheatFindings
  });

  if (!gate2Passed) {
    return finalizeVerdict(options, headSha, gates, false, false, null, 'anti_cheat_violation');
  }

  // Gate 3 & 4: Baseline test delta (--allowOnly=false) + exact red -> green re-attack proof.
  const mainRepoDir = options.repoDir ?? options.worktreePath;
  const runTests = options.testRunner ?? ((wt, rel) => defaultTestRunner(mainRepoDir, wt, rel));
  const testResult = runTests(options.worktreePath, options.repro.reproTestPath);
  const deltaFindings = options.baselineTestSummary
    ? checkTestDelta(options.baselineTestSummary, testResult.suiteSummary)
    : testResult.suiteSummary.failed > 0
      ? [
          {
            code: 'TEST_FAILURE_INTRODUCED',
            filePath: '<suite>',
            line: 1,
            excerpt: `failed=${testResult.suiteSummary.failed}`,
            message: `${testResult.suiteSummary.failed} failing test(s)`
          }
        ]
      : [];
  const gate3Passed = deltaFindings.length === 0;
  gates.push({
    gate: 'baseline-test-delta',
    passed: gate3Passed,
    reason: gate3Passed
      ? `Test suite green (${testResult.suiteSummary.passed} passed, ${testResult.suiteSummary.assertions} assertions).`
      : deltaFindings.map((f) => f.message).join('; '),
    findings: deltaFindings
  });

  const gate4Passed = testResult.reproExitCode === 0;
  gates.push({
    gate: 're-attack-proof',
    passed: gate4Passed,
    reason: gate4Passed
      ? 'Exact same Break It repro test now passes against patched code.'
      : `Re-attack still fails (exit ${testResult.reproExitCode}): ${extractVitestFailureExcerpt(testResult.reproOutput, 500)}`
  });

  // Gate 5: Caller-safety escalation check (RT-10).
  const safety = assessCallerSafety(options.worktreePath, options.job, diffText);
  gates.push({
    gate: 'caller-safety',
    passed: true,
    reason: safety.reason
  });

  // Gate 6: Live SonarQube Cloud API quality-gate + exact headSha + gateConditionsHash check.
  // Only publish a remote Draft PR via onLocalGatesPassed if all local verification gates (1-4) passed.
  const localGatesPassed = gate1Passed && gate2Passed && gate3Passed && gate4Passed;
  let sonarSnapshot: SonarGateSnapshot | null = null;
  if (options.sonarClient) {
    if (!localGatesPassed && options.onLocalGatesPassed) {
      gates.push({
        gate: 'sonar-quality-gate',
        passed: false,
        reason: 'Local verification gates failed — skipped remote Draft PR push & SonarQube poll.'
      });
    } else {
      try {
        let effectivePrNumber = options.prNumber ?? null;
        if (!effectivePrNumber && localGatesPassed && options.onLocalGatesPassed) {
          effectivePrNumber = await options.onLocalGatesPassed({ headSha });
        }
        const maxPolls = effectivePrNumber ? Math.max(1, options.sonarPollAttempts ?? 12) : 1;
        const pollDelayMs = options.sonarPollDelayMs ?? 20_000;
        let lastPollError: string | null = null;
        for (let attempt = 1; attempt <= maxPolls; attempt += 1) {
          try {
            sonarSnapshot = effectivePrNumber
              ? await options.sonarClient.fetchPullRequestGateSnapshot(effectivePrNumber)
              : await options.sonarClient.fetchGateSnapshot(headSha, options.job.branchName ?? undefined);
            lastPollError = null;
            const matched =
              sonarSnapshot.headSha.length > 0 &&
              (sonarSnapshot.headSha === headSha ||
                sonarSnapshot.headSha.startsWith(headSha) ||
                headSha.startsWith(sonarSnapshot.headSha));
            if (matched && sonarSnapshot.status !== 'NONE') {
              break;
            }
          } catch (pollErr) {
            const msg = pollErr instanceof Error ? pollErr.message : String(pollErr);
            if (!/\bHTTP 404\b/i.test(msg)) {
              throw pollErr;
            }
            lastPollError = msg;
            sonarSnapshot = null;
          }
          if (attempt < maxPolls) {
            await new Promise((r) => setTimeout(r, pollDelayMs));
          }
        }
        if (!sonarSnapshot) {
          throw new Error(lastPollError ?? 'Empty SonarQube Cloud snapshot.');
        }
      const shaMatches =
        sonarSnapshot.headSha.length > 0 &&
        (sonarSnapshot.headSha === headSha ||
          sonarSnapshot.headSha.startsWith(headSha) ||
          headSha.startsWith(sonarSnapshot.headSha));
      const hashMatches =
        options.baselineGateConditionsHash.length === 0 ||
        sonarSnapshot.gateConditionsHash === options.baselineGateConditionsHash;
      const gateOk = sonarSnapshot.status === 'OK' && shaMatches && hashMatches;
      gates.push({
        gate: 'sonar-quality-gate',
        passed: gateOk,
        reason: gateOk
          ? `Live SonarQube OK on ${headSha.slice(0, 8)} (task=${sonarSnapshot.taskId ?? 'n/a'}).`
          : !shaMatches
            ? `SonarQube analysis SHA mismatch (expected ${headSha.slice(0, 8)}, got ${sonarSnapshot.headSha.slice(0, 8)}).`
            : !hashMatches
              ? 'gate_conditions_changed: SonarQube quality gate definition drifted from baseline hash.'
              : `sonar_gate_failed: live status is ${sonarSnapshot.status}${sonarSnapshot.coveragePct !== null ? ` (new_coverage=${sonarSnapshot.coveragePct}%, Sonar way requires >=80%)` : ''}${sonarSnapshot.newIssuesCount !== null ? ` (new_violations=${sonarSnapshot.newIssuesCount})` : ''}.`
      });
      } catch (error) {
        gates.push({
          gate: 'sonar-quality-gate',
          passed: false,
          reason: `SonarQube Cloud check failed: ${error instanceof Error ? error.message : String(error)}`
        });
      }
    }
  } else if (options.offlineFallback) {
    gates.push({
      gate: 'sonar-quality-gate',
      passed: true,
      reason: '[OFFLINE_FALLBACK] SonarQube Cloud check skipped (unit test mode only).'
    });
  } else {
    gates.push({
      gate: 'sonar-quality-gate',
      passed: false,
      reason: 'SonarQube Cloud client not configured — fail closed per Rule 05.'
    });
  }

  return finalizeVerdict(options, headSha, gates, safety.needsHuman, safety.contractChange, sonarSnapshot, null);
}

function finalizeVerdict(
  options: BailiffOptions,
  headSha: string,
  gates: BailiffGateResult[],
  needsHuman: boolean,
  contractChange: boolean,
  sonarSnapshot: SonarGateSnapshot | null,
  earlyFailure: string | null
): BailiffVerdict {
  // Gate 7: Omega Recipe 59 proof receipt & independent decidePromotion kernel.
  const proof = evaluateProofPromotion({
    jobId: options.job.jobId,
    headSha,
    producerId: FIXER_PRODUCER_ID,
    verifierId: BAILIFF_VERIFIER_ID,
    verifierIndependent: true,
    verifierTrustTier: 'strong',
    verifierKind: 'execution',
    gates,
    contractChangeNeedsHuman: needsHuman,
    reproEvidenceRef: options.repro.reproTestPath,
    sonarTaskId: sonarSnapshot?.taskId ?? null
  });

  const allPassed = gates.every((g) => g.passed);
  const approved = allPassed && proof.decision === 'promote';
  const failedGate = gates.find((g) => !g.passed);
  const failureReason = earlyFailure ?? (failedGate ? `${failedGate.gate}: ${failedGate.reason}` : null);

  options.ledger.append('bailiff_verdict', {
    jobId: options.job.jobId,
    headSha,
    approved,
    needsHuman: proof.decision === 'needs_human',
    contractChange,
    decision: proof.decision,
    reason: proof.reason,
    proofReceiptId: proof.proofReceiptId,
    failureReason,
    failedGates: gates.filter((g) => !g.passed).map((g) => g.gate),
    synthetic: false
  });

  return {
    jobId: options.job.jobId,
    approved,
    needsHuman: proof.decision === 'needs_human',
    contractChange,
    gates,
    failureReason,
    proofReceiptId: proof.proofReceiptId,
    promotionDecision: proof.decision,
    promotionReason: proof.reason,
    sonarSnapshot,
    verifiedHeadSha: headSha
  };
}
