import { createHash, timingSafeEqual } from 'node:crypto';
import type { JobRecord, ReproEvidence } from '../types.js';
import type { SonarCloudClient } from '../runtime/sonar-client.js';
import { createRedactor } from '../logging/redactor.js';
import { HashChainedLedger } from '../logging/ledger.js';
import { BreakItStore, computeIdempotencyKey } from '../state/store.js';
import {
  checkRemoteBranchExists,
  createDraftPullRequest,
  findExistingPullRequest,
  getHeadSha,
  getWorktreePath,
  pushBranch,
  type ExecRunner
} from '../state/git-reconcile.js';

export interface OperatorAuthContext {
  operatorToken?: string;
  expectedTokenSha256?: string;
  allowedMaintainers?: readonly string[];
  prNumber?: number;
  repoDir: string;
  execRunner?: ExecRunner;
}

export function sha256Digest(value: string): Buffer {
  return createHash('sha256').update(value, 'utf8').digest();
}

export function verifyOperatorToken(providedToken: string | undefined, expectedHexSha256: string | undefined): boolean {
  if (!providedToken || !expectedHexSha256) {
    return false;
  }
  const normalizedHex = expectedHexSha256.trim().toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(normalizedHex)) {
    return false;
  }
  // Hash provided token to a fixed 32-byte digest so timingSafeEqual never throws RangeError.
  const providedDigest = sha256Digest(providedToken);
  const expectedDigest = Buffer.from(normalizedHex, 'hex');
  return timingSafeEqual(providedDigest, expectedDigest);
}

export function verifyMaintainerPrApproval(
  repoDir: string,
  prNumber: number,
  expectedHeadSha: string,
  allowedMaintainers: readonly string[],
  execRunner?: ExecRunner
): boolean {
  if (!execRunner) {
    return false;
  }
  const res = execRunner('gh', ['pr', 'view', String(prNumber), '--json', 'reviews,headRefOid'], repoDir);
  if (res.status !== 0) {
    return false;
  }
  try {
    const parsed = JSON.parse(res.stdout) as {
      headRefOid?: string;
      reviews?: Array<{ author?: { login?: string }; state?: string }>;
    };
    if (!parsed.headRefOid || parsed.headRefOid !== expectedHeadSha) {
      return false;
    }
    const allowed = new Set(allowedMaintainers.map((m) => m.trim().toLowerCase()).filter(Boolean));
    return (parsed.reviews ?? []).some(
      (r) =>
        r.state === 'APPROVED' &&
        typeof r.author?.login === 'string' &&
        allowed.has(r.author.login.toLowerCase())
    );
  } catch {
    return false;
  }
}

export function verifyOperatorAuth(ctx: OperatorAuthContext, expectedHeadSha: string): { ok: boolean; method: string } {
  if (verifyOperatorToken(ctx.operatorToken, ctx.expectedTokenSha256)) {
    return { ok: true, method: 'operator_token_sha256' };
  }
  if (
    typeof ctx.prNumber === 'number' &&
    ctx.allowedMaintainers &&
    ctx.allowedMaintainers.length > 0 &&
    verifyMaintainerPrApproval(ctx.repoDir, ctx.prNumber, expectedHeadSha, ctx.allowedMaintainers, ctx.execRunner)
  ) {
    return { ok: true, method: 'gh_maintainer_review' };
  }
  return { ok: false, method: 'none' };
}

export interface PromoteJobInput {
  store: BreakItStore;
  ledger: HashChainedLedger;
  jobId: string;
  repoDir: string;
  repoSlug: string;
  sonarClient: SonarCloudClient | null;
  auth: Omit<OperatorAuthContext, 'repoDir' | 'execRunner'>;
  execRunner?: ExecRunner;
  dryRun?: boolean;
}

export interface PromoteJobResult {
  exitCode: number;
  status: 'pr_opened' | 'already_opened' | 'auth_denied' | 'toctou_rejected' | 'conflict';
  prUrl: string | null;
  idempotencyKey: string | null;
  message: string;
}

