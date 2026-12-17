import { join } from 'node:path';
import type { JobRecord, ReproEvidence, SuspectTicket, TirionRunResult } from '../types.js';
import {
  commitWorktreeChangesIfDirty,
  ensureIsolatedWorktree,
  getHeadSha,
  type ExecRunner
} from '../state/git-reconcile.js';
import { buildFixerPrompt, runTirionHeadless, type TirionRunnerOptions } from '../runtime/tirion-runner.js';
import { extractTargetCodeSlice } from './breaker.js';

export interface FixerRunInput {
  repoDir: string;
  stateDir: string;
  job: JobRecord;
  ticket: SuspectTicket;
  repro: ReproEvidence;
  vortexActive: boolean;
  priorFailureReason?: string | null;
  timeoutSec?: number;
  execRunner?: ExecRunner;
  tirionRunner?: (options: TirionRunnerOptions) => Promise<TirionRunResult>;
  onPid?: (pid: number) => void;
}

export interface PatchAttemptResult {
  worktreePath: string;
  branchName: string;
  headSha: string;
  tirion: TirionRunResult;
}

export async function runFixerAttempt(input: FixerRunInput): Promise<PatchAttemptResult> {
  const { worktreePath, branchName } = ensureIsolatedWorktree(
    input.repoDir,
    input.job.jobId,
    input.job.baseSha,
    input.execRunner
  );

  const codeSlice = extractTargetCodeSlice(worktreePath, input.ticket.filePath, input.ticket.line, 40);
  const prompt = buildFixerPrompt({
    jobId: input.job.jobId,
    pack: input.ticket.pack,
    filePath: input.ticket.filePath,
    line: input.ticket.line,
    symbolName: input.ticket.symbolName,
    attackVector: input.ticket.attackVector,
    expectedContract: input.ticket.expectedContract,
    snippet: input.ticket.snippet,
    reproSummary: input.repro.observedOutcome,
    reproTestPath: input.repro.reproTestPath,
    codeSlice,
    priorFailureReason: input.priorFailureReason
  });

  const runner = input.tirionRunner ?? runTirionHeadless;
  const tirion = await runner({
    worktreePath,
    prompt,
    sessionStorePath: join(input.stateDir, '.omega', 'subagent-sessions.json'),
    resumeSessionId: input.job.attempt <= 1 ? input.job.sessionId : undefined,
    vortexActive: input.vortexActive,
    timeoutSec: input.timeoutSec ?? 300,
    onPid: input.onPid
  });

  // Persist Tirion's edits on the isolated branch if Tirion left the working tree dirty without committing.
  commitWorktreeChangesIfDirty(
    worktreePath,
    `fix(${input.ticket.pack}): candidate patch for ${input.job.jobId} (attempt ${input.job.attempt})`,
    input.execRunner
  );

  const headSha = getHeadSha(worktreePath, input.execRunner);
  return {
    worktreePath,
    branchName,
    headSha,
    tirion
  };
}
