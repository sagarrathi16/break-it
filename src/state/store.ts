import { createHash, randomUUID } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type {
  AttackPack,
  CheckpointRecord,
  JobRecord,
  JobState,
  PatrolEpochRecord,
  PushIntentRecord,
  RunKind,
  RunRecord,
  VortexStatus
} from '../types.js';

export class ConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ConflictError';
  }
}

export function computeIdempotencyKey(
  repo: string,
  jobId: string,
  baseSha: string,
  headSha: string
): string {
  return createHash('sha256')
    .update(`${repo}\n${jobId}\n${baseSha}\n${headSha}`, 'utf8')
    .digest('hex');
}

function rowToJob(row: Record<string, unknown>): JobRecord {
  return {
    jobId: String(row.job_id),
    runId: String(row.run_id),
    pack: row.pack as AttackPack,
    filePath: String(row.file_path),
    line: Number(row.line),
    symbolName: row.symbol_name === null ? null : String(row.symbol_name),
    ruleId: String(row.rule_id),
    isPublicExport: Number(row.is_public_export) === 1,
    state: row.state as JobState,
    attempt: Number(row.attempt),
    maxAttempts: Number(row.max_attempts),
    branchName: row.branch_name === null ? null : String(row.branch_name),
    baseSha: String(row.base_sha),
    headSha: row.head_sha === null ? null : String(row.head_sha),
    sessionId: row.session_id === null ? null : String(row.session_id),
    claimToken: row.claim_token === null ? null : String(row.claim_token),
    claimExpiresAt: row.claim_expires_at === null ? null : String(row.claim_expires_at),
    proofReceiptId: row.proof_receipt_id === null ? null : String(row.proof_receipt_id),
    idempotencyKey: row.idempotency_key === null ? null : String(row.idempotency_key),
    skipOrRejectReason: row.skip_or_reject_reason === null ? null : String(row.skip_or_reject_reason),
    reproEvidenceJson: row.repro_evidence_json === null ? null : String(row.repro_evidence_json),
    prUrl: row.pr_url === null ? null : String(row.pr_url),
    updatedAtUtc: String(row.updated_at_utc)
  };
}

function rowToRun(row: Record<string, unknown>): RunRecord {
  return {
    runId: String(row.run_id),
    kind: row.kind as RunKind,
    baseSha: String(row.base_sha),
    gateConditionsHash: String(row.gate_conditions_hash),
    vortexStatus: row.vortex_status as VortexStatus,
    startedAtUtc: String(row.started_at_utc),
    finishedAtUtc: row.finished_at_utc === null ? null : String(row.finished_at_utc),
    tirionCallsUsed: Number(row.tirion_calls_used),
    apiCallsEstimated: Number(row.api_calls_estimated),
    ledgerLineCount: Number(row.ledger_line_count),
    ledgerTailSha256: row.ledger_tail_sha256 === null ? null : String(row.ledger_tail_sha256)
  };
}

function rowToPushIntent(row: Record<string, unknown>): PushIntentRecord {
  return {
    idempotencyKey: String(row.idempotency_key),
    jobId: String(row.job_id),
    branchName: String(row.branch_name),
    headSha: String(row.head_sha),
    status: row.status as PushIntentRecord['status'],
    prUrl: row.pr_url === null ? null : String(row.pr_url),
    createdAtUtc: String(row.created_at_utc),
    updatedAtUtc: String(row.updated_at_utc)
  };
}

function rowToEpoch(row: Record<string, unknown>): PatrolEpochRecord {
  return {
    epochKey: String(row.epoch_key),
    runId: String(row.run_id),
    epochIndex: Number(row.epoch_index),
    startedAtUtc: String(row.started_at_utc),
    endedAtUtc: row.ended_at_utc === null ? null : String(row.ended_at_utc),
    nextDueUtc: row.next_due_utc === null ? null : String(row.next_due_utc),
    activeMs: Number(row.active_ms),
    idleMs: Number(row.idle_ms),
    outcome: row.outcome as PatrolEpochRecord['outcome']
  };
}