export function buildDraftPrBody(input: {
  job: JobRecord;
  repro: ReproEvidence | null;
  idempotencyKey: string;
  sonarUrl: string | null;
  lineCount: number;
  tailSha256: string | null;
  contractChange: boolean;
}): string {
  const redactor = createRedactor();
  const lines = [
    `## Break It — Verified Overnight Fix (\`${input.job.jobId}\`)`,
    '',
    input.contractChange
      ? '> **[CONTRACT CHANGE — NEEDS HUMAN]** This patch alters a public export error contract. Please review callers before merging.'
      : '> Draft PR opened automatically after independent Bailiff + SonarQube checks passed. **Never auto-merged.**',
    '',
    `- **Attack Pack:** \`${input.job.pack}\``,
    `- **Target:** \`${input.job.filePath}:${input.job.line}\` (\`${input.job.symbolName ?? 'unknown'}\`)`,
    `- **Base → Head SHA:** \`${input.job.baseSha.slice(0, 8)}\` → \`${(input.job.headSha ?? '').slice(0, 8)}\``,
    `- **Proof Receipt ID:** \`${input.job.proofReceiptId ?? 'missing'}\``,
    `- **Idempotency Key:** \`${input.idempotencyKey}\``,
    `- **Ledger Anchor:** \`lineCount=${input.lineCount}\`, \`tailSha256=${input.tailSha256 ?? 'none'}\``,
    input.sonarUrl ? `- **SonarQube Cloud:** ${input.sonarUrl}` : '- **SonarQube Cloud:** N/A (local mode)',
    ''
  ];

  if (input.repro) {
    lines.push(
      '### Repro Evidence (Before → After)',
      `- **Command:** \`${input.repro.reproCommand}\``,
      `- **Fault:** ${input.repro.faultKind}`,
      `- **Observed Before Patch:** \`${input.repro.observedOutcome.replace(/\s+/g, ' ').slice(0, 260)}\``,
      ''
    );
  }

  return redactor.redactString(lines.join('\n'));
}

