import { HashChainedLedger, verifyLedgerChain } from '../logging/ledger.js';
import { BreakItStore } from '../state/store.js';

export interface PatrolShiftConfig {
  runId: string;
  epochs: number;
  epochIntervalMs: number;
  maxTirionCallsPerEpoch: number;
  maxTirionCallsPerShift: number;
  store: BreakItStore;
  ledger: HashChainedLedger;
  executeEpoch: (ctx: {
    epochIndex: number;
    epochKey: string;
    remainingShiftBudget: number;
    maxForEpoch: number;
  }) => Promise<{ tirionCalls: number; outcome: 'succeeded' | 'failed' | 'idle_patrol'; summary: string }>;
  sleepFn?: (ms: number) => Promise<void>;
  nowFn?: () => number;
}

export interface PatrolShiftSummary {
  runId: string;
  epochsCompleted: number;
  tirionCallsUsed: number;
  totalActiveMs: number;
  totalIdleMs: number;
  chainValid: boolean;
}

async function defaultSleep(ms: number): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

export function buildEpochKey(scheduleId: string, runId: string, epochIndex: number): string {
  return `${scheduleId}::${runId}::epoch-${String(epochIndex).padStart(2, '0')}`;
}

export async function runPatrolShift(config: PatrolShiftConfig): Promise<PatrolShiftSummary> {
  const sleep = config.sleepFn ?? defaultSleep;
  const now = config.nowFn ?? (() => Date.now());
  const existingEpochs = new Map(
    config.store.listPatrolEpochs(config.runId).map((e) => [e.epochKey, e])
  );

  let tirionCallsUsed = config.store.getRun(config.runId)?.tirionCallsUsed ?? 0;
  let epochsCompleted = 0;
  let totalActiveMs = 0;
  let totalIdleMs = 0;

  for (let epochIndex = 0; epochIndex < config.epochs; epochIndex += 1) {
    const epochKey = buildEpochKey('break-it-nightly', config.runId, epochIndex);
    const existing = existingEpochs.get(epochKey);
    if (existing && (existing.outcome === 'succeeded' || existing.outcome === 'idle_patrol')) {
      epochsCompleted += 1;
      totalActiveMs += existing.activeMs;
      totalIdleMs += existing.idleMs;
      config.ledger.append('epoch_skipped_completed', {
        runId: config.runId,
        epochIndex,
        epochKey
      });
      continue;
    }

    const startMs = now();
    const startedAtUtc = new Date(startMs).toISOString();
    const remainingShiftBudget = Math.max(0, config.maxTirionCallsPerShift - tirionCallsUsed);
    const maxForEpoch = Math.min(config.maxTirionCallsPerEpoch, remainingShiftBudget);

    // Re-verify decisions ledger chain at the start of every epoch.
    const chainCheck = verifyLedgerChain(config.ledger.getPath());
    if (!chainCheck.valid) {
      config.ledger.append('ledger_integrity_alert', {
        runId: config.runId,
        epochIndex,
        reason: chainCheck.reason
      });
    }

    config.ledger.append('epoch_started', {
      runId: config.runId,
      epochIndex,
      epochKey,
      maxForEpoch,
      remainingShiftBudget
    });

    const result = await config.executeEpoch({
      epochIndex,
      epochKey,
      remainingShiftBudget,
      maxForEpoch
    });

    const endMs = now();
    const activeMs = Math.max(0, endMs - startMs);
    tirionCallsUsed += result.tirionCalls;
    totalActiveMs += activeMs;

    const isLastEpoch = epochIndex === config.epochs - 1;
    const targetIdleMs = isLastEpoch ? 0 : Math.max(0, config.epochIntervalMs - activeMs);
    const nextDueUtc = isLastEpoch ? null : new Date(endMs + targetIdleMs).toISOString();

    config.store.upsertPatrolEpoch({
      epochKey,
      runId: config.runId,
      epochIndex,
      startedAtUtc,
      endedAtUtc: new Date(endMs).toISOString(),
      nextDueUtc,
      activeMs,
      idleMs: targetIdleMs,
      outcome: result.outcome
    });

    config.ledger.append('epoch_finished', {
      runId: config.runId,
      epochIndex,
      epochKey,
      outcome: result.outcome,
      tirionCalls: result.tirionCalls,
      activeMs,
      summary: result.summary
    });

    epochsCompleted += 1;

    // Honest idle logging (RT-14): NEVER emit fake "thinking" sleep messages.
    if (!isLastEpoch && targetIdleMs > 0 && nextDueUtc) {
      config.ledger.append('scheduler_idle_until_epoch', {
        runId: config.runId,
        epochIndex,
        nextDueUtc,
        idleMs: targetIdleMs
      });
      await sleep(targetIdleMs);
      totalIdleMs += targetIdleMs;
    }
  }

  const finalCheck = verifyLedgerChain(config.ledger.getPath());
  config.store.finishRun(config.runId, {
    finishedAtUtc: new Date(now()).toISOString(),
    tirionCallsUsed,
    ledgerLineCount: finalCheck.anchor.lineCount,
    ledgerTailSha256: finalCheck.anchor.tailSha256
  });

  return {
    runId: config.runId,
    epochsCompleted,
    tirionCallsUsed,
    totalActiveMs,
    totalIdleMs,
    chainValid: finalCheck.valid
  };
}
