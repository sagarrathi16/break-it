import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { reclaimStaleGitIndexLock } from './locks.js';

const TARGET_TEST_FORBIDDEN_ENV_KEYS = new Set([
  'GH_TOKEN',
  'GITHUB_TOKEN',
  'SONAR_TOKEN',
  'NIGHTSHIFT_OPERATOR_TOKEN',
  'NIGHTSHIFT_OPERATOR_TOKEN_SHA256',
  'TIRION_VORTEX_TOKEN',
  'GEMINI_API_KEY',
  'OPENROUTER_API_KEY',
  'OPENAI_API_KEY',
  'ANTHROPIC_API_KEY'
]);

export function canonicalizePath(targetPath: string): string {
  const resolved = resolve(targetPath);
  if (!existsSync(resolved)) {
    return resolved;
  }
  try {
    return realpathSync.native(resolved);
  } catch {
    return resolved;
  }
}

export function buildTargetTestEnv(sourceEnv: NodeJS.ProcessEnv = process.env): Record<string, string> {
  const env: Record<string, string> = {};
  for (const [key, val] of Object.entries(sourceEnv)) {
    if (TARGET_TEST_FORBIDDEN_ENV_KEYS.has(key)) continue;
    if (typeof val === 'string') {
      env[key] = val;
    }
  }
  return env;
}

export interface CommandOutput {
  status: number;
  stdout: string;
  stderr: string;
}

export type ExecRunner = (cmd: string, args: readonly string[], cwd: string) => CommandOutput;

export function defaultExecRunner(cmd: string, args: readonly string[], cwd: string): CommandOutput {
  const res = spawnSync(cmd, [...args], {
    cwd,
    encoding: 'utf8',
    windowsHide: true,
    timeout: 60_000
  });
  return {
    status: res.status ?? 1,
    stdout: res.stdout ?? '',
    stderr: res.stderr ?? (res.error ? res.error.message : '')
  };
}

export function makeBranchName(jobId: string, baseSha: string): string {
  const safeJob = jobId.toLowerCase().replace(/[^a-z0-9._-]/g, '-').slice(0, 48);
  return `break-it/${safeJob}-${baseSha.slice(0, 8)}`;
}

export function getWorktreePath(repoDir: string, jobId: string, baseSha: string): string {
  const safeJob = jobId.toLowerCase().replace(/[^a-z0-9._-]/g, '-').slice(0, 48);
  return resolve(repoDir, '..', '.break-it-worktrees', `${safeJob}-${baseSha.slice(0, 8)}`);
}

export function getHeadSha(cwd: string, exec: ExecRunner = defaultExecRunner): string {
  const res = exec('git', ['rev-parse', 'HEAD'], cwd);
  if (res.status !== 0) {
    throw new Error(`git rev-parse HEAD failed in ${cwd}: ${res.stderr.trim()}`);
  }
  return res.stdout.trim();
}

