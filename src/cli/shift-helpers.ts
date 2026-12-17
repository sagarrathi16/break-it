import { existsSync, readFileSync } from 'node:fs';
import type { JobRecord, TestSummary } from '../types.js';

const PACK_PRIORITY = [
  'silent-failure',
  'partial-failure-boundary',
  'double-call-race',
  'bad-input'
] as const;

export function pickDiversePendingJobs(jobs: readonly JobRecord[], limit: number): JobRecord[] {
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
    .sort((a, b) => Number(b.isPublicExport) - Number(a.isPublicExport) || a.jobId.localeCompare(b.jobId));
  const buckets = new Map<string, JobRecord[]>(PACK_PRIORITY.map((p) => [p, []]));
  for (const job of eligible) {
    buckets.get(job.pack)?.push(job);
  }
  const selected: JobRecord[] = [];
  let round = 0;
  while (selected.length < limit && round < eligible.length) {
    let added = false;
    for (const pack of PACK_PRIORITY) {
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
