import { existsSync, mkdirSync, readFileSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { hostname } from 'node:os';
import { dirname, join } from 'node:path';

export interface LockInfo {
  pid: number;
  hostname: string;
  startedAtUtc: string;
}

export interface LockAcquireResult {
  acquired: boolean;
  reclaimedDeadPid: number | null;
  ownerPid: number;
  lockPath: string;
}

export function isProcessAlive(pid: number): boolean {
  if (!Number.isInteger(pid) || pid <= 0) {
    return false;
  }
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    // EPERM means the process exists under another user/context.
    return code === 'EPERM';
  }
}

export function readLockInfo(lockPath: string): LockInfo | null {
  if (!existsSync(lockPath)) {
    return null;
  }
  try {
    const parsed = JSON.parse(readFileSync(lockPath, 'utf8')) as Partial<LockInfo>;
    if (typeof parsed.pid === 'number' && typeof parsed.hostname === 'string') {
      return {
        pid: parsed.pid,
        hostname: parsed.hostname,
        startedAtUtc: typeof parsed.startedAtUtc === 'string' ? parsed.startedAtUtc : ''
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function acquireLock(lockPath: string, pid: number = process.pid): LockAcquireResult {
  mkdirSync(dirname(lockPath), { recursive: true });
  let reclaimedDeadPid: number | null = null;

  if (existsSync(lockPath)) {
    const existing = readLockInfo(lockPath);
    if (existing && existing.hostname === hostname() && isProcessAlive(existing.pid)) {
      return {
        acquired: false,
        reclaimedDeadPid: null,
        ownerPid: existing.pid,
        lockPath
      };
    }
    reclaimedDeadPid = existing?.pid ?? -1;
    unlinkSync(lockPath);
  }

  const info: LockInfo = {
    pid,
    hostname: hostname(),
    startedAtUtc: new Date().toISOString()
  };

  try {
    writeFileSync(lockPath, `${JSON.stringify(info, null, 2)}\n`, { encoding: 'utf8', flag: 'wx' });
    return { acquired: true, reclaimedDeadPid, ownerPid: pid, lockPath };
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code === 'EEXIST') {
      const winner = readLockInfo(lockPath);
      return {
        acquired: false,
        reclaimedDeadPid: null,
        ownerPid: winner?.pid ?? -1,
        lockPath
      };
    }
    throw error;
  }
}

export function releaseLock(lockPath: string, pid: number = process.pid): void {
  if (!existsSync(lockPath)) {
    return;
  }
  const existing = readLockInfo(lockPath);
  if (existing && existing.pid !== pid && isProcessAlive(existing.pid)) {
    return;
  }
  unlinkSync(lockPath);
}

export function reclaimStaleGitIndexLock(
  repoDir: string,
  ownerPid: number | null,
  staleThresholdMs: number = 30_000,
  nowMs: number = Date.now()
): boolean {
  const indexLock = join(repoDir, '.git', 'index.lock');
  if (!existsSync(indexLock)) {
    return false;
  }
  if (ownerPid !== null && isProcessAlive(ownerPid)) {
    return false;
  }
  const ageMs = nowMs - statSync(indexLock).mtimeMs;
  if (ageMs <= staleThresholdMs) {
    return false;
  }
  unlinkSync(indexLock);
  return true;
}
