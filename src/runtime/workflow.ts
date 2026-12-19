import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { validateAgentWorkflow, type AgentWorkflow } from '@future-agi/omega-core';
import type {
  BailiffVerdict,
  JobRecord,
  ReproEvidence,
  SuspectTicket,
  TestSummary,
  TirionRunResult
} from '../types.js';
import type { SonarCloudClient } from './sonar-client.js';
import type { ExecRunner } from '../state/git-reconcile.js';
import {
  checkRemoteBranchExists,
  createDraftPullRequest,
  ensureIsolatedWorktree,
  findExistingPullRequest,
  pushBranch
} from '../state/git-reconcile.js';
import type { TirionRunnerOptions } from './tirion-runner.js';
import { HashChainedLedger } from '../logging/ledger.js';
import { BreakItStore } from '../state/store.js';
import { runVitestRepro, synthesizeTargetedReproWithTirion } from '../actors/breaker.js';
import { runFixerAttempt } from '../actors/fixer.js';
import { runBailiffVerification } from '../actors/bailiff.js';
import { exportTrajectRegressionEval } from '../verifier/proof-kernel.js';

export const BREAK_IT_WORKFLOW_GRAPH: AgentWorkflow = {
  id: 'break-it-overnight-pipeline',
  name: 'Break It Overnight Adversarial Patch Pipeline',
  version: '1.0.0',
  entryNodeIds: ['input'],
  outputNodeId: 'clerk',
  nodes: [
    { id: 'input', kind: 'input', label: 'Target Suspect Ticket' },
    { id: 'breaker', kind: 'tool', label: 'Breaker (4 Picky-Judge Attack Packs)' },
    { id: 'fixer', kind: 'agent', label: 'Fixer (Tirion Headless via Omega R52)' },
    { id: 'bailiff', kind: 'tool', label: 'Bailiff (7-Gate Verifier + Omega R59)' },
    { id: 'clerk', kind: 'output', label: 'Verified Ready / Awaiting Human / Quarantined' }
  ],
  edges: [
    { id: 'e1', source: 'input', target: 'breaker', kind: 'next' },
    { id: 'e2', source: 'breaker', target: 'fixer', kind: 'next' },
    { id: 'e3', source: 'fixer', target: 'bailiff', kind: 'next' },
    { id: 'e4', source: 'bailiff', target: 'clerk', kind: 'next' }
  ]
};

export function validateBreakItWorkflowGraph(): { ok: boolean; issues: string[] } {
  const issues = validateAgentWorkflow(BREAK_IT_WORKFLOW_GRAPH);
  return {
    ok: issues.length === 0,
    issues: issues.map((issue) => `${issue.path ?? 'workflow'}: ${issue.message}`)
  };
}

export interface JobWorkflowOptions {
  store: BreakItStore;
  ledger: HashChainedLedger;
  repoDir: string;
  repoSlug?: string;
  stateDir: string;
  artifactsDir?: string;
  job: JobRecord;
  ticket: SuspectTicket;
  baselineTestSummary: TestSummary | null;
  baselineGateConditionsHash: string;
  sonarClient: SonarCloudClient | null;
  vortexActive: boolean;
  offlineFallback?: boolean;
  useTargetedRepro?: boolean;
  autoDraftPrForSonar?: boolean;
  sonarPollDelayMs?: number;
  execRunner?: ExecRunner;
  reproRunner?: (repoDir: string, ticket: SuspectTicket) => ReproEvidence;
  tirionRunner?: (options: TirionRunnerOptions) => Promise<TirionRunResult>;
  testRunner?: (worktreePath: string, reproTestPath: string) => {
    reproExitCode: number;
    reproOutput: string;
    suiteSummary: TestSummary;
  };
  onLog?: (msg: string) => void;
  onPid?: (pid: number) => void;
  onPauseAfterStep?: (stepIndex: number) => void;
}

export interface JobWorkflowOutcome {
  job: JobRecord;
  skippedSteps: string[];
  executedSteps: string[];
  repro: ReproEvidence | null;
  verdict: BailiffVerdict | null;
  tirionCalls: number;
}

