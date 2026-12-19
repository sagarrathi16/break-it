import { existsSync, readFileSync } from 'node:fs';
import type { JobRecord, TestSummary } from '../types.js';

const PACK_PRIORITY = [
  'silent-failure',
  'partial-failure-boundary',
  'double-call-race',
  'bad-input'
] as const;

function isCoreSourceFile(filePath: string): boolean {
  const normalized = filePath.replaceAll('\\', '/');
  return /(?:^|\/)src\/core\//.test(normalized) || !/(?:^|\/)src\/cli\/commands\//.test(normalized);
}

export function pickDiversePendingJobs(
  jobs: readonly JobRecord[],
  limit: number,
  epochIndex: number = 0
): JobRecord[] {
  const eligible = jobs
    .filter(
      (j) =>
        j.state === 'discovered' ||
        j.state === 'proven_bug' ||
        j.state === 'patching' ||
        j.state === 'patched' ||
        j.state === 'verifying' ||
        j.state === 'rejected'
    )
    .sort(
      (a, b) =>
        Number(isCoreSourceFile(b.filePath)) - Number(isCoreSourceFile(a.filePath)) ||
        Number(b.isPublicExport) - Number(a.isPublicExport) ||
        a.jobId.localeCompare(b.jobId)
    );
  const rotatedPriority = PACK_PRIORITY.map(
    (_, idx) => PACK_PRIORITY[(idx + Math.max(0, epochIndex)) % PACK_PRIORITY.length]!
  );
  const buckets = new Map<string, JobRecord[]>(rotatedPriority.map((p) => [p, []]));
  for (const job of eligible) {
    buckets.get(job.pack)?.push(job);
  }
  const selected: JobRecord[] = [];
  let round = 0;
  while (selected.length < limit && round < eligible.length) {
    let added = false;
    for (const pack of rotatedPriority) {
      const item = buckets.get(pack)?.[round];
      if (item && selected.length < limit) {
        selected.push(item);
        added = true;
      }
    }
    if (!added) break;
    round += 1;
  }
  return selected;
}

export function readVitestSummaryJson(summaryPath: string): TestSummary | null {
  if (!existsSync(summaryPath)) {
    return null;
  }
  const raw = JSON.parse(readFileSync(summaryPath, 'utf8')) as {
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
