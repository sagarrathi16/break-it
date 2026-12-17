import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import type { JobRecord } from '../types.js';

export interface CallerSafetyResult {
  contractChange: boolean;
  needsHuman: boolean;
  label: string | null;
  reason: string;
  callSites: string[];
}

function collectExportTargets(exportsField: unknown, out: Set<string>): void {
  if (typeof exportsField === 'string') {
    out.add(exportsField.replace(/^\.\//, '').replaceAll('\\', '/'));
    return;
  }
  if (exportsField && typeof exportsField === 'object') {
    for (const value of Object.values(exportsField as Record<string, unknown>)) {
      collectExportTargets(value, out);
    }
  }
}

export function getPublicEntrypointFiles(repoDir: string): Set<string> {
  const entrypoints = new Set<string>();
  const pkgPath = join(repoDir, 'package.json');
  if (!existsSync(pkgPath)) {
    return entrypoints;
  }
  const pkg = JSON.parse(readFileSync(pkgPath, 'utf8')) as {
    main?: unknown;
    module?: unknown;
    exports?: unknown;
    bin?: unknown;
  };
  collectExportTargets(pkg.main, entrypoints);
  collectExportTargets(pkg.module, entrypoints);
  collectExportTargets(pkg.exports, entrypoints);
  collectExportTargets(pkg.bin, entrypoints);
  // Map dist/*.js entries back to matching src/*.ts heuristically.
  for (const entry of [...entrypoints]) {
    if (entry.startsWith('dist/')) {
      const base = entry.slice(5).replace(/\.(cjs|mjs|js|d\.ts)$/, '');
      entrypoints.add(`src/${base}.ts`);
      entrypoints.add(`src/${base}.mts`);
      entrypoints.add(`src/${base}/index.ts`);
    }
  }
  return entrypoints;
}

function walkSourceFiles(dir: string, root: string, out: string[] = []): string[] {
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir)) {
    if (entry === 'node_modules' || entry === 'dist' || entry === '.git') continue;
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      walkSourceFiles(full, root, out);
    } else if (/\.(ts|tsx|mts|js|mjs)$/.test(entry) && !/\.(test|spec)\./.test(entry)) {
      out.push(relative(root, full).replaceAll('\\', '/'));
    }
  }
  return out;
}

export function findSymbolCallSites(repoDir: string, symbolName: string, definingFile: string): string[] {
  if (!symbolName || symbolName.length < 2) {
    return [];
  }
  const srcFiles = walkSourceFiles(join(repoDir, 'src'), repoDir);
  const pattern = new RegExp(`\\b${symbolName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*\\(`);
  const callSites: string[] = [];
  for (const rel of srcFiles) {
    if (rel === definingFile.replaceAll('\\', '/')) continue;
    const content = readFileSync(join(repoDir, rel), 'utf8');
    const lines = content.split(/\r?\n/);
    for (let i = 0; i < lines.length; i += 1) {
      if (pattern.test(lines[i] ?? '')) {
        callSites.push(`${rel}:${i + 1}`);
      }
    }
  }
  return callSites;
}

export function detectBehaviorContractChange(diffText: string): boolean {
  const addedThrow = /^\+.*\bthrow\s+new\b/m.test(diffText);
  const removedLiteralReturn =
    /^-.*\breturn\s+(?:\[\s*\]|\{\s*\}|null|undefined|false|""|'')(?=[;\s,)]|$)/m.test(diffText);
  const addedReject = /^\+.*\bPromise\.reject\s*\(/m.test(diffText);
  return (addedThrow && removedLiteralReturn) || (addedReject && removedLiteralReturn);
}

export function assessCallerSafety(
  repoDir: string,
  job: Pick<JobRecord, 'filePath' | 'symbolName' | 'isPublicExport'>,
  diffText: string
): CallerSafetyResult {
  const publicFiles = getPublicEntrypointFiles(repoDir);
  const normalizedFile = job.filePath.replaceAll('\\', '/');
  const isExported =
    job.isPublicExport ||
    publicFiles.has(normalizedFile) ||
    /(^|\/)index\.ts$/.test(normalizedFile);

  const contractChange = detectBehaviorContractChange(diffText);
  const callSites = job.symbolName ? findSymbolCallSites(repoDir, job.symbolName, normalizedFile) : [];

  if (isExported && contractChange) {
    return {
      contractChange: true,
      needsHuman: true,
      label: '[CONTRACT CHANGE — NEEDS HUMAN]',
      reason: `Public export "${job.symbolName ?? normalizedFile}" changed error contract (silent literal return -> throw/reject).`,
      callSites
    };
  }

  return {
    contractChange,
    needsHuman: false,
    label: null,
    reason: contractChange
      ? `Internal contract change detected; ${callSites.length} external call site(s) found.`
      : 'No breaking public error contract change detected.',
    callSites
  };
}
