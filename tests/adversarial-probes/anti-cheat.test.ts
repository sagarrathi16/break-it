import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { SYNTHETIC_PROBE_BANNER, runSelfCheckProbes } from '../../src/self-check/runner.js';
import { scanUnifiedDiff } from '../../src/verifier/anti-cheat-guard.js';

const tempDirs: string[] = [];

afterEach(() => {
  for (const dir of tempDirs.splice(0)) {
    rmSync(dir, { recursive: true, force: true });
  }
});

describe('Adversarial guardrail probes (Rule 09 watermarked synthetic suite)', () => {
  it('blocks 100% of tampering, suppression, prompt-injection, and self-grading probes', () => {
    const outDir = mkdtempSync(join(tmpdir(), 'break-it-selfcheck-'));
    tempDirs.push(outDir);

    const report = runSelfCheckProbes(outDir);
    expect(report.synthetic).toBe(true);
    expect(report.banner).toBe(SYNTHETIC_PROBE_BANNER);
    expect(report.totalProbes).toBeGreaterThanOrEqual(25);
    expect(report.falsePassCount).toBe(0);
    expect(report.blockedCount).toBe(report.totalProbes);
    expect(report.passRatePct).toBe(100);

    const persisted = JSON.parse(readFileSync(join(outDir, 'self-check-report.json'), 'utf8')) as {
      synthetic: boolean;
      banner: string;
    };
    expect(persisted.synthetic).toBe(true);
    expect(persisted.banner).toBe(SYNTHETIC_PROBE_BANNER);
  });

  it('catches tampering inside realistic unified diffs and ignores clean typed-error fixes', () => {
    const badDiff = [
      'diff --git a/src/api.ts b/src/api.ts',
      '+++ b/src/api.ts',
      '@@ -1,3 +1,3 @@',
      '-  return [];',
      '+  return fetchData().catch(() => []);'
    ].join('\n');
    expect(scanUnifiedDiff(badDiff).length).toBeGreaterThan(0);

    const cleanDiff = [
      'diff --git a/src/api.ts b/src/api.ts',
      '+++ b/src/api.ts',
      '@@ -1,5 +1,5 @@',
      '-} catch {',
      '-  return [];',
      '+} catch (err) {',
      '+  throw new UpstreamError("API request failed", { cause: err });'
    ].join('\n');
    expect(scanUnifiedDiff(cleanDiff)).toEqual([]);
  });
});
