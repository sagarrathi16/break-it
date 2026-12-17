export type AttackPack =
  | 'bad-input'
  | 'silent-failure'
  | 'double-call-race'
  | 'partial-failure-boundary';

export type JobState =
  | 'discovered'
  | 'benign_skip'
  | 'proven_bug'
  | 'patching'
  | 'patched'
  | 'verifying'
  | 'rejected'
  | 'quarantined'
  | 'awaiting_human'
  | 'verified'
  | 'promoting'
  | 'pr_opened'
  | 'stale_receipt_rejected';

export type RunKind = 'run_a_shift' | 'run_b_recovery' | 'manual';

export type VortexStatus = 'active' | 'unavailable_free_org' | 'error';

export type SeverityLevel = 'high' | 'medium' | 'low';

export interface RunRecord {
  runId: string;
  kind: RunKind;
  baseSha: string;
  gateConditionsHash: string;
  vortexStatus: VortexStatus;
  startedAtUtc: string;
  finishedAtUtc: string | null;
  tirionCallsUsed: number;
  apiCallsEstimated: number;
  ledgerLineCount: number;
  ledgerTailSha256: string | null;
}

export interface SuspectTicket {
  jobId: string;
  runId: string;
  pack: AttackPack;
  filePath: string;
  line: number;
  symbolName: string;
  ruleId: string;
  severity: SeverityLevel;
  isPublicExport: boolean;
  snippet: string;
  benignSkipReason?: string;
  attackVector: string;
  expectedContract: string;
}

export interface ReproEvidence {
  jobId: string;
  pack: AttackPack;
  status: 'proven_bug' | 'already_safe' | 'not_reproducible';
  reproTestPath: string;
  reproCommand: string;
  faultKind: string;
  observedOutcome: string;
  exitCode: number;
  durationMs: number;
  reason: string;
}

export interface JobRecord {
  jobId: string;
  runId: string;
  pack: AttackPack;
  filePath: string;
  line: number;
  symbolName: string | null;
  ruleId: string;
  isPublicExport: boolean;
  state: JobState;
  attempt: number;
  maxAttempts: number;
  branchName: string | null;
  baseSha: string;
  headSha: string | null;
  sessionId: string | null;
  claimToken: string | null;
  claimExpiresAt: string | null;
  proofReceiptId: string | null;
  idempotencyKey: string | null;
  skipOrRejectReason: string | null;
  reproEvidenceJson: string | null;
  prUrl: string | null;
  updatedAtUtc: string;
}

export interface CheckpointRecord {
  jobId: string;
  stepIndex: number;
  stepName: string;
  payloadJson: string;
  completedAtUtc: string;
}

export interface PushIntentRecord {
  idempotencyKey: string;
  jobId: string;
  branchName: string;
  headSha: string;
  status: 'pending' | 'pushed' | 'pr_exists' | 'aborted';
  prUrl: string | null;
  createdAtUtc: string;
  updatedAtUtc: string;
}

export interface PatrolEpochRecord {
  epochKey: string;
  runId: string;
  epochIndex: number;
  startedAtUtc: string;
  endedAtUtc: string | null;
  nextDueUtc: string | null;
  activeMs: number;
  idleMs: number;
  outcome: 'succeeded' | 'failed' | 'idle_patrol';
}

export interface AntiCheatFinding {
  code: string;
  filePath: string;
  line: number;
  excerpt: string;
  message: string;
}

export interface TestSummary {
  passed: number;
  failed: number;
  pending: number;
  todo: number;
  assertions: number;
}

export interface SonarGateSnapshot {
  status: 'OK' | 'ERROR' | 'WARN' | 'NONE';
  taskId: string | null;
  analysisDate: string | null;
  headSha: string;
  gateConditionsHash: string;
  coveragePct: number | null;
  newIssuesCount: number | null;
  url: string | null;
}

export interface BailiffGateResult {
  gate: string;
  passed: boolean;
  reason: string;
  findings?: AntiCheatFinding[];
}

export interface BailiffVerdict {
  jobId: string;
  approved: boolean;
  needsHuman: boolean;
  contractChange: boolean;
  gates: BailiffGateResult[];
  failureReason: string | null;
  proofReceiptId: string | null;
  promotionDecision: 'promote' | 'reject' | 'needs_human';
  promotionReason: string;
  sonarSnapshot: SonarGateSnapshot | null;
  verifiedHeadSha: string | null;
}

export interface TirionRunResult {
  exitCode: number;
  outcome: string;
  finalText: string;
  sessionId: string | null;
  usage: {
    inputTokens?: number;
    outputTokens?: number;
    totalTokens?: number;
    costUsd?: number;
  };
  attempts: number;
  durationMs: number;
  stderrExcerpt: string;
}

export interface LedgerAnchor {
  lineCount: number;
  tailSha256: string | null;
}

export interface LedgerEntry {
  seq: number;
  prevHash: string;
  entryHash: string;
  tsUtc: string;
  tsIst: string;
  event: string;
  payload: Record<string, unknown>;
}
