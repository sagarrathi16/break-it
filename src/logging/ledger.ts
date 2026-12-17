import { createHash } from 'node:crypto';
import { appendFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname } from 'node:path';
import type { LedgerAnchor, LedgerEntry } from '../types.js';
import { createRedactor, formatDualTimestamp, type Redactor } from './redactor.js';

const GENESIS_HASH = '0'.repeat(64);

function canonicalize(value: unknown): string {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((v) => canonicalize(v)).join(',')}]`;
  }
  const record = value as Record<string, unknown>;
  const keys = Object.keys(record).sort((a, b) => a.localeCompare(b));
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalize(record[k])}`).join(',')}}`;
}

function sha256Hex(input: string): string {
  return createHash('sha256').update(input, 'utf8').digest('hex');
}

function computeEntryHash(entry: Omit<LedgerEntry, 'entryHash'>): string {
  return sha256Hex(canonicalize(entry));
}

export interface ChainVerificationResult {
  valid: boolean;
  reason: string;
  anchor: LedgerAnchor;
  brokenLine?: number;
}

export class HashChainedLedger {
  private readonly filePath: string;
  private readonly redactor: Redactor;

  constructor(filePath: string, redactor: Redactor = createRedactor()) {
    this.filePath = filePath;
    this.redactor = redactor;
    mkdirSync(dirname(filePath), { recursive: true });
  }

  getPath(): string {
    return this.filePath;
  }

  getAnchor(): LedgerAnchor {
    if (!existsSync(this.filePath)) {
      return { lineCount: 0, tailSha256: null };
    }
    const raw = readFileSync(this.filePath, 'utf8');
    const lines = raw.split('\n').filter((line) => line.length > 0);
    if (lines.length === 0) {
      return { lineCount: 0, tailSha256: null };
    }
    const last = JSON.parse(lines[lines.length - 1] ?? '{}') as LedgerEntry;
    return {
      lineCount: lines.length,
      tailSha256: typeof last.entryHash === 'string' ? last.entryHash : null
    };
  }

  append(event: string, payload: Record<string, unknown> = {}, now: Date = new Date()): LedgerEntry {
    const anchor = this.getAnchor();
    const { tsUtc, tsIst } = formatDualTimestamp(now);
    const sanitizedPayload = this.redactor.redactValue(payload);
    const unsignedEntry: Omit<LedgerEntry, 'entryHash'> = {
      seq: anchor.lineCount + 1,
      prevHash: anchor.tailSha256 ?? GENESIS_HASH,
      tsUtc,
      tsIst,
      event: this.redactor.redactString(event),
      payload: sanitizedPayload
    };
    const entry: LedgerEntry = {
      ...unsignedEntry,
      entryHash: computeEntryHash(unsignedEntry)
    };
    // Always LF line endings (RT-09 cross-platform hash stability).
    appendFileSync(this.filePath, `${JSON.stringify(entry)}\n`, 'utf8');
    return entry;
  }

  readAll(): LedgerEntry[] {
    if (!existsSync(this.filePath)) {
      return [];
    }
    const raw = readFileSync(this.filePath, 'utf8');
    return raw
      .split('\n')
      .filter((line) => line.length > 0)
      .map((line) => JSON.parse(line) as LedgerEntry);
  }
}

export function verifyLedgerChain(filePath: string, expectedAnchor?: LedgerAnchor): ChainVerificationResult {
  if (!existsSync(filePath)) {
    const emptyAnchor: LedgerAnchor = { lineCount: 0, tailSha256: null };
    if (expectedAnchor && (expectedAnchor.lineCount !== 0 || expectedAnchor.tailSha256 !== null)) {
      return { valid: false, reason: 'truncation_detected: ledger file missing', anchor: emptyAnchor };
    }
    return { valid: true, reason: 'empty_ledger', anchor: emptyAnchor };
  }

  const raw = readFileSync(filePath, 'utf8');
  if (raw.includes('\r')) {
    return {
      valid: false,
      reason: 'crlf_detected: ledger must use LF line endings',
      anchor: { lineCount: 0, tailSha256: null }
    };
  }

  const lines = raw.split('\n').filter((line) => line.length > 0);
  let prevHash = GENESIS_HASH;
  for (let i = 0; i < lines.length; i += 1) {
    let parsed: LedgerEntry;
    try {
      parsed = JSON.parse(lines[i] ?? '') as LedgerEntry;
    } catch {
      return {
        valid: false,
        reason: 'malformed_json',
        anchor: { lineCount: lines.length, tailSha256: null },
        brokenLine: i + 1
      };
    }

    if (parsed.seq !== i + 1 || parsed.prevHash !== prevHash) {
      return {
        valid: false,
        reason: 'chain_link_mismatch',
        anchor: { lineCount: lines.length, tailSha256: prevHash },
        brokenLine: i + 1
      };
    }

    const { entryHash, ...unsigned } = parsed;
    const recomputed = computeEntryHash(unsigned);
    if (entryHash !== recomputed) {
      return {
        valid: false,
        reason: 'content_hash_mismatch',
        anchor: { lineCount: lines.length, tailSha256: prevHash },
        brokenLine: i + 1
      };
    }
    prevHash = entryHash;
  }

  const actualAnchor: LedgerAnchor = {
    lineCount: lines.length,
    tailSha256: lines.length === 0 ? null : prevHash
  };

  if (expectedAnchor) {
    if (actualAnchor.lineCount < expectedAnchor.lineCount) {
      return { valid: false, reason: 'truncation_detected', anchor: actualAnchor };
    }
    if (
      actualAnchor.lineCount === expectedAnchor.lineCount &&
      actualAnchor.tailSha256 !== expectedAnchor.tailSha256
    ) {
      return { valid: false, reason: 'anchor_hash_mismatch', anchor: actualAnchor };
    }
  }

  return { valid: true, reason: 'ok', anchor: actualAnchor };
}