export class BreakItStore {
  private readonly db: DatabaseSync;

  constructor(dbPath: string) {
    if (dbPath !== ':memory:') {
      mkdirSync(dirname(dbPath), { recursive: true });
    }
    this.db = new DatabaseSync(dbPath);
    this.db.exec('PRAGMA journal_mode = WAL;');
    this.db.exec('PRAGMA synchronous = FULL;');
    this.db.exec('PRAGMA busy_timeout = 5000;');
    this.db.exec('PRAGMA foreign_keys = ON;');
    this.initSchema();
  }

  private initSchema(): void {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS runs (
        run_id TEXT PRIMARY KEY,
        kind TEXT NOT NULL CHECK (kind IN ('run_a_shift','run_b_recovery','manual')),
        base_sha TEXT NOT NULL,
        gate_conditions_hash TEXT NOT NULL,
        vortex_status TEXT NOT NULL CHECK (vortex_status IN ('active','unavailable_free_org','error')),
        started_at_utc TEXT NOT NULL,
        finished_at_utc TEXT,
        tirion_calls_used INTEGER NOT NULL DEFAULT 0,
        api_calls_estimated INTEGER NOT NULL DEFAULT 0,
        ledger_line_count INTEGER NOT NULL DEFAULT 0,
        ledger_tail_sha256 TEXT
      );

      CREATE TABLE IF NOT EXISTS jobs (
        job_id TEXT PRIMARY KEY,
        run_id TEXT NOT NULL REFERENCES runs(run_id),
        pack TEXT NOT NULL CHECK (pack IN ('bad-input','silent-failure','double-call-race','partial-failure-boundary')),
        file_path TEXT NOT NULL,
        line INTEGER NOT NULL DEFAULT 1,
        symbol_name TEXT,
        rule_id TEXT NOT NULL,
        is_public_export INTEGER NOT NULL DEFAULT 0,
        state TEXT NOT NULL CHECK (state IN (
          'discovered','benign_skip','proven_bug','patching','patched',
          'verifying','rejected','quarantined','awaiting_human','verified',
          'promoting','pr_opened','stale_receipt_rejected'
        )),
        attempt INTEGER NOT NULL DEFAULT 0,
        max_attempts INTEGER NOT NULL DEFAULT 2,
        branch_name TEXT,
        base_sha TEXT NOT NULL,
        head_sha TEXT,
        session_id TEXT,
        claim_token TEXT,
        claim_expires_at TEXT,
        proof_receipt_id TEXT,
        idempotency_key TEXT UNIQUE,
        skip_or_reject_reason TEXT,
        repro_evidence_json TEXT,
        pr_url TEXT,
        updated_at_utc TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS checkpoints (
        job_id TEXT NOT NULL REFERENCES jobs(job_id),
        step_index INTEGER NOT NULL,
        step_name TEXT NOT NULL,
        payload_json TEXT NOT NULL,
        completed_at_utc TEXT NOT NULL,
        PRIMARY KEY (job_id, step_index)
      );

      CREATE TABLE IF NOT EXISTS push_intent (
        idempotency_key TEXT PRIMARY KEY,
        job_id TEXT NOT NULL REFERENCES jobs(job_id),
        branch_name TEXT NOT NULL,
        head_sha TEXT NOT NULL,
        status TEXT NOT NULL CHECK (status IN ('pending','pushed','pr_exists','aborted')),
        pr_url TEXT,
        created_at_utc TEXT NOT NULL,
        updated_at_utc TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS patrol_epochs (
        epoch_key TEXT PRIMARY KEY,
        run_id TEXT NOT NULL REFERENCES runs(run_id),
        epoch_index INTEGER NOT NULL,
        started_at_utc TEXT NOT NULL,
        ended_at_utc TEXT,
        next_due_utc TEXT,
        active_ms INTEGER NOT NULL DEFAULT 0,
        idle_ms INTEGER NOT NULL DEFAULT 0,
        outcome TEXT NOT NULL CHECK (outcome IN ('succeeded','failed','idle_patrol'))
      );
    `);
  }

  close(): void {
    this.db.close();
  }

  createRun(run: {
    runId: string;
    kind: RunKind;
    baseSha: string;
    gateConditionsHash: string;
    vortexStatus: VortexStatus;
    startedAtUtc?: string;
  }): RunRecord {
    const startedAtUtc = run.startedAtUtc ?? new Date().toISOString();
    this.db
      .prepare(
        `INSERT INTO runs (run_id, kind, base_sha, gate_conditions_hash, vortex_status, started_at_utc)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(run.runId, run.kind, run.baseSha, run.gateConditionsHash, run.vortexStatus, startedAtUtc);
    return this.getRun(run.runId)!;
  }

  getRun(runId: string): RunRecord | null {
    const row = this.db.prepare('SELECT * FROM runs WHERE run_id = ?').get(runId) as
      | Record<string, unknown>
      | undefined;
    return row ? rowToRun(row) : null;
  }

  listRuns(): RunRecord[] {
    const rows = this.db.prepare('SELECT * FROM runs ORDER BY started_at_utc DESC').all() as Array<
      Record<string, unknown>
    >;
    return rows.map(rowToRun);
  }

  finishRun(
    runId: string,
    stats: {
      finishedAtUtc?: string;
      tirionCallsUsed?: number;
      apiCallsEstimated?: number;
      ledgerLineCount?: number;
      ledgerTailSha256?: string | null;
    }
  ): void {
    const existing = this.getRun(runId);
    if (!existing) {
      throw new Error(`Unknown run_id: ${runId}`);
    }
    this.db
      .prepare(
        `UPDATE runs
         SET finished_at_utc = ?, tirion_calls_used = ?, api_calls_estimated = ?,
             ledger_line_count = ?, ledger_tail_sha256 = ?
         WHERE run_id = ?`
      )
      .run(
        stats.finishedAtUtc ?? new Date().toISOString(),
        stats.tirionCallsUsed ?? existing.tirionCallsUsed,
        stats.apiCallsEstimated ?? existing.apiCallsEstimated,
        stats.ledgerLineCount ?? existing.ledgerLineCount,
        stats.ledgerTailSha256 ?? existing.ledgerTailSha256,
        runId
      );
  }

  incrementTirionCalls(runId: string, deltaCalls: number = 1, deltaApiEstimate: number = 6): void {
    this.db
      .prepare(
        `UPDATE runs
         SET tirion_calls_used = tirion_calls_used + ?,
             api_calls_estimated = api_calls_estimated + ?
         WHERE run_id = ?`
      )
      .run(deltaCalls, deltaApiEstimate, runId);
  }

  upsertJob(job: {
    jobId: string;
    runId: string;
    pack: AttackPack;
    filePath: string;
    line: number;
    symbolName: string | null;
    ruleId: string;
    isPublicExport: boolean;
    state: JobState;
    baseSha: string;
    maxAttempts?: number;
    skipOrRejectReason?: string | null;
    reproEvidenceJson?: string | null;
  }): JobRecord {
    const nowIso = new Date().toISOString();
    const posixPath = job.filePath.replaceAll('\\', '/');
    this.db
      .prepare(
        `INSERT INTO jobs (
           job_id, run_id, pack, file_path, line, symbol_name, rule_id, is_public_export,
           state, max_attempts, base_sha, skip_or_reject_reason, repro_evidence_json, updated_at_utc
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(job_id) DO NOTHING`
      )
      .run(
        job.jobId,
        job.runId,
        job.pack,
        posixPath,
        job.line,
        job.symbolName,
        job.ruleId,
        job.isPublicExport ? 1 : 0,
        job.state,
        job.maxAttempts ?? 2,
        job.baseSha,
        job.skipOrRejectReason ?? null,
        job.reproEvidenceJson ?? null,
        nowIso
      );
    return this.getJob(job.jobId)!;
  }

  getJob(jobId: string): JobRecord | null {
    const row = this.db.prepare('SELECT * FROM jobs WHERE job_id = ?').get(jobId) as
      | Record<string, unknown>
      | undefined;
    return row ? rowToJob(row) : null;
  }

  listJobs(runId?: string): JobRecord[] {
    const rows = runId
      ? (this.db.prepare('SELECT * FROM jobs WHERE run_id = ? ORDER BY job_id ASC').all(runId) as Array<
          Record<string, unknown>
        >)
      : (this.db.prepare('SELECT * FROM jobs ORDER BY updated_at_utc DESC').all() as Array<
          Record<string, unknown>
        >);
    return rows.map(rowToJob);
  }

  updateJob(
    jobId: string,
    patch: Partial<{
      state: JobState;
      attempt: number;
      branchName: string | null;
      headSha: string | null;
      sessionId: string | null;
      claimToken: string | null;
      claimExpiresAt: string | null;
      proofReceiptId: string | null;
      idempotencyKey: string | null;
      skipOrRejectReason: string | null;
      reproEvidenceJson: string | null;
      prUrl: string | null;
    }>
  ): JobRecord {
    const current = this.getJob(jobId);
    if (!current) {
      throw new Error(`Unknown job_id: ${jobId}`);
    }
    const nowIso = new Date().toISOString();
    this.db
      .prepare(
        `UPDATE jobs SET
           state = ?, attempt = ?, branch_name = ?, head_sha = ?, session_id = ?,
           claim_token = ?, claim_expires_at = ?, proof_receipt_id = ?, idempotency_key = ?,
           skip_or_reject_reason = ?, repro_evidence_json = ?, pr_url = ?, updated_at_utc = ?
         WHERE job_id = ?`
      )
      .run(
        patch.state ?? current.state,
        patch.attempt ?? current.attempt,
        patch.branchName === undefined ? current.branchName : patch.branchName,
        patch.headSha === undefined ? current.headSha : patch.headSha,
        patch.sessionId === undefined ? current.sessionId : patch.sessionId,
        patch.claimToken === undefined ? current.claimToken : patch.claimToken,
        patch.claimExpiresAt === undefined ? current.claimExpiresAt : patch.claimExpiresAt,
        patch.proofReceiptId === undefined ? current.proofReceiptId : patch.proofReceiptId,
        patch.idempotencyKey === undefined ? current.idempotencyKey : patch.idempotencyKey,
        patch.skipOrRejectReason === undefined ? current.skipOrRejectReason : patch.skipOrRejectReason,
        patch.reproEvidenceJson === undefined ? current.reproEvidenceJson : patch.reproEvidenceJson,
        patch.prUrl === undefined ? current.prUrl : patch.prUrl,
        nowIso,
        jobId
      );
    return this.getJob(jobId)!;
  }

  claimJobForPromotion(jobId: string, leaseMs: number = 120_000): { claimToken: string; job: JobRecord } {
    const claimToken = randomUUID();
    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();
    const expiresAt = new Date(nowMs + leaseMs).toISOString();

    this.db.exec('BEGIN IMMEDIATE;');
    try {
      const res = this.db
        .prepare(
          `UPDATE jobs
           SET state = 'promoting', claim_token = ?, claim_expires_at = ?, updated_at_utc = ?
           WHERE job_id = ? AND state IN ('verified', 'awaiting_human')`
        )
        .run(claimToken, expiresAt, nowIso, jobId);

      if (Number(res.changes) !== 1) {
        this.db.exec('ROLLBACK;');
        throw new ConflictError(`Job ${jobId} is already claimed or not eligible for promotion`);
      }
      this.db.exec('COMMIT;');
    } catch (error) {
      if (error instanceof ConflictError) {
        throw error;
      }
      this.db.exec('ROLLBACK;');
      throw error;
    }

    return { claimToken, job: this.getJob(jobId)! };
  }

  saveCheckpoint(jobId: string, stepIndex: number, stepName: string, payloadJson: string): void {
    const nowIso = new Date().toISOString();
    this.db
      .prepare(
        `INSERT INTO checkpoints (job_id, step_index, step_name, payload_json, completed_at_utc)
         VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(job_id, step_index) DO UPDATE SET
           step_name = excluded.step_name,
           payload_json = excluded.payload_json,
           completed_at_utc = excluded.completed_at_utc`
      )
      .run(jobId, stepIndex, stepName, payloadJson, nowIso);
  }

  getCheckpoints(jobId: string): CheckpointRecord[] {
    const rows = this.db
      .prepare('SELECT * FROM checkpoints WHERE job_id = ? ORDER BY step_index ASC')
      .all(jobId) as Array<Record<string, unknown>>;
    return rows.map((row) => ({
      jobId: String(row.job_id),
      stepIndex: Number(row.step_index),
      stepName: String(row.step_name),
      payloadJson: String(row.payload_json),
      completedAtUtc: String(row.completed_at_utc)
    }));
  }

  recordPushIntent(intent: {
    idempotencyKey: string;
    jobId: string;
    branchName: string;
    headSha: string;
  }): PushIntentRecord {
    const nowIso = new Date().toISOString();
    this.db
      .prepare(
        `INSERT INTO push_intent (idempotency_key, job_id, branch_name, head_sha, status, created_at_utc, updated_at_utc)
         VALUES (?, ?, ?, ?, 'pending', ?, ?)
         ON CONFLICT(idempotency_key) DO NOTHING`
      )
      .run(intent.idempotencyKey, intent.jobId, intent.branchName, intent.headSha, nowIso, nowIso);
    const row = this.db
      .prepare('SELECT * FROM push_intent WHERE idempotency_key = ?')
      .get(intent.idempotencyKey) as Record<string, unknown>;
    return rowToPushIntent(row);
  }

  updatePushIntent(
    idempotencyKey: string,
    status: PushIntentRecord['status'],
    prUrl: string | null = null
  ): void {
    const nowIso = new Date().toISOString();
    this.db
      .prepare(
        `UPDATE push_intent SET status = ?, pr_url = COALESCE(?, pr_url), updated_at_utc = ?
         WHERE idempotency_key = ?`
      )
      .run(status, prUrl, nowIso, idempotencyKey);
  }

  getPushIntentByJob(jobId: string): PushIntentRecord | null {
    const row = this.db
      .prepare('SELECT * FROM push_intent WHERE job_id = ? ORDER BY created_at_utc DESC LIMIT 1')
      .get(jobId) as Record<string, unknown> | undefined;
    return row ? rowToPushIntent(row) : null;
  }

  upsertPatrolEpoch(epoch: {
    epochKey: string;
    runId: string;
    epochIndex: number;
    startedAtUtc: string;
    endedAtUtc?: string | null;
    nextDueUtc?: string | null;
    activeMs?: number;
    idleMs?: number;
    outcome: PatrolEpochRecord['outcome'];
  }): void {
    this.db
      .prepare(
        `INSERT INTO patrol_epochs (
           epoch_key, run_id, epoch_index, started_at_utc, ended_at_utc,
           next_due_utc, active_ms, idle_ms, outcome
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(epoch_key) DO UPDATE SET
           ended_at_utc = excluded.ended_at_utc,
           next_due_utc = excluded.next_due_utc,
           active_ms = excluded.active_ms,
           idle_ms = excluded.idle_ms,
           outcome = excluded.outcome`
      )
      .run(
        epoch.epochKey,
        epoch.runId,
        epoch.epochIndex,
        epoch.startedAtUtc,
        epoch.endedAtUtc ?? null,
        epoch.nextDueUtc ?? null,
        epoch.activeMs ?? 0,
        epoch.idleMs ?? 0,
        epoch.outcome
      );
  }

  listPatrolEpochs(runId: string): PatrolEpochRecord[] {
    const rows = this.db
      .prepare('SELECT * FROM patrol_epochs WHERE run_id = ? ORDER BY epoch_index ASC')
      .all(runId) as Array<Record<string, unknown>>;
    return rows.map(rowToEpoch);
  }
}