export async function runCrashSafeJobWorkflow(options: JobWorkflowOptions): Promise<JobWorkflowOutcome> {
  const log = options.onLog ?? (() => undefined);
  const checkpoints = new Map(
    options.store.getCheckpoints(options.job.jobId).map((cp) => [cp.stepIndex, cp])
  );
  const skippedSteps: string[] = [];
  const executedSteps: string[] = [];
  let tirionCalls = 0;

  let currentJob = options.store.getJob(options.job.jobId) ?? options.job;

  // Step 1: Discover / Ticket checkpoint (always idempotent)
  if (checkpoints.has(1)) {
    skippedSteps.push('discover');
  } else {
    options.store.saveCheckpoint(currentJob.jobId, 1, 'discover', JSON.stringify(options.ticket));
    executedSteps.push('discover');
  }
  options.onPauseAfterStep?.(1);

  if (options.ticket.benignSkipReason) {
    currentJob = options.store.updateJob(currentJob.jobId, {
      state: 'benign_skip',
      skipOrRejectReason: options.ticket.benignSkipReason
    });
    return { job: currentJob, skippedSteps, executedSteps, repro: null, verdict: null, tirionCalls: 0 };
  }

  // Step 2: Reproducer fault attack checkpoint
  let repro: ReproEvidence;
  if (checkpoints.has(2)) {
    repro = JSON.parse(checkpoints.get(2)!.payloadJson) as ReproEvidence;
    skippedSteps.push('breaker-repro');
    log(`Skipping completed step [breaker-repro] for ${currentJob.jobId}`);
  } else {
    if (options.useTargetedRepro && !options.reproRunner) {
      const { worktreePath } = ensureIsolatedWorktree(
        options.repoDir,
        currentJob.jobId,
        currentJob.baseSha,
        options.execRunner
      );
      log(`Synthesizing targeted repro for ${currentJob.jobId} (${options.ticket.pack} ${options.ticket.filePath}:${options.ticket.line})`);
      const synth = await synthesizeTargetedReproWithTirion({
        worktreePath,
        stateDir: options.stateDir,
        ticket: options.ticket,
        vortexActive: options.vortexActive,
        tirionRunner: options.tirionRunner
      });
      tirionCalls += synth.attempts;
      options.store.incrementTirionCalls(currentJob.runId, synth.attempts, synth.attempts * 3);
      repro = synth.source
        ? runVitestRepro(worktreePath, options.ticket, 25_000, synth.source, options.repoDir)
        : {
            jobId: options.ticket.jobId,
            pack: options.ticket.pack,
            status: 'not_reproducible',
            reproTestPath: '',
            reproCommand: '',
            faultKind: options.ticket.attackVector,
            observedOutcome: 'Targeted repro synthesis returned no runnable test block.',
            exitCode: 1,
            durationMs: 0,
            reason: 'Targeted repro synthesis returned no runnable Vitest block — skipping false fallback.'
          };
    } else {
      const runRepro = options.reproRunner ?? runVitestRepro;
      repro = runRepro(options.repoDir, options.ticket);
    }
    options.store.saveCheckpoint(currentJob.jobId, 2, 'breaker-repro', JSON.stringify(repro));
    executedSteps.push('breaker-repro');
    options.ledger.append('breaker_repro', {
      jobId: currentJob.jobId,
      pack: options.ticket.pack,
      status: repro.status,
      durationMs: repro.durationMs,
      reproTestPath: repro.reproTestPath
    });
  }
  options.onPauseAfterStep?.(2);

  if (repro.status !== 'proven_bug') {
    currentJob = options.store.updateJob(currentJob.jobId, {
      state: 'benign_skip',
      reproEvidenceJson: JSON.stringify(repro),
      skipOrRejectReason: repro.reason
    });
    return { job: currentJob, skippedSteps, executedSteps, repro, verdict: null, tirionCalls };
  }

  currentJob = options.store.updateJob(currentJob.jobId, {
    state: 'proven_bug',
    reproEvidenceJson: JSON.stringify(repro)
  });

  // Steps 3 & 4: Bounded Fixer <-> Bailiff loop (maxAttempts = 2)
  let verdict: BailiffVerdict | null = null;
  let lastFailureReason: string | null = currentJob.skipOrRejectReason;

  while (currentJob.attempt < currentJob.maxAttempts) {
    const attemptNumber = currentJob.attempt + 1;
    let worktreePath: string;
    let branchName: string;
    let headSha: string;

    if (attemptNumber === 1 && checkpoints.has(3)) {
      const savedPatch = JSON.parse(checkpoints.get(3)!.payloadJson) as {
        worktreePath: string;
        branchName: string;
        headSha: string;
      };
      worktreePath = savedPatch.worktreePath;
      branchName = savedPatch.branchName;
      headSha = savedPatch.headSha;
      skippedSteps.push('fixer-tirion');
      log(`Skipping completed step [fixer-tirion] for ${currentJob.jobId}`);
    } else {
      log(`Running step [fixer-tirion] attempt ${attemptNumber}/${currentJob.maxAttempts} for ${currentJob.jobId}`);
      currentJob = options.store.updateJob(currentJob.jobId, {
        state: 'patching',
        attempt: attemptNumber
      });
      const patch = await runFixerAttempt({
        repoDir: options.repoDir,
        stateDir: options.stateDir,
        job: currentJob,
        ticket: options.ticket,
        repro,
        vortexActive: options.vortexActive,
        priorFailureReason: lastFailureReason,
        execRunner: options.execRunner,
        tirionRunner: options.tirionRunner,
        onPid: options.onPid
      });
      tirionCalls += patch.tirion.attempts;
      options.store.incrementTirionCalls(currentJob.runId, patch.tirion.attempts, patch.tirion.attempts * 6);
      worktreePath = patch.worktreePath;
      branchName = patch.branchName;
      headSha = patch.headSha;
      currentJob = options.store.updateJob(currentJob.jobId, {
        state: 'patched',
        branchName,
        headSha,
        sessionId: patch.tirion.sessionId
      });
      options.store.saveCheckpoint(
        currentJob.jobId,
        3,
        'fixer-tirion',
        JSON.stringify({ worktreePath, branchName, headSha, exitCode: patch.tirion.exitCode })
      );
      executedSteps.push(`fixer-tirion#${attemptNumber}`);
      options.ledger.append('fixer_attempt', {
        jobId: currentJob.jobId,
        attempt: attemptNumber,
        branchName,
        headSha,
        exitCode: patch.tirion.exitCode,
        sessionId: patch.tirion.sessionId,
        outcome: patch.tirion.outcome
      });
    }
    options.onPauseAfterStep?.(3);

    // Step 4: Bailiff verification (always re-run when resuming past Step 3 unless Step 4 checkpointed).
    if (attemptNumber === 1 && checkpoints.has(4)) {
      verdict = JSON.parse(checkpoints.get(4)!.payloadJson) as BailiffVerdict;
      skippedSteps.push('bailiff-verify');
    } else {
      const canAutoDraftPr =
        Boolean(options.autoDraftPrForSonar) &&
        Boolean(options.sonarClient) &&
        headSha !== currentJob.baseSha &&
        branchName.startsWith('break-it/');
      const onLocalGatesPassed = canAutoDraftPr
        ? async ({ headSha: verifiedSha }: { headSha: string }): Promise<number | null> => {
            let prNumberForSonar: number | null = null;
            let openedPrUrl: string | null = currentJob.prUrl;
            try {
              const remoteSha = checkRemoteBranchExists(options.repoDir, branchName, options.execRunner);
              if (remoteSha !== verifiedSha) {
                pushBranch(worktreePath, branchName, options.execRunner);
              }
              const existingPr = findExistingPullRequest(options.repoDir, branchName, options.execRunner, options.repoSlug);
              if (existingPr) {
                prNumberForSonar = existingPr.number;
                openedPrUrl = existingPr.url;
              } else {
                const prBody = [
                  `## Break It — Overnight Draft Verification (\`${currentJob.jobId}\`)`,
                  '',
                  '> Draft PR opened on a feature branch after passing local verification gates, for live SonarQube Cloud analysis. **Never auto-merged.**',
                  `- Attack Pack: \`${options.ticket.pack}\``,
                  `- Target: \`${options.ticket.filePath}:${options.ticket.line}\` (\`${options.ticket.symbolName}\`)`,
                  `- Base -> Head SHA: \`${currentJob.baseSha.slice(0, 8)}\` -> \`${verifiedSha.slice(0, 8)}\``
                ].join('\n');
                openedPrUrl = createDraftPullRequest(
                  worktreePath,
                  {
                    branchName,
                    title: `fix(${options.ticket.pack}): ${options.ticket.symbolName} (${currentJob.jobId})`,
                    body: prBody,
                    repoSlug: options.repoSlug
                  },
                  options.execRunner
                );
                const afterPr = findExistingPullRequest(options.repoDir, branchName, options.execRunner, options.repoSlug);
                prNumberForSonar = afterPr?.number ?? null;
              }
              if (openedPrUrl) {
                currentJob = options.store.updateJob(currentJob.jobId, { prUrl: openedPrUrl });
              }
              log(`Opened/adopted Draft PR #${prNumberForSonar ?? '?'} for live SonarQube Cloud verification: ${openedPrUrl ?? 'n/a'}`);
            } catch (err) {
              log(`Draft PR push/create for SonarQube skipped: ${err instanceof Error ? err.message : String(err)}`);
            }
            return prNumberForSonar;
          }
        : undefined;
      log(`Running step [bailiff-verify] for ${currentJob.jobId} at ${headSha.slice(0, 8)}`);
      currentJob = options.store.updateJob(currentJob.jobId, { state: 'verifying' });
      verdict = await runBailiffVerification({
        worktreePath,
        repoDir: options.repoDir,
        job: currentJob,
        repro,
        baselineTestSummary: options.baselineTestSummary,
        baselineGateConditionsHash: options.baselineGateConditionsHash,
        sonarClient: options.sonarClient,
        onLocalGatesPassed,
        sonarPollDelayMs: options.sonarPollDelayMs,
        ledger: options.ledger,
        execRunner: options.execRunner,
        testRunner: options.testRunner,
        offlineFallback: options.offlineFallback
      });
      executedSteps.push(`bailiff-verify#${attemptNumber}`);
    }

    if (verdict.approved) {
      options.store.saveCheckpoint(currentJob.jobId, 4, 'bailiff-verify', JSON.stringify(verdict));
      currentJob = options.store.updateJob(currentJob.jobId, {
        state: 'verified',
        headSha: verdict.verifiedHeadSha,
        proofReceiptId: verdict.proofReceiptId,
        skipOrRejectReason: null
      });
      break;
    }

    if (verdict.needsHuman) {
      options.store.saveCheckpoint(currentJob.jobId, 4, 'bailiff-verify', JSON.stringify(verdict));
      currentJob = options.store.updateJob(currentJob.jobId, {
        state: 'awaiting_human',
        headSha: verdict.verifiedHeadSha,
        proofReceiptId: verdict.proofReceiptId,
        skipOrRejectReason: verdict.promotionReason
      });
      break;
    }

    lastFailureReason = verdict.failureReason ?? verdict.promotionReason;
    const failedGateNames = verdict.gates.filter((g) => !g.passed).map((g) => g.gate);
    const onlyFailedSonarGate =
      failedGateNames.length === 1 && failedGateNames[0] === 'sonar-quality-gate';
    const isTransientSonarUnavailability =
      onlyFailedSonarGate &&
      /(?:HTTP 404|live status is NONE|analysis SHA mismatch|Empty SonarQube Cloud snapshot|fetch failed|ETIMEDOUT|ECONNRESET)/i.test(
        lastFailureReason
      ) &&
      !/live status is ERROR|gate_conditions_changed/i.test(lastFailureReason);
    const shouldStopRetrying = attemptNumber >= currentJob.maxAttempts || isTransientSonarUnavailability;
    currentJob = options.store.updateJob(currentJob.jobId, {
      state: shouldStopRetrying ? 'quarantined' : 'rejected',
      skipOrRejectReason: lastFailureReason
    });
    if (shouldStopRetrying) {
      options.store.saveCheckpoint(currentJob.jobId, 4, 'bailiff-verify', JSON.stringify(verdict));
      break;
    }
  }

  // Step 5: Optional Omega Recipe 80 TrajectDB deterministic regression eval export.
  if (verdict && (verdict.approved || verdict.needsHuman) && options.artifactsDir && !checkpoints.has(5)) {
    const evalCase = exportTrajectRegressionEval({
      runId: currentJob.runId,
      jobId: currentJob.jobId,
      pack: options.ticket.pack,
      filePath: options.ticket.filePath,
      repro,
      fixedOutcome: verdict.promotionReason
    });
    const evalDir = join(options.artifactsDir, 'traject-evals');
    mkdirSync(evalDir, { recursive: true });
    writeFileSync(join(evalDir, `${currentJob.jobId}.eval.json`), `${JSON.stringify(evalCase, null, 2)}\n`, 'utf8');
    options.store.saveCheckpoint(currentJob.jobId, 5, 'trajectdb-eval', JSON.stringify({ exported: true }));
    executedSteps.push('trajectdb-eval');
  }

  return { job: currentJob, skippedSteps, executedSteps, repro, verdict, tirionCalls };
}