export function getChangedFiles(
  cwd: string,
  baseSha: string,
  headSha: string,
  exec: ExecRunner = defaultExecRunner
): string[] {
  const res = exec('git', ['diff', '--name-only', `${baseSha}..${headSha}`], cwd);
  if (res.status !== 0) {
    throw new Error(`git diff --name-only failed: ${res.stderr.trim()}`);
  }
  return res.stdout
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

export function getUnifiedDiff(
  cwd: string,
  baseSha: string,
  headSha: string,
  exec: ExecRunner = defaultExecRunner
): string {
  const res = exec('git', ['diff', '-U3', `${baseSha}..${headSha}`], cwd);
  if (res.status !== 0) {
    throw new Error(`git diff failed: ${res.stderr.trim()}`);
  }
  return res.stdout;
}

export function ensureIsolatedWorktree(
  repoDir: string,
  jobId: string,
  baseSha: string,
  exec: ExecRunner = defaultExecRunner
): { worktreePath: string; branchName: string } {
  reclaimStaleGitIndexLock(repoDir, null);
  const branchName = makeBranchName(jobId, baseSha);
  const worktreePath = getWorktreePath(repoDir, jobId, baseSha);
  mkdirSync(dirname(worktreePath), { recursive: true });

  if (existsSync(join(worktreePath, '.git'))) {
    ensureSharedNodeModules(repoDir, worktreePath);
    return { worktreePath, branchName };
  }
  if (existsSync(worktreePath)) {
    rmSync(worktreePath, { recursive: true, force: true });
  }

  const branchExists = exec('git', ['show-ref', '--verify', '--quiet', `refs/heads/${branchName}`], repoDir);
  const args =
    branchExists.status === 0
      ? ['worktree', 'add', worktreePath, branchName]
      : ['worktree', 'add', '-b', branchName, worktreePath, baseSha];

  const added = exec('git', args, repoDir);
  if (added.status !== 0) {
    throw new Error(`git worktree add failed for ${branchName}: ${added.stderr.trim()}`);
  }
  ensureSharedNodeModules(repoDir, worktreePath);
  return { worktreePath, branchName };
}

export function ensureWorktreeGitExcludes(repoDir: string, exec: ExecRunner = defaultExecRunner): void {
  const res = exec('git', ['rev-parse', '--git-common-dir'], repoDir);
  if (res.status !== 0) return;
  const rawCommon = res.stdout.trim();
  const commonDir = rawCommon.startsWith('/') || /^[A-Za-z]:/.test(rawCommon) ? rawCommon : resolve(repoDir, rawCommon);
  const infoDir = join(commonDir, 'info');
  const excludeFile = join(infoDir, 'exclude');
  mkdirSync(infoDir, { recursive: true });
  const existing = existsSync(excludeFile) ? readFileSync(excludeFile, 'utf8') : '';
  const additions = ['node_modules', '.break-it-vitest-summary.json', '.break-it-repro/'].filter(
    (entry) => !existing.split(/\r?\n/).includes(entry)
  );
  if (additions.length > 0) {
    const prefix = existing.length > 0 && !existing.endsWith('\n') ? `${existing}\n` : existing;
    writeFileSync(excludeFile, `${prefix}${additions.join('\n')}\n`, 'utf8');
  }
}

export function ensureSharedNodeModules(repoDir: string, worktreePath: string): void {
  ensureWorktreeGitExcludes(repoDir);
  const sourceModules = join(repoDir, 'node_modules');
  const destModules = join(worktreePath, 'node_modules');
  if (!existsSync(sourceModules) || existsSync(destModules)) {
    return;
  }
  const linkType = process.platform === 'win32' ? 'junction' : 'dir';
  symlinkSync(sourceModules, destModules, linkType);
}

export function commitWorktreeChangesIfDirty(
  worktreePath: string,
  message: string,
  exec: ExecRunner = defaultExecRunner
): boolean {
  if (!worktreePath.replaceAll('\\', '/').includes('.break-it-worktrees/')) {
    throw new Error(`Refusing auto-commit outside isolated worktree: ${worktreePath}`);
  }
  const status = exec('git', ['status', '--porcelain'], worktreePath);
  if (status.status !== 0 || status.stdout.trim().length === 0) {
    return false;
  }
  const add = exec('git', ['add', '-A'], worktreePath);
  if (add.status !== 0) {
    throw new Error(`git add failed in worktree: ${add.stderr.trim()}`);
  }
  // Always run with git commit hooks enabled (`RT-04`).
  const commit = exec('git', ['commit', '-m', message], worktreePath);
  if (commit.status !== 0) {
    throw new Error(`git commit failed in worktree: ${commit.stderr.trim()}`);
  }
  return true;
}

export function resolveVitestRunner(repoDir: string, targetRoot: string): {
  vitestEntry: string;
  cwd: string;
  argsPrefix: string[];
} {
  const canonRepo = canonicalizePath(repoDir);
  const canonTarget = canonicalizePath(targetRoot);
  const repoVitest = join(canonRepo, 'node_modules', 'vitest', 'vitest.mjs');
  const targetVitest = join(canonTarget, 'node_modules', 'vitest', 'vitest.mjs');
  const localVitest = resolve(
    dirname(fileURLToPath(import.meta.url)),
    '..',
    '..',
    'node_modules',
    'vitest',
    'vitest.mjs'
  );
  if (existsSync(repoVitest)) {
    return {
      vitestEntry: repoVitest,
      cwd: canonRepo,
      argsPrefix: canonRepo === canonTarget ? ['run'] : ['run', '--root', canonTarget]
    };
  }
  if (existsSync(targetVitest)) {
    return { vitestEntry: targetVitest, cwd: canonTarget, argsPrefix: ['run'] };
  }
  return { vitestEntry: localVitest, cwd: canonTarget, argsPrefix: ['run'] };
}

export function resetWorktreeHard(
  worktreePath: string,
  commitSha: string,
  exec: ExecRunner = defaultExecRunner
): void {
  // Safety guard: refuse to hard-reset anything outside a break-it worktree directory.
  if (!worktreePath.replaceAll('\\', '/').includes('.break-it-worktrees/')) {
    throw new Error(`Refusing destructive reset outside isolated worktree: ${worktreePath}`);
  }
  reclaimStaleGitIndexLock(worktreePath, null);
  const res = exec('git', ['reset', '--hard', commitSha], worktreePath);
  if (res.status !== 0) {
    throw new Error(`git reset --hard ${commitSha} failed: ${res.stderr.trim()}`);
  }
  exec('git', ['clean', '-fd'], worktreePath);
}

export function checkRemoteBranchExists(
  repoDir: string,
  branchName: string,
  exec: ExecRunner = defaultExecRunner
): string | null {
  const res = exec('git', ['ls-remote', '--heads', 'origin', branchName], repoDir);
  if (res.status !== 0 || res.stdout.trim().length === 0) {
    return null;
  }
  const firstToken = res.stdout.trim().split(/\s+/)[0];
  return firstToken && firstToken.length >= 7 ? firstToken : null;
}

export function findExistingPullRequest(
  repoDir: string,
  branchName: string,
  exec: ExecRunner = defaultExecRunner,
  repoSlug?: string
): { number: number; url: string; state: string } | null {
  const args = ['pr', 'list', '--head', branchName, '--state', 'all', '--json', 'number,url,state'];
  if (repoSlug && repoSlug !== 'local/target') {
    args.push('--repo', repoSlug);
  }
  const res = exec('gh', args, repoDir);
  if (res.status !== 0 || res.stdout.trim().length === 0) {
    return null;
  }
  try {
    const items = JSON.parse(res.stdout) as Array<{ number?: number; url?: string; state?: string }>;
    const first = items[0];
    if (first && typeof first.number === 'number' && typeof first.url === 'string') {
      return {
        number: first.number,
        url: first.url,
        state: typeof first.state === 'string' ? first.state : 'OPEN'
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function pushBranch(
  worktreePath: string,
  branchName: string,
  exec: ExecRunner = defaultExecRunner
): void {
  if (branchName === 'main' || branchName === 'master' || !branchName.startsWith('break-it/')) {
    throw new Error(`Refusing to push non-feature branch "${branchName}". Only break-it/* branches are allowed.`);
  }
  const res = exec('git', ['push', '-u', 'origin', branchName], worktreePath);
  if (res.status !== 0) {
    throw new Error(`git push failed for ${branchName}: ${res.stderr.trim()}`);
  }
}

export function createDraftPullRequest(
  worktreePath: string,
  input: {
    branchName: string;
    title: string;
    body: string;
    repoSlug?: string;
    baseBranch?: string;
    labels?: readonly string[];
  },
  exec: ExecRunner = defaultExecRunner
): string {
  const args = [
    'pr',
    'create',
    '--draft',
    '--head',
    input.branchName,
    '--title',
    input.title,
    '--body',
    input.body
  ];
  if (input.repoSlug && input.repoSlug !== 'local/target') {
    args.push('--repo', input.repoSlug);
  }
  if (input.baseBranch) {
    args.push('--base', input.baseBranch);
  }
  for (const label of input.labels ?? []) {
    args.push('--label', label);
  }
  const res = exec('gh', args, worktreePath);
  if (res.status !== 0) {
    throw new Error(`gh pr create failed for ${input.branchName}: ${res.stderr.trim()}`);
  }
  const url = res.stdout.trim().split(/\r?\n/).find((line) => line.startsWith('http'));
  return url ?? res.stdout.trim();
}
