import {
  createGroundTruthContract,
  createGroundTruthReceipt,
  createOmegaEvidenceProofReceipt,
  createTrajectDB,
  decidePromotion,
  type GroundTruthCheckInput,
  type GroundTruthReceipt,
  type GroundTruthVerifier
} from '@future-agi/omega-core';
import type { BailiffGateResult, ReproEvidence } from '../types.js';

export interface ProofEvaluationInput {
  jobId: string;
  headSha: string;
  producerId: string;
  verifierId: string;
  verifierIndependent: boolean;
  verifierTrustTier?: 'strong' | 'medium' | 'weak';
  verifierKind?: 'execution' | 'static_analysis' | 'model_judge' | 'human_review';
  gates: readonly BailiffGateResult[];
  contractChangeNeedsHuman: boolean;
  reproEvidenceRef?: string;
  sonarTaskId?: string | null;
}

export interface ProofEvaluationOutput {
  proofReceiptId: string;
  proofReceiptJson: Record<string, unknown>;
  decision: 'promote' | 'reject' | 'needs_human';
  reason: string;
  reasonCodes: readonly string[];
}

export function evaluateProofPromotion(input: ProofEvaluationInput): ProofEvaluationOutput {
  const contract = createGroundTruthContract({
    subjectKind: 'code',
    requiredTrustTier: 'strong',
    allowedOracleKinds: ['execution', 'static_analysis', 'human_review']
  });

  const evidenceChecks = input.gates.map((gate) => ({
    id: gate.gate,
    status: gate.passed ? ('passed' as const) : ('failed' as const),
    assertions: [gate.reason]
  }));

  // Recipe 59 rule: omit explicit `status` so Omega auto-aggregates from check verdicts.
  const proofReceipt = createOmegaEvidenceProofReceipt({
    surface: 'break-it-bailiff-gate',
    subject: {
      kind: 'code',
      id: input.jobId,
      ref: input.headSha
    },
    checks: evidenceChecks,
    evidenceRefs: {
      ...(input.reproEvidenceRef ? { repro: [input.reproEvidenceRef] } : {}),
      ...(input.sonarTaskId ? { sonar: [input.sonarTaskId] } : {})
    }
  });

  const verifier: GroundTruthVerifier = {
    id: input.verifierId,
    kind: input.verifierKind ?? 'execution',
    trustTier: input.verifierTrustTier ?? 'strong',
    independent: input.verifierIndependent
  };

  const gtChecks: GroundTruthCheckInput[] = input.gates.map((gate) => ({
    id: gate.gate,
    status: gate.passed ? ('passed' as const) : ('failed' as const),
    assertions: [gate.reason],
    oracleKind: gate.gate.includes('sonar') ? 'static_analysis' : 'execution',
    trustTier: input.verifierTrustTier ?? 'strong'
  }));

  let receiptList: GroundTruthReceipt[] = [];
  try {
    const gtReceipt = createGroundTruthReceipt({
      subject: {
        kind: 'code',
        id: input.jobId,
        ref: input.headSha
      },
      verifier,
      checks: gtChecks
    });
    receiptList = [gtReceipt];
  } catch {
    receiptList = [];
  }

  const decisionRecord = decidePromotion({
    subject: {
      kind: 'code',
      id: input.jobId,
      ref: input.headSha
    },
    producer: {
      id: input.producerId,
      kind: 'agent'
    },
    contract,
    receipts: receiptList,
    proofReceiptRefs: [proofReceipt.surface]
  });

  const rawDecision = decisionRecord.decision;
  let mapped: 'promote' | 'reject' | 'needs_human' =
    rawDecision === 'promote' ? 'promote' : rawDecision === 'needs_human' ? 'needs_human' : 'reject';
  if (mapped === 'promote' && input.contractChangeNeedsHuman) {
    mapped = 'needs_human';
  }

  const policyMeta = (decisionRecord.metadata?.promotionPolicy ?? {}) as {
    reasonCodes?: string[];
  };
  const reasonCodes = Array.isArray(policyMeta.reasonCodes) ? policyMeta.reasonCodes : [];

  const proofReceiptId = `opr-${input.jobId.replace(/[^a-z0-9]/gi, '').slice(0, 8)}-${input.headSha.slice(0, 8)}`;

  return {
    proofReceiptId,
    proofReceiptJson: proofReceipt as unknown as Record<string, unknown>,
    decision: mapped,
    reason:
      mapped === 'needs_human' && input.contractChangeNeedsHuman
        ? 'Public export contract changed — routed to awaiting_human for maintainer review.'
        : decisionRecord.reason,
    reasonCodes
  };
}

export function exportTrajectRegressionEval(input: {
  runId: string;
  jobId: string;
  pack: string;
  filePath: string;
  repro: ReproEvidence;
  fixedOutcome: string;
}): Record<string, unknown> {
  // Recipe 80: TrajectDB compiles a PII-scrubbed deterministic regression eval case.
  const tdb = createTrajectDB();
  const traj = tdb.beginTrajectory({
    runId: input.runId,
    agentId: 'break-it-breaker',
    orgId: 'local',
    tenantId: 'local',
    surface: 'cli',
    promptPrefix: `break-it:${input.pack}:${input.filePath}`
  });

  tdb.recordStep(traj.trajectoryId, {
    action: {
      kind: 'tool',
      name: `attack:${input.pack}`,
      args: { jobId: input.jobId, filePath: input.filePath, faultKind: input.repro.faultKind }
    },
    cowStateSnapshot: {
      jobId: input.jobId,
      stage: 'reproduced',
      status: input.repro.status
    },
    outcome: {
      ok: false,
      reward: 0,
      latencyMs: input.repro.durationMs,
      error: input.repro.observedOutcome.slice(0, 200)
    }
  });

  tdb.recordStep(traj.trajectoryId, {
    action: {
      kind: 'tool',
      name: 'bailiff:re-attack',
      args: { jobId: input.jobId }
    },
    cowStateSnapshot: {
      jobId: input.jobId,
      stage: 'verified',
      fixedOutcome: input.fixedOutcome.slice(0, 200)
    },
    outcome: {
      ok: true,
      reward: 1,
      latencyMs: input.repro.durationMs
    }
  });

  tdb.finishTrajectory(traj.trajectoryId, 'succeeded');
  const evalCase = tdb.compileEvalCase(traj.trajectoryId);
  return evalCase as unknown as Record<string, unknown>;
}