export async function promoteVerifiedJob(input: PromoteJobInput): Promise<PromoteJobResult> {
  const job = input.store.getJob(input.jobId);
  if (!job) {
    throw new Error(`Unknown jobId: ${input.jobId}`);
  }
  const run = input.store.getRun(job.runId);
  if (!run) {
    throw new Error(`Unknown runId: ${job.runId}`);
  }
  if (!job.headSha || !job.branchName || !job.proofReceiptId) {
    return {
      exitCode: 11,
      status: 'toctou_rejected',
      prUrl: null,
      idempotencyKey: null,
      message: 'Job missing headSha, branchName, or proofReceiptId.'
    };
  }

  // Step 1: Mandatory operator authentication (zero bypass flags).
  const authResult = verifyOperatorAuth(
    {
      ...input.auth,
      repoDir: input.repoDir,
      execRunner: input.execRunner
    },
    job.headSha
  );
  if (!authResult.ok) {
    input.ledger.append('promote_auth_denied', { jobId: job.jobId, headSha: job.headSha });
    return {
      exitCode: 10,
      status: 'auth_denied',
      prUrl: null,
      idempotencyKey: null,
      message: 'Operator authentication failed (provide valid NIGHTSHIFT_OPERATOR_TOKEN or approved maintainer gh review).'
    };
  }

  // Step 2: Live TOCTOU revalidation BEFORE push / PR creation.
  const worktreePath = getWorktreePath(input.repoDir, job.jobId, job.baseSha);
  const liveHeadSha = getHeadSha(worktreePath, input.execRunner);
  if (liveHeadSha !== job.headSha) {
    input.store.updateJob(job.jobId, {
      state: 'stale_receipt_rejected',
      skipOrRejectReason: `HEAD moved from ${job.headSha} to ${liveHeadSha}`
    });
    input.ledger.append('promote_toctou_rejected', {
      jobId: job.jobId,
      expectedHeadSha: job.headSha,
      liveHeadSha,
      reason: 'head_sha_drift'
    });
    return {
      exitCode: 11,
      status: 'toctou_rejected',
      prUrl: null,
      idempotencyKey: null,
      message: `TOCTOU rejected: live HEAD ${liveHeadSha.slice(0, 8)} !== receipt ${job.headSha.slice(0, 8)}.`
    };
  }

  let sonarUrl: string | null = null;
  if (input.sonarClient) {
    const snap = await input.sonarClient.fetchGateSnapshot(liveHeadSha, job.branchName);
    sonarUrl = snap.url;
    const hashOk =
      run.gateConditionsHash.length === 0 || snap.gateConditionsHash === run.gateConditionsHash;
    if (snap.status !== 'OK' || !hashOk) {
      input.store.updateJob(job.jobId, {
        state: 'stale_receipt_rejected',
        skipOrRejectReason: !hashOk ? 'gate_conditions_changed' : `sonar_status_${snap.status}`
      });
      input.ledger.append('promote_toctou_rejected', {
        jobId: job.jobId,
        liveHeadSha,
        sonarStatus: snap.status,
        hashOk
      });
      return {
        exitCode: 11,
        status: 'toctou_rejected',
        prUrl: null,
        idempotencyKey: null,
        message: !hashOk
          ? 'TOCTOU rejected: SonarQube quality gate conditions drifted from baseline.'
          : `TOCTOU rejected: live SonarQube gate status is ${snap.status}.`
      };
    }
  } else {
    input.ledger.append('promote_toctou_rejected', {
      jobId: job.jobId,
      reason: 'sonar_client_missing'
    });
    return {
      exitCode: 11,
      status: 'toctou_rejected',
      prUrl: null,
      idempotencyKey: null,
      message: 'TOCTOU rejected: SonarQube Cloud client must be configured to promote.'
    };
  }

  // Step 3: Atomic CAS claim (prevents double-PR race condition!).
  const idempotencyKey = computeIdempotencyKey(input.repoSlug, job.jobId, job.baseSha, liveHeadSha);
  if (job.state === 'pr_opened' && job.prUrl) {
    return {
      exitCode: 0,
      status: 'already_opened',
      prUrl: job.prUrl,
      idempotencyKey: job.idempotencyKey ?? idempotencyKey,
      message: `Draft PR already exists: ${job.prUrl}`
    };
  }

  try {
    input.store.claimJobForPromotion(job.jobId);
  } catch {
    return {
      exitCode: 12,
      status: 'conflict',
      prUrl: null,
      idempotencyKey,
      message: `Job ${job.jobId} is already being promoted by another worker.`
    };
  }

  // Step 4: Persist push_intent (synchronous=FULL) BEFORE any external side effect.
  input.store.recordPushIntent({
    idempotencyKey,
    jobId: job.jobId,
    branchName: job.branchName,
    headSha: liveHeadSha
  });

  if (input.dryRun) {
    input.store.updateJob(job.jobId, {
      state: job.state,
      claimToken: null,
      claimExpiresAt: null,
      idempotencyKey
    });
    return {
      exitCode: 0,
      status: 'pr_opened',
      prUrl: null,
      idempotencyKey,
      message: 'Dry-run passed auth, TOCTOU, CAS, and push_intent validation.'
    };
  }

  // Step 5: Idempotent reconciliation (git ls-remote + gh pr list --state all).
  const existingRemoteSha = checkRemoteBranchExists(input.repoDir, job.branchName, input.execRunner);
  if (!existingRemoteSha) {
    pushBranch(worktreePath, job.branchName, input.execRunner);
  }
  input.store.updatePushIntent(idempotencyKey, 'pushed');

  const existingPr = findExistingPullRequest(input.repoDir, job.branchName, input.execRunner);
  let prUrl: string;
  if (existingPr) {
    prUrl = existingPr.url;
  } else {
    const anchor = input.ledger.getAnchor();
    const repro = job.reproEvidenceJson ? (JSON.parse(job.reproEvidenceJson) as ReproEvidence) : null;
    const contractChange = job.state === 'awaiting_human';
    const body = buildDraftPrBody({
      job,
      repro,
      idempotencyKey,
      sonarUrl,
      lineCount: anchor.lineCount,
      tailSha256: anchor.tailSha256,
      contractChange
    });
    const titlePrefix = contractChange ? '[CONTRACT CHANGE] ' : '';
    prUrl = createDraftPullRequest(
      worktreePath,
      {
        branchName: job.branchName,
        title: `${titlePrefix}fix(${job.pack}): resolve ${job.symbolName ?? job.filePath} (${job.jobId})`,
        body
      },
      input.execRunner
    );
  }

  input.store.updatePushIntent(idempotencyKey, 'pr_exists', prUrl);
  input.store.updateJob(job.jobId, {
    state: 'pr_opened',
    idempotencyKey,
    prUrl,
    claimToken: null,
    claimExpiresAt: null
  });
  input.ledger.append('pr_opened', {
    jobId: job.jobId,
    headSha: liveHeadSha,
    branchName: job.branchName,
    idempotencyKey,
    authMethod: authResult.method,
    prUrl
  });

  return {
    exitCode: 0,
    status: existingPr ? 'already_opened' : 'pr_opened',
    prUrl,
    idempotencyKey,
    message: existingPr ? `Adopted existing PR ${prUrl}` : `Opened Draft PR ${prUrl}`
  };
}
